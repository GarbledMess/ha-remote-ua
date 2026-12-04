"""Finding what is already set up: learned Broadlink commands and network devices."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.manager import RemoteManager

from .test_network import add_entities
from .test_websocket import ws

MAC = "34ea34b43b5a"
LEARNED = {
    "tv": {
        "power": "JgBGAJKVETkROREUERQRFBEUERQ=",
        "volume_up": "JgBGAJKV",
        "home": ["JgA", "JgB"],
    },
    "soundbar": {"power": "JgBQAAAB", "bass_up": "JgBQAAAC"},
    "empty": {},
}


def _broadlink(hass: HomeAssistant, hass_storage: dict[str, Any], area: str | None) -> str:
    """A Broadlink remote entity with commands learned through remote.learn_command."""
    entry = MockConfigEntry(domain="broadlink", unique_id=MAC)
    entry.add_to_hass(hass)
    remote = er.async_get(hass).async_get_or_create(
        "remote", "broadlink", MAC, config_entry=entry, suggested_object_id="bedroom_remote"
    )
    if area:
        er.async_get(hass).async_update_entity(remote.entity_id, area_id=area)
    hass_storage[f"broadlink_remote_{MAC}_codes"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"broadlink_remote_{MAC}_codes",
        "data": LEARNED,
    }
    return remote.entity_id


async def test_suggestions_find_learned_broadlink_and_network_devices(
    hass: HomeAssistant, manager: RemoteManager, hass_storage: dict[str, Any]
) -> None:
    """This room's devices first, then other rooms', with where they are."""
    areas = ar.async_get(hass)
    bedroom = areas.async_create("Jack's Room").id
    lounge = areas.async_create("Lounge").id
    remote = _broadlink(hass, hass_storage, bedroom)
    fire, _ = add_entities(hass, bedroom, "androidtv", "Fire TV Stick")
    other, _ = add_entities(hass, lounge, "androidtv_remote", "Lounge TV")

    found = await manager.async_suggestions(bedroom)
    summary = [(s["kind"], s["name"], s["type"], s["here"], s.get("learned")) for s in found]
    assert summary == [
        ("broadlink", "Soundbar", "soundbar", True, 2),
        ("broadlink", "TV", "tv", True, 3),
        ("network", "Fire TV Stick", "streamer", True, None),
        ("network", "Lounge TV", "streamer", False, None),
    ]
    assert found[1]["remote_entity"] == remote
    assert found[2]["entity_id"] == fire
    assert found[3]["area_name"] == "Lounge" and found[3]["entity_id"] == other


async def test_add_learned_broadlink_device(
    hass: HomeAssistant,
    manager: RemoteManager,
    hass_storage: dict[str, Any],
    hass_ws_client,
    fake_remote,
) -> None:
    """Adding a found Broadlink device binds every learned command, sent by name."""
    bedroom = ar.async_get(hass).async_create("Jack's Room").id
    remote = _broadlink(hass, hass_storage, None)
    client = await hass_ws_client(hass)
    res = await ws(
        client,
        type="remote_ua/device/create",
        area_id=bedroom,
        name="TV",
        device_type="tv",
        backend="broadlink",
        transmitter=remote,
        broadlink_device="tv",
        import_learned=True,
    )
    assert res["success"], res
    assert res["result"]["commands"] == 3
    device = manager.storage.devices[res["result"]["device_id"]]
    assert {k: v["source"] for k, v in device["commands"].items()} == {
        "power": "broadlink_named",
        "volume_up": "broadlink_named",
        "home": "broadlink_named",
    }
    # It is no longer offered, the soundbar still is.
    names = [s["name"] for s in await manager.async_suggestions(bedroom)]
    assert names == ["Soundbar"]

    res = await ws(client, type="remote_ua/send", device_id=device["id"], command="power")
    assert res["success"], res
    assert fake_remote.calls[-1] == (
        "send_command",
        {"entity_id": remote, "device": "tv", "command": ["power"]},
    )


async def test_devices_in_a_room_are_set_up_automatically(
    hass: HomeAssistant,
    manager: RemoteManager,
    hass_storage: dict[str, Any],
    hass_ws_client,
    hass_admin_user,
) -> None:
    """No tap needed: anything with a room is added there once, with its buttons."""
    areas = ar.async_get(hass)
    bedroom = areas.async_create("Jack's Room").id
    _broadlink(hass, hass_storage, bedroom)
    fire, _ = add_entities(hass, bedroom, "androidtv", "Fire TV Stick")
    client = await hass_ws_client(hass)
    assert (await ws(client, type="remote_ua/overview"))["success"]

    room = manager.storage.rooms[bedroom]
    devices = {
        manager.storage.devices[d]["name"]: manager.storage.devices[d] for d in room["device_ids"]
    }
    assert set(devices) == {"TV", "Soundbar", "Fire TV Stick"}
    assert len(devices["TV"]["commands"]) == 3
    assert devices["Fire TV Stick"]["entity_id"] == fire
    assert await manager.async_suggestions(bedroom) == []

    # Deleting one is respected: it is not added back on the next open.
    manager.delete_device(hass_admin_user, devices["Soundbar"]["id"])
    await ws(client, type="remote_ua/overview")
    names = {manager.storage.devices[d]["name"] for d in room["device_ids"]}
    assert names == {"TV", "Fire TV Stick"}
    assert [s["name"] for s in await manager.async_suggestions(bedroom)] == ["Soundbar"]


async def test_devices_with_no_room_wait_as_suggestions(
    hass: HomeAssistant, manager: RemoteManager, hass_storage: dict[str, Any], hass_ws_client
) -> None:
    """A Broadlink with no area cannot be placed, so it is offered instead."""
    bedroom = ar.async_get(hass).async_create("Jack's Room").id
    _broadlink(hass, hass_storage, None)
    client = await hass_ws_client(hass)
    await ws(client, type="remote_ua/overview")
    assert not manager.storage.devices
    assert [s["name"] for s in await manager.async_suggestions(bedroom)] == ["Soundbar", "TV"]
