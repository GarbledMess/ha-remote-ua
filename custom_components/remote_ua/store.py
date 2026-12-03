"""Versioned storage for rooms, devices, codes, templates and user settings."""

from __future__ import annotations

import asyncio
from copy import deepcopy
from typing import Any
import uuid

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import (
    HOLD_GUESS_ON_OPEN,
    MODE_INHERIT,
    PERMISSIONS,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)

SAVE_DELAY = 2


def new_id() -> str:
    """Return a new short unique id."""
    return uuid.uuid4().hex[:12]


def default_data() -> dict[str, Any]:
    """Return empty storage."""
    return {"rooms": {}, "devices": {}, "templates": {}, "users": {}, "imports": {}}


def default_room(area_id: str) -> dict[str, Any]:
    """Return a new room record."""
    return {
        "area_id": area_id,
        "device_ids": [],
        "actions": [],
        "roles": {},
        "transmitters": [],
        "receivers": [],
        "default_template": None,
        "permissions": {perm: {"mode": MODE_INHERIT, "users": []} for perm in PERMISSIONS},
    }


def default_user() -> dict[str, Any]:
    """Return new per-user settings."""
    return {
        "last_room": None,
        "hold": HOLD_GUESS_ON_OPEN,
        "hold_minutes": 10,
        "default_template": None,
        "rooms": {},
    }


class _RemoteStore(Store[dict[str, Any]]):
    """Store with schema migrations."""

    async def _async_migrate_func(
        self,
        old_major_version: int,
        old_minor_version: int,
        old_data: dict[str, Any],
    ) -> dict[str, Any]:
        """Migrate older storage layouts.

        Version 1.1 is the first schema; later versions add steps here.
        """
        data = default_data()
        data.update(old_data)
        return data


class RemoteStorage:
    """In-memory model backed by HA storage."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise."""
        self.hass = hass
        self._store = _RemoteStore(
            hass, STORAGE_VERSION, STORAGE_KEY, minor_version=STORAGE_MINOR_VERSION
        )
        self.data: dict[str, Any] = default_data()
        self.lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Load from disk."""
        loaded = await self._store.async_load()
        if loaded:
            data = default_data()
            data.update(loaded)
            self.data = data

    @callback
    def async_schedule_save(self) -> None:
        """Save soon."""
        self._store.async_delay_save(lambda: self.data, SAVE_DELAY)

    async def async_save_now(self) -> None:
        """Save immediately."""
        await self._store.async_save(self.data)

    # ------------------------------------------------------------------ rooms

    @property
    def rooms(self) -> dict[str, dict[str, Any]]:
        """Rooms keyed by area id."""
        return self.data["rooms"]

    @property
    def devices(self) -> dict[str, dict[str, Any]]:
        """Devices keyed by id."""
        return self.data["devices"]

    @property
    def templates(self) -> dict[str, dict[str, Any]]:
        """Templates keyed by id."""
        return self.data["templates"]

    @property
    def users(self) -> dict[str, dict[str, Any]]:
        """Per-user settings keyed by HA user id."""
        return self.data["users"]

    @property
    def imports(self) -> dict[str, dict[str, Any]]:
        """User-imported library code sets keyed by id."""
        return self.data["imports"]

    @callback
    def room(self, area_id: str, create: bool = False) -> dict[str, Any] | None:
        """Return a room, optionally creating it."""
        room = self.rooms.get(area_id)
        if room is None and create:
            room = self.rooms[area_id] = default_room(area_id)
        return room

    @callback
    def user(self, user_id: str) -> dict[str, Any]:
        """Return (creating) a user's settings."""
        user = self.users.get(user_id)
        if user is None:
            user = self.users[user_id] = default_user()
        return user

    @callback
    def snapshot(self) -> dict[str, Any]:
        """Return a deep copy of all data."""
        return deepcopy(self.data)
