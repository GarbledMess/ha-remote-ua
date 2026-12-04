"""Room detection: Bermuda, presence sensors, UniFi, and the hold setting."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.manager import RemoteManager
from custom_components.remote_ua.presence import Signals, combine, decide


def test_combine_scores() -> None:
    """Bermuda leads; presence and UniFi raise or lower the confidence."""
    rooms = {"living", "bedroom"}
    assert combine(Signals(bermuda="living", occupied={"living"}, sensed={"living"}), rooms) == {
        "area_id": "living",
        "confidence": 0.9,
        "level": "high",
        "reasons": ["bermuda", "presence"],
    }
    empty = combine(Signals(bermuda="living", sensed={"living"}), rooms)
    assert (empty["confidence"], empty["level"]) == (0.55, "medium"), (
        "an occupancy sensor saying empty lowers Bermuda's guess but does not overrule it"
    )
    unifi = combine(Signals(unifi="bedroom", occupied={"bedroom"}, sensed={"bedroom"}), rooms)
    assert (unifi["area_id"], unifi["level"]) == ("bedroom", "medium")
    assert combine(Signals(unifi="bedroom"), rooms)["level"] == "low", "UniFi alone is coarse"
    only = combine(Signals(occupied={"living", "hall"}), rooms)
    assert (only["area_id"], only["reasons"]) == ("living", ["only_occupied"])
    several = combine(Signals(occupied={"living", "bedroom"}), rooms)
    assert several["area_id"] is None and several["level"] == "low"


HIGH = {"area_id": "living", "confidence": 0.9}
LOW = {"area_id": "living", "confidence": 0.4}


@pytest.mark.parametrize(
    ("settings", "guess", "expected"),
    [
        # Guess on open: a confident guess always wins.
        (
            {"hold": "guess_on_open", "last_room": "bed", "picked_at": 100},
            HIGH,
            ("living", True, False),
        ),
        # Not confident: keep the last room, show the picker prominently.
        ({"hold": "guess_on_open", "last_room": "bed"}, LOW, ("bed", False, True)),
        # Sticky: a manual pick holds for good.
        ({"hold": "sticky", "last_room": "bed", "picked_at": 100}, HIGH, ("bed", False, False)),
        ({"hold": "sticky", "last_room": None, "picked_at": None}, HIGH, ("living", True, False)),
        # Guess after N minutes: holds for N minutes after a pick, then guesses.
        (
            {
                "hold": "guess_after",
                "hold_minutes": 10,
                "last_room": "bed",
                "picked_at": 1000 - 300,
            },
            HIGH,
            ("bed", False, False),
        ),
        (
            {
                "hold": "guess_after",
                "hold_minutes": 10,
                "last_room": "bed",
                "picked_at": 1000 - 601,
            },
            HIGH,
            ("living", True, False),
        ),
    ],
)
def test_hold(settings: dict[str, Any], guess: dict[str, Any], expected: tuple[Any, ...]) -> None:
    """The hold setting decides when a guess may replace a pick."""
    result = decide(settings, guess, 1000)
    assert (result["area_id"], result["applied"], result["prominent"]) == expected


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


def _device(
    hass: HomeAssistant, domain: str, name: str, **kwargs: Any
) -> tuple[MockConfigEntry, str]:
    entry = MockConfigEntry(domain=domain)
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={(domain, name)}, name=name, **kwargs
    )
    return entry, device.id


async def test_guess_from_bermuda_presence_and_unifi(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, hass_ws_client
) -> None:
    """The caller's person trackers lead to Bermuda's area sensor and UniFi's access point."""
    area_reg = ar.async_get(hass)
    living = area_reg.async_create("Living Room").id
    bedroom = area_reg.async_create("Bedroom").id
    ent_reg = er.async_get(hass)
    manager.create_device(
        hass_admin_user, living, {"name": "TV", "type": "tv", "transmitter": "remote.x"}
    )

    # Bermuda: a tracker and an Area sensor on the phone's Bermuda device.
    entry, phone = _device(hass, "bermuda", "phone")
    tracker = ent_reg.async_get_or_create(
        "device_tracker", "bermuda", "phone-tracker", device_id=phone, config_entry=entry
    ).entity_id
    area_sensor = ent_reg.async_get_or_create(
        "sensor", "bermuda", "phone-area", device_id=phone, config_entry=entry
    ).entity_id
    hass.states.async_set(tracker, "home")
    hass.states.async_set(
        area_sensor,
        "Living Room",
        {"area_id": living, "area_name": "Living Room", "current_mac": "x"},
    )
    # UniFi: the phone's client tracker names an access point in the bedroom.
    entry, ap = _device(
        hass, "unifi", "ap", connections={(dr.CONNECTION_NETWORK_MAC, "aa:bb:cc:dd:ee:ff")}
    )
    dr.async_get(hass).async_update_device(ap, area_id=bedroom)
    unifi = ent_reg.async_get_or_create("device_tracker", "unifi", "phone-wifi").entity_id
    hass.states.async_set(unifi, "home", {"ap_mac": "AA:BB:CC:DD:EE:FF"})
    # A motion sensor in the living room.
    motion = ent_reg.async_get_or_create("binary_sensor", "demo", "lr-motion").entity_id
    ent_reg.async_update_entity(motion, area_id=living)
    hass.states.async_set(motion, "on", {"device_class": "motion"})
    hass.states.async_set(
        "person.jack", "home", {"user_id": hass_admin_user.id, "device_trackers": [tracker, unifi]}
    )

    client = await hass_ws_client(hass)
    res = await ws(client, type="remote_ua/guess")
    assert res["success"], res
    out = res["result"]
    assert (out["area_id"], out["applied"], out["prominent"]) == (living, True, False)
    assert out["guess"]["reasons"] == ["bermuda", "presence", "unifi_other"]
    assert out["guess"]["confidence"] == 0.8
    assert out["signals"]["bermuda_entity"] == area_sensor
    assert out["signals"]["unifi"] == bedroom
    assert out["area_sensors"] == [area_sensor]
    assert manager.storage.user(hass_admin_user.id)["last_room"] == living

    # The phone loses Bermuda; UniFi alone is not enough, so the last room stays.
    hass.states.async_set(area_sensor, "unknown", {"area_id": None, "current_mac": "x"})
    hass.states.async_set(motion, "off", {"device_class": "motion"})
    out = (await ws(client, type="remote_ua/guess"))["result"]
    assert (out["area_id"], out["applied"], out["prominent"]) == (living, False, True)

    # A manual pick with a sticky hold is never replaced.
    hass.states.async_set(area_sensor, "Bedroom", {"area_id": bedroom, "current_mac": "x"})
    res = await ws(
        client, type="remote_ua/user/update", hold="sticky", last_room=living, manual=True
    )
    assert res["success"], res
    out = (await ws(client, type="remote_ua/guess"))["result"]
    assert (out["area_id"], out["applied"]) == (living, False)


