"""Role resolution, templates and layout resolution (pure functions)."""

from __future__ import annotations

from typing import Any, Final

from .apps import app_display
from .const import FULL_TEMPLATE_ID, TEMPLATE_ROLE, TEMPLATE_ROOM
from .device_types import (
    APP_PREFIX,
    DEVICE_TYPES,
    EXTRA_COMMANDS,
    ROLE_APPS,
    ROLE_MENU,
    ROLE_NAVIGATION,
    ROLE_PLAYBACK,
    ROLES,
)

ACTION_PREFIX = "action:"
#: A room-setup choice that leaves a role (and its section) off the room remote.
ROLE_OFF: Final = "off"


def device_commands(device: dict[str, Any]) -> list[str]:
    """All of a device's commands in display order."""
    dtype = DEVICE_TYPES.get(device.get("type", ""), DEVICE_TYPES["generic"])
    names = dtype.command_names()
    for extra in device.get("extra_commands", []):
        if extra not in names:
            names.append(extra)
    for name in device.get("commands", {}):
        if name not in names:
            names.append(name)
    return names


def command_meta(device: dict[str, Any], command: str) -> dict[str, Any]:
    """Return icon and role for a device command."""
    dtype = DEVICE_TYPES.get(device.get("type", ""), DEVICE_TYPES["generic"])
    for c in dtype.commands:
        if c.name == command:
            return {"icon": c.icon, "role": c.role}
    if command in EXTRA_COMMANDS:
        extra = EXTRA_COMMANDS[command]
        return {"icon": extra.icon, "role": extra.role}
    if command.startswith(APP_PREFIX):
        return {"icon": "mdi:application-outline", "role": ROLE_APPS}
    for dtype2 in DEVICE_TYPES.values():
        for c in dtype2.commands:
            if c.name == command:
                return {"icon": c.icon, "role": c.role}
    return {"icon": "mdi:remote", "role": None}


def commands_for_role(device: dict[str, Any], role: str) -> list[str]:
    """Commands of a device that serve a role."""
    return [c for c in device_commands(device) if command_meta(device, c)["role"] == role]


def role_assignment(
    room: dict[str, Any], devices: dict[str, dict[str, Any]], role: str
) -> str | None:
    """Return the device id (or ``action:<id>``) serving a role in a room."""
    explicit = room.get("roles", {}).get(role)
    if explicit == ROLE_OFF:
        return None
    if explicit:
        if explicit.startswith(ACTION_PREFIX):
            action_id = explicit.removeprefix(ACTION_PREFIX)
            if any(a["id"] == action_id for a in room.get("actions", [])):
                return explicit
        elif explicit in devices and explicit in room.get("device_ids", []):
            return explicit
    candidates = [devices[d] for d in room.get("device_ids", []) if d in devices]
    serving = [
        d
        for d in candidates
        if role in DEVICE_TYPES.get(d.get("type", ""), DEVICE_TYPES["generic"]).roles
    ]
    if not serving:
        return None
    preferred = [
        d
        for d in serving
        if role in DEVICE_TYPES.get(d.get("type", ""), DEVICE_TYPES["generic"]).preferred_roles
    ]
    return (preferred or serving)[0]["id"]


#: Roles that steer what is on screen. They all follow one device (the
#: "focus"), so the arrows, OK, Back, Menu and play/pause never end up split
#: between the TV and the streamer plugged into it.
FOCUS_ROLES = (ROLE_NAVIGATION, ROLE_MENU, ROLE_PLAYBACK, ROLE_APPS)


def _serves(device: dict[str, Any], role: str) -> bool:
    return role in DEVICE_TYPES.get(device.get("type", ""), DEVICE_TYPES["generic"]).roles


def focus_options(room: dict[str, Any], devices: dict[str, dict[str, Any]]) -> list[str]:
    """Devices in a room that can take the on-screen controls."""
    return [
        d
        for d in room.get("device_ids", [])
        if d in devices and _serves(devices[d], ROLE_NAVIGATION)
    ]


