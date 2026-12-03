"""The card is served from a content-versioned URL."""

from __future__ import annotations

import hashlib

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.card import CARD_PATH


async def test_registered_url_carries_current_hash(
    hass: HomeAssistant, setup_integration: MockConfigEntry, hass_client
) -> None:
    """The registered URL holds the first 12 hex of the file's sha256."""
    digest = hashlib.sha256(CARD_PATH.read_bytes()).hexdigest()[:12]
    expected = f"/remote_ua/remote-ua-card.js?v={digest}"
    assert setup_integration.runtime_data.card_url == expected
    assert expected in hass.data[DATA_EXTRA_MODULE_URL].urls

    client = await hass_client()
    resp = await client.get(expected)
    assert resp.status == 200
    assert (await resp.read()) == CARD_PATH.read_bytes()


async def test_unload_removes_url(hass: HomeAssistant, setup_integration: MockConfigEntry) -> None:
    """Unloading stops serving the card to new frontend loads."""
    url = setup_integration.runtime_data.card_url
    assert await hass.config_entries.async_unload(setup_integration.entry_id)
    assert url not in hass.data[DATA_EXTRA_MODULE_URL].urls
