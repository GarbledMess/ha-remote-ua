"""Room detection: guess which room a user is in, with a confidence.

Signals, strongest first:

1. Bermuda: the area of the user's phone, from the Bermuda "Area" sensor on
   the same device as one of their person's trackers (it carries ``area_id``).
2. Presence sensors: occupancy, presence and motion binary sensors per area.
   They say whether a room has someone in it, not who.
3. UniFi: the access point the phone is connected to (``ap_mac`` on the UniFi
   client tracker), mapped to the area of that access point's HA device.

Recent remote use is deliberately not a signal.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)

from .const import HOLD_GUESS_AFTER, HOLD_GUESS_ON_OPEN, HOLD_STICKY

PRESENCE_CLASSES = ("occupancy", "presence", "motion")
#: Sensors whose "off" really means nobody is there. Motion goes off while
#: someone sits still on the sofa, so it only ever adds confidence.
EMPTY_CLASSES = ("occupancy", "presence")

#: A guess at or above this is applied; below it the card keeps the last room
#: and shows the room picker prominently.
CONFIDENT = 0.5


@dataclass(slots=True)
class Signals:
    """Raw signals for one user."""

    bermuda: str | None = None
    bermuda_entity: str | None = None
    unifi: str | None = None
    unifi_entity: str | None = None
    occupied: set[str] = field(default_factory=set)
    sensed: set[str] = field(default_factory=set)
    trackers: list[str] = field(default_factory=list)


def _entity_area(hass: HomeAssistant, entity_id: str) -> str | None:
    ent_reg = er.async_get(hass)
    entry = ent_reg.async_get(entity_id)
    if entry is None:
        return None
    if entry.area_id:
        return entry.area_id
    if entry.device_id and (device := dr.async_get(hass).async_get(entry.device_id)):
        return device.area_id
    return None


def area_from_state(hass: HomeAssistant, state: State | None) -> str | None:
    """Return an area id from a state's ``area_id`` attribute, or its value as an area name."""
    if state is None:
        return None
    area_reg = ar.async_get(hass)
    area_id = state.attributes.get("area_id")
    if area_id and area_reg.async_get_area(str(area_id)):
        return str(area_id)
    if state.state and (area := area_reg.async_get_area_by_name(state.state)):
        return area.id
    return None


def person_trackers(hass: HomeAssistant, user_id: str) -> list[str]:
    """Return the device trackers of the person linked to an HA user."""
    trackers: list[str] = []
    for state in hass.states.async_all("person"):
        if state.attributes.get("user_id") == user_id:
            for tracker in state.attributes.get("device_trackers") or []:
                if str(tracker) not in trackers:
                    trackers.append(str(tracker))
    return trackers


def bermuda_area_sensors(hass: HomeAssistant) -> list[str]:
    """Every Bermuda "Area" sensor (one per tracked phone, tag or watch).

    Bermuda's Area sensor carries ``area_id`` and ``current_mac``; its Floor
    sensor carries them too, so that one (unique id ending ``_floor``) is left out.
    """
    ent_reg = er.async_get(hass)
    out: list[str] = []
    for state in hass.states.async_all("sensor"):
        if "area_id" not in state.attributes or "current_mac" not in state.attributes:
            continue
        entry = ent_reg.async_get(state.entity_id)
        if entry is not None and str(entry.unique_id).endswith("_floor"):
            continue
        if entry is None and state.entity_id.endswith("_floor"):
            continue
        out.append(state.entity_id)
    return sorted(out)


def _norm(text: str | None) -> str:
    return "".join(ch for ch in (text or "").casefold() if ch.isalnum())


def _device_names(hass: HomeAssistant, entity_id: str) -> set[str]:
    """Normalised names of an entity's HA device (and the entity itself)."""
    names: set[str] = set()
    entry = er.async_get(hass).async_get(entity_id)
    if entry is not None and entry.device_id:
        device = dr.async_get(hass).async_get(entry.device_id)
        if device is not None:
            names.update(_norm(n) for n in (device.name_by_user, device.name) if n)
    state = hass.states.get(entity_id)
    if state is not None:
        names.add(_norm(str(state.attributes.get("friendly_name") or "")))
    names.discard("")
    return names


def _phone_values(hass: HomeAssistant, device_id: str) -> set[str]:
    """Every attribute value on a phone's HA device, normalised.

    The companion app's BLE Transmitter sensor carries the iBeacon UUID the
    phone broadcasts; Bermuda names that beacon ``<uuid>_<major>_<minor>``.
    """
    values: set[str] = set()
    for entry in er.async_entries_for_device(er.async_get(hass), device_id):
        state = hass.states.get(entry.entity_id)
        if state is None:
            continue
        for value in (state.state, *state.attributes.values()):
            if isinstance(value, str) and len(value) >= 32:
                values.add(value.replace("-", "").casefold())
    return values


