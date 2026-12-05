"""Fast keys for Android TV / Fire TV: replay the remote's own input events.

``input keyevent`` starts a Java process on the device for every press
(``input`` runs through ``app_process`` before Android 12, and Fire OS 7
and 8 are built on Android 9 and 11). ``sendevent`` is a small native tool
that writes straight to an input device, so it skips that start-up. HA's
androidtv integration documents the same trick (``androidtv.learn_sendevent``).

The events are learned from the TV's real remote: we watch ``getevent``
while the person presses a button, keep one press, and store it with the
input device's path and name. If the path changes (a Bluetooth remote that
reconnects can come back as another ``/dev/input/eventN``), the name finds
it again. Everything goes through ``androidtv.adb_command``, whose output
the integration puts in the media player's ``adb_response`` attribute.
"""

from __future__ import annotations

from dataclasses import dataclass
import itertools
import re
from typing import Any

from homeassistant.core import Context, HomeAssistant

#: Seconds to wait for a press while learning.
LEARN_SECONDS = 6

#: Commands worth making fast, in the order the learn dialog asks for them.
FAST_COMMANDS = (
    "up",
    "down",
    "left",
    "right",
    "ok",
    "back",
    "home",
    "menu",
    "play_pause",
    "rewind",
    "fast_forward",
)

_TOKENS = itertools.count(1)

_EV_SYN = 0
_EV_KEY = 1

# From HA's androidtv library (learn_sendevent): run getevent for a while,
# then stop it, so the shell call returns.
_CAPTURE = (
    "( getevent ) & pid=$!; ( sleep {secs} && kill -HUP $pid ) 2>/dev/null & watcher=$!; "
    "if wait $pid 2>/dev/null; then echo 'finished'; kill -HUP -P $watcher; wait $watcher; "
    "else echo 'interrupted'; fi"
)

_DEVICES = "getevent -p | grep -E '^add device|^  name:'"

_EVENT_LINE = re.compile(r"^(/dev/input/event\d+):\s+([0-9a-f]{4})\s+([0-9a-f]{4})\s+([0-9a-f]{8})")


@dataclass
class Press:
    """One learned button press."""

    path: str
    events: list[tuple[int, int, int]]


def parse_press(output: str) -> Press | None:
    """Keep the first full key press (down to up) from ``getevent`` output."""
    events: list[tuple[str, int, int, int]] = []
    for line in output.splitlines():
        m = _EVENT_LINE.match(line.strip())
        if m:
            events.append(
                (m.group(1), int(m.group(2), 16), int(m.group(3), 16), int(m.group(4), 16))
            )
    first_key = next((e for e in events if e[1] == _EV_KEY and e[3] == 1), None)
    if first_key is None:
        return None
    path, key = first_key[0], first_key[2]
    start = events.index(first_key)
    # Take the events of that device from the report before the key down
    # (a scan code often comes first) up to the SYN after the key up.
    while start > 0 and events[start - 1][0] == path and events[start - 1][1] != _EV_SYN:
        start -= 1
    out: list[tuple[int, int, int]] = []
    released = False
    for dev, etype, code, value in events[start:]:
        if dev != path:
            continue
        if etype == _EV_KEY and code == key and value == 2:
            continue  # auto-repeat while held
        out.append((etype, code, value))
        if etype == _EV_KEY and code == key and value == 0:
            released = True
        elif released and etype == _EV_SYN:
            return Press(path, out)
    return None


def parse_devices(output: str) -> dict[str, str]:
    """Return input device path -> name from ``getevent -p``."""
    out: dict[str, str] = {}
    path: str | None = None
    for line in output.splitlines():
        if m := re.match(r"^add device \d+:\s+(\S+)", line):
            path = m.group(1)
        elif (m := re.match(r'^\s+name:\s+"(.*)"', line)) and path:
            out[path] = m.group(1)
            path = None
    return out


def press_script(path: str, events: list[list[int]] | list[tuple[int, int, int]]) -> str:
    """Return the ``sendevent`` commands that replay one press."""
    return " && ".join(f"sendevent {path} {t} {c} {v}" for t, c, v in events)


async def async_adb(
    hass: HomeAssistant, media: str, command: str, context: Context | None = None
) -> str | None:
    """Run a shell command through androidtv.adb_command and return its output.

    Returns None when the command didn't run (the integration skips commands
    while its ADB connection is busy for too long, or is unavailable), which
    a marker echoed first tells apart from an empty result.
    """
    token = f"rua{next(_TOKENS)}"
    await hass.services.async_call(
        "androidtv",
        "adb_command",
        {"entity_id": media, "command": f"echo {token}; {command}"},
        blocking=True,
        context=context,
    )
    state = hass.states.get(media)
    out = str(state.attributes.get("adb_response") or "") if state else ""
    if not out.startswith(token):
        return None
    return out[len(token) :].strip()


async def async_learn(hass: HomeAssistant, media: str) -> dict[str, Any] | None:
    """Watch for one button press on the TV's remote. Returns the stored form."""
    output = await async_adb(hass, media, _CAPTURE.format(secs=LEARN_SECONDS))
    press = parse_press(output or "")
    if press is None:
        return None
    names = parse_devices(await async_adb(hass, media, _DEVICES) or "")
    return {"path": press.path, "name": names.get(press.path), "events": press.events}


async def async_find_path(hass: HomeAssistant, media: str, name: str | None) -> str | None:
    """Find an input device's current path by its name."""
    if not name:
        return None
    names = parse_devices(await async_adb(hass, media, _DEVICES) or "")
    return next((p for p, n in names.items() if n == name), None)
