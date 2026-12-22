"""Room lights found by area, and entities added to the remote."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.const import DOMAIN
from custom_components.remote_ua.controls import is_media_name
from custom_components.remote_ua.manager import NotFound, RemoteManager


def add_light(
    hass: HomeAssistant,
    area: str | None,
    name: str,
    state: str = "off",
    *,
    on_device: bool = False,
    hidden: bool = False,
    attrs: dict[str, Any] | None = None,
    domain: str = "light",
    category: er.EntityCategory | None = None,
) -> str:
    """Register a light (or a plug) in an area, on itself or through its device."""
    entry = MockConfigEntry(domain="hue")
    entry.add_to_hass(hass)
    ent_reg = er.async_get(hass)
    device_id = None
    if on_device:
        device = dr.async_get(hass).async_get_or_create(
            config_entry_id=entry.entry_id, identifiers={("hue", name)}, name=name
        )
        dr.async_get(hass).async_update_device(device.id, area_id=area)
        device_id = device.id
    entity_id = ent_reg.async_get_or_create(
        domain,
        "hue",
        name,
        suggested_object_id=name.lower().replace(" ", "_"),
        device_id=device_id,
        config_entry=entry,
        entity_category=category,
        hidden_by=er.RegistryEntryHider.USER if hidden else None,
    ).entity_id
    if not on_device:
        ent_reg.async_update_entity(entity_id, area_id=area)
    hass.states.async_set(entity_id, state, {"friendly_name": name, **(attrs or {})})
    return entity_id


def record(hass: HomeAssistant, domain: str, service: str) -> list[ServiceCall]:
    calls: list[ServiceCall] = []

    async def handler(call: ServiceCall) -> None:
        calls.append(call)

    hass.services.async_register(domain, service, handler)
    return calls


@pytest.fixture
def rooms(hass: HomeAssistant) -> tuple[str, str]:
    areas = ar.async_get(hass)
    return areas.async_create("Lounge").id, areas.async_create("Kitchen").id


async def test_lights_found_by_area(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, rooms
) -> None:
    lounge, kitchen = rooms
    lamp = add_light(hass, lounge, "Lamp", "on")
    ceiling = add_light(hass, lounge, "Ceiling", on_device=True)
    add_light(hass, kitchen, "Kitchen spots")
    add_light(hass, lounge, "Hidden strip", hidden=True)
    # A group of lights already here is not counted twice.
    add_light(hass, lounge, "Lounge group", attrs={"entity_id": [lamp, ceiling]})

    view = manager.room_view(hass_admin_user, lounge)
    lights = next(s for s in view["sections"] if s["kind"] == "lights")
    assert sorted(lights["entity_ids"]) == sorted([lamp, ceiling])
    # Nothing set up in the room: no devices, but the lights still show.
    assert not view["devices"]
    # Lights sit under the top row; the layout editor sees both new sections.
    ids = [s["id"] for s in view["layout"]["sections"]]
    assert ids.index("lights") == ids.index("input") + 1
    assert ids[-1] == "entities"

    # The room setup can leave one out, or hide the lights altogether.
    assert [f["entity_id"] for f in view["setup"]["lights"]["found"]] == sorted([ceiling, lamp])
    manager.update_room(hass_admin_user, lounge, {"lights": {"enabled": True, "exclude": [lamp]}})
    view = manager.room_view(hass_admin_user, lounge)
    lights = next(s for s in view["sections"] if s["kind"] == "lights")
    assert lights["entity_ids"] == [ceiling]
    manager.update_room(hass_admin_user, lounge, {"lights": {"enabled": False, "exclude": []}})
    view = manager.room_view(hass_admin_user, lounge)
    assert not any(s["kind"] == "lights" for s in view["sections"])


async def test_lights_act_as_a_group(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, rooms
) -> None:
    lounge, _ = rooms
    lamp = add_light(hass, lounge, "Lamp", "on")
    ceiling = add_light(hass, lounge, "Ceiling")
    off = record(hass, "light", "turn_off")
    on = record(hass, "light", "turn_on")
    ctx = None

    # One on: the group press turns them all off.
    await manager.async_control(lounge, "lights", "press", None, ctx)
    assert sorted(off[-1].data["entity_id"]) == sorted([lamp, ceiling])
    # All off: it turns them all on.
    hass.states.async_set(lamp, "off")
    await manager.async_control(lounge, "lights", "press", None, ctx)
    assert sorted(on[-1].data["entity_id"]) == sorted([lamp, ceiling])
    # Brightness sets every light; 0 turns them off.
    await manager.async_control(lounge, "lights", "brightness", 40, ctx)
    assert on[-1].data["brightness_pct"] == 40
    await manager.async_control(lounge, "lights", "brightness", 0, ctx)
    assert len(off) == 2
    # One light of the room on its own.
    toggles = record(hass, "homeassistant", "toggle")
    await manager.async_control(lounge, lamp, "press", None, ctx)
    assert toggles[-1].data["entity_id"] == [lamp]


async def test_entity_controls(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, hass_read_only_user, rooms
) -> None:
    lounge, kitchen = rooms
    hass.states.async_set("fan.lounge", "off", {"friendly_name": "Lounge fan"})
    hass.states.async_set("scene.movie", "unknown", {"friendly_name": "Movie scene"})
    hass.states.async_set("switch.kettle", "off", {"friendly_name": "Kettle"})
    manager.update_room(hass_admin_user, lounge, {"entities": ["fan.lounge", "scene.movie"]})

    view = manager.room_view(hass_read_only_user, lounge)
    section = next(s for s in view["sections"] if s["kind"] == "entities")
    assert [(c["entity_id"], c["name"], c["icon"]) for c in section["controls"]] == [
        ("fan.lounge", "Lounge fan", "mdi:fan"),
        ("scene.movie", "Movie scene", "mdi:palette"),
    ]

    toggles = record(hass, "homeassistant", "toggle")
    scenes = record(hass, "scene", "turn_on")
    await manager.async_control(lounge, "fan.lounge", "press", None, None)
    await manager.async_control(lounge, "scene.movie", "press", None, None)
    assert toggles[-1].data["entity_id"] == ["fan.lounge"]
    assert scenes[-1].data["entity_id"] == ["scene.movie"]

    # Only what the room's remote shows can be pressed.
    with pytest.raises(NotFound):
        await manager.async_control(lounge, "switch.kettle", "press", None, None)
    with pytest.raises(NotFound):
        await manager.async_control(kitchen, "lights", "press", None, None)


async def test_control_websocket(
    hass: HomeAssistant, manager: RemoteManager, hass_ws_client, rooms
) -> None:
    lounge, _ = rooms
    add_light(hass, lounge, "Lamp")
    on = record(hass, "light", "turn_on")
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": f"{DOMAIN}/control", "area_id": lounge, "target": "lights"}
    )
    res = await client.receive_json()
    assert res["success"], res
    assert on[-1].data["entity_id"] == ["light.lamp"]
    await client.send_json_auto_id(
        {
            "type": f"{DOMAIN}/room/update",
            "area_id": lounge,
            "entities": ["not an entity"],
        }
    )
    assert not (await client.receive_json())["success"]


@pytest.mark.parametrize(
    ("name", "area", "expected"),
    [
        ("TV plug", "", True),
        ("LoungeTV", "", True),
        ("TVPlug", "", True),
        ("tv_plug_2", "", True),
        ("Bedroom Firestick", "", True),
        ("Fire Stick socket", "", True),
        ("DVD player", "", True),
        ("Blu-ray", "", True),
        ("PlayStation 5", "", True),
        ("Speakers", "", True),
        ("Kettle", "", False),
        ("CCTV", "", False),
        ("Lamp", "", False),
        ("Nintendo dock", "", True),
        ("Light switch", "", False),
        # The room's own name says nothing about the plug.
        ("Media Room kettle", "Media room", False),
        ("Media Room TV", "Media room", True),
    ],
)
def test_media_names(name: str, area: str, expected: bool) -> None:
    assert is_media_name(name, area) is expected


async def test_plugs_found_by_name(
    hass: HomeAssistant,
    manager: RemoteManager,
    hass_admin_user,
    hass_read_only_user,
    hass_ws_client,
    rooms,
) -> None:
    lounge, kitchen = rooms

    def plug(area: str, name: str, **kwargs: Any) -> str:
        return add_light(hass, area, name, "on", domain="switch", **kwargs)

    tv = plug(lounge, "TV plug", on_device=True)
    heater = plug(lounge, "Heater plug")
    plug(kitchen, "Kitchen TV plug")
    plug(lounge, "TV plug child lock", category=er.EntityCategory.CONFIG)
    # A switch that is a feature of a media player, not a plug.
    feature = plug(lounge, "TV game mode", on_device=True)
    ent_reg = er.async_get(hass)
    ent_reg.async_get_or_create(
        "media_player", "hue", "tv", device_id=ent_reg.async_get(feature).device_id
    )

    def shown() -> list[str]:
        view = manager.room_view(hass_read_only_user, lounge)
        return [
            c["entity_id"] for s in view["sections"] if s["kind"] == "plugs" for c in s["controls"]
        ]

    # The media plug shows by itself; the other is only offered in the setup.
    assert shown() == [tv]
    view = manager.room_view(hass_admin_user, lounge)
    assert [
        (p["entity_id"], p["suggested"], p["shown"]) for p in view["setup"]["plugs"]["found"]
    ] == [(heater, False, False), (tv, True, True)]
    ids = [s["id"] for s in view["layout"]["sections"]]
    assert ids[-2:] == ["plugs", "entities"]

    # On and off say what they mean, so a stale card can't do the opposite.
    off = record(hass, "switch", "turn_off")
    client = await hass_ws_client(hass)
    control = {"type": f"{DOMAIN}/control", "area_id": lounge, "action": "turn_off"}
    await client.send_json_auto_id(control | {"target": tv})
    assert (await client.receive_json())["success"]
    assert off[-1].data["entity_id"] == [tv]
    # A plug that isn't on the remote can't be switched through it.
    await client.send_json_auto_id(control | {"target": heater})
    assert not (await client.receive_json())["success"]

    # Add one, hide the other.
    await client.send_json_auto_id(
        {
            "type": f"{DOMAIN}/room/update",
            "area_id": lounge,
            "plugs": {"show": [heater], "hide": [tv]},
        }
    )
    assert (await client.receive_json())["success"]
    assert shown() == [heater]
    with pytest.raises(NotFound):
        await manager.async_control(lounge, tv, "turn_off", None, None)

    # One already added as an entity control isn't shown twice.
    manager.update_room(hass_admin_user, lounge, {"entities": [heater]})
    assert shown() == []
    # Turned off altogether.
    manager.update_room(
        hass_admin_user,
        lounge,
        {"entities": [], "plugs": {"enabled": False, "show": [heater], "hide": []}},
    )
    assert shown() == []
    with pytest.raises(NotFound):
        await manager.async_control(lounge, tv, "turn_on", None, None)
