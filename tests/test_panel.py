"""Sidebar panel and remote access: who can use the remote at all."""

from __future__ import annotations

from typing import Any

from homeassistant.components.frontend import DATA_PANELS
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import Unauthorized
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.const import DOMAIN, PANEL_URL_PATH

from .test_websocket import ws


async def _reconfigure(hass: HomeAssistant, entry: MockConfigEntry, **options: Any) -> None:
    hass.config_entries.async_update_entry(entry, options={**entry.options, **options})
    await hass.async_block_till_done()


async def test_panel_registered_by_default(
    hass: HomeAssistant, setup_integration: MockConfigEntry
) -> None:
    """The remote gets a sidebar entry, loading the same versioned bundle as the card."""
    panel = hass.data[DATA_PANELS][PANEL_URL_PATH]
    assert panel.sidebar_title == "Remote"
    assert panel.sidebar_icon == "mdi:remote"
    assert panel.require_admin is False
    custom = panel.config["_panel_custom"]
    assert custom["name"] == "remote-ua-panel"
    assert custom["module_url"] == setup_integration.runtime_data.card_url


async def test_panel_options(hass: HomeAssistant, setup_integration: MockConfigEntry) -> None:
    """Admins-only hides the entry from non-admins; title, icon and off switch apply."""
    await _reconfigure(
        hass,
        setup_integration,
        access={"mode": "admins", "users": []},
        panel_title="TV remote",
        panel_icon="mdi:television",
    )
    panel = hass.data[DATA_PANELS][PANEL_URL_PATH]
    assert panel.require_admin is True
    assert panel.sidebar_title == "TV remote"
    assert panel.sidebar_icon == "mdi:television"
    assert panel.config["title"] == "TV remote"

    await _reconfigure(hass, setup_integration, panel_enabled=False)
    assert PANEL_URL_PATH not in hass.data[DATA_PANELS]


async def test_unload_removes_panel(
    hass: HomeAssistant, setup_integration: MockConfigEntry
) -> None:
    """Unloading the integration takes the entry out of the sidebar."""
    await hass.config_entries.async_unload(setup_integration.entry_id)
    await hass.async_block_till_done()
    assert PANEL_URL_PATH not in hass.data[DATA_PANELS]


async def test_selected_users_enforced_on_websocket(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client,
    hass_read_only_user,
    hass_read_only_access_token,
) -> None:
    """Users not selected are refused on every call; admins and selected users are not."""
    await _reconfigure(hass, setup_integration, access={"mode": "selected", "users": []})
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await ws(admin, type="remote_ua/overview"))["success"]
    for msg in (
        {"type": "remote_ua/overview"},
        {"type": "remote_ua/guess"},
        {"type": "remote_ua/send", "device_id": "x", "command": "power"},
    ):
        res = await ws(user, **msg)
        assert not res["success"]
        assert res["error"]["code"] == "unauthorized", msg

    await _reconfigure(
        hass, setup_integration, access={"mode": "selected", "users": [hass_read_only_user.id]}
    )
    user = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await ws(user, type="remote_ua/overview"))["success"]


async def test_admins_only_refuses_non_admins(
    hass: HomeAssistant,
    setup_integration: MockConfigEntry,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """Hiding the entry is not the only guard: calls are refused too."""
    await _reconfigure(hass, setup_integration, access={"mode": "admins", "users": []})
    user = await hass_ws_client(hass, hass_read_only_access_token)
    res = await ws(user, type="remote_ua/overview")
    assert res["error"]["code"] == "unauthorized"


async def test_services_check_the_calling_user(
    hass: HomeAssistant, setup_integration: MockConfigEntry, hass_read_only_user, hass_admin_user
) -> None:
    """Actions called by a user who may not use the remote are refused; automations are not."""
    await _reconfigure(hass, setup_integration, access={"mode": "admins", "users": []})
    data = {"area_id": "nowhere", "action_id": "nothing"}
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN,
            "run_action",
            data,
            blocking=True,
            context=Context(user_id=hass_read_only_user.id),
        )
    # No user (an automation) and an admin both get past the access check;
    # they fail later only because the room does not exist.
    for ctx in (Context(), Context(user_id=hass_admin_user.id)):
        with pytest.raises(Exception) as err:
            await hass.services.async_call(DOMAIN, "run_action", data, blocking=True, context=ctx)
        assert not isinstance(err.value, Unauthorized)


async def test_reload_serves_a_new_card_without_a_restart(
    hass: HomeAssistant, setup_integration: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    """After HACS swaps in a new card file, reloading the integration is enough.

    The panel and the dashboard loader both move to the new file's URL, and the
    old URL is dropped, so browsers fetch the new card on their next refresh.
    """
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL

    from custom_components.remote_ua import card

    old = setup_integration.runtime_data.card_url
    monkeypatch.setattr(card, "file_hash", lambda _path: "0123456789ab")
    assert await hass.config_entries.async_reload(setup_integration.entry_id)
    await hass.async_block_till_done()
    new = setup_integration.runtime_data.card_url
    assert new != old and new.endswith("?v=0123456789ab")
    urls = hass.data[DATA_EXTRA_MODULE_URL].urls
    assert new in urls and old not in urls
    panel = hass.data[DATA_PANELS][PANEL_URL_PATH]
    assert panel.config["_panel_custom"]["module_url"] == new
