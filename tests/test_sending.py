"""Sending through Broadlink names, Broadlink raw, native infrared, with fallback."""

from __future__ import annotations

from typing import Any
from unittest.mock import AsyncMock, patch

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
import pytest

from custom_components.remote_ua.ircodec import code_from_identity, flipper_identity
from custom_components.remote_ua.manager import RemoteManager

from .conftest import FakeRemote

NEC_POWER = code_from_identity(flipper_identity("NEC", "04 00 00 00", "08 00 00 00"))


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


def add_device(manager: RemoteManager, hass_admin_user, area: str, **data: Any) -> dict[str, Any]:
    return manager.create_device(
        hass_admin_user,
        area,
        {
            "name": "TV",
            "type": "tv",
            "backend": "broadlink",
            "transmitter": "remote.living_room",
            **data,
        },
    )


async def test_named_broadlink_send(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_remote: FakeRemote,
    hass_admin_user,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """A command learned into the Broadlink is sent by name, by any user."""
    device = add_device(manager, hass_admin_user, area, broadlink_device="tv")
    device["commands"]["power"] = {"source": "migrated", "named_on": "remote.living_room"}
    user = await hass_ws_client(hass, hass_read_only_access_token)
    res = await ws(user, type="remote_ua/send", device_id=device["id"], command="power")
    assert res["success"], res
    assert fake_remote.calls == [
        ("send_command", {"entity_id": "remote.living_room", "device": "tv", "command": ["power"]})
    ]


async def test_stored_code_through_broadlink_without_emitter(
    hass: HomeAssistant, manager: RemoteManager, area: str, fake_remote: FakeRemote, hass_admin_user
) -> None:
    """Stored codes go to a Broadlink as a raw b64 packet when it has no infrared entity."""
    device = add_device(manager, hass_admin_user, area)
    manager.set_code(hass_admin_user, device["id"], "power", NEC_POWER)
    await manager.async_send(hass_admin_user, device["id"], "power", None)  # type: ignore[arg-type]
    ((name, data),) = fake_remote.calls
    assert name == "send_command"
    assert data["command"][0].startswith("b64:JgB")
    assert "device" not in data


async def test_native_infrared_send(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user
) -> None:
    """Native infrared entities get the stored timings via HA's send helper."""
    device = add_device(
        manager, hass_admin_user, area, backend="infrared", transmitter="infrared.den_ir"
    )
    manager.set_code(hass_admin_user, device["id"], "power", NEC_POWER)
    with patch("custom_components.remote_ua.backends.infrared_send", new=AsyncMock()) as send:
        result = await manager.async_send(hass_admin_user, device["id"], "power", None)  # type: ignore[arg-type]
    assert result["transmitter"] == "infrared.den_ir"
    (_, entity_id, command), _kw = send.call_args
    assert entity_id == "infrared.den_ir"
    assert command.get_raw_timings() == NEC_POWER.timings
    assert command.modulation == 38000


async def test_fallback_transmitter(
    hass: HomeAssistant, manager: RemoteManager, area: str, fake_remote: FakeRemote, hass_admin_user
) -> None:
    """If the main transmitter fails, the fallback is used."""
    device = add_device(
        manager,
        hass_admin_user,
        area,
        backend="infrared",
        transmitter="infrared.den_ir",
        fallback_transmitter="remote.living_room",
    )
    manager.set_code(hass_admin_user, device["id"], "power", NEC_POWER)
    with patch(
        "custom_components.remote_ua.backends.infrared_send",
        new=AsyncMock(side_effect=HomeAssistantError("offline")),
    ):
        result = await manager.async_send(hass_admin_user, device["id"], "power", None)  # type: ignore[arg-type]
    assert result["transmitter"] == "remote.living_room"
    assert fake_remote.calls[0][1]["command"][0].startswith("b64:")


async def test_missing_code_errors(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user
) -> None:
    """A button with no code is an error, not a silent no-op."""
    device = add_device(manager, hass_admin_user, area)
    with pytest.raises(HomeAssistantError):
        await manager.async_send(hass_admin_user, device["id"], "power", None)  # type: ignore[arg-type]


async def test_service_and_actions(
    hass: HomeAssistant, manager: RemoteManager, area: str, fake_remote: FakeRemote, hass_admin_user
) -> None:
    """The send_command service and room actions (with steps) work for automations."""
    device = add_device(manager, hass_admin_user, area, broadlink_device="tv")
    device["commands"]["power"] = {"source": "migrated", "named_on": "remote.living_room"}
    await hass.services.async_call(
        "remote_ua",
        "send_command",
        {"device_id": device["id"], "command": "power", "repeat": 2},
        blocking=True,
    )
    assert len(fake_remote.calls) == 2
    manager.update_room(
        hass_admin_user,
        area,
        {
            "actions": [
                {
                    "name": "Movie",
                    "steps": [
                        {"type": "command", "device_id": device["id"], "command": "power"},
                        {"type": "delay", "ms": 10},
                        {"type": "command", "device_id": device["id"], "command": "power"},
                    ],
                }
            ]
        },
    )
    action_id = manager.storage.rooms[area]["actions"][0]["id"]
    await hass.services.async_call(
        "remote_ua", "run_action", {"area_id": area, "action_id": action_id}, blocking=True
    )
    assert len(fake_remote.calls) == 4