def focus_device(
    room: dict[str, Any], devices: dict[str, dict[str, Any]], chosen: str | None = None
) -> str | None:
    """Return the device the on-screen controls go to.

    The room's navigation role if one was set in the room setup, else the
    user's choice for this room, else a streamer (that is where things are watched), else a
    network device, else the first device that navigates.
    """
    options = focus_options(room, devices)
    explicit = room.get("roles", {}).get(ROLE_NAVIGATION)
    if explicit in options:
        return str(explicit)
    if chosen in options:
        return chosen
    for d in options:
        if devices[d].get("type") == "streamer":
            return d
    for d in options:
        if devices[d].get("backend") == "network":
            return d
    return options[0] if options else None


def role_assignments(
    room: dict[str, Any], devices: dict[str, dict[str, Any]], focus: str | None = None
) -> dict[str, str | None]:
    """Resolve every role.

    Roles set in the room setup stay where they were put. The on-screen roles
    left on Automatic follow the focus device.
    """
    out = {role: role_assignment(room, devices, role) for role in ROLES}
    explicit = room.get("roles", {})
    target = focus_device(room, devices, focus)
    if target is not None:
        for role in FOCUS_ROLES:
            if explicit.get(role) == ROLE_OFF or (
                explicit.get(role) and out[role] == explicit[role]
            ):
                continue
            if _serves(devices[target], role):
                out[role] = target
    return out


def full_template() -> dict[str, Any]:
    """Return the built-in role-based 'Full' template."""
    return {
        "id": FULL_TEMPLATE_ID,
        "name": "Full",
        "kind": TEMPLATE_ROLE,
        "owner": None,
        "builtin": True,
        "layout": with_controls(
            {
                "sections": [{"id": "actions", "actions": True}]
                + [{"id": role, "role": role} for role in ROLES]
            }
        ),
    }


#: Sections for Home Assistant entities rather than a device's commands.
LIGHTS_SECTION: Final = {"id": "lights", "lights": True}
PLUGS_SECTION: Final = {"id": "plugs", "plugs": True}
ENTITIES_SECTION: Final = {"id": "entities", "entities": True}
#: Small sections at the top that the room lights sit straight after.
_TOP = ("actions", "power", "input")


def with_controls(layout: dict[str, Any] | None) -> dict[str, Any]:
    """Add the lights, plugs and entity sections to a layout saved before they existed.

    Lights go under the top row (actions, power, input), entities at the
    end, and plugs just above them, away from the buttons pressed most.
    A layout that has them, shown or hidden, is left alone.
    """
    sections = list((layout or {}).get("sections", []))
    if not any(s.get("lights") for s in sections):
        at = 0
        for i, s in enumerate(sections):
            if s.get("actions") or s.get("role") in _TOP:
                at = i + 1
            else:
                break
        sections.insert(at, dict(LIGHTS_SECTION))
    if not any(s.get("entities") for s in sections):
        sections.append(dict(ENTITIES_SECTION))
    if not any(s.get("plugs") for s in sections):
        at = next(i for i, s in enumerate(sections) if s.get("entities"))
        sections.insert(at, dict(PLUGS_SECTION))
    return {**(layout or {}), "sections": sections}


def template_fits(template: dict[str, Any], area_id: str) -> bool:
    """Room templates only apply to their own room."""
    return template.get("kind") != TEMPLATE_ROOM or template.get("area_id") == area_id


def choose_template(
    templates: dict[str, dict[str, Any]],
    user: dict[str, Any],
    user_id: str,
    room: dict[str, Any],
    area_id: str,
) -> dict[str, Any]:
    """Resolve a user's template for a room.

    Order: the user's choice for this room, the user's default, the room's
    default, then the built-in Full layout.
    """

    def usable(tid: str | None) -> dict[str, Any] | None:
        if not tid:
            return None
        if tid == FULL_TEMPLATE_ID:
            return full_template()
        template = templates.get(tid)
        if template is None or not template_fits(template, area_id):
            return None
        owner = template.get("owner")
        if owner is not None and owner != user_id:
            return None
        return template

    for tid in (
        user.get("rooms", {}).get(area_id, {}).get("template"),
        user.get("default_template"),
        room.get("default_template"),
    ):
        template = usable(tid)
        if template is not None:
            return template
    return full_template()


