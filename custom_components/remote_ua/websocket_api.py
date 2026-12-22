"""Websocket API used by the card. Every call checks permissions server-side."""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Coroutine
import functools
from pathlib import Path
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized
import voluptuous as vol

from . import permissions as perms
from .backends import list_transmitters
from .const import (
    BACKENDS,
    DOMAIN,
    HOLDS,
    MODE_INHERIT,
    PERM_EDIT,
    PERM_LEARN,
    PERMISSION_MODES,
    SOURCE_CAPTURED,
    TEMPLATE_ROLE,
    TEMPLATE_ROOM,
)
from .device_types import DEVICE_TYPES
from .ircodec import CodeFormatError, IRCode, identity_label, parse_code
from .manager import NotFound, RemoteManager
from .migration import MigrationError

Handler = Callable[[HomeAssistant, ActiveConnection, dict[str, Any]], Coroutine[Any, Any, None]]


def _manager(hass: HomeAssistant) -> RemoteManager:
    manager: RemoteManager | None = hass.data.get(DOMAIN)
    if manager is None:
        raise HomeAssistantError("Universal Remote is not set up")
    return manager


def _guard(func: Handler) -> Handler:
    """Translate our exceptions into websocket errors."""

    @functools.wraps(func)
    async def wrapper(
        hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
    ) -> None:
        try:
            # Who may use the remote at all, checked before anything else.
            perms.require_use(connection.user, _manager(hass).access)
            await func(hass, connection, msg)
        except Unauthorized:
            connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "Not allowed")
        except NotFound as err:
            connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, str(err))
        except (CodeFormatError, MigrationError) as err:
            connection.send_error(msg["id"], websocket_api.ERR_INVALID_FORMAT, str(err))
        except HomeAssistantError as err:
            connection.send_error(msg["id"], websocket_api.ERR_HOME_ASSISTANT_ERROR, str(err))

    return wrapper


def _code_out(code: IRCode) -> dict[str, Any]:
    out = code.as_dict()
    out["label"] = identity_label(code.identity) if code.identity else None
    return out


_LAYOUT = vol.Schema({vol.Optional("sections", default=list): list}, extra=vol.ALLOW_EXTRA)
_PERM_RULE = vol.Schema(
    {
        vol.Required("mode"): vol.In((*PERMISSION_MODES, MODE_INHERIT)),
        vol.Optional("users", default=list): [str],
    }
)
_STEP = vol.Schema(
    {
        vol.Required("type"): vol.In(("command", "service", "delay")),
        vol.Optional("device_id"): str,
        vol.Optional("command"): str,
        vol.Optional("service"): str,
        vol.Optional("data"): dict,
        vol.Optional("target"): dict,
        vol.Optional("ms"): vol.Coerce(float),
    }
)
_ACTION = vol.Schema(
    {
        vol.Optional("id"): str,
        vol.Required("name"): str,
        vol.Optional("icon"): str,
        vol.Required("steps"): [_STEP],
    }
)