async def _phone_with_app(hass: HomeAssistant, person_user_id: str) -> tuple[str, str]:
    """A companion-app phone (mobile_app tracker) linked to a person."""
    ent_reg = er.async_get(hass)
    entry, phone = _device(hass, "mobile_app", "pixel")
    tracker = ent_reg.async_get_or_create(
        "device_tracker", "mobile_app", "pixel-tracker", device_id=phone, config_entry=entry
    ).entity_id
    hass.states.async_set(tracker, "home")
    hass.states.async_set(
        "person.jack", "home", {"user_id": person_user_id, "device_trackers": [tracker]}
    )
    return entry.entry_id, phone


def _bermuda_sensor(hass: HomeAssistant, unique_id: str, area: str, device_id: str | None = None):
    ent_reg = er.async_get(hass)
    if device_id is None:
        _entry, device_id = _device(hass, "bermuda", unique_id)
    sensor = ent_reg.async_get_or_create(
        "sensor", "bermuda", unique_id, device_id=device_id
    ).entity_id
    floor = ent_reg.async_get_or_create(
        "sensor", "bermuda", f"{unique_id}_floor", device_id=device_id
    ).entity_id
    attrs = {"area_id": area, "area_name": area, "current_mac": "x", "floor_id": None}
    hass.states.async_set(sensor, area, attrs)
    hass.states.async_set(floor, "Ground", attrs)
    return sensor


