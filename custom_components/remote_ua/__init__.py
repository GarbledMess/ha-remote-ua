"""The Universal Remote integration."""

from __future__ import annotations

from dataclasses import dataclass
import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
import voluptuous as vol

from .card import async_register_card, unregister_card
from .const import DOMAIN
from .manager import RemoteManager
from .websocket_api import async_register

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_SEND = "send_command"
SERVICE_RUN_ACTION = "run_action"


@dataclass(slots=True)
class RuntimeData:
    """Runtime data for the config entry."""

    manager: RemoteManager
    card_url: str


type RemoteConfigEntry = ConfigEntry[RuntimeData]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register websocket commands and services."""
    async_register(hass)

    async def send(call: ServiceCall) -> None:
        manager: RemoteManager | None = hass.data.get(DOMAIN)
        if manager is None:
            return
        for _ in range(call.data["repeat"]):
            await manager.async_send(
                None, call.data["device_id"], call.data["command"], call.context
            )

    async def run_action(call: ServiceCall) -> None:
        manager: RemoteManager | None = hass.data.get(DOMAIN)
        if manager is None:
            return
        await manager.async_run_action(call.data["area_id"], call.data["action_id"], call.context)

    hass.services.async_register(
        DOMAIN,
        SERVICE_SEND,
        send,
        schema=vol.Schema(
            {
                vol.Required("device_id"): cv.string,
                vol.Required("command"): cv.string,
                vol.Optional("repeat", default=1): vol.All(int, vol.Range(min=1, max=20)),
            }
        ),
        supports_response=SupportsResponse.NONE,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_RUN_ACTION,
        run_action,
        schema=vol.Schema(
            {vol.Required("area_id"): cv.string, vol.Required("action_id"): cv.string}
        ),
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: RemoteConfigEntry) -> bool:
    """Set up from a config entry."""
    manager = RemoteManager(hass, dict(entry.options))
    await manager.async_setup()
    hass.data[DOMAIN] = manager
    url = await async_register_card(hass)
    entry.runtime_data = RuntimeData(manager=manager, card_url=url)
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def _async_options_updated(hass: HomeAssistant, entry: RemoteConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: RemoteConfigEntry) -> bool:
    """Unload."""
    await entry.runtime_data.manager.async_unload()
    unregister_card(hass, entry.runtime_data.card_url)
    hass.data.pop(DOMAIN, None)
    return True
