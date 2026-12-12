"""Network devices: media_player/remote entities from other integrations.

Each known integration gets a key map from our canonical command names to
what its ``remote.send_command`` accepts. Key names were read from the
libraries HA pins (androidtv 0.0.75, androidtvremote2 0.3.3, rokuecp 0.19.5,
pyatv 0.18.0). Anything else falls back to the ``media_player`` actions its
entity says it supports.
"""

from __future__ import annotations

import asyncio
import logging
import re
import time
from typing import Any

from homeassistant.components.media_player import MediaPlayerEntityFeature
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.core import Context, HomeAssistant
from homeassistant.helpers import entity_registry as er

from .apps import KNOWN_APPS, app_display, is_package, is_system_app
from .const import DOMAIN, SOURCE_NETWORK
from .device_types import slug_command
from .fastkeys import async_adb, async_find_path, press_script
from .firetv_api import (
    ACTIONS as API_ACTIONS,
    FireTvApi,
    FireTvApiError,
    FireTvAuthError,
    firetv_host,
)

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


def app_sources(
    hass: HomeAssistant, media: str | None, installed: list[str] | None = None
) -> list[str]:
    """Return the sources (apps or inputs) a media_player offers.

    For Android TV / Fire TV the media player lists the apps that are
    running, so the known apps found installed are added, and background
    system packages are left out. Two sources with the same friendly name
    (one app under two package ids) are offered once.
    """
    if not media:
        return []
    f = MediaPlayerEntityFeature(_features(hass, media))
    state = hass.states.get(media)
    if state is None or MediaPlayerEntityFeature.SELECT_SOURCE not in f:
        return []
    out: list[str] = []
    seen: set[str] = set()
    for source in [str(s) for s in state.attributes.get("source_list") or []] + list(
        installed or []
    ):
        name = app_display(source)[0].lower()
        if is_system_app(source) or name in seen:
            continue
        seen.add(name)
        out.append(source)
    return out


def default_apps(sources: list[str]) -> list[str]:
    """Pick the apps to put on the remote when nobody has chosen."""
    picked = [
        s
        for s in sources
        if (not is_package(s) or s in KNOWN_APPS) and app_display(s)[0] not in _NOT_DEFAULT
    ]
    return picked[:MAX_APPS]


_NOT_DEFAULT = {"Home", "Settings", "Appstore", "Play Store"}


def app_command(source: str) -> str:
    """Return the command name for launching an app or source."""
    return f"app_{slug_command(source)}"


