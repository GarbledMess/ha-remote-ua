"""Network devices: media_player/remote entities from other integrations.

Each known integration gets a key map from our canonical command names to
what its ``remote.send_command`` accepts. Key names were read from the
libraries HA pins (androidtv 0.0.75, androidtvremote2 0.3.3, rokuecp 0.19.5,
pyatv 0.18.0). Anything else falls back to the ``media_player`` actions its
entity says it supports.
"""

from __future__ import annotations

import asyncio
import re
from typing import Any

from homeassistant.components.media_player import MediaPlayerEntityFeature
from homeassistant.core import Context, HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN, SOURCE_NETWORK
from .device_types import slug_command

#: Android key codes (from the androidtv library's constants and the
#: androidtvremote2 key code enum, which agree).
ANDROID_KEYCODES: dict[str, int] = {
    "power": 26,
    "input": 178,
    "up": 19,
    "down": 20,
    "left": 21,
    "right": 22,
    "ok": 23,
    "back": 4,
    "home": 3,
    "menu": 82,
    "exit": 111,
    "info": 165,
    "guide": 172,
    "settings": 176,
    "volume_up": 24,
    "volume_down": 25,
    "mute": 164,
    "channel_up": 166,
    "channel_down": 167,
    "play_pause": 85,
    "stop": 86,
    "rewind": 89,
    "fast_forward": 90,
    "record": 130,
    "previous": 88,
    "next": 87,
    **{f"num_{i}": 7 + i for i in range(10)},
}

_GOOGLE_TV_NAMES: dict[str, str] = {
    "power": "POWER",
    "input": "TV_INPUT",
    "up": "DPAD_UP",
    "down": "DPAD_DOWN",
    "left": "DPAD_LEFT",
    "right": "DPAD_RIGHT",
    "ok": "DPAD_CENTER",
    "back": "BACK",
    "home": "HOME",
    "menu": "MENU",
    "exit": "ESCAPE",
    "info": "INFO",
    "guide": "GUIDE",
    "settings": "SETTINGS",
    "volume_up": "VOLUME_UP",
    "volume_down": "VOLUME_DOWN",
    "mute": "VOLUME_MUTE",
    "channel_up": "CHANNEL_UP",
    "channel_down": "CHANNEL_DOWN",
    "play_pause": "MEDIA_PLAY_PAUSE",
    "stop": "MEDIA_STOP",
    "rewind": "MEDIA_REWIND",
    "fast_forward": "MEDIA_FAST_FORWARD",
    "record": "MEDIA_RECORD",
    "previous": "MEDIA_PREVIOUS",
    "next": "MEDIA_NEXT",
    **{f"num_{i}": str(i) for i in range(10)},
}

_ROKU_KEYS: dict[str, str] = {
    "power": "power",
    "power_on": "poweron",
    "power_off": "poweroff",
    "up": "up",
    "down": "down",
    "left": "left",
    "right": "right",
    "ok": "select",
    "back": "back",
    "home": "home",
    "info": "info",
    "volume_up": "volume_up",
    "volume_down": "volume_down",
    "mute": "volume_mute",
    "channel_up": "channel_up",
    "channel_down": "channel_down",
    "play_pause": "play",
    "rewind": "reverse",
    "fast_forward": "forward",
}

_APPLE_TV_COMMANDS: dict[str, str] = {
    "power_on": "turn_on",
    "power_off": "turn_off",
    "up": "up",
    "down": "down",
    "left": "left",
    "right": "right",
    "ok": "select",
    "back": "menu",
    "home": "home",
    "menu": "top_menu",
    "guide": "guide",
    "volume_up": "volume_up",
    "volume_down": "volume_down",
    "channel_up": "channel_up",
    "channel_down": "channel_down",
    "play_pause": "play_pause",
    "stop": "stop",
    "rewind": "skip_backward",
    "fast_forward": "skip_forward",
    "previous": "previous",
    "next": "next",
}


def _remote_map(platform: str | None) -> dict[str, str]:
    """Return the commands this integration's remote entity accepts, by canonical name."""
    if platform == "androidtv":
        return {c: f"input keyevent {k}" for c, k in ANDROID_KEYCODES.items()}
    if platform == "androidtv_remote":
        return {c: f"KEYCODE_{n}" for c, n in _GOOGLE_TV_NAMES.items()}
    if platform == "roku":
        return dict(_ROKU_KEYS)
    if platform == "apple_tv":
        return dict(_APPLE_TV_COMMANDS)
    return {}


#: Platforms we have a verified key map for.
KEYMAP_PLATFORMS = ("androidtv", "androidtv_remote", "roku", "apple_tv")

MAX_APPS = 8


