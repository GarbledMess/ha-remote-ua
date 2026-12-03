"""Config and options flow."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.const import DOMAIN


async def test_user_flow_creates_single_entry(hass: HomeAssistant) -> None:
    """One entry with admin-only defaults."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"]["permissions"]["learn"]["mode"] == "admins"
    assert result["options"]["permissions"]["edit"]["mode"] == "admins"

    again = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert again["type"] is FlowResultType.ABORT


async def test_options_flow_sets_permissions(
    hass: HomeAssistant, setup_integration: MockConfigEntry, hass_admin_user
) -> None:
    """Global permissions are edited in the options flow."""
    result = await hass.config_entries.options.async_init(setup_integration.entry_id)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            "learn_mode": "selected",
            "learn_users": [hass_admin_user.id],
            "edit_mode": "everyone",
            "edit_users": [],
            "flipper_enabled": False,
            "hair_enabled": False,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    perms = setup_integration.options["permissions"]
    assert perms["learn"] == {"mode": "selected", "users": [hass_admin_user.id]}
    assert perms["edit"]["mode"] == "everyone"