# ------------------------------------------------------------------ reading


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/overview"})
@websocket_api.async_response
@_guard
async def ws_overview(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Rooms, user settings, templates and device types."""
    manager = _manager(hass)
    # Pick up devices added to Home Assistant since the last look.
    await manager.async_auto_adopt()
    connection.send_result(msg["id"], manager.overview(connection.user))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/room", vol.Required("area_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_room(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """One room's remote for the calling user."""
    connection.send_result(msg["id"], _manager(hass).room_view(connection.user, msg["area_id"]))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/suggestions", vol.Required("area_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_suggestions(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Auto-detected devices in a room."""
    manager = _manager(hass)
    manager.check(connection.user, msg["area_id"], PERM_EDIT)
    connection.send_result(msg["id"], await manager.async_suggestions(msg["area_id"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/transmitters"})
@websocket_api.async_response
@_guard
async def ws_transmitters(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Every transmitter and receiver."""
    connection.send_result(msg["id"], list_transmitters(hass))


# ------------------------------------------------------- personal settings


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/user/update",
        vol.Optional("last_room"): vol.Any(str, None),
        vol.Optional("hold"): vol.In(HOLDS),
        vol.Optional("hold_minutes"): vol.All(int, vol.Range(min=1, max=24 * 60)),
        vol.Optional("default_template"): vol.Any(str, None),
        vol.Optional("area_entity"): vol.Any(str, None),
        vol.Optional("manual"): bool,
    }
)
@websocket_api.async_response
@_guard
async def ws_user_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change the caller's own settings (never anyone else's)."""
    changes = {k: v for k, v in msg.items() if k not in ("id", "type")}
    _manager(hass).set_user(connection.user, changes)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/room/focus",
        vol.Required("area_id"): str,
        vol.Required("device_id"): vol.Any(str, None),
    }
)
@websocket_api.async_response
@_guard
async def ws_room_focus(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Pick which device the on-screen controls drive (for this user)."""
    _manager(hass).set_focus(connection.user, msg["area_id"], msg["device_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/guess"})