def related_entities(hass: HomeAssistant, entity_id: str) -> dict[str, str | None]:
    """Find the remote and media_player entities of the same HA device."""
    ent_reg = er.async_get(hass)
    entry = ent_reg.async_get(entity_id)
    out: dict[str, str | None] = {"remote": None, "media_player": None, "platform": None}
    domain = entity_id.split(".", 1)[0]
    if domain in out:
        out[domain] = entity_id
    if entry is None:
        return out
    out["platform"] = entry.platform
    if entry.device_id:
        for other in er.async_entries_for_device(ent_reg, entry.device_id):
            if other.disabled or other.platform != entry.platform:
                continue
            if other.domain in ("remote", "media_player") and out[other.domain] is None:
                out[other.domain] = other.entity_id
    return out


def _features(hass: HomeAssistant, entity_id: str | None) -> int:
    if not entity_id:
        return 0
    state = hass.states.get(entity_id)
    return int(state.attributes.get("supported_features", 0)) if state else 0


def _media_actions(hass: HomeAssistant, media: str | None) -> dict[str, dict[str, Any]]:
    """Return the commands a media_player entity can do through its own actions."""
    if not media:
        return {}
    f = MediaPlayerEntityFeature(_features(hass, media))
    out: dict[str, dict[str, Any]] = {}

    def svc(service: str, **data: Any) -> dict[str, Any]:
        return {"kind": "service", "service": f"media_player.{service}", "data": data}

    if MediaPlayerEntityFeature.TURN_ON in f and MediaPlayerEntityFeature.TURN_OFF in f:
        out["power"] = svc("toggle")
    if MediaPlayerEntityFeature.TURN_ON in f:
        out["power_on"] = svc("turn_on")
    if MediaPlayerEntityFeature.TURN_OFF in f:
        out["power_off"] = svc("turn_off")
    if f & (MediaPlayerEntityFeature.VOLUME_STEP | MediaPlayerEntityFeature.VOLUME_SET):
        out["volume_up"] = svc("volume_up")
        out["volume_down"] = svc("volume_down")
    if MediaPlayerEntityFeature.VOLUME_MUTE in f:
        out["mute"] = {"kind": "mute_toggle"}
    if f & (MediaPlayerEntityFeature.PAUSE | MediaPlayerEntityFeature.PLAY):
        out["play_pause"] = svc("media_play_pause")
    if MediaPlayerEntityFeature.STOP in f:
        out["stop"] = svc("media_stop")
    if MediaPlayerEntityFeature.PREVIOUS_TRACK in f:
        out["previous"] = svc("media_previous_track")
    if MediaPlayerEntityFeature.NEXT_TRACK in f:
        out["next"] = svc("media_next_track")
    return out


def app_sources(hass: HomeAssistant, media: str | None) -> list[str]:
    """Return the sources (apps or inputs) a media_player offers."""
    if not media:
        return []
    f = MediaPlayerEntityFeature(_features(hass, media))
    state = hass.states.get(media)
    if state is None or MediaPlayerEntityFeature.SELECT_SOURCE not in f:
        return []
    return [str(s) for s in state.attributes.get("source_list") or []]


def app_command(source: str) -> str:
    """Return the command name for launching an app or source."""
    return f"app_{slug_command(source)}"


def network_entries(
    hass: HomeAssistant, entity_id: str, apps: list[str] | None = None
) -> tuple[dict[str, dict[str, Any]], dict[str, str | None]]:
    """Build command entries for a network device.

    Returns (commands, related entities). The integration's remote key map
    wins; media_player actions fill the gaps.
    """
    related = related_entities(hass, entity_id)
    platform = related["platform"]
    remote = related["remote"]
    media = related["media_player"]
    actions: dict[str, dict[str, Any]] = {}
    if remote:
        for command, key in _remote_map(platform).items():
            actions[command] = {"kind": "remote", "command": key}
        if platform == "androidtv":
            actions.setdefault("power_on", {"kind": "remote_on"})
            actions.setdefault("power_off", {"kind": "remote_off"})
    elif platform == "androidtv" and media:
        for command, code in ANDROID_KEYCODES.items():
            actions[command] = {"kind": "adb", "command": f"input keyevent {code}"}
    for command, action in _media_actions(hass, media).items():
        actions.setdefault(command, action)
    sources = app_sources(hass, media)
    chosen = apps if apps is not None else sources[:MAX_APPS]
    for source in chosen:
        actions[app_command(source)] = {
            "kind": "service",
            "service": "media_player.select_source",
            "data": {"source": source},
            "label": source,
        }
    commands = {
        name: {"source": SOURCE_NETWORK, "action": action, "label": action.pop("label", None)}
        for name, action in actions.items()
    }
    for entry in commands.values():
        if entry["label"] is None:
            del entry["label"]
    return commands, related


