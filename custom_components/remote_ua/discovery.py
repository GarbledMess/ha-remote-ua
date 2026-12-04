"""Find what is already set up in Home Assistant.

- Broadlink: the commands already learned with ``remote.learn_command``,
  read (never written) from the Broadlink integration's own code store,
  ``.storage/broadlink_remote_<unique id>_codes``: ``{device: {command: code}}``.
"""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.storage import Store

from .device_types import DEVICE_TYPES

_LOGGER = logging.getLogger(__name__)

#: The Broadlink integration's code store version (homeassistant/components/broadlink/remote.py).
BROADLINK_CODE_STORAGE_VERSION = 1

_TYPE_WORDS = {
    "tv": "tv",
    "telly": "tv",
    "television": "tv",
    "soundbar": "soundbar",
    "sound_bar": "soundbar",
    "speaker": "soundbar",
    "amp": "av_receiver",
    "receiver": "av_receiver",
    "avr": "av_receiver",
    "projector": "projector",
    "fan": "fan",
    "firestick": "streamer",
    "fire_tv": "streamer",
    "roku": "streamer",
    "apple_tv": "streamer",
    "streamer": "streamer",
}


def entity_area(hass: HomeAssistant, entity_id: str) -> str | None:
    """Return an entity's area, or its device's."""
    entry = er.async_get(hass).async_get(entity_id)
    if entry is None:
        return None
    if entry.area_id:
        return entry.area_id
    if entry.device_id and (device := dr.async_get(hass).async_get(entry.device_id)):
        return device.area_id
    return None


def type_from_name(name: str) -> str:
    """Guess a device type from a Broadlink device name such as ``tv``."""
    key = name.strip().lower().replace(" ", "_").replace("-", "_")
    if key in DEVICE_TYPES:
        return key
    if key in _TYPE_WORDS:
        return _TYPE_WORDS[key]
    for word, kind in _TYPE_WORDS.items():
        if word in key:
            return kind
    return "generic"


def pretty_name(name: str) -> str:
    """``tv`` -> ``TV``, ``living_room_fan`` -> ``Living room fan``."""
    if name.strip().lower() in ("tv", "avr"):
        return name.strip().upper()
    text = name.replace("_", " ").strip()
    return text[:1].upper() + text[1:]


async def async_broadlink_learned(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Every Broadlink device name with learned commands, per Broadlink remote."""
    out: list[dict[str, Any]] = []
    for entry in er.async_get(hass).entities.values():
        if entry.domain != "remote" or entry.platform != "broadlink" or entry.disabled:
            continue
        store: Store[dict[str, Any]] = Store(
            hass, BROADLINK_CODE_STORAGE_VERSION, f"broadlink_remote_{entry.unique_id}_codes"
        )
        try:
            data = await store.async_load() or {}
        except Exception:
            _LOGGER.debug("Could not read Broadlink codes for %s", entry.entity_id, exc_info=True)
            continue
        for device, commands in data.items():
            if not isinstance(commands, dict) or not commands:
                continue
            out.append(
                {
                    "remote_entity": entry.entity_id,
                    "broadlink_device": str(device),
                    "commands": sorted(str(c) for c in commands),
                    "area_id": entity_area(hass, entry.entity_id),
                }
            )
    return out
