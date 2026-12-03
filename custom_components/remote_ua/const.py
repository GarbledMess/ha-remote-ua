"""Constants for the Universal Remote integration."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "remote_ua"
NAME: Final = "Universal Remote"

STORAGE_KEY: Final = f"{DOMAIN}.data"
STORAGE_VERSION: Final = 1
STORAGE_MINOR_VERSION: Final = 1

CACHE_DIR: Final = f"{DOMAIN}_cache"

# Card
CARD_FILENAME: Final = "remote-ua-card.js"
CARD_URL_BASE: Final = f"/{DOMAIN}"

# Sidebar panel
PANEL_URL_PATH: Final = "remote-ua"
PANEL_ELEMENT: Final = "remote-ua-panel"
CONF_PANEL: Final = "panel_enabled"
CONF_PANEL_TITLE: Final = "panel_title"
CONF_PANEL_ICON: Final = "panel_icon"
DEFAULT_PANEL_TITLE: Final = "Remote"
DEFAULT_PANEL_ICON: Final = "mdi:remote"

# Permissions
PERM_LEARN: Final = "learn"
PERM_EDIT: Final = "edit"
PERMISSIONS: Final = (PERM_LEARN, PERM_EDIT)

MODE_ADMINS: Final = "admins"
MODE_EVERYONE: Final = "everyone"
MODE_SELECTED: Final = "selected"
MODE_INHERIT: Final = "inherit"
PERMISSION_MODES: Final = (MODE_ADMINS, MODE_EVERYONE, MODE_SELECTED)

CONF_PERMISSIONS: Final = "permissions"
CONF_ACCESS: Final = "access"
CONF_FLIPPER: Final = "flipper_enabled"
CONF_HAIR: Final = "hair_enabled"

# Backends
BACKEND_BROADLINK: Final = "broadlink"
BACKEND_INFRARED: Final = "infrared"
BACKEND_NETWORK: Final = "network"
BACKENDS: Final = (BACKEND_BROADLINK, BACKEND_INFRARED, BACKEND_NETWORK)

# Code sources
SOURCE_BROADLINK_NAMED: Final = "broadlink_named"
SOURCE_CAPTURED: Final = "captured"
SOURCE_LIBRARY: Final = "library"
SOURCE_PASTED: Final = "pasted"
SOURCE_TRAINED: Final = "trained"
SOURCE_MIGRATED: Final = "migrated"
SOURCE_NETWORK: Final = "network"

# Room choice behaviour ("hold")
HOLD_STICKY: Final = "sticky"
HOLD_GUESS_ON_OPEN: Final = "guess_on_open"
HOLD_GUESS_AFTER: Final = "guess_after"
HOLDS: Final = (HOLD_STICKY, HOLD_GUESS_ON_OPEN, HOLD_GUESS_AFTER)

# Template kinds
TEMPLATE_ROLE: Final = "role"
TEMPLATE_ROOM: Final = "room"
FULL_TEMPLATE_ID: Final = "builtin:full"

# Events
EVENT_REMOTE_HEARD: Final = f"{DOMAIN}_new_remote_heard"