class NetworkError(Exception):
    """A network command is malformed."""


_KEYEVENT = re.compile(r"^input keyevent (\d+)$")

#: Most key presses merged into one ``input keyevent`` call.
MAX_KEYS_PER_CALL = 10

_KEY_QUEUES = f"{DOMAIN}_adb_key_queues"


class AdbKeyQueue:
    """Send one Android TV / Fire TV's key presses in as few ADB calls as it can.

    Every ``input keyevent`` call starts a new Java process on the device
    (``input`` runs through ``app_process`` before Android 12, which Fire OS
    is built on), and the androidtv integration runs one ADB command at a
    time. So presses that arrive while one is being sent wait here, and go
    out together as ``input keyevent a b c``, which Android's ``input``
    command sends in order.
    """

    def __init__(self, hass: HomeAssistant, remote: str) -> None:
        self.hass = hass
        self.remote = remote
        self._waiting: list[tuple[str, Context | None, asyncio.Future[None]]] = []
        self._running = False

    async def async_press(self, keycode: str, context: Context | None) -> None:
        """Queue one key press and wait until it has been sent."""
        future: asyncio.Future[None] = self.hass.loop.create_future()
        self._waiting.append((keycode, context, future))
        if not self._running:
            self._running = True
            self.hass.async_create_background_task(
                self._async_drain(), f"{DOMAIN} keys for {self.remote}"
            )
        await future

    async def _async_drain(self) -> None:
        try:
            while self._waiting:
                batch = self._waiting[:MAX_KEYS_PER_CALL]
                del self._waiting[:MAX_KEYS_PER_CALL]
                keys = " ".join(code for code, _, _ in batch)
                try:
                    await self.hass.services.async_call(
                        "remote",
                        "send_command",
                        {"entity_id": self.remote, "command": [f"input keyevent {keys}"]},
                        blocking=True,
                        context=batch[0][1],
                    )
                except Exception as err:  # handed to each waiting press
                    for _, _, future in batch:
                        if not future.done():
                            future.set_exception(err)
                else:
                    for _, _, future in batch:
                        if not future.done():
                            future.set_result(None)
        finally:
            self._running = False


def _key_queue(hass: HomeAssistant, remote: str) -> AdbKeyQueue:
    queues: dict[str, AdbKeyQueue] = hass.data.setdefault(_KEY_QUEUES, {})
    if remote not in queues:
        queues[remote] = AdbKeyQueue(hass, remote)
    return queues[remote]


async def async_send_network(
    hass: HomeAssistant,
    device: dict[str, Any],
    entry: dict[str, Any],
    context: Context | None,
) -> str:
    """Send one network command. Returns the entity used."""
    action = entry.get("action") or {}
    kind = action.get("kind")
    remote = device.get("remote_entity")
    media = device.get("media_entity")
    if kind in ("remote", "remote_on", "remote_off"):
        if not remote:
            raise NetworkError("no remote entity")
        keyevent = _KEYEVENT.match(str(action.get("command", "")))
        if kind == "remote" and keyevent and device.get("platform") == "androidtv":
            await _key_queue(hass, remote).async_press(keyevent.group(1), context)
        elif kind == "remote":
            await hass.services.async_call(
                "remote",
                "send_command",
                {"entity_id": remote, "command": [action["command"]]},
                blocking=True,
                context=context,
            )
        else:
            service = "turn_on" if kind == "remote_on" else "turn_off"
            await hass.services.async_call(
                "remote", service, {"entity_id": remote}, blocking=True, context=context
            )
        return remote
    if not media:
        raise NetworkError("no media player entity")
    if kind == "adb":
        await hass.services.async_call(
            "androidtv",
            "adb_command",
            {"entity_id": media, "command": action["command"]},
            blocking=True,
            context=context,
        )
    elif kind == "mute_toggle":
        state = hass.states.get(media)
        muted = bool(state and state.attributes.get("is_volume_muted"))
        await hass.services.async_call(
            "media_player",
            "volume_mute",
            {"entity_id": media, "is_volume_muted": not muted},
            blocking=True,
            context=context,
        )
    elif kind == "service":
        domain, _, service = str(action["service"]).partition(".")
        if domain != "media_player":
            raise NetworkError(f"unsupported action {action['service']}")
        await hass.services.async_call(
            domain,
            service,
            {**(action.get("data") or {}), "entity_id": media},
            blocking=True,
            context=context,
        )
    else:
        raise NetworkError(f"unknown network action {kind}")
    return media
