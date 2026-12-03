"""Shared fixtures."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import area_registry as ar
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.const import DOMAIN
from custom_components.remote_ua.manager import RemoteManager


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Enable custom integrations in every test."""


class FakeRemote:
    """Records remote.* service calls (stands in for a Broadlink)."""

    def __init__(self) -> None:
        self.calls: list[tuple[str, dict[str, Any]]] = []
        self.on_send: Callable[[dict[str, Any]], None] | None = None
        self.fail_learn = False

    def register(self, hass: HomeAssistant) -> None:
        async def send(call: ServiceCall) -> None:
            self.calls.append(("send_command", dict(call.data)))
            if self.on_send:
                self.on_send(dict(call.data))

        async def learn(call: ServiceCall) -> None:
            self.calls.append(("learn_command", dict(call.data)))
            if self.fail_learn:
                from homeassistant.exceptions import HomeAssistantError

                raise HomeAssistantError("no signal")

        hass.services.async_register("remote", "send_command", send)
        hass.services.async_register("remote", "learn_command", learn)


@pytest.fixture
def fake_remote(hass: HomeAssistant) -> FakeRemote:
    """A fake Broadlink remote service."""
    remote = FakeRemote()
    remote.register(hass)
    return remote


class FakeReceivers:
    """Replaces HA's infrared receiver subscription with a controllable one."""

    def __init__(self) -> None:
        self.callbacks: dict[str, list[Callable[[Any], None]]] = {}

    def subscribe(self, hass: HomeAssistant, entity_id: str, cb: Callable[[Any], None]):
        self.callbacks.setdefault(entity_id, []).append(cb)

        def remove() -> None:
            self.callbacks[entity_id].remove(cb)

        return remove

    def emit(self, entity_id: str, timings: list[int]) -> None:
        from homeassistant.components.infrared import InfraredReceivedSignal

        for cb in list(self.callbacks.get(entity_id, [])):
            cb(InfraredReceivedSignal(timings=timings))

    def listening(self, entity_id: str) -> int:
        return len(self.callbacks.get(entity_id, []))


@pytest.fixture
def fake_receivers() -> FakeReceivers:
    """Patch infrared receiver subscription."""
    receivers = FakeReceivers()
    with patch("custom_components.remote_ua.capture.async_subscribe_receiver", receivers.subscribe):
        yield receivers


@pytest.fixture
async def setup_integration(hass: HomeAssistant) -> MockConfigEntry:
    """Set up the integration with Flipper fetching off."""
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Universal Remote",
        data={},
        options={"flipper_enabled": False, "hair_enabled": True},
        unique_id=DOMAIN,
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
def manager(hass: HomeAssistant, setup_integration: MockConfigEntry) -> RemoteManager:
    """The running manager."""
    return hass.data[DOMAIN]


@pytest.fixture
def area(hass: HomeAssistant) -> str:
    """A living room area."""
    return ar.async_get(hass).async_create("Living Room").id
