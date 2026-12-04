"""The Universal Remote sidebar panel."""

from __future__ import annotations

from typing import Any

from homeassistant.components import frontend, panel_custom
from homeassistant.core import HomeAssistant

from .const import (
    CONF_ACCESS,
    CONF_PANEL,
    CONF_PANEL_ICON,
    CONF_PANEL_TITLE,
    DEFAULT_PANEL_ICON,
    DEFAULT_PANEL_TITLE,
    MODE_ADMINS,
    PANEL_ELEMENT,
    PANEL_URL_PATH,
)
from .permissions import default_access


def panel_enabled(options: dict[str, Any]) -> bool:
    """Return True if the sidebar entry is switched on."""
    return bool(options.get(CONF_PANEL, True))


async def async_register_panel(
    hass: HomeAssistant, options: dict[str, Any], module_url: str
) -> None:
    """Add the remote to the sidebar.

    Home Assistant's sidebar can only hide a panel from non-admins
    (``require_admin``); it has no per-user list. So "admins only" hides the
    entry, and "selected users" shows it to everyone but the integration
    refuses every call from anyone not selected, and the panel says so.
    """
    access = options.get(CONF_ACCESS) or default_access()
    title = options.get(CONF_PANEL_TITLE) or DEFAULT_PANEL_TITLE
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=title,
        sidebar_icon=options.get(CONF_PANEL_ICON) or DEFAULT_PANEL_ICON,
        # The same versioned URL the card loads from, so the browser loads
        # the bundle once and the panel picks up updates with the card.
        module_url=module_url,
        config={"title": title},
        require_admin=access.get("mode") == MODE_ADMINS,
    )


def remove_panel(hass: HomeAssistant) -> None:
    """Take the remote out of the sidebar."""
    frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