@websocket_api.async_response
@_guard
async def ws_guess(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Guess the caller's room (applies their hold setting)."""
    connection.send_result(msg["id"], _manager(hass).guess_room(connection.user))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/layout/choose",
        vol.Required("area_id"): str,
        vol.Required("template_id"): vol.Any(str, None),
    }
)
@websocket_api.async_response
@_guard
async def ws_layout_choose(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Follow a template in one room (caller only)."""
    _manager(hass).choose_room_template(connection.user, msg["area_id"], msg["template_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/layout/save",
        vol.Required("area_id"): str,
        vol.Required("layout"): _LAYOUT,
    }
)
@websocket_api.async_response
@_guard
async def ws_layout_save(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Save the caller's layout for a room."""
    template = _manager(hass).save_layout(connection.user, msg["area_id"], msg["layout"])
    connection.send_result(msg["id"], {"template_id": template["id"]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/layout/save_default",
        vol.Required("area_id"): str,
        vol.Required("layout"): _LAYOUT,
    }
)
@websocket_api.async_response
@_guard
async def ws_layout_save_default(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Save a layout as the room's default for everyone."""
    template = _manager(hass).save_room_default(connection.user, msg["area_id"], msg["layout"])
    connection.send_result(msg["id"], {"template_id": template["id"]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/template/save",
        vol.Optional("template_id"): str,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Required("kind"): vol.In((TEMPLATE_ROLE, TEMPLATE_ROOM)),
        vol.Required("shared"): bool,
        vol.Optional("area_id"): vol.Any(str, None),
        vol.Required("layout"): _LAYOUT,
    }
)
@websocket_api.async_response
@_guard
async def ws_template_save(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Save a personal template, or a shared one (edit permission)."""
    template = _manager(hass).save_template(
        connection.user,
        name=msg["name"],
        kind=msg["kind"],
        shared=msg["shared"],
        area_id=msg.get("area_id"),
        layout=msg["layout"],
        template_id=msg.get("template_id"),
    )
    connection.send_result(msg["id"], template)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/template/delete", vol.Required("template_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_template_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Delete a template."""
    _manager(hass).delete_template(connection.user, msg["template_id"])
    connection.send_result(msg["id"])


# -------------------------------------------------------------------- setup


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/room/update",
        vol.Required("area_id"): str,
        vol.Optional("roles"): {str: vol.Any(str, None)},
        vol.Optional("transmitters"): [str],
        vol.Optional("receivers"): [str],
        vol.Optional("default_template"): vol.Any(str, None),
        vol.Optional("actions"): [_ACTION],
        vol.Optional("lights"): {
            vol.Optional("enabled", default=True): bool,
            vol.Optional("exclude", default=list): [str],
        },
        vol.Optional("plugs"): {
            vol.Optional("enabled", default=True): bool,
            vol.Optional("show", default=list): [str],
            vol.Optional("hide", default=list): [str],
        },
        vol.Optional("entities"): [vol.All(str, vol.Match(r"^[a-z0-9_]+\.[a-z0-9_]+$"))],
        vol.Optional("permissions"): {vol.In((PERM_LEARN, PERM_EDIT)): _PERM_RULE},
    }
)
@websocket_api.async_response
@_guard
async def ws_room_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change a room's setup."""
    changes = {k: v for k, v in msg.items() if k not in ("id", "type", "area_id")}
    if "roles" in changes:
        changes["roles"] = {k: v for k, v in changes["roles"].items() if v}
    _manager(hass).update_room(connection.user, msg["area_id"], changes)
    connection.send_result(msg["id"])


_DEVICE_FIELDS: dict[Any, Any] = {
    vol.Optional("device_type"): vol.In(tuple(DEVICE_TYPES)),
    vol.Optional("backend"): vol.In(BACKENDS),
    vol.Optional("transmitter"): vol.Any(str, None),
    vol.Optional("fallback_transmitter"): vol.Any(str, None),
    vol.Optional("broadlink_device"): str,
    vol.Optional("entity_id"): vol.Any(str, None),
    vol.Optional("apps"): vol.Any([str], None),
}


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/device/create",
        vol.Required("area_id"): str,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Optional("import_learned", default=False): bool,
        **_DEVICE_FIELDS,
    }
)
@websocket_api.async_response
@_guard
async def ws_device_create(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Add a device to a room."""
    skip = ("id", "type", "area_id", "device_type", "import_learned")
    data = {k: v for k, v in msg.items() if k not in skip}
    data["type"] = msg.get("device_type", "generic")
    manager = _manager(hass)
    device = manager.create_device(connection.user, msg["area_id"], data)
    if msg.get("import_learned") and device["backend"] == "broadlink":
        await manager.async_import_broadlink(connection.user, device["id"])
    connection.send_result(
        msg["id"], {"device_id": device["id"], "commands": len(device["commands"])}
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/device/update",
        vol.Required("device_id"): str,
        vol.Optional("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Optional("area_id"): str,
        vol.Optional("extra_commands"): [str],
        vol.Optional("refresh"): bool,
        **_DEVICE_FIELDS,
    }
)
@websocket_api.async_response
@_guard
async def ws_device_update(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change a device."""
    changes = {k: v for k, v in msg.items() if k not in ("id", "type", "device_id", "device_type")}
    if "device_type" in msg:
        changes["type"] = msg["device_type"]
    _manager(hass).update_device(connection.user, msg["device_id"], changes)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/device/delete", vol.Required("device_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_device_delete(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Remove a device."""
    _manager(hass).delete_device(connection.user, msg["device_id"])
    connection.send_result(msg["id"])


_NETWORK_ACTION = vol.Any(
    vol.Schema({vol.Required("kind"): vol.In(("remote", "adb")), vol.Required("command"): str}),
    vol.Schema(
        {
            vol.Required("kind"): "service",
            vol.Required("service"): vol.Match(r"^media_player\.[a-z_]+$"),
            vol.Optional("data", default=dict): dict,
        }
    ),
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/code/network",
        vol.Required("device_id"): str,
        vol.Required("command"): str,
        vol.Required("action"): _NETWORK_ACTION,
    }
)
@websocket_api.async_response
@_guard
async def ws_code_network(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Set by hand what a network device's button sends."""
    _manager(hass).set_network_command(
        connection.user, msg["device_id"], msg["command"], msg["action"]
    )
    connection.send_result(msg["id"])


# --------------------------------------------------------------- sending


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/send",
        vol.Required("device_id"): str,
        vol.Required("command"): str,
        vol.Optional("confirm", default=False): bool,
    }
)
@websocket_api.async_response
@_guard
async def ws_send(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Press a button."""
    result = await _manager(hass).async_send(
        connection.user, msg["device_id"], msg["command"], connection.context(msg), msg["confirm"]
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/action/run",
        vol.Required("area_id"): str,
        vol.Required("action_id"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_action_run(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Run a room action."""
    await _manager(hass).async_run_action(msg["area_id"], msg["action_id"], connection.context(msg))
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/control",
        vol.Required("area_id"): str,
        vol.Required("target"): str,
        vol.Optional("action", default="press"): vol.In(
            ("press", "brightness", "turn_on", "turn_off")
        ),
        vol.Optional("value"): vol.All(int, vol.Range(min=0, max=100)),
    }
)
@websocket_api.async_response
@_guard
async def ws_control(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Press an entity control, switch a plug, or switch or dim the room's lights."""
    await _manager(hass).async_control(
        msg["area_id"], msg["target"], msg["action"], msg.get("value"), connection.context(msg)
    )
    connection.send_result(msg["id"])


# ---------------------------------------------------------------- codes


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/code/paste",
        vol.Required("device_id"): str,
        vol.Required("command"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("code"): str,
        vol.Optional("format", default="auto"): vol.In(("auto", "raw", "pronto", "broadlink")),
    }
)
@websocket_api.async_response
@_guard
async def ws_code_paste(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Store a pasted code."""
    manager = _manager(hass)
    manager.check(connection.user, manager.device_or_raise(msg["device_id"])["area_id"], PERM_LEARN)
    code = parse_code(msg["code"], msg["format"])
    manager.set_code(connection.user, msg["device_id"], msg["command"], code)
    connection.send_result(msg["id"], _code_out(code))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/code/store",
        vol.Required("device_id"): str,
        vol.Required("command"): vol.All(str, vol.Length(min=1, max=40)),
        vol.Required("code"): dict,
    }
)
@websocket_api.async_response
@_guard
async def ws_code_store(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Store a code captured on a native receiver."""
    try:
        code = IRCode.from_dict(msg["code"])
    except (KeyError, TypeError, ValueError) as err:
        raise CodeFormatError("bad code") from err
    _manager(hass).set_code(
        connection.user, msg["device_id"], msg["command"], code, SOURCE_CAPTURED
    )
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/code/clear",
        vol.Required("device_id"): str,
        vol.Required("command"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_code_clear(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Forget a code."""
    _manager(hass).clear_code(connection.user, msg["device_id"], msg["command"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/learn/broadlink",
        vol.Required("device_id"): str,
        vol.Required("command"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_learn_broadlink(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Learn one button on the device's Broadlink."""
    entry = await _manager(hass).async_learn_broadlink(
        connection.user, msg["device_id"], msg["command"], connection.context(msg)
    )
    connection.send_result(msg["id"], {"source": entry["source"]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/fast_keys/learn",
        vol.Required("device_id"): str,
        vol.Required("command"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_fast_key_learn(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Learn one fast key from the TV's own remote."""
    result = await _manager(hass).async_learn_fast_key(
        connection.user, msg["device_id"], msg["command"]
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/firetv/pin", vol.Required("device_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_firetv_pin(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Show a pairing PIN on the Fire TV."""
    await _manager(hass).async_firetv_show_pin(connection.user, msg["device_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/firetv/pair",
        vol.Required("device_id"): str,
        vol.Required("pin"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_firetv_pair(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Pair with the Fire TV's own API."""
    await _manager(hass).async_firetv_pair(connection.user, msg["device_id"], msg["pin"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/firetv/unpair", vol.Required("device_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_firetv_unpair(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Stop using the Fire TV's own API."""
    _manager(hass).firetv_unpair(connection.user, msg["device_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/fast_keys/forget", vol.Required("device_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_fast_keys_forget(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Forget a device's fast keys."""
    _manager(hass).forget_fast_keys(connection.user, msg["device_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/capture",
        vol.Required("area_id"): str,
        vol.Required("receivers"): [str],
    }
)
@websocket_api.async_response
@_guard
async def ws_capture(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Stream received signals to this connection only (per-user learn mode)."""
    manager = _manager(hass)
    manager.check(connection.user, msg["area_id"], PERM_LEARN)

    @callback
    def listener(receiver: str, code: IRCode) -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"receiver": receiver, "code": _code_out(code)})
        )

    connection.subscriptions[msg["id"]] = manager.hub.async_listen_many(msg["receivers"], listener)
    connection.send_result(msg["id"])


# --------------------------------------------------------------- library


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/search",
        vol.Optional("query", default=""): str,
        vol.Optional("category"): vol.Any(str, None),
    }
)
@websocket_api.async_response
@_guard
async def ws_library_search(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Search the library chain."""
    connection.send_result(
        msg["id"], await _manager(hass).library.async_search(msg["query"], msg.get("category"))
    )


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/library/get", vol.Required("set_id"): str}
)
@websocket_api.async_response
@_guard
async def ws_library_get(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """One code set's summary."""
    code_set = await _manager(hass).library.async_get(msg["set_id"])
    if code_set is None:
        raise NotFound(msg["set_id"])
    connection.send_result(msg["id"], code_set.summary())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/import",
        vol.Required("text"): vol.All(str, vol.Length(min=1, max=2_000_000)),
        vol.Optional("name"): str,
        vol.Optional("brand"): str,
        vol.Optional("model"): str,
        vol.Optional("category"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_library_import(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Import a Flipper .ir or HAIR wig file."""
    meta: dict[str, Any] = {k: msg[k] for k in ("name", "brand", "model", "category") if k in msg}
    connection.send_result(
        msg["id"], _manager(hass).import_library(connection.user, msg["text"], meta)
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/identify",
        vol.Required("area_id"): str,
        vol.Required("codes"): [dict],
        vol.Optional("brand"): vol.Any(str, None),
        vol.Optional("category"): vol.Any(str, None),
    }
)
@websocket_api.async_response
@_guard
async def ws_identify(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Find code sets matching captured presses."""
    try:
        codes = [IRCode.from_dict(c) for c in msg["codes"]]
    except (KeyError, TypeError, ValueError) as err:
        raise CodeFormatError("bad code") from err
    result = await _manager(hass).async_identify(
        connection.user, msg["area_id"], codes, msg.get("brand"), msg.get("category")
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/bind",
        vol.Required("device_id"): str,
        vol.Required("set_id"): str,
        vol.Optional("overwrite", default=False): bool,
    }
)
@websocket_api.async_response
@_guard
async def ws_bind(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Bind a code set to a device."""
    result = await _manager(hass).async_bind_set(
        connection.user, msg["device_id"], msg["set_id"], msg["overwrite"]
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/candidate/send",
        vol.Required("device_id"): str,
        vol.Required("set_id"): str,
        vol.Optional("command", default="power"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_candidate_send(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Try-and-confirm: send one button of a candidate set."""
    result = await _manager(hass).async_send_candidate(
        connection.user, msg["device_id"], msg["set_id"], msg["command"], connection.context(msg)
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/train",
        vol.Required("device_id"): str,
        vol.Required("commands"): [str],
        vol.Required("source"): str,
        vol.Required("target"): str,
    }
)
@websocket_api.async_response
@_guard
async def ws_train(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Auto-train: use one transmitter to teach a learner, with progress."""
    manager = _manager(hass)
    device = manager.device_or_raise(msg["device_id"])
    manager.check(connection.user, device["area_id"], PERM_LEARN)
    cancelled = asyncio.Event()

    @callback
    def cancel() -> None:
        cancelled.set()

    connection.subscriptions[msg["id"]] = cancel
    connection.send_result(msg["id"])

    def progress(event: dict[str, Any]) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], event))

    try:
        result = await manager.async_train(
            connection.user,
            device_id=msg["device_id"],
            commands=msg["commands"],
            source=msg["source"],
            target=msg["target"],
            context=connection.context(msg),
            progress=progress,
            cancelled=cancelled,
        )
    except HomeAssistantError as err:
        progress({"type": "done", "error": str(err)})
        return
    progress({"type": "done", **result})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@websocket_api.async_response
@_guard
async def ws_subscribe(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change notices, and 'new remote heard' offers for users allowed to learn."""
    manager = _manager(hass)
    user = connection.user

    @callback
    def forward(event: dict[str, Any]) -> None:
        if event.get("type") == "remote_heard":
            room = manager.storage.rooms.get(event["area_id"])
            if not perms.allowed(user, manager.global_permissions, room, PERM_LEARN):
                return
        connection.send_message(websocket_api.event_message(msg["id"], event))

    connection.subscriptions[msg["id"]] = manager.async_subscribe(forward)
    connection.send_result(msg["id"])


# -------------------------------------------------------------- migration


def _read_config_file(hass: HomeAssistant, rel_path: str) -> str:
    base = Path(hass.config.config_dir).resolve()
    path = (base / rel_path).resolve()
    if base not in path.parents or path.suffix not in (".yaml", ".yml"):
        raise HomeAssistantError("only YAML files inside the config folder can be read")
    try:
        return path.read_text(encoding="utf-8")
    except OSError as err:
        raise NotFound(f"cannot read {rel_path}") from err


_MIGRATE: dict[Any, Any] = {
    vol.Optional("dashboard_yaml"): str,
    vol.Optional("dashboard_path", default="www/tv_soundbar_remote_dashboard.yaml"): str,
    vol.Optional("state_entity", default="input_text.ir_remote_state"): str,
}


async def _dashboard_text(hass: HomeAssistant, msg: dict[str, Any]) -> str:
    if msg.get("dashboard_yaml"):
        return str(msg["dashboard_yaml"])
    return await hass.async_add_executor_job(_read_config_file, hass, msg["dashboard_path"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/migrate/preview", **_MIGRATE})
@websocket_api.async_response
@_guard
async def ws_migrate_preview(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Show what importing the old dashboard would do (admin)."""
    perms.require_admin(connection.user)
    text = await _dashboard_text(hass, msg)
    connection.send_result(msg["id"], _manager(hass).migration_preview(text, msg["state_entity"]))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/migrate/run", vol.Required("area_id"): str, **_MIGRATE}
)
@websocket_api.async_response
@_guard
async def ws_migrate_run(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Import the old dashboard into a room (admin). Leaves the old setup alone."""
    perms.require_admin(connection.user)
    text = await _dashboard_text(hass, msg)
    result = _manager(hass).migration_run(
        connection.user, text, msg["state_entity"], msg["area_id"]
    )
    connection.send_result(msg["id"], result)


COMMANDS = (
    ws_overview,
    ws_room,
    ws_suggestions,
    ws_transmitters,
    ws_user_update,
    ws_guess,
    ws_room_focus,
    ws_layout_choose,
    ws_layout_save,
    ws_layout_save_default,
    ws_template_save,
    ws_template_delete,
    ws_room_update,
    ws_device_create,
    ws_device_update,
    ws_device_delete,
    ws_send,
    ws_action_run,
    ws_control,
    ws_code_paste,
    ws_code_store,
    ws_code_clear,
    ws_code_network,
    ws_learn_broadlink,
    ws_fast_key_learn,
    ws_fast_keys_forget,
    ws_firetv_pin,
    ws_firetv_pair,
    ws_firetv_unpair,
    ws_capture,
    ws_library_search,
    ws_library_get,
    ws_library_import,
    ws_identify,
    ws_bind,
    ws_candidate_send,
    ws_train,
    ws_subscribe,
    ws_migrate_preview,
    ws_migrate_run,
)


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register every command once."""
    for command in COMMANDS:
        websocket_api.async_register_command(hass, command)
