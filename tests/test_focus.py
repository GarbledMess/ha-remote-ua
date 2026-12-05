"""The on-screen controls (arrows, OK, Back, Menu, play/pause, apps) follow one device."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar

from custom_components.remote_ua.layout import FOCUS_ROLES, role_assignments
from custom_components.remote_ua.manager import RemoteManager

from .test_network import add_entities
from .test_websocket import ws

DEVICES = {
    "tv": {"id": "tv", "type": "tv", "commands": {}},
    "bar": {"id": "bar", "type": "soundbar", "commands": {}},
    "fire": {"id": "fire", "type": "streamer", "commands": {}},
}


def test_on_screen_roles_are_never_split() -> None:
    """Whatever order the devices were added in, one device gets all on-screen roles.

    Before, the TV took the arrows and Menu while the Fire TV took play/pause
    and apps, so pressing through a menu switched devices.
    """
    for order in (["tv", "bar", "fire"], ["fire", "tv", "bar"], ["bar", "fire", "tv"]):
        roles = role_assignments({"device_ids": order, "roles": {}}, DEVICES)
        assert {roles[r] for r in FOCUS_ROLES} == {"fire"}, order
        assert roles["volume"] == "tv"
        assert roles["power"] == "tv"
        assert roles["channels"] == "tv"

    # Choosing the TV moves every on-screen role the TV has to it; apps stay
    # on the streamer because a TV type has none.
    roles = role_assignments({"device_ids": ["tv", "bar", "fire"], "roles": {}}, DEVICES, "tv")
    assert (roles["navigation"], roles["menu"], roles["playback"]) == ("tv", "tv", "tv")
    assert roles["apps"] == "fire"


async def test_user_picks_the_device_per_room(
    hass: HomeAssistant,
    manager: RemoteManager,
    hass_admin_user,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """The choice is per user and per room, and sticks."""
    area = ar.async_get(hass).async_create("Jack's Room").id
    tv = manager.create_device(
        hass_admin_user, area, {"name": "TV", "type": "tv", "transmitter": "remote.x"}
    )["id"]
    media, _ = add_entities(hass, area, "androidtv", "Fire TV")
    fire = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )["id"]
    admin = await hass_ws_client(hass)
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    assert view["focus"] == {"device_id": fire, "options": [tv, fire]}
    nav = next(s for s in view["sections"] if s.get("role") == "navigation")
    assert nav["device_id"] == fire

    assert (await ws(admin, type="remote_ua/room/focus", area_id=area, device_id=tv))["success"]
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    assert view["focus"]["device_id"] == tv
    sections = {s.get("role"): s.get("device_id") for s in view["sections"]}
    assert sections["navigation"] == tv and sections["menu"] == tv

    # Someone else's remote is unchanged.
    other = await hass_ws_client(hass, hass_read_only_access_token)
    view = (await ws(other, type="remote_ua/room", area_id=area))["result"]
    assert view["focus"]["device_id"] == fire

    bad = await ws(admin, type="remote_ua/room/focus", area_id=area, device_id="nope")
    assert not bad["success"]


def test_fire_tv_is_a_streamer_even_with_device_class_tv() -> None:
    """Android TV boxes report device_class tv; the platform decides."""
    from custom_components.remote_ua.device_types import guess_type

    assert guess_type("media_player", "tv", "androidtv") == "streamer"
    assert guess_type("media_player", "tv", "androidtv_remote") == "streamer"
    assert guess_type("media_player", "tv", "samsungtv") == "tv"


def test_two_tvs_the_network_one_takes_the_arrows() -> None:
    """A Fire TV that was added as a TV still gets the on-screen controls, all of them."""
    devices = {
        "tv": {"id": "tv", "type": "tv", "backend": "broadlink", "commands": {}},
        "fire": {"id": "fire", "type": "tv", "backend": "network", "commands": {}},
    }
    roles = role_assignments({"device_ids": ["tv", "fire"], "roles": {}}, devices)
    assert {roles[r] for r in FOCUS_ROLES if roles[r]} == {"fire"}


async def test_adopted_fire_tv_typed_as_tv_is_fixed_on_start(
    hass: HomeAssistant, hass_storage, setup_integration
) -> None:
    """0.2.1 adopted Fire TVs as TVs; starting up retypes those (and only those)."""
    area = ar.async_get(hass).async_create("Bedroom").id
    media, _ = add_entities(hass, area, "androidtv", "Fire TV")
    manager: RemoteManager = hass.data["remote_ua"]
    for key, adopted in (("adopted", True), ("chosen", False)):
        manager.storage.devices[key] = {
            "id": key,
            "name": key,
            "area_id": area,
            "type": "tv",
            "backend": "network",
            "entity_id": media,
            "commands": {},
            "extra_commands": [],
        }
        if adopted:
            manager.storage.data.setdefault("adopted", []).append(f"network:{media}")
    manager.storage.devices["chosen"]["entity_id"] = "media_player.other"
    manager._fix_adopted_streamers()
    assert manager.storage.devices["adopted"]["type"] == "streamer"
    assert manager.storage.devices["chosen"]["type"] == "tv"


def test_room_setup_choices_beat_the_guess() -> None:
    """Sections set in "Who does what" stay put; the rest follow the arrows."""
    room = {"device_ids": ["tv", "bar", "fire"], "roles": {"playback": "tv", "volume": "bar"}}
    roles = role_assignments(room, DEVICES, "fire")
    assert roles["playback"] == "tv"
    assert roles["volume"] == "bar"
    assert roles["navigation"] == roles["menu"] == roles["apps"] == "fire"
    # Navigation set in the room setup beats a person's pick.
    room["roles"] = {"navigation": "tv"}
    roles = role_assignments(room, DEVICES, "fire")
    assert roles["navigation"] == roles["menu"] == roles["playback"] == "tv"


def test_a_section_can_be_switched_off() -> None:
    room = {"device_ids": ["tv", "bar", "fire"], "roles": {"apps": "off", "channels": "off"}}
    roles = role_assignments(room, DEVICES, "fire")
    assert roles["apps"] is None and roles["channels"] is None
    assert roles["navigation"] == "fire"