async def test_bermuda_ibeacon_from_companion_app(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, hass_ws_client
) -> None:
    """Person -> companion app phone -> its iBeacon UUID -> Bermuda's Area sensor.

    A motion sensor that has gone off (someone sitting still) does not make
    the guess unsure.
    """
    ent_reg = er.async_get(hass)
    bedroom = ar.async_get(hass).async_create("Jack's Room").id
    _, phone = await _phone_with_app(hass, hass_admin_user.id)
    uuid = "0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0"
    ble = ent_reg.async_get_or_create(
        "sensor", "mobile_app", "pixel-ble", device_id=phone
    ).entity_id
    hass.states.async_set(ble, "Transmitting", {"id": uuid, "Major": "100", "Minor": "1"})
    # Another person's beacon, and a tag, also tracked by Bermuda.
    _bermuda_sensor(hass, "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa_1_1", "kitchen")
    _bermuda_sensor(hass, "C0:FF:EE:00:11:22", "kitchen")
    mine = _bermuda_sensor(hass, f"{uuid.replace('-', '')}_100_1", bedroom)
    motion = ent_reg.async_get_or_create("binary_sensor", "demo", "room-motion").entity_id
    ent_reg.async_update_entity(motion, area_id=bedroom)
    hass.states.async_set(motion, "off", {"device_class": "motion"})

    client = await hass_ws_client(hass)
    out = (await ws(client, type="remote_ua/guess"))["result"]
    assert out["signals"]["bermuda_entity"] == mine
    assert (out["area_id"], out["applied"], out["prominent"]) == (bedroom, True, False)
    assert mine in out["area_sensors"]
    assert not any(s.endswith("_floor") for s in out["area_sensors"]), "Floor sensors are not rooms"


async def test_bermuda_private_ble_device(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, hass_ws_client
) -> None:
    """A Private BLE Device tracker on the person: Bermuda's sensor is on the same device."""
    ent_reg = er.async_get(hass)
    room = ar.async_get(hass).async_create("Office").id
    entry, pble = _device(hass, "private_ble_device", "irk")
    tracker = ent_reg.async_get_or_create(
        "device_tracker", "private_ble_device", "irk-tracker", device_id=pble, config_entry=entry
    ).entity_id
    hass.states.async_set(tracker, "home")
    hass.states.async_set(
        "person.jack", "home", {"user_id": hass_admin_user.id, "device_trackers": [tracker]}
    )
    mine = _bermuda_sensor(hass, "0123456789abcdef0123456789abcdef", room, device_id=pble)
    client = await hass_ws_client(hass)
    out = (await ws(client, type="remote_ua/guess"))["result"]
    assert out["signals"]["bermuda_entity"] == mine
    assert out["area_id"] == room


async def test_bermuda_by_device_name(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, hass_ws_client
) -> None:
    """No registry link: exactly one Bermuda device named like the phone."""
    room = ar.async_get(hass).async_create("Office").id
    _, phone = await _phone_with_app(hass, hass_admin_user.id)
    dr.async_get(hass).async_update_device(phone, name_by_user="Jack's Pixel")
    _, bdev = _device(hass, "bermuda", "named")
    dr.async_get(hass).async_update_device(bdev, name_by_user="Jack's Pixel")
    mine = _bermuda_sensor(hass, "D0:FF:EE:00:11:22", room, device_id=bdev)
    client = await hass_ws_client(hass)
    out = (await ws(client, type="remote_ua/guess"))["result"]
    assert out["signals"]["bermuda_entity"] == mine
