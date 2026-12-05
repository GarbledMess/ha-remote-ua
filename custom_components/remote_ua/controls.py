"""Home Assistant entities on the remote: the room's lights, and any entity added by hand.

Lights are found from the area registry (an entity's own area, else its
device's area), so nothing is tied to entity ids. Anything else is added in
the room setup and acted on by domain.
"""

from __future__ import annotations

from typing import Any, Final

from homeassistant.const import ATTR_ENTITY_ID, STATE_ON
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er

from .const import DOMAIN

#: The room lights control, as an entity-like id in calls from the card.
LIGHTS: Final = "lights"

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


def area_lights(hass: HomeAssistant, area_id: str) -> list[str]:
    """Lights in an area, as Home Assistant's own area targeting finds them.

    Hidden and disabled lights are left out, and so is a light group whose
    members are all here already, so the count of lights that are on is real.
    """
    dev_reg = dr.async_get(hass)
    found = [
        entry.entity_id
        for entry in er.async_get(hass).entities.values()
        if entry.domain == "light"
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
    found = area_lights(hass, area_id)
    exclude = set(setting.get("exclude", []))
    return {
        "enabled": setting.get("enabled", True),
        "found": found,
        "entity_ids": [e for e in found if e not in exclude],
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
