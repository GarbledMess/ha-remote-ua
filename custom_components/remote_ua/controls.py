"""Home Assistant entities on the remote: the room's lights and plugs, and any added by hand.

Lights and plugs are found from the area registry (an entity's own area, else its
device's area), so nothing is tied to entity ids. Anything else is added in
the room setup and acted on by domain.
"""

from __future__ import annotations

import re
from typing import Any, Final

from homeassistant.const import ATTR_ENTITY_ID, STATE_ON
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er

from .const import DOMAIN

#: The room lights control, as an entity-like id in calls from the card.
LIGHTS: Final = "lights"

#: Words in a plug's name that say it powers something you watch or listen to.
#: Matched as whole words, so "TV" is found in "TV plug" but not in "CCTV".
MEDIA_WORDS: Final = (
    "amp",
    "amplifier",
    "apple ?tv",
    "audio",
    "av",
    "blu[ -]?ray",
    "chromecast",
    "cinema",
    "console",
    "dvd",
    "dvr",
    "entertainment",
    "fire ?stick",
    "fire ?tv",
    "freesat",
    "freeview",
    "games? console",
    "gaming",
    "google ?tv",
    "hdmi",
    "hi-?fi",
    "htpc",
    "kodi",
    "media",
    "nintendo",
    "nvidia shield",
    "play ?station",
    "projector",
    "ps[345]",
    "receiver",
    "record player",
    "roku",
    "set[ -]?top",
    "sonos",
    "sound ?bar",
    "speaker",
    "stereo",
    "streamer",
    "streaming",
    "sub ?woofer",
    "television",
    "telly",
    "turntable",
    "tv",
    "vcr",
    "video",
    "x ?box",
)
_MEDIA_NAME: Final = re.compile(rf"(?<![a-z])(?:{'|'.join(MEDIA_WORDS)})s?(?![a-z])")
#: Where a word starts inside a run-together name ("LoungeTV", "TVPlug").
_WORD_START: Final = re.compile(r"(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])")

#: Domains where a press toggles the entity.
TOGGLE_DOMAINS: Final = frozenset(
    {
        "automation",
        "climate",
        "fan",
        "humidifier",
        "input_boolean",
        "light",
        "media_player",
        "siren",
        "switch",
        "water_heater",
    }
)
#: Domains where a press runs the entity (it has no on/off state of its own).
PRESS_SERVICES: Final = {
    "button": "button.press",
    "input_button": "input_button.press",
    "scene": "scene.turn_on",
    "script": "script.turn_on",
}
#: Domains that can be added as a control (the rest only show their state).
ACTIONABLE: Final = TOGGLE_DOMAINS | set(PRESS_SERVICES) | {"cover", "lock", "valve"}

DOMAIN_ICONS: Final = {
    "automation": "mdi:robot",
    "binary_sensor": "mdi:checkbox-blank-circle-outline",
    "button": "mdi:gesture-tap-button",
    "climate": "mdi:thermostat",
    "cover": "mdi:window-shutter",
    "fan": "mdi:fan",
    "humidifier": "mdi:air-humidifier",
    "input_boolean": "mdi:toggle-switch-outline",
    "input_button": "mdi:gesture-tap-button",
    "light": "mdi:lightbulb",
    "lock": "mdi:lock",
    "media_player": "mdi:cast",
    "scene": "mdi:palette",
    "script": "mdi:script-text",
    "sensor": "mdi:eye",
    "siren": "mdi:bullhorn",
    "switch": "mdi:toggle-switch-variant",
    "valve": "mdi:valve",
    "water_heater": "mdi:thermometer",
}


def entity_area(entry: er.RegistryEntry, dev_reg: dr.DeviceRegistry) -> str | None:
    """Return an entity's area: its own, else its device's."""
    if entry.area_id:
        return entry.area_id
    if entry.device_id and (device := dev_reg.async_get(entry.device_id)):
        return device.area_id
    return None


def area_entities(hass: HomeAssistant, area_id: str, domain: str) -> list[str]:
    """Entities in an area, as Home Assistant's own area targeting finds them.

    Hidden and disabled ones are left out, and so is a group whose members are
    all here already, so the count of lights that are on is real.
    """
    dev_reg = dr.async_get(hass)
    found = [
        entry.entity_id
        for entry in er.async_get(hass).entities.values()
        if entry.domain == domain
        and not entry.disabled
        and not entry.hidden
        and entry.platform != DOMAIN
        and entity_area(entry, dev_reg) == area_id
    ]
    here = set(found)
    out = []
    for entity_id in sorted(found):
        state = hass.states.get(entity_id)
        members = state.attributes.get(ATTR_ENTITY_ID) if state else None
        if isinstance(members, list) and members and set(members) <= here:
            continue
        out.append(entity_id)
    return out


def room_lights(hass: HomeAssistant, room: dict[str, Any], area_id: str) -> dict[str, Any]:
    """Return the room's lights: what was found, and what the remote drives."""
    setting = room.get("lights") or {}
    found = area_entities(hass, area_id, "light")
    exclude = set(setting.get("exclude", []))
    return {
        "enabled": setting.get("enabled", True),
        "found": found,
        "entity_ids": [e for e in found if e not in exclude],
    }


