"""Serve the bundled card from a content-versioned URL."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import CARD_FILENAME, CARD_URL_BASE, DOMAIN

CARD_PATH = Path(__file__).parent / "frontend" / CARD_FILENAME
_STATIC_KEY = f"{DOMAIN}_static_registered"


def file_hash(path: Path) -> str:
    """Return the first 12 hex chars of a file's sha256 (blocking)."""
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def card_url(digest: str) -> str:
    """Return the versioned card URL."""
    return f"{CARD_URL_BASE}/{CARD_FILENAME}?v={digest}"


async def async_register_card(hass: HomeAssistant) -> str:
    """Serve the card and add it to every frontend load. Returns the URL."""
    digest = await hass.async_add_executor_job(file_hash, CARD_PATH)
    if not hass.data.get(_STATIC_KEY):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(f"{CARD_URL_BASE}/{CARD_FILENAME}", str(CARD_PATH), True)]
        )
        hass.data[_STATIC_KEY] = True
    url = card_url(digest)
    add_extra_js_url(hass, url)
    return url


def unregister_card(hass: HomeAssistant, url: str) -> None:
    """Stop adding the card to frontend loads."""
    remove_extra_js_url(hass, url)
