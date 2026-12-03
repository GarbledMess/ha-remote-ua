"""Config and options flow: remote access, sidebar entry, global permissions."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers.selector import (
    BooleanSelector,
    IconSelector,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)
import voluptuous as vol

from .const import (
    CONF_ACCESS,
    CONF_FLIPPER,
    CONF_HAIR,
    CONF_PANEL,
    CONF_PANEL_ICON,
    CONF_PANEL_TITLE,
    CONF_PERMISSIONS,
    DEFAULT_PANEL_ICON,
    DEFAULT_PANEL_TITLE,
    DOMAIN,
    MODE_ADMINS,
    NAME,
    PERM_EDIT,
    PERM_LEARN,
    PERMISSION_MODES,
)
from .permissions import default_access, default_global_permissions

SECTION_ACCESS = "access"
SECTION_PERMISSIONS = "permissions"
SECTION_LIBRARY = "library"


def default_options() -> dict[str, Any]:
    """Options for a new entry."""
    return {
        CONF_ACCESS: default_access(),
        CONF_PANEL: True,
        CONF_PANEL_TITLE: DEFAULT_PANEL_TITLE,
        CONF_PANEL_ICON: DEFAULT_PANEL_ICON,
        CONF_PERMISSIONS: default_global_permissions(),
        CONF_FLIPPER: True,
        CONF_HAIR: True,
    }


class RemoteConfigFlow(ConfigFlow, domain=DOMAIN):
    """Single-instance setup."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Create the one entry."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title=NAME, data={}, options=default_options())
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Options."""
        return RemoteOptionsFlow()


class RemoteOptionsFlow(OptionsFlow):
    """Remote access, sidebar entry, global permissions and library sources."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Edit options."""
        current = {**default_options(), **self.config_entry.options}
        perms = current[CONF_PERMISSIONS]
        access = current[CONF_ACCESS]
        if user_input is not None:
            acc = user_input[SECTION_ACCESS]
            per = user_input[SECTION_PERMISSIONS]
            lib = user_input[SECTION_LIBRARY]
            return self.async_create_entry(
                data={
                    CONF_ACCESS: {
                        "mode": acc["access_mode"],
                        "users": acc.get("access_users", []),
                    },
                    CONF_PANEL: acc[CONF_PANEL],
                    CONF_PANEL_TITLE: (acc.get(CONF_PANEL_TITLE) or "").strip()
                    or DEFAULT_PANEL_TITLE,
                    CONF_PANEL_ICON: acc.get(CONF_PANEL_ICON) or DEFAULT_PANEL_ICON,
                    CONF_PERMISSIONS: {
                        PERM_LEARN: {
                            "mode": per["learn_mode"],
                            "users": per.get("learn_users", []),
                        },
                        PERM_EDIT: {
                            "mode": per["edit_mode"],
                            "users": per.get("edit_users", []),
                        },
                    },
                    CONF_FLIPPER: lib[CONF_FLIPPER],
                    CONF_HAIR: lib[CONF_HAIR],
                }
            )
        users = [
            SelectOptionDict(value=u.id, label=u.name or u.id)
            for u in await self.hass.auth.async_get_users()
            if not u.system_generated and u.is_active
        ]
        modes = SelectSelector(
            SelectSelectorConfig(
                options=list(PERMISSION_MODES),
                translation_key="permission_mode",
                mode=SelectSelectorMode.LIST,
            )
        )
        people = SelectSelector(SelectSelectorConfig(options=users, multiple=True))
        schema = vol.Schema(
            {
                vol.Required(SECTION_ACCESS): section(
                    vol.Schema(
                        {
                            vol.Required(
                                "access_mode", default=access.get("mode", MODE_ADMINS)
                            ): modes,
                            vol.Optional("access_users", default=access.get("users", [])): people,
                            vol.Required(CONF_PANEL, default=current[CONF_PANEL]): (
                                BooleanSelector()
                            ),
                            vol.Optional(
                                CONF_PANEL_TITLE, default=current[CONF_PANEL_TITLE]
                            ): TextSelector(),
                            vol.Optional(
                                CONF_PANEL_ICON, default=current[CONF_PANEL_ICON]
                            ): IconSelector(),
                        }
                    ),
                    {"collapsed": False},
                ),
                vol.Required(SECTION_PERMISSIONS): section(
                    vol.Schema(
                        {
                            vol.Required(
                                "learn_mode", default=perms[PERM_LEARN].get("mode", MODE_ADMINS)
                            ): modes,
                            vol.Optional(
                                "learn_users", default=perms[PERM_LEARN].get("users", [])
                            ): people,
                            vol.Required(
                                "edit_mode", default=perms[PERM_EDIT].get("mode", MODE_ADMINS)
                            ): modes,
                            vol.Optional(
                                "edit_users", default=perms[PERM_EDIT].get("users", [])
                            ): people,
                        }
                    ),
                    {"collapsed": True},
                ),
                vol.Required(SECTION_LIBRARY): section(
                    vol.Schema(
                        {
                            vol.Required(CONF_FLIPPER, default=current[CONF_FLIPPER]): (
                                BooleanSelector()
                            ),
                            vol.Required(CONF_HAIR, default=current[CONF_HAIR]): (
                                BooleanSelector()
                            ),
                        }
                    ),
                    {"collapsed": True},
                ),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