def network_entries(
    hass: HomeAssistant,
    entity_id: str,
    apps: list[str] | None = None,
    installed: list[str] | None = None,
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
    sources = app_sources(hass, media, installed)
    chosen = apps if apps is not None else default_apps(sources)
    for source in chosen:
        actions[app_command(source)] = {
            "kind": "service",
            "service": "media_player.select_source",
            "data": {"source": source},
            "label": app_display(source)[0],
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

#: Most key presses merged into one ADB call.
MAX_KEYS_PER_CALL = 10

#: Seconds between tries to find a fast-key input device that went away.
REFIND_EVERY = 30

_KEY_QUEUES = f"{DOMAIN}_adb_key_queues"

_COMMAND_BY_KEYCODE = {str(code): command for command, code in ANDROID_KEYCODES.items()}

_LOGGER = logging.getLogger(__name__)


class AdbKeyQueue:
    """Send one Android TV / Fire TV's key presses in as few ADB calls as it can.

    Keys with learned fast events go out as ``sendevent`` (see fastkeys.py).
    The rest go out as ``input keyevent``, which starts a new Java process
    on the device for every call. The androidtv integration runs one ADB
    command at a time, so presses that arrive while one is being sent wait
    here and go out together in one call (``input keyevent a b c`` sends
    its keys in order).
    """

    def __init__(self, hass: HomeAssistant, device: dict[str, Any]) -> None:
        self.hass = hass
        self.device = device
        self._waiting: list[tuple[str, Context | None, asyncio.Future[None]]] = []
        self._running = False
        self._refind_after = 0.0

    async def async_press(self, keycode: str, context: Context | None) -> None:
        """Queue one key press and wait until it has been sent."""
        future: asyncio.Future[None] = self.hass.loop.create_future()
        self._waiting.append((keycode, context, future))
        if not self._running:
            self._running = True
            self.hass.async_create_background_task(
                self._async_drain(), f"{DOMAIN} keys for {self.device['id']}"
            )
        await future

    async def _async_drain(self) -> None:
        try:
            while self._waiting:
                batch = self._waiting[:MAX_KEYS_PER_CALL]
                del self._waiting[:MAX_KEYS_PER_CALL]
                keys = [code for code, _, _ in batch]
                started = time.monotonic()
                try:
                    how = await self._async_send(keys, batch[0][1])
                except Exception as err:  # handed to each waiting press
                    for _, _, future in batch:
                        if not future.done():
                            future.set_exception(err)
                else:
                    _LOGGER.debug(
                        "Sent keys %s to %s %s in %.0f ms",
                        keys,
                        self.device.get("name"),
                        how,
                        (time.monotonic() - started) * 1000,
                    )
                    for _, _, future in batch:
                        if not future.done():
                            future.set_result(None)
        finally:
            self._running = False

    async def _async_send(self, keys: list[str], context: Context | None) -> str:
        done = await self._async_send_api(keys, context)
        if done == len(keys):
            return "with the Fire TV app's API"
        keys = keys[done:]
        media = self.device.get("media_entity")
        fast = self.device.get("fast_keys") or {}
        if media and any(_COMMAND_BY_KEYCODE.get(k) in fast for k in keys):
            if await self._async_send_fast(media, keys, fast, context):
                return "with sendevent"
            if await self._async_refind(media, fast) and await self._async_send_fast(
                media, keys, fast, context
            ):
                return "with sendevent, after finding the remote again"
        await self._async_send_plain(keys, context)
        return "with input keyevent"

    async def _async_send_api(self, keys: list[str], context: Context | None) -> int:
        """Send keys through the Fire TV's own API, if paired. Returns how many went."""
        api = firetv_api_for(self.hass, self.device)
        if api is None:
            return 0
        done = 0
        plain: list[str] = []
        try:
            for key in keys:
                command = _COMMAND_BY_KEYCODE.get(key, "")
                if command in API_ACTIONS:
                    if plain:
                        await self._async_send_plain(plain, context)
                        done += len(plain)
                        plain = []
                    await api.async_press(command)
                    done += 1
                else:
                    plain.append(key)
            if plain:
                await self._async_send_plain(plain, context)
                done += len(plain)
        except FireTvAuthError as err:
            _LOGGER.warning("%s: %s. Pair it again in the remote's setup", self.device["name"], err)
            self.device["firetv"]["refused"] = True
            _save(self.hass)
        except FireTvApiError as err:
            _LOGGER.debug("Fire TV API failed for %s: %s", self.device["name"], err)
        return done

    async def _async_send_fast(
        self, media: str, keys: list[str], fast: dict[str, Any], context: Context | None
    ) -> bool:
        parts = []
        for key in keys:
            learned = fast.get(_COMMAND_BY_KEYCODE.get(key, ""))
            parts.append(
                press_script(learned["path"], learned["events"])
                if learned
                else f"input keyevent {key}"
            )
        out = await async_adb(self.hass, media, " && ".join(parts) + " && echo rua_ok", context)
        if out is not None and out.endswith("rua_ok"):
            return True
        _LOGGER.debug("Fast keys failed on %s: %s", media, out)
        return False

    async def _async_refind(self, media: str, fast: dict[str, Any]) -> bool:
        """Point learned keys at their input device's current path, if it moved."""
        now = time.monotonic()
        if now < self._refind_after:
            return False
        self._refind_after = now + REFIND_EVERY
        moved = False
        for name in {k.get("name") for k in fast.values()}:
            path = await async_find_path(self.hass, media, name)
            if not path:
                continue
            for learned in fast.values():
                if learned.get("name") == name and learned["path"] != path:
                    learned["path"] = path
                    moved = True
        if moved:
            _save(self.hass)
        return moved

    async def _async_send_plain(self, keys: list[str], context: Context | None) -> None:
        await async_adb_shell(self.hass, self.device, f"input keyevent {' '.join(keys)}", context)


def require_connected(hass: HomeAssistant, device: dict[str, Any], entity_id: str) -> None:
    """Fail loudly when the entity that would send is unavailable.

    Home Assistant skips unavailable entities in a service call without an
    error, so without this a press "works" and nothing happens.
    """
    state = hass.states.get(entity_id)
    if state is None or state.state == STATE_UNAVAILABLE:
        name = device.get("name") or entity_id
        if device.get("platform") == "androidtv":
            raise NetworkError(
                f"{name} isn't connected to Home Assistant ({entity_id} is unavailable). "
                "Check it's on and on the network, and that the TV's "
                '"Allow USB debugging" prompt was accepted'
            )
        raise NetworkError(f"{name} isn't connected to Home Assistant ({entity_id} is unavailable)")


async def async_adb_shell(
    hass: HomeAssistant, device: dict[str, Any], command: str, context: Context | None
) -> None:
    """Run a shell command on an Android TV / Fire TV.

    Goes through the media player's ``androidtv.adb_command``, not the remote
    entity: the androidtv remote never polls, so after one failed ADB command
    it stays unavailable (and Home Assistant silently skips it) until the
    integration is reloaded. The media player reconnects on its next update.
    """
    if media := device.get("media_entity"):
        require_connected(hass, device, media)
        await hass.services.async_call(
            "androidtv",
            "adb_command",
            {"entity_id": media, "command": command},
            blocking=True,
            context=context,
        )
        return
    remote = device.get("remote_entity")
    if not remote:
        raise NetworkError("no remote or media player entity")
    require_connected(hass, device, remote)
    await hass.services.async_call(
        "remote",
        "send_command",
        {"entity_id": remote, "command": [command]},
        blocking=True,
        context=context,
    )


def _save(hass: HomeAssistant) -> None:
    manager = hass.data.get(DOMAIN)
    if manager is not None:
        manager.storage.async_schedule_save()


def firetv_api_for(hass: HomeAssistant, device: dict[str, Any]) -> FireTvApi | None:
    """Return the Fire TV API for a paired device, unless the pairing was refused."""
    paired = device.get("firetv") or {}
    if not paired.get("token") or paired.get("refused"):
        return None
    host = firetv_host(hass, device.get("media_entity") or device.get("entity_id"))
    host = host or paired.get("host")
    return FireTvApi(hass, host, paired["token"]) if host else None


def _key_queue(hass: HomeAssistant, device: dict[str, Any]) -> AdbKeyQueue:
    queues: dict[str, AdbKeyQueue] = hass.data.setdefault(_KEY_QUEUES, {})
    queue = queues.get(device["id"])
    if queue is None:
        queue = queues[device["id"]] = AdbKeyQueue(hass, device)
    queue.device = device
    return queue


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
    androidtv = device.get("platform") == "androidtv"
    if kind in ("remote", "remote_on", "remote_off") and androidtv and media:
        # See async_adb_shell: the androidtv remote entity can go dead.
        keyevent = _KEYEVENT.match(str(action.get("command", "")))
        if kind == "remote" and keyevent:
            await _key_queue(hass, device).async_press(keyevent.group(1), context)
        elif kind == "remote":
            await async_adb_shell(hass, device, str(action["command"]), context)
        else:
            require_connected(hass, device, media)
            service = "turn_on" if kind == "remote_on" else "turn_off"
            await hass.services.async_call(
                "media_player", service, {"entity_id": media}, blocking=True, context=context
            )
        return media
    if kind in ("remote", "remote_on", "remote_off"):
        if not remote:
            raise NetworkError("no remote entity")
        require_connected(hass, device, remote)
        keyevent = _KEYEVENT.match(str(action.get("command", "")))
        if kind == "remote" and keyevent and androidtv:
            await _key_queue(hass, device).async_press(keyevent.group(1), context)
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
    if kind == "adb" and (keyevent := _KEYEVENT.match(str(action.get("command", "")))):
        await _key_queue(hass, device).async_press(keyevent.group(1), context)
    elif kind == "adb":
        await async_adb_shell(hass, device, str(action["command"]), context)
    elif kind == "mute_toggle":
        require_connected(hass, device, media)
        state = hass.states.get(media)
        muted = bool(state and state.attributes.get("is_volume_muted"))
        await hass.services.async_call(
            "media_player",
            "volume_mute",
            {"entity_id": media, "is_volume_muted": not muted},
            blocking=True,
            context=context,
        )
    elif (
        kind == "service"
        and action.get("service") == "media_player.select_source"
        and is_package(source := str((action.get("data") or {}).get("source", "")))
        and (api := firetv_api_for(hass, device)) is not None
        and await _async_try_launch(api, source)
    ):
        pass
    elif kind == "service":
        domain, _, service = str(action["service"]).partition(".")
        if domain != "media_player":
            raise NetworkError(f"unsupported action {action['service']}")
        require_connected(hass, device, media)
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


async def _async_try_launch(api: FireTvApi, package: str) -> bool:
    try:
        await api.async_launch(package)
    except FireTvApiError as err:
        _LOGGER.debug("Opening %s through the Fire TV API failed: %s", package, err)
        return False
    return True