def _button(device: dict[str, Any], spec: str | dict[str, Any]) -> dict[str, Any]:
    if isinstance(spec, str):
        spec = {"command": spec}
    command = spec["command"]
    meta = command_meta(device, command)
    entry = device.get("commands", {}).get(command)
    label = entry.get("label") if entry else None
    icon = meta["icon"]
    source = ((entry or {}).get("action") or {}).get("data", {}).get("source")
    if command.startswith(APP_PREFIX) and source:
        # Named at view time, so apps added before names existed get them too.
        name, icon = app_display(str(source))
        if not label or label == source or not entry or not entry.get("custom"):
            label = name
    return {
        "device_id": device["id"],
        "command": command,
        "label": spec.get("label") or label,
        "icon": spec.get("icon") or icon,
        "wide": bool(spec.get("wide")),
        "available": bool(entry),
        "source": entry.get("source") if entry else None,
    }


def resolve_layout(
    template: dict[str, Any],
    room: dict[str, Any],
    devices: dict[str, dict[str, Any]],
    focus: str | None = None,
    lights: list[str] | None = None,
    controls: list[dict[str, Any]] | None = None,
    plugs: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Turn a template into concrete sections for a room.

    A role slot whose role nothing in the room serves is hidden, and so are
    the lights, plugs and entity sections when the room has none.
    """
    out: list[dict[str, Any]] = []
    roles = role_assignments(room, devices, focus)
    room_devices = {d: devices[d] for d in room.get("device_ids", []) if d in devices}
    actions = {a["id"]: a for a in room.get("actions", [])}
    for section in with_controls(template.get("layout"))["sections"]:
        if section.get("hidden"):
            continue
        sid = section.get("id") or section.get("role") or section.get("device_id")
        if section.get("lights"):
            if lights:
                out.append({"id": sid, "kind": "lights", "entity_ids": list(lights), "buttons": []})
            continue
        if section.get("plugs") or section.get("entities"):
            kind = "plugs" if section.get("plugs") else "entities"
            items = plugs if kind == "plugs" else controls
            if items:
                out.append(
                    {
                        "id": sid,
                        "kind": kind,
                        "title": section.get("title"),
                        "controls": list(items),
                        "buttons": [],
                    }
                )
            continue
        if section.get("actions"):
            ids = section.get("action_ids") or list(actions)
            items = [
                {
                    "action_id": a,
                    "label": actions[a]["name"],
                    "icon": actions[a].get("icon") or "mdi:play",
                }
                for a in ids
                if a in actions
            ]
            if items:
                out.append(
                    {"id": sid, "kind": "actions", "title": section.get("title"), "buttons": items}
                )
            continue
        role = section.get("role")
        if role:
            serving = roles.get(role)
            if serving is None:
                continue
            if serving.startswith(ACTION_PREFIX):
                action = actions.get(serving.removeprefix(ACTION_PREFIX))
                if action is None:
                    continue
                out.append(
                    {
                        "id": sid,
                        "kind": "role",
                        "role": role,
                        "title": section.get("title"),
                        "buttons": [
                            {
                                "action_id": action["id"],
                                "label": action["name"],
                                "icon": action.get("icon") or "mdi:power",
                            }
                        ],
                    }
                )
                continue
            device = room_devices.get(serving)
            if device is None:
                continue
            specs = section.get("buttons") or commands_for_role(device, role)
            buttons = [_button(device, s) for s in specs]
            if buttons:
                out.append(
                    {
                        "id": sid,
                        "kind": "role",
                        "role": role,
                        "device_id": device["id"],
                        "title": section.get("title"),
                        "buttons": buttons,
                    }
                )
            continue
        device_id = section.get("device_id")
        if device_id:
            device = room_devices.get(device_id)
            if device is None:
                continue
            specs = section.get("buttons") or device_commands(device)
            buttons = [_button(device, s) for s in specs]
            out.append(
                {
                    "id": sid,
                    "kind": "device",
                    "device_id": device_id,
                    "title": section.get("title") or device.get("name"),
                    "buttons": buttons,
                }
            )
    return out


def device_remote(device: dict[str, Any]) -> list[dict[str, Any]]:
    """Return a device's full remote, grouped by role."""
    groups: dict[str, list[str]] = {}
    for command in device_commands(device):
        role = command_meta(device, command)["role"] or "more"
        groups.setdefault(role, []).append(command)
    order = [*ROLES, "more"]
    return [
        {
            "id": f"{device['id']}:{role}",
            "kind": "device",
            "role": role,
            "device_id": device["id"],
            "buttons": [_button(device, c) for c in groups[role]],
        }
        for role in order
        if role in groups
    ]
