"""Sending through Broadlink remotes and native infrared emitters."""

from __future__ import annotations

import asyncio
import logging
from typing import Any, override

from homeassistant.components.infrared import (
    InfraredCommand,
    async_get_emitters,
    async_get_receivers,
    async_send_command as infrared_send,
)
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)

from .const import DOMAIN, SOURCE_NETWORK
from .ircodec import IRCode, code_to_broadlink
from .network import NetworkError, async_send_network

_LOGGER = logging.getLogger(__name__)


class RawInfraredCommand(InfraredCommand):
    """An infrared command built from stored raw timings."""

    def __init__(self, code: IRCode, repeat_count: int = 0) -> None:
        """Initialise."""
        super().__init__(modulation=code.frequency, repeat_count=repeat_count)
        self._timings = list(code.timings)

    @override
    def get_raw_timings(self) -> list[int]:
        """Return the stored timings."""
        return list(self._timings)


class SendError(HomeAssistantError):
    """A command could not be sent."""

    def __init__(self, key: str, **placeholders: str) -> None:
        """Initialise with a translation key."""
        super().__init__(
            translation_domain=DOMAIN,
            translation_key=key,
            translation_placeholders=placeholders or None,
        )


def broadlink_device_name(device: dict[str, Any]) -> str:
    """Return the Broadlink store device name used for named commands."""
    return str(device.get("broadlink_device") or device["id"])


def sibling_emitter(hass: HomeAssistant, remote_entity: str) -> str | None:
    """Return the native infrared emitter on the same HA device as a remote."""
    ent_reg = er.async_get(hass)
    entry = ent_reg.async_get(remote_entity)
    if entry is None or entry.device_id is None:
        return None
    emitters = set(async_get_emitters(hass))
    for other in er.async_entries_for_device(ent_reg, entry.device_id):
        if other.entity_id in emitters:
            return other.entity_id
    return None


async def async_send_code_via(
    hass: HomeAssistant, transmitter: str, code: IRCode, context: Context | None
) -> None:
    """Send a transmitter-neutral code through one transmitter."""
    domain = transmitter.split(".", 1)[0]
    if domain == "infrared":
        await infrared_send(hass, transmitter, RawInfraredCommand(code), context=context)
        return
    if domain == "remote":
        emitter = sibling_emitter(hass, transmitter)
        if emitter is not None:
            await infrared_send(hass, emitter, RawInfraredCommand(code), context=context)
            return
        await hass.services.async_call(
            "remote",
            "send_command",
            {"entity_id": transmitter, "command": [f"b64:{code_to_broadlink(code)}"]},
            blocking=True,
            context=context,
        )
        return
    raise SendError("unsupported_transmitter", entity_id=transmitter)


async def async_send_named(
    hass: HomeAssistant,
    remote_entity: str,
    device_name: str,
    command: str,
    context: Context | None,
) -> None:
    """Send a command learned into the Broadlink integration's own store."""
    await hass.services.async_call(
        "remote",
        "send_command",
        {"entity_id": remote_entity, "device": device_name, "command": [command]},
        blocking=True,
        context=context,
    )


def transmitters_for(device: dict[str, Any]) -> list[str]:
    """Return the transmitters to try, in order."""
    out = [device.get("transmitter"), device.get("fallback_transmitter")]
    return [t for t in out if t]


async def async_send_device_command(
    hass: HomeAssistant,
    device: dict[str, Any],
    command: str,
    context: Context | None,
) -> str:
    """Send one of a device's commands, trying the fallback transmitter.

    Returns the transmitter used.
    """
    entry = device.get("commands", {}).get(command)
    if not entry:
        raise SendError("command_not_set", command=command)
    if entry.get("source") == SOURCE_NETWORK:
        try:
            return await async_send_network(hass, device, entry, context)
        except NetworkError as err:
            raise SendError("network_failed", command=command, error=str(err)) from err
    code_data = entry.get("code")
    code = IRCode.from_dict(code_data) if code_data else None
    named_on = entry.get("named_on")
    last_err: Exception | None = None
    for tx in transmitters_for(device):
        try:
            if named_on and tx == named_on:
                await async_send_named(hass, tx, broadlink_device_name(device), command, context)
            elif code is not None:
                await async_send_code_via(hass, tx, code, context)
            else:
                continue
        except HomeAssistantError as err:
            _LOGGER.debug("Sending %s via %s failed: %s", command, tx, err)
            last_err = err
            continue
        return tx
    if last_err is not None:
        raise last_err
    raise SendError("no_transmitter_can_send", command=command)


async def async_learn_broadlink(
    hass: HomeAssistant,
    remote_entity: str,
    device_name: str,
    command: str,
    context: Context | None,
    learn_timeout: int = 20,
) -> None:
    """Learn a command into the Broadlink store via ``remote.learn_command``."""
    await hass.services.async_call(
        "remote",
        "learn_command",
        {
            "entity_id": remote_entity,
            "device": device_name,
            "command": [command],
            "command_type": "ir",
            "timeout": learn_timeout,
        },
        blocking=True,
        context=context,
    )


def list_transmitters(hass: HomeAssistant) -> list[dict[str, Any]]:
    """List every transmitter and receiver with its area."""
    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    area_reg = ar.async_get(hass)
    out: list[dict[str, Any]] = []

    def area_of(entity_id: str) -> str | None:
        entry = ent_reg.async_get(entity_id)
        if entry is None:
            return None
        if entry.area_id:
            return entry.area_id
        if entry.device_id and (device := dev_reg.async_get(entry.device_id)):
            return device.area_id
        return None

    def name_of(entity_id: str) -> str:
        state = hass.states.get(entity_id)
        if state is not None:
            return str(state.attributes.get("friendly_name", entity_id))
        return entity_id

    for entity_id in async_get_emitters(hass):
        out.append({"entity_id": entity_id, "kind": "infrared", "role": "emitter"})
    for entity_id in async_get_receivers(hass):
        out.append({"entity_id": entity_id, "kind": "infrared", "role": "receiver"})
    for entry in ent_reg.entities.values():
        if entry.domain == "remote" and entry.platform == "broadlink":
            out.append({"entity_id": entry.entity_id, "kind": "broadlink", "role": "emitter"})
    for item in out:
        area_id = area_of(item["entity_id"])
        item["area_id"] = area_id
        area = area_reg.async_get_area(area_id) if area_id else None
        item["area_name"] = area.name if area else None
        item["name"] = name_of(item["entity_id"])
    return out


async def async_run_steps(
    hass: HomeAssistant,
    steps: list[dict[str, Any]],
    devices: dict[str, dict[str, Any]],
    context: Context | None,
) -> None:
    """Run a room action's steps in order."""
    for step in steps:
        kind = step.get("type")
        if kind == "command":
            device = devices.get(step.get("device_id", ""))
            if device is None:
                raise SendError("unknown_device", device_id=str(step.get("device_id")))
            await async_send_device_command(hass, device, step["command"], context)
        elif kind == "service":
            domain, _, service = str(step["service"]).partition(".")
            await hass.services.async_call(
                domain,
                service,
                dict(step.get("data") or {}),
                blocking=True,
                context=context,
                target=step.get("target") or None,
            )
        elif kind == "delay":
            await asyncio.sleep(min(float(step.get("ms", 0)), 10000) / 1000)