def _bermuda_area_entity(hass: HomeAssistant, tracker: str, sensors: list[str]) -> str | None:
    """Find the Bermuda Area sensor for one of a person's trackers.

    Links tried, strongest first:

    1. Same HA device: the tracker is Bermuda's own, or a Private BLE Device
       tracker (Bermuda's entities join the Private BLE Device's device).
    2. iBeacon: the phone's companion app broadcasts an iBeacon UUID (its BLE
       Transmitter sensor); Bermuda's Area sensor for that beacon has a unique
       id starting with the same UUID.
    3. Name: exactly one Bermuda device named like the phone's device.
    """
    ent_reg = er.async_get(hass)
    entry = ent_reg.async_get(tracker)
    device_id = entry.device_id if entry is not None else None
    if device_id:
        for sensor in sensors:
            other = ent_reg.async_get(sensor)
            if other is not None and other.device_id == device_id:
                return sensor
        values = _phone_values(hass, device_id)
        for sensor in sensors:
            other = ent_reg.async_get(sensor)
            uid = str(other.unique_id).casefold() if other is not None else ""
            if uid.split("_", 1)[0] in values:
                return sensor
    phone = _device_names(hass, tracker)
    if not phone:
        return None
    matches = []
    for sensor in sensors:
        names = {n.removesuffix("area") or n for n in _device_names(hass, sensor)}
        if names & phone:
            matches.append(sensor)
    return matches[0] if len(matches) == 1 else None


def _unifi_area(hass: HomeAssistant, tracker: str) -> str | None:
    entry = er.async_get(hass).async_get(tracker)
    if entry is None or entry.platform != "unifi":
        return None
    state = hass.states.get(tracker)
    ap_mac = state.attributes.get("ap_mac") if state else None
    if not ap_mac:
        return None
    device = dr.async_get(hass).async_get_device(
        connections={(dr.CONNECTION_NETWORK_MAC, dr.format_mac(str(ap_mac)))}
    )
    return device.area_id if device else None


def gather(hass: HomeAssistant, user_id: str, settings: dict[str, Any]) -> Signals:
    """Collect every signal for one user."""
    sig = Signals()
    sig.trackers = list(settings.get("trackers") or person_trackers(hass, user_id))
    area_entity = settings.get("area_entity")
    if not area_entity:
        sensors = bermuda_area_sensors(hass)
        for tracker in sig.trackers:
            if area_entity := _bermuda_area_entity(hass, tracker, sensors):
                break
    if area_entity:
        sig.bermuda_entity = area_entity
        sig.bermuda = area_from_state(hass, hass.states.get(area_entity))
    for tracker in sig.trackers:
        if area := _unifi_area(hass, tracker):
            sig.unifi, sig.unifi_entity = area, tracker
            break
    ent_reg = er.async_get(hass)
    for state in hass.states.async_all("binary_sensor"):
        entry = ent_reg.async_get(state.entity_id)
        device_class = state.attributes.get("device_class") or (
            entry and (entry.device_class or entry.original_device_class)
        )
        if device_class not in PRESENCE_CLASSES:
            continue
        area = _entity_area(hass, state.entity_id)
        if area is None:
            continue
        if device_class in EMPTY_CLASSES:
            sig.sensed.add(area)
        if state.state == STATE_ON:
            sig.occupied.add(area)
    return sig


def combine(sig: Signals, rooms: set[str]) -> dict[str, Any]:
    """Turn signals into one guess with a confidence from 0 to 1.

    ``rooms`` are the areas with a remote set up; presence alone only picks
    among those.
    """
    reasons: list[str] = []
    area: str | None = None
    score = 0.0
    if sig.bermuda:
        area, score = sig.bermuda, 0.7
        reasons.append("bermuda")
        if area in sig.occupied:
            score += 0.2
            reasons.append("presence")
        elif area in sig.sensed:
            # Bermuda places the phone, which beats an occupancy sensor that
            # missed someone; it lowers confidence without overruling it.
            score -= 0.15
            reasons.append("presence_empty")
        if sig.unifi:
            score += 0.1 if sig.unifi == area else -0.1
            reasons.append("unifi" if sig.unifi == area else "unifi_other")
    elif sig.unifi:
        area, score = sig.unifi, 0.4
        reasons.append("unifi")
        if area in sig.occupied:
            score += 0.2
            reasons.append("presence")
        elif area in sig.sensed:
            score -= 0.2
            reasons.append("presence_empty")
    else:
        occupied_rooms = sig.occupied & rooms
        if len(occupied_rooms) == 1:
            area, score = next(iter(occupied_rooms)), 0.5
            reasons.append("only_occupied")
        elif occupied_rooms:
            reasons.append("several_occupied")
    score = round(max(0.0, min(1.0, score)), 2)
    level = "high" if score >= 0.7 else "medium" if score >= CONFIDENT else "low"
    return {"area_id": area, "confidence": score, "level": level, "reasons": reasons}


def decide(settings: dict[str, Any], guess: dict[str, Any], now: float) -> dict[str, Any]:
    """Apply the user's hold setting to a guess.

    - sticky: a guess only fills in when the user has never picked a room.
    - guess_on_open: every open (and every return to the app) re-guesses.
    - guess_after: a manual pick holds for ``hold_minutes``, then re-guesses.

    A guess that is allowed but not confident keeps the last room and asks
    for the room picker to be shown prominently.
    """
    hold = settings.get("hold") or HOLD_GUESS_ON_OPEN
    last = settings.get("last_room")
    picked_at = settings.get("picked_at")
    if hold == HOLD_STICKY:
        may_guess = picked_at is None
    elif hold == HOLD_GUESS_AFTER:
        minutes = float(settings.get("hold_minutes") or 10)
        may_guess = picked_at is None or now - float(picked_at) >= minutes * 60
    else:
        may_guess = True
    confident = guess.get("area_id") is not None and guess["confidence"] >= CONFIDENT
    if may_guess and confident:
        return {"area_id": guess["area_id"], "applied": True, "prominent": False}
    return {"area_id": last, "applied": False, "prominent": may_guess and not confident}
