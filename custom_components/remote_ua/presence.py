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
    for state in hass.states.async_all("person"):
        if state.attributes.get("user_id") == user_id:
            return [str(t) for t in state.attributes.get("device_trackers") or []]
    return []


def _bermuda_area_entity(hass: HomeAssistant, tracker: str) -> str | None:
    """Return the Bermuda area sensor on the same device as a tracker."""
    ent_reg = er.async_get(hass)
    entry = ent_reg.async_get(tracker)
    if entry is None or entry.platform != "bermuda" or not entry.device_id:
        return None
    for other in er.async_entries_for_device(ent_reg, entry.device_id):
        if other.domain != "sensor" or other.platform != "bermuda":
            continue
        state = hass.states.get(other.entity_id)
        if state is not None and "area_id" in state.attributes:
            return other.entity_id
    return None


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
        for tracker in sig.trackers:
            if area_entity := _bermuda_area_entity(hass, tracker):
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
            score -= 0.3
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
