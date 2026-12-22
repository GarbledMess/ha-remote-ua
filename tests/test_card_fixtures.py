"""Build the card's screenshot-test fixtures from the real backend.

Run with ``UPDATE_CARD_FIXTURES=1`` to rewrite ``frontend/test/fixtures``;
otherwise the test checks the committed fixtures still have the shape the
backend produces, so the card is always tested against real data.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, entity_registry as er

from custom_components.remote_ua.ircodec import code_from_identity, flipper_identity
from custom_components.remote_ua.manager import RemoteManager

from .test_controls import add_light
from .test_network import add_entities

FIXTURES = Path(__file__).parent.parent / "frontend" / "test" / "fixtures"


def _shape(value: Any) -> Any:
    if isinstance(value, dict):
        return {k: _shape(v) for k, v in sorted(value.items()) if k not in ("id", "area_id")}
    if isinstance(value, list):
        return [_shape(value[0])] if value else []
    return type(value).__name__


async def test_card_fixtures(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, hass_read_only_user
) -> None:
    areas = ar.async_get(hass)
    living = areas.async_create("Living Room").id
    areas.async_create("Bedroom")
    areas.async_create("Kitchen")
    manager.update_room(hass_admin_user, living, {"receivers": ["infrared.living_room_receiver"]})
    tv = manager.create_device(
        hass_admin_user,
        living,
        {"name": "TV", "type": "tv", "transmitter": "remote.living_room", "broadlink_device": "tv"},
    )
    bar = manager.create_device(
        hass_admin_user,
        living,
        {"name": "Soundbar", "type": "soundbar", "transmitter": "infrared.living_room_blaster"},
    )
    sets = await manager.library.async_search("samsung", "tv")
    await manager.async_bind_set(
        hass_admin_user, tv["id"], next(s["id"] for s in sets if s["category"] == "tv")
    )
    for cmd in ("record", "guide", "num_0"):
        tv["commands"].pop(cmd, None)
    for i, cmd in enumerate(("power", "volume_up", "volume_down", "mute", "input")):
        manager.set_code(
            hass_admin_user,
            bar["id"],
            cmd,
            code_from_identity(
                flipper_identity("NECext", "EE 87 00 00", f"{0x10 + i:02X} 00 00 00")
            ),
        )
    # A Fire TV through the Android Debug Bridge integration (stage 2).
    fire_media, _ = add_entities(
        hass,
        living,
        "androidtv",
        "Fire TV",
        # As the androidtv integration lists them: names it knows, raw package
        # ids for the rest, and background system packages.
        sources=[
            "Netflix",
            "Amazon Video",
            "com.amazon.firetv.youtube",
            "com.disney.disneyplus",
            "Plex",
            "bbc.iplayer.android",
            "com.amazon.tv.launcher",
            "com.amazon.device.sync",
        ],
    )
    fire_entry = hass.config_entries.async_get_entry(
        er.async_get(hass).async_get(fire_media).config_entry_id
    )
    hass.config_entries.async_update_entry(fire_entry, data={"host": "192.0.2.5", "port": 5555})
    manager.create_device(
        hass_admin_user,
        living,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": fire_media},
    )
    manager.update_room(
        hass_admin_user,
        living,
        {
            "actions": [
                {
                    "id": "movie",
                    "name": "Movie night",
                    "icon": "mdi:movie-open",
                    "steps": [
                        {"type": "command", "device_id": tv["id"], "command": "power"},
                        {"type": "command", "device_id": bar["id"], "command": "power"},
                    ],
                }
            ]
        },
    )
    # The room's lights, found by area, and two entities added by hand.
    add_light(hass, living, "Ceiling", "on", attrs={"brightness": 153})
    add_light(hass, living, "Floor lamp", on_device=True)
    add_light(hass, living, "TV backlight", "on", attrs={"brightness": 51})
    # Its plugs: two with a media name, which show, and one offered in the setup.
    add_light(hass, living, "TV plug", "on", domain="switch")
    add_light(hass, living, "Firestick plug", "off", domain="switch")
    add_light(hass, living, "Heater plug", "off", domain="switch")
    hass.states.async_set("fan.living_room", "on", {"friendly_name": "Ceiling fan"})
    hass.states.async_set("scene.movie_lights", "unknown", {"friendly_name": "Movie lights"})
    manager.update_room(
        hass_admin_user, living, {"entities": ["fan.living_room", "scene.movie_lights"]}
    )
    data = {
        "overview_admin": manager.overview(hass_admin_user),
        "room_admin": manager.room_view(hass_admin_user, living),
        "room_user": manager.room_view(hass_read_only_user, living),
        "transmitters": [
            {
                "entity_id": "remote.living_room",
                "kind": "broadlink",
                "role": "emitter",
                "area_id": living,
                "area_name": "Living Room",
                "name": "Living Room Broadlink",
            },
            {
                "entity_id": "infrared.living_room_blaster",
                "kind": "infrared",
                "role": "emitter",
                "area_id": living,
                "area_name": "Living Room",
                "name": "Presence node IR blaster",
            },
            {
                "entity_id": "infrared.living_room_receiver",
                "kind": "infrared",
                "role": "receiver",
                "area_id": living,
                "area_name": "Living Room",
                "name": "Presence node IR receiver",
            },
        ],
        "library": await manager.library.async_search("samsung", "tv"),
    }
    # Room guesses (stage 3): Bermuda puts the phone in the living room, then
    # loses it and only an unrelated motion sensor is left.
    hass.states.async_set(
        "sensor.phone_area", "Living Room", {"area_id": living, "current_mac": "aa"}
    )
    manager.set_user(hass_admin_user, {"area_entity": "sensor.phone_area"})
    data["guess_high"] = manager.guess_room(hass_admin_user)
    hass.states.async_set("sensor.phone_area", "unknown", {"area_id": None, "current_mac": "aa"})
    data["guess_low"] = manager.guess_room(hass_admin_user)
    manager.set_user(hass_admin_user, {"area_entity": None})
    data["identify"] = await manager.library.async_identify(
        [
            code_from_identity(flipper_identity("Samsung32", "07 00 00 00", "02 00 00 00")),
            code_from_identity(flipper_identity("Samsung32", "07 00 00 00", "07 00 00 00")),
        ],
        None,
        "tv",
    )
    if os.environ.get("UPDATE_CARD_FIXTURES"):
        FIXTURES.mkdir(parents=True, exist_ok=True)
        for name, value in data.items():
            (FIXTURES / f"{name}.json").write_text(
                json.dumps(value, indent=1, sort_keys=True) + "\n"
            )
        return
    for name in ("overview_admin", "room_admin", "room_user", "guess_high", "guess_low"):
        committed = json.loads((FIXTURES / f"{name}.json").read_text())
        assert _shape(committed) == _shape(data[name]), (
            f"{name}.json is stale: run with UPDATE_CARD_FIXTURES=1"
        )
