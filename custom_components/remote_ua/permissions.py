"""Permission checks, enforced server-side on every call."""

from __future__ import annotations

from typing import Any

from homeassistant.auth.models import User
from homeassistant.exceptions import Unauthorized

from .const import (
    MODE_ADMINS,
    MODE_EVERYONE,
    MODE_INHERIT,
    MODE_SELECTED,
    PERM_EDIT,
    PERM_LEARN,
    PERMISSIONS,
)


def default_global_permissions() -> dict[str, dict[str, Any]]:
    """Return the default global permission settings."""
    return {perm: {"mode": MODE_ADMINS, "users": []} for perm in PERMISSIONS}


def effective_rule(
    global_perms: dict[str, Any], room: dict[str, Any] | None, perm: str
) -> dict[str, Any]:
    """Return the rule that applies for a permission in a room."""
    if room is not None:
        override = room.get("permissions", {}).get(perm)
        if override and override.get("mode", MODE_INHERIT) != MODE_INHERIT:
            return override
    rule = global_perms.get(perm)
    if not rule or rule.get("mode") not in (MODE_ADMINS, MODE_EVERYONE, MODE_SELECTED):
        return {"mode": MODE_ADMINS, "users": []}
    return rule


def allowed(
    user: User | None,
    global_perms: dict[str, Any],
    room: dict[str, Any] | None,
    perm: str,
) -> bool:
    """Return True if the user holds the permission in the room.

    Admins always hold every permission. ``room`` of None checks the global
    rule only.
    """
    if user is None:
        return False
    if user.is_admin:
        return True
    rule = effective_rule(global_perms, room, perm)
    mode = rule.get("mode")
    if mode == MODE_EVERYONE:
        return True
    if mode == MODE_SELECTED:
        return user.id in rule.get("users", [])
    return False


def require(
    user: User | None,
    global_perms: dict[str, Any],
    room: dict[str, Any] | None,
    perm: str,
) -> None:
    """Raise Unauthorized unless the user holds the permission."""
    if not allowed(user, global_perms, room, perm):
        raise Unauthorized(perm_category=perm)


def default_access() -> dict[str, Any]:
    """Who can use the remote by default: everyone (as before access existed)."""
    return {"mode": MODE_EVERYONE, "users": []}


def can_use(user: User | None, access: dict[str, Any] | None) -> bool:
    """Return True if the user may open and press the remote at all.

    This gates every websocket call and service call made by a user, the
    sidebar panel and the dashboard card alike. Admins always may.
    """
    if user is None:
        return False
    if user.is_admin:
        return True
    rule = access or default_access()
    mode = rule.get("mode")
    if mode == MODE_EVERYONE:
        return True
    if mode == MODE_SELECTED:
        return user.id in rule.get("users", [])
    return False


def require_use(user: User | None, access: dict[str, Any] | None) -> None:
    """Raise Unauthorized unless the user may use the remote."""
    if not can_use(user, access):
        raise Unauthorized(perm_category="use")


def require_admin(user: User | None) -> None:
    """Raise Unauthorized unless the user is an admin."""
    if user is None or not user.is_admin:
        raise Unauthorized()


def summary(
    user: User | None, global_perms: dict[str, Any], room: dict[str, Any] | None
) -> dict[str, bool]:
    """Return the user's permissions for a room."""
    return {
        PERM_LEARN: allowed(user, global_perms, room, PERM_LEARN),
        PERM_EDIT: allowed(user, global_perms, room, PERM_EDIT),
        "admin": bool(user and user.is_admin),
    }
