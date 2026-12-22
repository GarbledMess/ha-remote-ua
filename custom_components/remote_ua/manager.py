"""Runtime state and operations of the integration."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
import logging
import time
from typing import Any

from homeassistant.auth.models import User
from homeassistant.core import CALLBACK_TYPE, Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)
from homeassistant.util import dt as dt_util

from . import permissions as perms
from .apps import app_display, parse_pm_list, pm_list_command
from .backends import (
    SendError,
    async_learn_broadlink,
    async_run_steps,
    async_send_code_via,
    async_send_device_command,
    async_send_named,
    broadlink_device_name,
    list_transmitters,
)
from .capture import CaptureHub
from .const import (
    BACKEND_BROADLINK,
    BACKEND_INFRARED,
    BACKEND_NETWORK,
    CONF_ACCESS,
    CONF_FLIPPER,
    CONF_HAIR,
    CONF_PERMISSIONS,
    DOMAIN,
    EVENT_REMOTE_HEARD,
    FULL_TEMPLATE_ID,
    PERM_EDIT,
    PERM_LEARN,
    SOURCE_BROADLINK_NAMED,
    SOURCE_CAPTURED,
    SOURCE_LIBRARY,
    SOURCE_MIGRATED,
    SOURCE_NETWORK,
    SOURCE_PASTED,
    SOURCE_TRAINED,
    TEMPLATE_ROLE,
    TEMPLATE_ROOM,
)
from .controls import LIGHTS, async_act, control_view, room_lights, room_plugs
from .device_types import (
    APP_PREFIX,
    DEVICE_TYPES,
    ROLE_NAVIGATION,
    STREAMER_PLATFORMS,
    guess_type,
    slug_command,
)
from .discovery import async_broadlink_learned, pretty_name, type_from_name
from .fastkeys import FAST_COMMANDS, async_adb, async_learn
from .firetv_api import FireTvApi, firetv_host
from .ircodec import IRCode, identity_label, similar
from .layout import (
    choose_template,
    device_commands,
    device_remote,
    focus_device,
    focus_options,
    full_template,
    resolve_layout,
    role_assignment,
    role_assignments,
    with_controls,
)
from .library import CodeSet, LibraryChain, LibrarySource
from .library.flipper import FlipperSource
from .library.ha_core import HACoreSource
from .library.hair import HairSource
from .library.imported import ImportedSource, detect_format, parse_import
from .migration import parse_dashboard, plan
from .network import KEYMAP_PLATFORMS, app_sources, network_entries
from .presence import bermuda_area_sensors, combine, decide, gather
from .store import RemoteStorage, new_id

_LOGGER = logging.getLogger(__name__)

HEARD_WINDOW = 600
HEARD_THRESHOLD = 3
HEARD_COOLDOWN = 3600
CONFIRM_WAIT = 1.5
TRAIN_LISTEN = 4.0

EventCallback = Callable[[dict[str, Any]], None]


class NotFound(HomeAssistantError):
    """A referenced object does not exist."""


@dataclass(slots=True)
class _HeardState:
    times: list[float] = field(default_factory=list)
    last_offer: float | None = None


class RemoteManager:
    """Everything the websocket API and services operate on."""

    def __init__(self, hass: HomeAssistant, options: dict[str, Any]) -> None:
        """Initialise."""
        self.hass = hass
        self.options = options
        self.storage = RemoteStorage(hass)
        self.hub = CaptureHub(hass)
        self._adopt_lock = asyncio.Lock()
        #: Media player -> known app packages found installed on it.
        self.installed_apps: dict[str, list[str]] = {}
        self._scanning: set[str] = set()
        sources: list[LibrarySource] = [HACoreSource(hass)]
        if options.get(CONF_HAIR, True):
            sources.append(HairSource(hass))
        if options.get(CONF_FLIPPER, True):
            sources += [
                FlipperSource(hass, "flipper_irdb"),
                FlipperSource(hass, "flipper_official"),
            ]
        sources.append(ImportedSource(self.storage))
        self.library = LibraryChain(sources)
        self._subscribers: set[EventCallback] = set()
        self._heard: dict[tuple[str, tuple[Any, ...]], _HeardState] = {}
        self._heard_unsub: CALLBACK_TYPE | None = None

    # ------------------------------------------------------------ lifecycle

    async def async_setup(self) -> None:
        """Load storage and start watchers."""
        await self.storage.async_load()
        self._fix_adopted_streamers()
        self.async_refresh_watchers()

    def _fix_adopted_streamers(self) -> None:
        """Retype Fire TV and other boxes that 0.2.1 set up automatically as TVs.

        Only devices the integration adopted itself and still typed ``tv``.
        """
        adopted = set(self.storage.data.get("adopted", []))
        ent_reg = er.async_get(self.hass)
        changed = False
        for device in self.storage.devices.values():
            entity_id = device.get("entity_id")
            if device.get("type") != "tv" or f"network:{entity_id}" not in adopted:
                continue
            entry = ent_reg.async_get(entity_id) if entity_id else None
            if entry is not None and entry.platform in STREAMER_PLATFORMS:
                device["type"] = "streamer"
                changed = True
        if changed:
            self.storage.async_schedule_save()

    async def async_unload(self) -> None:
        """Stop everything and flush storage."""
        if self._heard_unsub:
            self._heard_unsub()
        self.hub.async_shutdown()
        await self.storage.async_save_now()

    @property
    def global_permissions(self) -> dict[str, Any]:
        """The global permission rules."""
        return self.options.get(CONF_PERMISSIONS) or perms.default_global_permissions()

    @property
    def access(self) -> dict[str, Any]:
        """Who may use the remote at all (panel, card and services)."""
        return self.options.get(CONF_ACCESS) or perms.default_access()

    # --------------------------------------------------------------- helpers

    def area_name(self, area_id: str) -> str | None:
        """Return an area's name."""
        area = ar.async_get(self.hass).async_get_area(area_id)
        return area.name if area else None

    def room_or_raise(self, area_id: str, create: bool = False) -> dict[str, Any]:
        """Return a room, creating it for a known area when asked."""
        if ar.async_get(self.hass).async_get_area(area_id) is None:
            raise NotFound(f"unknown area {area_id}")
        room = self.storage.room(area_id, create=create)
        if room is None:
            room = self.storage.room(area_id, create=True)
        assert room is not None
        return room

    def device_or_raise(self, device_id: str) -> dict[str, Any]:
        """Return a device."""
        device = self.storage.devices.get(device_id)
        if device is None:
            raise NotFound(f"unknown device {device_id}")
        return device

    def check(self, user: User | None, area_id: str | None, perm: str) -> None:
        """Enforce a permission for a room."""
        room = self.storage.rooms.get(area_id) if area_id else None
        perms.require(user, self.global_permissions, room, perm)

    def room_receivers(self, area_id: str) -> list[str]:
        """Receivers configured for a room, or found in its area."""
        room = self.storage.rooms.get(area_id) or {}
        if room.get("receivers"):
            return list(room["receivers"])
        return [
            t["entity_id"]
            for t in list_transmitters(self.hass)
            if t["role"] == "receiver" and t["area_id"] == area_id
        ]

    @callback
    def _changed(self, what: str, area_id: str | None = None) -> None:
        self.storage.async_schedule_save()
        self.async_notify({"type": "changed", "what": what, "area_id": area_id})

    # -------------------------------------------------------------- events

    @callback
    def async_subscribe(self, cb: EventCallback) -> CALLBACK_TYPE:
        """Subscribe to change and 'new remote heard' events."""
        self._subscribers.add(cb)

        @callback
        def remove() -> None:
            self._subscribers.discard(cb)

        return remove

    @callback
    def async_notify(self, event: dict[str, Any]) -> None:
        """Send an event to subscribers."""
        for cb in tuple(self._subscribers):
            cb(event)

    # ---------------------------------------------------------- overview

    def overview(self, user: User) -> dict[str, Any]:
        """Everything the card needs for one user."""
        area_reg = ar.async_get(self.hass)
        rooms = []
        candidates = self._areas_with_candidates()
        for area in sorted(area_reg.async_list_areas(), key=lambda a: a.name.lower()):
            room = self.storage.rooms.get(area.id)
            rooms.append(
                {
                    "area_id": area.id,
                    "name": area.name,
                    "icon": area.icon,
                    "configured": bool(room and room.get("device_ids")),
                    # Something a remote could drive is in this area; the
                    # card shows other areas only under "More rooms".
                    "candidates": area.id in candidates,
                    "permissions": perms.summary(user, self.global_permissions, room),
                }
            )
        settings = self.storage.user(user.id)
        templates = [
            t for t in self.storage.templates.values() if t.get("owner") in (None, user.id)
        ]
        return {
            "rooms": rooms,
            "user": {
                "id": user.id,
                "last_room": settings.get("last_room"),
                "hold": settings.get("hold"),
                "hold_minutes": settings.get("hold_minutes"),
                "default_template": settings.get("default_template"),
                "area_entity": settings.get("area_entity"),
            },
            "templates": [full_template(), *templates],
            "global_permissions": perms.summary(user, self.global_permissions, None),
            "device_types": {
                key: {"icon": t.icon, "commands": t.command_names(), "roles": list(t.roles)}
                for key, t in DEVICE_TYPES.items()
            },
        }

    def _areas_with_candidates(self) -> set[str]:
        """Areas holding a media player, remote or infrared entity."""
        dev_reg = dr.async_get(self.hass)
        out: set[str] = set()
        for entry in er.async_get(self.hass).entities.values():
            if entry.domain not in ("media_player", "remote", "infrared") or entry.disabled:
                continue
            if entry.platform == DOMAIN:
                continue
            area = entry.area_id
            if area is None and entry.device_id and (dev := dev_reg.async_get(entry.device_id)):
                area = dev.area_id
            if area:
                out.add(area)
        return out

    def room_view(self, user: User, area_id: str) -> dict[str, Any]:
        """Return a room's remote for one user."""
        room = self.storage.rooms.get(area_id) or {
            "area_id": area_id,
            "device_ids": [],
            "actions": [],
            "roles": {},
            "transmitters": [],
            "receivers": [],
            "default_template": None,
            "permissions": {},
        }
        settings = self.storage.user(user.id)
        devices = self.storage.devices
        template = choose_template(self.storage.templates, settings, user.id, room, area_id)
        focus = settings.get("rooms", {}).get(area_id, {}).get("focus")
        room_devices = [devices[d] for d in room.get("device_ids", []) if d in devices]
        permissions = perms.summary(user, self.global_permissions, room)
        lights = room_lights(self.hass, room, area_id)
        plugs = room_plugs(self.hass, room, area_id, self.area_name(area_id) or "")
        controls = [control_view(self.hass, e) for e in room.get("entities", [])]
        view: dict[str, Any] = {
            "area_id": area_id,
            "name": self.area_name(area_id),
            "template": {
                "id": template["id"],
                "name": template["name"],
                "kind": template["kind"],
                "owner": template.get("owner"),
                "shared": template.get("owner") is None,
            },
            "layout": with_controls(template.get("layout")),
            "sections": resolve_layout(
                template,
                room,
                devices,
                focus,
                lights["entity_ids"] if lights["enabled"] else None,
                controls,
                [control_view(self.hass, e) for e in plugs["entity_ids"]]
                if plugs["enabled"]
                else None,
            ),
            "devices": [
                {
                    "id": d["id"],
                    "name": d["name"],
                    "type": d["type"],
                    "backend": d["backend"],
                    "icon": DEVICE_TYPES.get(d["type"], DEVICE_TYPES["generic"]).icon,
                    "remote": device_remote(d),
                    "missing": [c for c in device_commands(d) if c not in d.get("commands", {})],
                    "firetv_pair": permissions[PERM_LEARN] and self._firetv_unpaired(d),
                }
                for d in room_devices
            ],
            "actions": room.get("actions", []),
            "roles": role_assignments(room, devices, focus),
            "focus": {
                "device_id": focus_device(room, devices, focus),
                # Fixed in the room setup: nothing for a person to switch.
                "options": []
                if role_assignment(room, devices, ROLE_NAVIGATION)
                == room.get("roles", {}).get(ROLE_NAVIGATION)
                else focus_options(room, devices),
            },
            "permissions": permissions,
        }
        if permissions[PERM_EDIT] or permissions[PERM_LEARN]:
            view["setup"] = {
                "role_overrides": room.get("roles", {}),
                "transmitters": room.get("transmitters", []),
                "receivers": self.room_receivers(area_id),
                "default_template": room.get("default_template"),
                "room_permissions": room.get("permissions", {}),
                "devices": [self._setup_device(d) for d in room_devices],
                "lights": {
                    "enabled": lights["enabled"],
                    "found": [control_view(self.hass, e) for e in lights["found"]],
                    "exclude": (room.get("lights") or {}).get("exclude", []),
                },
                "plugs": {
                    "enabled": plugs["enabled"],
                    "found": [
                        control_view(self.hass, e)
                        | {"suggested": e in plugs["suggested"], "shown": e in plugs["entity_ids"]}
                        for e in plugs["found"]
                    ],
                    "show": (room.get("plugs") or {}).get("show", []),
                    "hide": (room.get("plugs") or {}).get("hide", []),
                },
                "entities": room.get("entities", []),
            }
        return view

    async def async_suggestions(self, area_id: str) -> list[dict[str, Any]]:
        """Devices already in Home Assistant that are not set up here yet.

        Network devices (media_player/remote entities) and Broadlink devices
        with learned commands, from every room; this room's come first.
        """
        ent_reg = er.async_get(self.hass)
        dev_reg = dr.async_get(self.hass)
        used: set[str | None] = set()
        named: set[tuple[str | None, str | None]] = set()
        for d in self.storage.devices.values():
            used.update((d.get("entity_id"), d.get("remote_entity"), d.get("media_entity")))
            if d.get("backend") == BACKEND_BROADLINK:
                named.add((d.get("transmitter"), d.get("broadlink_device")))
        out: list[dict[str, Any]] = []
        seen: dict[str, int] = {}
        for entry in ent_reg.entities.values():
            if entry.domain not in ("media_player", "remote") or entry.disabled:
                continue
            if entry.platform in ("broadlink", "remote_ua") or entry.entity_id in used:
                continue
            entry_area = entry.area_id
            if (
                entry_area is None
                and entry.device_id
                and (dev := dev_reg.async_get(entry.device_id))
            ):
                entry_area = dev.area_id
            state = self.hass.states.get(entry.entity_id)
            device_class = (
                (state.attributes.get("device_class") if state else None)
                or entry.device_class
                or entry.original_device_class
            )
            item = {
                "kind": "network",
                "entity_id": entry.entity_id,
                "name": (state.attributes.get("friendly_name") if state else None)
                or entry.name
                or entry.original_name
                or entry.entity_id,
                "type": guess_type(entry.domain, device_class, entry.platform),
                "platform": entry.platform,
                "keymap": entry.platform in KEYMAP_PLATFORMS,
                "area_id": entry_area,
            }
            # One suggestion per HA device; prefer its media_player (it has
            # apps and state), the remote is found again when it is added.
            key = entry.device_id or entry.entity_id
            if key in seen:
                if entry.domain == "media_player":
                    out[seen[key]] = item
                continue
            seen[key] = len(out)
            out.append(item)
        for found in await async_broadlink_learned(self.hass):
            if (found["remote_entity"], found["broadlink_device"]) in named:
                continue
            out.append(
                {
                    "kind": "broadlink",
                    "entity_id": None,
                    "remote_entity": found["remote_entity"],
                    "broadlink_device": found["broadlink_device"],
                    "name": pretty_name(found["broadlink_device"]),
                    "type": type_from_name(found["broadlink_device"]),
                    "platform": "broadlink",
                    "keymap": False,
                    "learned": len(found["commands"]),
                    "area_id": found["area_id"],
                }
            )
        for item in out:
            item["here"] = item["area_id"] == area_id
            item["area_name"] = self.area_name(item["area_id"]) if item["area_id"] else None
        out.sort(key=lambda i: (not i["here"], i["kind"] != "broadlink", str(i["name"]).lower()))
        return out

    async def async_auto_adopt(self) -> list[str]:
        """Set up, once, every device Home Assistant already has in a room.

        Network devices (Fire TV and so on) and learned Broadlink devices
        whose entity or HA device has an area are added to that room with
        their buttons. Each is adopted only once, so a device someone deletes
        is not added back. Ones with no area stay as suggestions.
        """
        async with self._adopt_lock:
            adopted: list[str] = self.storage.data.setdefault("adopted", [])
            added: list[str] = []
            for item in await self.async_suggestions(""):
                area = item.get("area_id")
                if not area or ar.async_get(self.hass).async_get_area(area) is None:
                    continue
                if item["kind"] == "broadlink":
                    key = f"broadlink:{item['remote_entity']}:{item['broadlink_device']}"
                    data = {
                        "name": item["name"],
                        "type": item["type"],
                        "backend": BACKEND_BROADLINK,
                        "transmitter": item["remote_entity"],
                        "broadlink_device": item["broadlink_device"],
                    }
                else:
                    key = f"network:{item['entity_id']}"
                    data = {
                        "name": item["name"],
                        "type": item["type"],
                        "backend": BACKEND_NETWORK,
                        "entity_id": item["entity_id"],
                    }
                if key in adopted:
                    continue
                try:
                    device = self._create_device(area, data)
                    if item["kind"] == "broadlink":
                        await self._async_import_broadlink(device)
                except HomeAssistantError:
                    _LOGGER.debug("Could not set up %s", key, exc_info=True)
                    continue
                adopted.append(key)
                added.append(device["id"])
            if added:
                self.storage.async_schedule_save()
            return added

    async def async_import_broadlink(self, user: User, device_id: str) -> int:
        """Bind every command already learned on the device's Broadlink.

        The codes stay in the Broadlink store and are sent by name, exactly
        as before. Returns how many commands were bound.
        """
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        return await self._async_import_broadlink(device)

    async def _async_import_broadlink(self, device: dict[str, Any]) -> int:
        remote = device.get("transmitter")
        name = device.get("broadlink_device")
        count = 0
        for found in await async_broadlink_learned(self.hass):
            if found["remote_entity"] != remote or found["broadlink_device"] != name:
                continue
            for command in found["commands"]:
                if command in device["commands"]:
                    continue
                self._set_entry(device, command, SOURCE_BROADLINK_NAMED, named_on=remote)
                count += 1
        if count:
            self.storage.async_schedule_save()
            self._changed("device", device["area_id"])
        return count

    # ------------------------------------------------------------ user state

    @callback
    def set_user(self, user: User, changes: dict[str, Any]) -> None:
        """Update a user's own settings."""
        settings = self.storage.user(user.id)
        for key in ("last_room", "hold", "hold_minutes", "default_template", "area_entity"):
            if key in changes:
                settings[key] = changes[key]
        if changes.get("manual") and "last_room" in changes:
            settings["picked_at"] = time.time()
        self.storage.async_schedule_save()

    @callback
    def set_focus(self, user: User, area_id: str, device_id: str | None) -> None:
        """Choose, for this user only, which device a room's on-screen controls drive."""
        room = self.room_or_raise(area_id)
        if device_id is not None and device_id not in focus_options(room, self.storage.devices):
            raise NotFound(f"{device_id} cannot navigate in this room")
        settings = self.storage.user(user.id)
        settings["rooms"].setdefault(area_id, {})["focus"] = device_id
        self.storage.async_schedule_save()

    def guess_room(self, user: User) -> dict[str, Any]:
        """Guess the user's room and apply their hold setting."""
        settings = self.storage.user(user.id)
        signals = gather(self.hass, user.id, settings)
        rooms = {a for a, r in self.storage.rooms.items() if r.get("device_ids")}
        guess = combine(signals, rooms)
        result = decide(settings, guess, time.time())
        if result["applied"] and result["area_id"] != settings.get("last_room"):
            settings["last_room"] = result["area_id"]
            self.storage.async_schedule_save()
        area_sensors = bermuda_area_sensors(self.hass)
        return result | {
            "guess": guess,
            "room": self.area_name(guess["area_id"]) if guess["area_id"] else None,
            "signals": {
                "bermuda_entity": signals.bermuda_entity,
                "bermuda": signals.bermuda,
                "unifi": signals.unifi,
                "occupied": sorted(signals.occupied),
                "trackers": signals.trackers,
            },
            "area_sensors": area_sensors,
        }

    @callback
    def choose_room_template(self, user: User, area_id: str, template_id: str | None) -> None:
        """Pick (and follow) a template for one room, for this user only."""
        if template_id and template_id != FULL_TEMPLATE_ID:
            template = self.storage.templates.get(template_id)
            if template is None or template.get("owner") not in (None, user.id):
                raise NotFound(f"unknown template {template_id}")
        settings = self.storage.user(user.id)
        settings["rooms"].setdefault(area_id, {})["template"] = template_id
        self.storage.async_schedule_save()

    @callback
    def save_layout(self, user: User, area_id: str, layout: dict[str, Any]) -> dict[str, Any]:
        """Save a user's edited layout for a room.

        Editing a shared (followed) template forks a personal copy of the
        same kind; the user stops following.
        """
        settings = self.storage.user(user.id)
        room_settings = settings["rooms"].setdefault(area_id, {})
        room = self.storage.rooms.get(area_id) or {}
        current = choose_template(self.storage.templates, settings, user.id, room, area_id)
        if current.get("owner") == user.id and not current.get("builtin"):
            current["layout"] = layout
            template = current
        else:
            template = {
                "id": new_id(),
                "name": f"{current['name']} (mine)",
                "kind": current.get("kind", TEMPLATE_ROLE),
                "owner": user.id,
                "area_id": area_id if current.get("kind") == TEMPLATE_ROOM else None,
                "forked_from": current["id"],
                "layout": layout,
            }
            self.storage.templates[template["id"]] = template
        room_settings["template"] = template["id"]
        self.storage.async_schedule_save()
        return template

    @callback
    def save_room_default(self, user: User, area_id: str, layout: dict[str, Any]) -> dict[str, Any]:
        """Make a layout this room's default for everyone (edit permission).

        People who follow the default see it at once; anyone who saved their
        own layout keeps it. The caller goes back to following the default.
        """
        self.check(user, area_id, PERM_EDIT)
        room = self.room_or_raise(area_id, create=True)
        template = self.storage.templates.get(room.get("default_template") or "")
        if not (
            template
            and template.get("owner") is None
            and template.get("kind") == TEMPLATE_ROOM
            and template.get("area_id") == area_id
        ):
            area = ar.async_get(self.hass).async_get_area(area_id)
            template = {
                "id": new_id(),
                "name": f"{area.name if area else 'Room'} default",
                "kind": TEMPLATE_ROOM,
                "owner": None,
                "area_id": area_id,
            }
            self.storage.templates[template["id"]] = template
        template["layout"] = layout
        room["default_template"] = template["id"]
        settings = self.storage.user(user.id)
        settings["rooms"].setdefault(area_id, {})["template"] = None
        self._changed("templates", area_id)
        return template

    def save_template(
        self,
        user: User,
        *,
        name: str,
        kind: str,
        shared: bool,
        area_id: str | None,
        layout: dict[str, Any],
        template_id: str | None = None,
    ) -> dict[str, Any]:
        """Create or update a named template."""
        if shared:
            self.check(user, area_id if kind == TEMPLATE_ROOM else None, PERM_EDIT)
        if kind == TEMPLATE_ROOM and not area_id:
            raise HomeAssistantError("room templates need a room")
        if template_id:
            template = self.storage.templates.get(template_id)
            if template is None:
                raise NotFound(template_id)
            owner = template.get("owner")
            if owner is None:
                self.check(user, template.get("area_id"), PERM_EDIT)
            elif owner != user.id:
                raise NotFound(template_id)
        else:
            template = {"id": new_id()}
            self.storage.templates[template["id"]] = template
        template.update(
            {
                "name": name,
                "kind": kind,
                "owner": None if shared else user.id,
                "area_id": area_id if kind == TEMPLATE_ROOM else None,
                "layout": layout,
            }
        )
        self._changed("templates", area_id)
        return template

    def delete_template(self, user: User, template_id: str) -> None:
        """Delete a template the user owns, or a shared one with edit rights."""
        template = self.storage.templates.get(template_id)
        if template is None:
            raise NotFound(template_id)
        if template.get("owner") is None:
            self.check(user, template.get("area_id"), PERM_EDIT)
        elif template["owner"] != user.id:
            raise NotFound(template_id)
        del self.storage.templates[template_id]
        self._changed("templates")

    # ------------------------------------------------------------- setup

    def update_room(self, user: User, area_id: str, changes: dict[str, Any]) -> dict[str, Any]:
        """Change a room's setup (edit permission; overrides need admin)."""
        self.check(user, area_id, PERM_EDIT)
        room = self.room_or_raise(area_id, create=True)
        if "permissions" in changes:
            perms.require_admin(user)
            room["permissions"] = changes["permissions"]
        for key in (
            "roles",
            "transmitters",
            "receivers",
            "default_template",
            "actions",
            "lights",
            "plugs",
            "entities",
        ):
            if key in changes:
                value = changes[key]
                if key == "actions":
                    value = [a | {"id": a.get("id") or new_id()} for a in value]
                room[key] = value
        self._changed("room", area_id)
        self.async_refresh_watchers()
        return room

    def create_device(self, user: User, area_id: str, data: dict[str, Any]) -> dict[str, Any]:
        """Add a device to a room."""
        self.check(user, area_id, PERM_EDIT)
        return self._create_device(area_id, data)

    def _create_device(self, area_id: str, data: dict[str, Any]) -> dict[str, Any]:
        room = self.room_or_raise(area_id, create=True)
        device_id = new_id()
        device = {
            "id": device_id,
            "name": data["name"],
            "area_id": area_id,
            "type": data.get("type", "generic"),
            "backend": data.get("backend", BACKEND_BROADLINK),
            "transmitter": data.get("transmitter"),
            "fallback_transmitter": data.get("fallback_transmitter"),
            "broadlink_device": data.get("broadlink_device") or slug_command(data["name"]),
            "entity_id": data.get("entity_id"),
            "extra_commands": [],
            "commands": {},
            "code_set": None,
            "created": dt_util.utcnow().isoformat(),
        }
        if device["backend"] == BACKEND_NETWORK:
            if not device["entity_id"]:
                raise HomeAssistantError("network devices need an entity")
            self._refresh_network(device, data.get("apps"))
        self.storage.devices[device_id] = device
        room["device_ids"].append(device_id)
        if device["transmitter"] and device["transmitter"] not in room["transmitters"]:
            room["transmitters"].append(device["transmitter"])
        self._changed("device", area_id)
        self.async_refresh_watchers()
        return device

    def update_device(self, user: User, device_id: str, changes: dict[str, Any]) -> dict[str, Any]:
        """Change a device's setup."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_EDIT)
        for key in (
            "name",
            "type",
            "backend",
            "transmitter",
            "fallback_transmitter",
            "broadlink_device",
            "extra_commands",
            "entity_id",
        ):
            if key in changes:
                device[key] = changes[key]
        if device.get("backend") == BACKEND_NETWORK and (
            {"entity_id", "backend", "apps"} & changes.keys() or changes.get("refresh")
        ):
            if not device.get("entity_id"):
                raise HomeAssistantError("network devices need an entity")
            self._refresh_network(device, changes.get("apps", device.get("apps")))
        if "area_id" in changes and changes["area_id"] != device["area_id"]:
            new_room = self.room_or_raise(changes["area_id"], create=True)
            old_room = self.storage.rooms.get(device["area_id"])
            if old_room and device_id in old_room["device_ids"]:
                old_room["device_ids"].remove(device_id)
            self.check(user, changes["area_id"], PERM_EDIT)
            new_room["device_ids"].append(device_id)
            device["area_id"] = changes["area_id"]
        self._changed("device", device["area_id"])
        return device

    def delete_device(self, user: User, device_id: str) -> None:
        """Remove a device."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_EDIT)
        room = self.storage.rooms.get(device["area_id"])
        if room and device_id in room["device_ids"]:
            room["device_ids"].remove(device_id)
            room["roles"] = {r: d for r, d in room.get("roles", {}).items() if d != device_id}
        del self.storage.devices[device_id]
        self._changed("device", device["area_id"])

    def _refresh_network(self, device: dict[str, Any], apps: list[str] | None) -> None:
        """(Re)build a network device's commands from its entities.

        Commands the user set by hand, and codes from any other source, stay.
        """
        commands, related = network_entries(
            self.hass,
            device["entity_id"],
            apps,
            self.installed_apps.get(device.get("media_entity") or ""),
        )
        device["remote_entity"] = related["remote"]
        device["media_entity"] = related["media_player"]
        device["platform"] = related["platform"]
        device["apps"] = (
            apps
            if apps is not None
            else [
                c["action"]["data"]["source"]
                for n, c in commands.items()
                if n.startswith(APP_PREFIX)
            ]
        )
        kept = {
            name: entry
            for name, entry in device.get("commands", {}).items()
            if entry.get("source") != SOURCE_NETWORK or entry.get("custom")
        }
        device["commands"] = {**commands, **kept}
        device["extra_commands"] = [
            c
            for c in device.get("extra_commands", [])
            if c in device["commands"] or not c.startswith(APP_PREFIX)
        ]

    def _firetv_unpaired(self, device: dict[str, Any]) -> bool:
        """Say whether a Fire TV could use its fast app connection but isn't paired.

        The room remote offers the PIN pairing for these, so it isn't only
        found by opening the device's setup.
        """
        media = device.get("media_entity")
        if device.get("platform") != "androidtv" or not media:
            return False
        paired = device.get("firetv") or {}
        if paired.get("token") and not paired.get("refused"):
            return False
        return firetv_host(self.hass, media) is not None

    def _setup_device(self, device: dict[str, Any]) -> dict[str, Any]:
        out = _setup_device(device)
        out["fast_keys"] = sorted(device.get("fast_keys") or {})
        if device.get("backend") == BACKEND_NETWORK:
            media = device.get("media_entity")
            sources = app_sources(self.hass, media, self.installed_apps.get(media or ""))
            out["app_sources"] = sources
            shown = sources + device.get("apps", [])
            out["app_names"] = {s: app_display(s)[0] for s in shown}
            out["app_icons"] = {s: app_display(s)[1] for s in shown}
            if media and device.get("platform") == "androidtv":
                out["fast_commands"] = list(FAST_COMMANDS)
                paired = device.get("firetv") or {}
                out["firetv"] = {
                    "available": firetv_host(self.hass, media) is not None,
                    "paired": bool(paired.get("token")),
                    "refused": bool(paired.get("refused")),
                }
                if media not in self.installed_apps and media not in self._scanning:
                    self._scanning.add(media)
                    self.hass.async_create_background_task(
                        self._async_scan_apps(media, device["area_id"]),
                        f"{DOMAIN} apps on {media}",
                    )
        return out

    async def _async_scan_apps(self, media: str, area_id: str) -> None:
        """Find which known apps an Android TV / Fire TV has installed."""
        try:
            output = await async_adb(self.hass, media, pm_list_command())
        except HomeAssistantError as err:
            _LOGGER.debug("Listing apps on %s failed: %s", media, err)
            output = None
        finally:
            self._scanning.discard(media)
        if output is None:
            return
        self.installed_apps[media] = parse_pm_list(output)
        self._changed("device", area_id)

    async def async_learn_fast_key(
        self, user: User, device_id: str, command: str
    ) -> dict[str, Any]:
        """Watch the TV's own remote for one press, and keep it as a fast key."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        media = device.get("media_entity")
        if device.get("platform") != "androidtv" or not media:
            raise HomeAssistantError("fast keys need an Android TV / Fire TV media player")
        if command not in FAST_COMMANDS:
            raise HomeAssistantError(f"{command} can't be a fast key")
        learned = await async_learn(self.hass, media)
        if learned is None:
            return {"learned": False}
        device.setdefault("fast_keys", {})[command] = learned
        self._changed("device", device["area_id"])
        return {"learned": True, "device": learned["name"]}

    def _firetv_device(self, user: User, device_id: str) -> tuple[dict[str, Any], FireTvApi]:
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        host = firetv_host(self.hass, device.get("media_entity"))
        if device.get("platform") != "androidtv" or not host:
            raise HomeAssistantError("pairing needs a Fire TV set up in the androidtv integration")
        return device, FireTvApi(self.hass, host)

    async def async_firetv_show_pin(self, user: User, device_id: str) -> None:
        """Show a pairing PIN on the Fire TV."""
        _, api = self._firetv_device(user, device_id)
        await api.async_show_pin()

    async def async_firetv_pair(self, user: User, device_id: str, pin: str) -> None:
        """Pair with the Fire TV's own API using the PIN it showed."""
        device, api = self._firetv_device(user, device_id)
        token = await api.async_verify_pin(pin.strip())
        device["firetv"] = {"host": api.host, "token": token}
        self._changed("device", device["area_id"])

    def firetv_unpair(self, user: User, device_id: str) -> None:
        """Stop using the Fire TV's own API."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        device.pop("firetv", None)
        self._changed("device", device["area_id"])

    def forget_fast_keys(self, user: User, device_id: str) -> None:
        """Go back to sending every key with ``input keyevent``."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        device.pop("fast_keys", None)
        self._changed("device", device["area_id"])

    def set_network_command(
        self, user: User, device_id: str, command: str, action: dict[str, Any]
    ) -> dict[str, Any]:
        """Set what one button of a network device sends, by hand."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        if device.get("backend") != BACKEND_NETWORK:
            raise HomeAssistantError("only network devices take network commands")
        entry = self._set_entry(device, command, SOURCE_NETWORK, action=action, custom=True)
        self._changed("codes", device["area_id"])
        return entry

    # ------------------------------------------------------------- codes

    def _set_entry(
        self,
        device: dict[str, Any],
        command: str,
        source: str,
        code: IRCode | None = None,
        **extra: Any,
    ) -> dict[str, Any]:
        entry: dict[str, Any] = {"source": source, "updated": dt_util.utcnow().isoformat()}
        old = device["commands"].get(command, {})
        if code is not None:
            entry["code"] = code.as_dict()
        elif old.get("code") and source == SOURCE_BROADLINK_NAMED:
            entry["code"] = old["code"]
        if source != SOURCE_BROADLINK_NAMED and old.get("named_on"):
            entry["named_on"] = old["named_on"]
        entry.update(extra)
        device["commands"][command] = entry
        known = set(device_commands(device))
        if command not in known:
            device["extra_commands"].append(command)
        return entry

    def set_code(
        self, user: User, device_id: str, command: str, code: IRCode, source: str = SOURCE_PASTED
    ) -> dict[str, Any]:
        """Store a pasted or captured code for a command."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        if source not in (SOURCE_PASTED, SOURCE_CAPTURED):
            source = SOURCE_PASTED
        entry = self._set_entry(device, command, source, code)
        self._changed("codes", device["area_id"])
        self.async_refresh_watchers()
        return entry

    def clear_code(self, user: User, device_id: str, command: str) -> None:
        """Forget a command's code."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        device["commands"].pop(command, None)
        self._changed("codes", device["area_id"])

    async def async_learn_broadlink(
        self, user: User, device_id: str, command: str, context: Context
    ) -> dict[str, Any]:
        """Learn one command into the device's Broadlink (as today)."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        tx = device.get("transmitter")
        if not tx or not tx.startswith("remote."):
            raise SendError("not_broadlink", entity_id=str(tx))
        await async_learn_broadlink(self.hass, tx, broadlink_device_name(device), command, context)
        entry = self._set_entry(device, command, SOURCE_BROADLINK_NAMED, named_on=tx)
        self._changed("codes", device["area_id"])
        return entry

    async def async_bind_set(
        self, user: User, device_id: str, set_id: str, overwrite: bool = False
    ) -> dict[str, Any]:
        """Bind a library code set to a device."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        code_set = await self.library.async_get(set_id)
        if code_set is None:
            raise NotFound(set_id)
        bound, skipped = self._apply_set(device, code_set, overwrite)
        device["code_set"] = {
            "id": code_set.id,
            "name": code_set.name,
            "source": code_set.source,
            "licence": code_set.licence,
        }
        self._changed("codes", device["area_id"])
        self.async_refresh_watchers()
        missing = [c for c in device_commands(device) if c not in device["commands"]]
        return {"bound": bound, "kept": skipped, "missing": missing}

    def _apply_set(
        self, device: dict[str, Any], code_set: CodeSet, overwrite: bool
    ) -> tuple[list[str], list[str]]:
        bound: list[str] = []
        skipped: list[str] = []
        for button in code_set.buttons:
            if button.command in device["commands"] and not overwrite:
                skipped.append(button.command)
                continue
            self._set_entry(
                device,
                button.command,
                SOURCE_LIBRARY,
                button.code,
                library={"set_id": code_set.id, "button": button.name, "licence": code_set.licence},
            )
            bound.append(button.command)
        return bound, skipped

    async def async_send_candidate(
        self, user: User, device_id: str, set_id: str, command: str, context: Context
    ) -> dict[str, Any]:
        """Try-and-confirm: send one command from a candidate set."""
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        code_set = await self.library.async_get(set_id)
        if code_set is None:
            raise NotFound(set_id)
        button = next((b for b in code_set.buttons if b.command == command), None)
        if button is None:
            raise NotFound(command)
        tx = device.get("transmitter")
        if not tx:
            raise SendError("no_transmitter_can_send", command=command)
        heard = await self._send_and_listen(
            device["area_id"],
            lambda: async_send_code_via(self.hass, tx, button.code, context),
            button.code,
        )
        return {"sent": True, "heard": heard}

    # -------------------------------------------------------------- send

    async def async_send(
        self,
        user: User | None,
        device_id: str,
        command: str,
        context: Context,
        confirm: bool = False,
    ) -> dict[str, Any]:
        """Send a device command. Anyone who can open the remote may send."""
        device = self.device_or_raise(device_id)
        entry = device["commands"].get(command)
        if not confirm or not entry or not entry.get("code"):
            tx = await async_send_device_command(self.hass, device, command, context)
            return {"transmitter": tx, "heard": None}
        code = IRCode.from_dict(entry["code"])
        used: list[str] = []

        async def send() -> None:
            used.append(await async_send_device_command(self.hass, device, command, context))

        heard = await self._send_and_listen(device["area_id"], send, code)
        return {"transmitter": used[0] if used else None, "heard": heard}

    async def async_run_action(self, area_id: str, action_id: str, context: Context) -> None:
        """Run a room action."""
        room = self.storage.rooms.get(area_id)
        action = next((a for a in (room or {}).get("actions", []) if a["id"] == action_id), None)
        if action is None:
            raise NotFound(action_id)
        await async_run_steps(self.hass, action.get("steps", []), self.storage.devices, context)

    async def async_control(
        self,
        area_id: str,
        target: str,
        action: str,
        value: int | None,
        context: Context | None,
    ) -> None:
        """Act on the room's lights or plugs, or on an entity added to the room.

        Only what the room's remote shows can be acted on, so the remote never
        becomes a way to call any service on any entity.
        """
        room = self.storage.rooms.get(area_id) or {}
        if target == LIGHTS:
            lights = room_lights(self.hass, room, area_id)
            if not lights["enabled"] or not lights["entity_ids"]:
                raise NotFound("no lights in this room")
            await async_act(self.hass, lights["entity_ids"], action, value, context, group=True)
            return
        plugs = room_plugs(self.hass, room, area_id, self.area_name(area_id) or "")
        if (
            target not in room.get("entities", [])
            and target not in room_lights(self.hass, room, area_id)["entity_ids"]
            and not (plugs["enabled"] and target in plugs["entity_ids"])
        ):
            raise NotFound(target)
        await async_act(self.hass, [target], action, value, context)

    async def _send_and_listen(
        self, area_id: str, send: Callable[[], Any], expected: IRCode
    ) -> bool | None:
        """Send, and report whether a receiver in the room heard it."""
        receivers = self.room_receivers(area_id)
        if not receivers:
            await send()
            return None
        heard = asyncio.Event()

        @callback
        def listener(_receiver: str, code: IRCode) -> None:
            if _codes_match(code, expected):
                heard.set()

        remove = self.hub.async_listen_many(receivers, listener)
        try:
            await send()
            try:
                await asyncio.wait_for(heard.wait(), CONFIRM_WAIT)
            except TimeoutError:
                return False
            return True
        finally:
            remove()

    # ---------------------------------------------------------- auto-train

    async def async_train(
        self,
        user: User,
        *,
        device_id: str,
        commands: list[str],
        source: str,
        target: str,
        context: Context,
        progress: Callable[[dict[str, Any]], None],
        cancelled: asyncio.Event,
    ) -> dict[str, Any]:
        """Use transmitter ``source`` to train learner ``target``.

        Broadlink -> native receiver: replay named commands, capture them.
        Native emitter (or another Broadlink) -> Broadlink: send our codes
        while the Broadlink runs ``remote.learn_command``.
        Unheard or failed steps are reported, never marked learned.
        """
        device = self.device_or_raise(device_id)
        self.check(user, device["area_id"], PERM_LEARN)
        target_domain = target.split(".", 1)[0]
        results: list[dict[str, Any]] = []
        for index, command in enumerate(commands):
            if cancelled.is_set():
                break
            progress({"type": "step", "index": index, "command": command, "status": "running"})
            try:
                if target_domain == "infrared":
                    ok = await self._train_to_receiver(device, command, source, target, context)
                elif target_domain == "remote":
                    ok = await self._train_to_broadlink(device, command, source, target, context)
                else:
                    raise SendError("unsupported_transmitter", entity_id=target)
                status = "learned" if ok else "not_heard"
            except HomeAssistantError as err:
                status = "failed"
                progress(
                    {
                        "type": "step",
                        "index": index,
                        "command": command,
                        "status": status,
                        "error": str(err),
                    }
                )
                results.append({"command": command, "status": status, "error": str(err)})
                continue
            progress({"type": "step", "index": index, "command": command, "status": status})
            results.append({"command": command, "status": status})
        self._changed("codes", device["area_id"])
        return {"results": results}

    async def _send_from(
        self, device: dict[str, Any], command: str, source: str, context: Context
    ) -> None:
        entry = device["commands"].get(command) or {}
        if source.startswith("remote.") and entry.get("named_on") == source:
            await async_send_named(
                self.hass, source, broadlink_device_name(device), command, context
            )
        elif entry.get("code"):
            await async_send_code_via(self.hass, source, IRCode.from_dict(entry["code"]), context)
        else:
            raise SendError("command_not_set", command=command)

    async def _train_to_receiver(
        self, device: dict[str, Any], command: str, source: str, receiver: str, context: Context
    ) -> bool:
        captured: list[IRCode] = []
        got = asyncio.Event()

        @callback
        def listener(_r: str, code: IRCode) -> None:
            captured.append(code)
            got.set()

        remove = self.hub.async_listen(receiver, listener)
        try:
            await self._send_from(device, command, source, context)
            try:
                await asyncio.wait_for(got.wait(), TRAIN_LISTEN)
            except TimeoutError:
                return False
            await asyncio.sleep(0.3)  # let repeat frames arrive; keep the first
        finally:
            remove()
        self._set_entry(device, command, SOURCE_TRAINED, captured[0], trained_from=source)
        return True

    async def _train_to_broadlink(
        self, device: dict[str, Any], command: str, source: str, broadlink: str, context: Context
    ) -> bool:
        learn = asyncio.create_task(
            async_learn_broadlink(
                self.hass,
                broadlink,
                broadlink_device_name(device),
                command,
                context,
                learn_timeout=10,
            )
        )
        try:
            await asyncio.sleep(1.5)
            for _ in range(3):
                if learn.done():
                    break
                await self._send_from(device, command, source, context)
                await asyncio.sleep(1.0)
            await learn
        except HomeAssistantError:
            if not learn.done():
                learn.cancel()
            return False
        entry = device["commands"].get(command, {})
        entry["named_on"] = broadlink
        entry.setdefault("source", SOURCE_TRAINED)
        device["commands"][command] = entry
        return True

    # --------------------------------------------------------- identify

    async def async_identify(
        self, user: User, area_id: str, codes: list[IRCode], brand: str | None, category: str | None
    ) -> list[dict[str, Any]]:
        """Rank library sets matching captured presses."""
        self.check(user, area_id, PERM_LEARN)
        return await self.library.async_identify(codes, brand, category)

    def import_library(self, user: User, text: str, meta: dict[str, Any]) -> dict[str, Any]:
        """Store a user-supplied Flipper .ir or wig file as a library set."""
        perms.require(user, self.global_permissions, None, PERM_LEARN)
        key = new_id()
        record = {
            "text": text,
            "format": detect_format(text),
            "name": meta.get("name") or "Imported remote",
            "brand": meta.get("brand", ""),
            "model": meta.get("model", ""),
            "category": meta.get("category") or "generic",
            "by": user.id,
        }
        code_set = parse_import(record, f"imported:{key}")
        if not code_set.buttons:
            raise HomeAssistantError("no usable codes in that file")
        self.storage.imports[key] = record
        self._changed("library")
        return code_set.summary()

    # ------------------------------------------------------------ heard

    @callback
    def async_refresh_watchers(self) -> None:
        """(Re)subscribe the 'new remote heard' watcher to room receivers."""
        if self._heard_unsub:
            self._heard_unsub()
            self._heard_unsub = None
        receivers: dict[str, str] = {}
        for area_id, room in self.storage.rooms.items():
            if not room.get("device_ids"):
                continue
            for receiver in self.room_receivers(area_id):
                receivers.setdefault(receiver, area_id)
        if not receivers:
            return

        @callback
        def listener(receiver: str, code: IRCode) -> None:
            self._on_heard(receivers.get(receiver), code)

        self._heard_unsub = self.hub.async_listen_many(list(receivers), listener)

    @callback
    def _on_heard(self, area_id: str | None, code: IRCode) -> None:
        if area_id is None or code.identity is None:
            return
        room = self.storage.rooms.get(area_id) or {}
        key = code.identity.device_key()
        for device_id in room.get("device_ids", []):
            device = self.storage.devices.get(device_id) or {}
            for entry in device.get("commands", {}).values():
                ident = (entry.get("code") or {}).get("identity")
                if ident and IRCode.from_dict(entry["code"]).identity.device_key() == key:  # type: ignore[union-attr]
                    return
        now = time.monotonic()
        state = self._heard.setdefault((area_id, key), _HeardState())
        state.times = [t for t in state.times if now - t < HEARD_WINDOW] + [now]
        if len(state.times) >= HEARD_THRESHOLD and (
            state.last_offer is None or now - state.last_offer > HEARD_COOLDOWN
        ):
            state.last_offer = now
            event = {
                "type": "remote_heard",
                "area_id": area_id,
                "room": self.area_name(area_id),
                "protocol": identity_label(code.identity),
            }
            self.hass.bus.async_fire(
                EVENT_REMOTE_HEARD, {k: v for k, v in event.items() if k != "type"}
            )
            self.async_notify(event)

    # --------------------------------------------------------- migration

    def migration_preview(self, dashboard_yaml: str, state_entity: str) -> dict[str, Any]:
        """Show what importing the old remote would do."""
        devices = parse_dashboard(dashboard_yaml)
        state = self.hass.states.get(state_entity)
        return {
            "devices": plan(devices, state.state if state else None),
            "state_found": state is not None,
        }

    def migration_run(
        self, user: User, dashboard_yaml: str, state_entity: str, area_id: str
    ) -> dict[str, Any]:
        """Import the old remote into a Broadlink-backed room (admin only).

        The old dashboard and helpers are left untouched.
        """
        perms.require_admin(user)
        room = self.room_or_raise(area_id, create=True)
        preview = self.migration_preview(dashboard_yaml, state_entity)
        created: list[str] = []
        for legacy in preview["devices"]:
            device = next(
                (
                    self.storage.devices[d]
                    for d in room["device_ids"]
                    if d in self.storage.devices
                    and self.storage.devices[d].get("transmitter") == legacy["remote_entity"]
                    and self.storage.devices[d].get("broadlink_device") == legacy["device"]
                ),
                None,
            )
            if device is None:
                device = self.create_device(
                    user,
                    area_id,
                    {
                        "name": legacy["device"].replace("_", " ").title()
                        if legacy["device"] != "tv"
                        else "TV",
                        "type": legacy["type"],
                        "backend": BACKEND_BROADLINK,
                        "transmitter": legacy["remote_entity"],
                        "broadlink_device": legacy["device"],
                    },
                )
            for cmd in legacy["commands"]:
                if not cmd["learned"]:
                    continue
                if cmd["command"] in device["commands"]:
                    continue
                self._set_entry(
                    device, cmd["command"], SOURCE_MIGRATED, named_on=legacy["remote_entity"]
                )
            created.append(device["id"])
        self._changed("device", area_id)
        return {"devices": created, "preview": preview}


def _setup_device(device: dict[str, Any]) -> dict[str, Any]:
    """Return a device for the setup view, with code labels instead of timings."""
    commands: dict[str, Any] = {}
    for name, entry in device.get("commands", {}).items():
        out = {k: v for k, v in entry.items() if k != "code"}
        if entry.get("code"):
            identity = IRCode.from_dict(entry["code"]).identity
            if identity is not None:
                out["label"] = identity_label(identity)
        commands[name] = out
    return {k: v for k, v in device.items() if k not in ("commands", "fast_keys", "firetv")} | {
        "commands": commands
    }


def _codes_match(a: IRCode, b: IRCode) -> bool:
    if a.identity and b.identity:
        return a.identity.key() == b.identity.key()
    return similar(a.timings, b.timings)


__all__ = ["BACKEND_INFRARED", "NotFound", "RemoteManager"]
