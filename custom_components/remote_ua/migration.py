"""Import from a hand-written button-card Broadlink remote.

Reads (never writes) the old setup:
- the dashboard YAML, for each button's ``variables`` block with
  ``remote_entity``, ``device``, ``command`` and ``char``;
- the ``input_text`` state, whose format is: char 0 = mode, char 1 = last
  pressed, chars 2.. = the set of learned button chars.

The codes stay in the Broadlink integration's own store; imported commands
are sent by name through the same Broadlink, exactly as before.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

import yaml

from .device_types import DEVICE_TYPES


class MigrationError(ValueError):
    """The old setup could not be read."""


@dataclass(slots=True)
class LegacyButton:
    """A button found on the old dashboard."""

    remote_entity: str
    device: str
    command: str
    char: str
    name: str | None = None


@dataclass(slots=True)
class LegacyDevice:
    """A Broadlink device name with its buttons."""

    remote_entity: str
    device: str
    buttons: list[LegacyButton] = field(default_factory=list)


def _walk(node: Any, out: list[LegacyButton]) -> None:
    if isinstance(node, dict):
        variables = node.get("variables")
        if isinstance(variables, dict) and {"device", "command"} <= variables.keys():
            remote = variables.get("remote_entity")
            char = variables.get("char")
            if isinstance(remote, str) and remote.startswith("remote.") and char is not None:
                out.append(
                    LegacyButton(
                        remote_entity=remote,
                        device=str(variables["device"]),
                        command=str(variables["command"]),
                        char=str(char),
                        name=str(node["name"]) if isinstance(node.get("name"), str) else None,
                    )
                )
        for value in node.values():
            _walk(value, out)
    elif isinstance(node, list):
        for value in node:
            _walk(value, out)


def parse_dashboard(text: str) -> list[LegacyDevice]:
    """Find every IR button on an old dashboard."""
    try:
        doc = yaml.safe_load(text)
    except yaml.YAMLError as err:
        raise MigrationError(f"dashboard YAML could not be read: {err}") from err
    buttons: list[LegacyButton] = []
    _walk(doc, buttons)
    if not buttons:
        raise MigrationError("no IR buttons with device, command and char were found")
    devices: dict[tuple[str, str], LegacyDevice] = {}
    for button in buttons:
        key = (button.remote_entity, button.device)
        dev = devices.setdefault(key, LegacyDevice(button.remote_entity, button.device))
        if all(b.command != button.command for b in dev.buttons):
            dev.buttons.append(button)
    return list(devices.values())


def learned_chars(state: str | None) -> set[str]:
    """Return the learned button chars from the old input_text state."""
    if not state or state in ("unknown", "unavailable"):
        return set()
    return set(state[2:])


def guess_type(device_name: str) -> str:
    """Guess a device type from an old Broadlink device name."""
    name = device_name.lower()
    for key in ("soundbar", "projector", "fan", "tv"):
        if key in name:
            return key
    if "receiver" in name or "amp" in name:
        return "av_receiver"
    if any(w in name for w in ("firetv", "fire_tv", "roku", "shield", "appletv")):
        return "streamer"
    return "generic"


def plan(devices: list[LegacyDevice], state: str | None) -> list[dict[str, Any]]:
    """Describe what an import would create, for preview and for running."""
    learned = learned_chars(state)
    out: list[dict[str, Any]] = []
    for dev in devices:
        dtype = guess_type(dev.device)
        known = set(DEVICE_TYPES[dtype].command_names())
        out.append(
            {
                "remote_entity": dev.remote_entity,
                "device": dev.device,
                "type": dtype,
                "commands": [
                    {
                        "command": b.command,
                        "char": b.char,
                        "learned": b.char in learned,
                        "extra": b.command not in known,
                    }
                    for b in dev.buttons
                ],
            }
        )
    return out