def is_media_name(name: str, area_name: str = "") -> bool:
    """Whether a plug's name says it powers media equipment.

    The room's own name is ignored: in a "Media room", every plug has it.
    """
    if area_name:
        name = re.sub(re.escape(area_name), " ", name, flags=re.IGNORECASE)
    return any(_MEDIA_NAME.search(n.lower()) for n in (name, _WORD_START.sub(" ", name)))


def area_plugs(hass: HomeAssistant, area_id: str) -> list[str]:
    """Switches in an area that could be plugs.

    Many plugs don't say they are outlets, so every switch counts, except
    settings (a plug's child lock) and features of a media player or remote.
    """
    ent_reg = er.async_get(hass)
    out = []
    for entity_id in area_entities(hass, area_id, "switch"):
        entry = ent_reg.async_get(entity_id)
        if entry is None or entry.entity_category is not None:
            continue
        if entry.device_id and any(
            e.domain in ("media_player", "remote")
            for e in er.async_entries_for_device(ent_reg, entry.device_id)
        ):
            continue
        out.append(entity_id)
    return out


def room_plugs(
    hass: HomeAssistant, room: dict[str, Any], area_id: str, area_name: str
) -> dict[str, Any]:
    """Return the room's plugs: what was found, and what the remote shows.

    Plugs with a media name show unless hidden; the rest show once added. One
    that is already an entity control stays there and isn't repeated.
    """
    setting = room.get("plugs") or {}
    show, hide = set(setting.get("show", [])), set(setting.get("hide", []))
    controls = set(room.get("entities", []))
    found = [e for e in area_plugs(hass, area_id) if e not in controls]
    suggested = {e for e in found if is_media_name(_name(hass, e), area_name)}
    return {
        "enabled": setting.get("enabled", True),
        "found": found,
        "suggested": suggested,
        "entity_ids": [e for e in found if e not in hide and (e in suggested or e in show)],
    }


def _name(hass: HomeAssistant, entity_id: str) -> str:
    state = hass.states.get(entity_id)
    if state is not None:
        return str(state.attributes.get("friendly_name") or state.name)
    entry = er.async_get(hass).async_get(entity_id)
    if entry is not None:
        return entry.name or entry.original_name or entity_id
    return entity_id


def control_view(hass: HomeAssistant, entity_id: str) -> dict[str, Any]:
    """How the card shows an entity added to a room."""
    domain = entity_id.split(".", 1)[0]
    entry = er.async_get(hass).async_get(entity_id)
    return {
        "entity_id": entity_id,
        "name": _name(hass, entity_id),
        "domain": domain,
        "icon": (entry.icon or entry.original_icon if entry else None)
        or DOMAIN_ICONS.get(domain, "mdi:shape"),
        "actionable": domain in ACTIONABLE,
    }


async def async_act(
    hass: HomeAssistant,
    entity_ids: list[str],
    action: str,
    value: int | None,
    context: Context | None,
    *,
    group: bool = False,
) -> None:
    """Press, toggle or dim an entity, or a group of entities acting as one."""
    if not entity_ids:
        raise HomeAssistantError("Nothing to control")
    domain = entity_ids[0].split(".", 1)[0]
    states = [hass.states.get(e) for e in entity_ids]
    any_on = any(s is not None and s.state == STATE_ON for s in states)
    target = {ATTR_ENTITY_ID: entity_ids}
    if action == "brightness":
        if domain != "light" or value is None:
            raise HomeAssistantError("Only lights have a brightness")
        if value <= 0:
            await hass.services.async_call("light", "turn_off", target, True, context)
        else:
            await hass.services.async_call(
                "light", "turn_on", target | {"brightness_pct": value}, True, context
            )
        return
    if action in ("turn_on", "turn_off"):
        if domain != "switch":
            raise HomeAssistantError("Only plugs are turned on or off by name")
        await hass.services.async_call(domain, action, target, True, context)
        return
    if action != "press":
        raise HomeAssistantError(f"Unknown action {action}")
    if group:
        # A group: anything on turns everything off, else everything on.
        service = "turn_off" if any_on else "turn_on"
        await hass.services.async_call(domain, service, target, True, context)
        return
    entity_id = entity_ids[0]
    state = states[0]
    if domain in PRESS_SERVICES:
        svc_domain, service = PRESS_SERVICES[domain].split(".")
        await hass.services.async_call(svc_domain, service, target, True, context)
    elif domain in TOGGLE_DOMAINS:
        await hass.services.async_call("homeassistant", "toggle", target, True, context)
    elif domain in ("cover", "valve"):
        await hass.services.async_call(domain, "toggle", target, True, context)
    elif domain == "lock":
        service = "unlock" if state is not None and state.state == "locked" else "lock"
        await hass.services.async_call("lock", service, target, True, context)
    else:
        raise HomeAssistantError(f"{entity_id} has nothing to press")
