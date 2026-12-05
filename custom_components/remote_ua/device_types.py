"""Device type catalogue: canonical commands, roles and default layouts.

Command names reuse the original hand-written dashboard's names where they
overlap so migrated Broadlink codes keep their names.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Final

ROLE_POWER: Final = "power"
ROLE_NAVIGATION: Final = "navigation"
ROLE_VOLUME: Final = "volume"
ROLE_PLAYBACK: Final = "playback"
ROLE_CHANNELS: Final = "channels"
ROLE_NUMBERS: Final = "numbers"
ROLE_INPUT: Final = "input"
ROLE_APPS: Final = "apps"
ROLE_MENU: Final = "menu"
#: Pseudo-role: shown only on the device's own remote, under "More".
ROLE_MORE: Final = "more"

#: Display order of roles in a combined remote.
ROLES: Final = (
    ROLE_POWER,
    ROLE_INPUT,
    ROLE_NAVIGATION,
    ROLE_VOLUME,
    ROLE_CHANNELS,
    ROLE_PLAYBACK,
    ROLE_MENU,
    ROLE_NUMBERS,
    ROLE_APPS,
)


@dataclass(frozen=True, slots=True)
class CommandDef:
    """A canonical command of a device type."""

    name: str
    role: str
    icon: str


@dataclass(frozen=True, slots=True)
class DeviceType:
    """A device type."""

    key: str
    icon: str
    commands: tuple[CommandDef, ...]
    roles: tuple[str, ...]
    # Roles this type is preferred for when several devices in a room could
    # serve them (a TV wins power and volume over a soundbar).
    preferred_roles: tuple[str, ...] = field(default=())

    def command_names(self) -> list[str]:
        """Return command names in canonical order."""
        return [c.name for c in self.commands]

    def commands_for_role(self, role: str) -> list[str]:
        """Return the command names serving a role."""
        return [c.name for c in self.commands if c.role == role]


def _c(name: str, role: str, icon: str) -> CommandDef:
    return CommandDef(name, role, icon)


_POWER = (_c("power", ROLE_POWER, "mdi:power"),)
_NAV = (
    _c("up", ROLE_NAVIGATION, "mdi:chevron-up"),
    _c("down", ROLE_NAVIGATION, "mdi:chevron-down"),
    _c("left", ROLE_NAVIGATION, "mdi:chevron-left"),
    _c("right", ROLE_NAVIGATION, "mdi:chevron-right"),
    _c("ok", ROLE_NAVIGATION, "mdi:circle-medium"),
    _c("back", ROLE_NAVIGATION, "mdi:arrow-left"),
    _c("home", ROLE_NAVIGATION, "mdi:home"),
)
_VOLUME = (
    _c("volume_up", ROLE_VOLUME, "mdi:volume-plus"),
    _c("volume_down", ROLE_VOLUME, "mdi:volume-minus"),
    _c("mute", ROLE_VOLUME, "mdi:volume-mute"),
)
_PLAYBACK = (
    _c("play_pause", ROLE_PLAYBACK, "mdi:play-pause"),
    _c("stop", ROLE_PLAYBACK, "mdi:stop"),
    _c("rewind", ROLE_PLAYBACK, "mdi:rewind"),
    _c("fast_forward", ROLE_PLAYBACK, "mdi:fast-forward"),
)
_CHANNELS = (
    _c("channel_up", ROLE_CHANNELS, "mdi:chevron-double-up"),
    _c("channel_down", ROLE_CHANNELS, "mdi:chevron-double-down"),
)
_NUMBERS = tuple(_c(f"num_{i}", ROLE_NUMBERS, f"mdi:numeric-{i}") for i in range(10))

DEVICE_TYPES: Final[dict[str, DeviceType]] = {
    t.key: t
    for t in (
        DeviceType(
            key="tv",
            icon="mdi:television",
            commands=(
                *_POWER,
                _c("input", ROLE_INPUT, "mdi:import"),
                *_NAV,
                _c("menu", ROLE_MENU, "mdi:menu"),
                _c("exit", ROLE_MENU, "mdi:exit-to-app"),
                _c("info", ROLE_MENU, "mdi:information-outline"),
                _c("guide", ROLE_MENU, "mdi:television-guide"),
                _c("settings", ROLE_MENU, "mdi:cog"),
                *_VOLUME,
                *_CHANNELS,
                *_PLAYBACK,
                _c("record", ROLE_PLAYBACK, "mdi:record"),
                *_NUMBERS,
            ),
            roles=(
                ROLE_POWER,
                ROLE_INPUT,
                ROLE_NAVIGATION,
                ROLE_VOLUME,
                ROLE_CHANNELS,
                ROLE_PLAYBACK,
                ROLE_MENU,
                ROLE_NUMBERS,
            ),
            # The TV is the usual guess for power and volume (a soundbar on
            # HDMI ARC follows the TV's volume); change it per room if not.
            preferred_roles=(
                ROLE_POWER,
                ROLE_INPUT,
                ROLE_VOLUME,
                ROLE_NAVIGATION,
                ROLE_CHANNELS,
                ROLE_NUMBERS,
                ROLE_MENU,
            ),
        ),
        DeviceType(
            key="soundbar",
            icon="mdi:soundbar",
            commands=(
                *_POWER,
                _c("input", ROLE_INPUT, "mdi:import"),
                *_VOLUME,
                _c("sound_mode", ROLE_VOLUME, "mdi:surround-sound"),
                _c("bass_up", ROLE_VOLUME, "mdi:plus-circle-outline"),
                _c("bass_down", ROLE_VOLUME, "mdi:minus-circle-outline"),
            ),
            roles=(ROLE_POWER, ROLE_VOLUME, ROLE_INPUT),
        ),
        DeviceType(
            key="av_receiver",
            icon="mdi:audio-video",
            commands=(
                *_POWER,
                _c("input", ROLE_INPUT, "mdi:import"),
                *_VOLUME,
                _c("sound_mode", ROLE_VOLUME, "mdi:surround-sound"),
                _c("up", ROLE_NAVIGATION, "mdi:chevron-up"),
                _c("down", ROLE_NAVIGATION, "mdi:chevron-down"),
                _c("left", ROLE_NAVIGATION, "mdi:chevron-left"),
                _c("right", ROLE_NAVIGATION, "mdi:chevron-right"),
                _c("ok", ROLE_NAVIGATION, "mdi:circle-medium"),
                _c("back", ROLE_NAVIGATION, "mdi:arrow-left"),
                _c("menu", ROLE_MENU, "mdi:menu"),
            ),
            roles=(ROLE_POWER, ROLE_VOLUME, ROLE_INPUT),
            preferred_roles=(ROLE_VOLUME, ROLE_INPUT),
        ),
        DeviceType(
            key="streamer",
            icon="mdi:cast",
            commands=(
                *_POWER,
                *_NAV,
                _c("menu", ROLE_MENU, "mdi:menu"),
                *_PLAYBACK,
                _c("previous", ROLE_PLAYBACK, "mdi:skip-previous"),
                _c("next", ROLE_PLAYBACK, "mdi:skip-next"),
                *_VOLUME,
            ),
            roles=(ROLE_POWER, ROLE_NAVIGATION, ROLE_PLAYBACK, ROLE_MENU, ROLE_APPS),
            preferred_roles=(ROLE_NAVIGATION, ROLE_PLAYBACK, ROLE_APPS),
        ),
        DeviceType(
            key="projector",
            icon="mdi:projector",
            commands=(
                *_POWER,
                _c("input", ROLE_INPUT, "mdi:import"),
                *_NAV[:6],
                _c("menu", ROLE_MENU, "mdi:menu"),
                _c("focus_in", ROLE_MENU, "mdi:image-filter-center-focus"),
                _c("focus_out", ROLE_MENU, "mdi:image-filter-center-focus-weak"),
                _c("keystone_up", ROLE_MENU, "mdi:arrow-collapse-up"),
                _c("keystone_down", ROLE_MENU, "mdi:arrow-collapse-down"),
                _c("blank", ROLE_MENU, "mdi:rectangle-outline"),
                *_VOLUME,
            ),
            roles=(ROLE_POWER, ROLE_INPUT, ROLE_MENU),
        ),
        DeviceType(
            key="fan",
            icon="mdi:fan",
            commands=(
                *_POWER,
                _c("speed_up", ROLE_MENU, "mdi:fan-plus"),
                _c("speed_down", ROLE_MENU, "mdi:fan-minus"),
                _c("oscillate", ROLE_MENU, "mdi:arrow-oscillating"),
                _c("timer", ROLE_MENU, "mdi:timer-outline"),
                _c("mode", ROLE_MENU, "mdi:fan-auto"),
                _c("light", ROLE_MENU, "mdi:lightbulb"),
            ),
            roles=(ROLE_POWER,),
        ),
        DeviceType(
            key="generic",
            icon="mdi:remote",
            commands=(*_POWER,),
            roles=(ROLE_POWER,),
        ),
    )
}

#: Commands no type lists by default but devices may have (network devices
#: in particular), with their role and icon.
EXTRA_COMMANDS: Final[dict[str, CommandDef]] = {
    c.name: c
    for c in (
        _c("power_on", ROLE_MORE, "mdi:power-on"),
        _c("power_off", ROLE_MORE, "mdi:power-off"),
        _c("previous", ROLE_PLAYBACK, "mdi:skip-previous"),
        _c("next", ROLE_PLAYBACK, "mdi:skip-next"),
    )
}

#: Prefix of app/source launch commands (role "apps").
APP_PREFIX: Final = "app_"

#: Aliases from library button names (HA core enum members, Flipper button
#: names, HAIR aliases) to canonical command names. Keys are normalised with
#: :func:`normalise_name`.
COMMAND_ALIASES: Final[dict[str, str]] = {
    "power": "power",
    "powertoggle": "power",
    "onoff": "power",
    "pwr": "power",
    "source": "input",
    "input": "input",
    "inputselect": "input",
    "tvav": "input",
    "home": "home",
    "smarthub": "home",
    "menu": "menu",
    "navup": "up",
    "up": "up",
    "cursorup": "up",
    "navdown": "down",
    "down": "down",
    "cursordown": "down",
    "navleft": "left",
    "left": "left",
    "cursorleft": "left",
    "navright": "right",
    "right": "right",
    "cursorright": "right",
    "ok": "ok",
    "enter": "ok",
    "select": "ok",
    "center": "ok",
    "back": "back",
    "return": "back",
    "exit": "exit",
    "volumeup": "volume_up",
    "volup": "volume_up",
    "volumedown": "volume_down",
    "voldn": "volume_down",
    "voldown": "volume_down",
    "mute": "mute",
    "channelup": "channel_up",
    "chup": "channel_up",
    "chnext": "channel_up",
    "channelnext": "channel_up",
    "channeldown": "channel_down",
    "chdn": "channel_down",
    "chdown": "channel_down",
    "chprev": "channel_down",
    "channelprev": "channel_down",
    "play": "play_pause",
    "playpause": "play_pause",
    "pause": "play_pause",
    "stop": "stop",
    "rewind": "rewind",
    "rew": "rewind",
    "fastforward": "fast_forward",
    "ff": "fast_forward",
    "fwd": "fast_forward",
    "record": "record",
    "rec": "record",
    "info": "info",
    "display": "info",
    "guide": "guide",
    "epg": "guide",
    "settings": "settings",
    "tools": "settings",
    "soundmode": "sound_mode",
    "mode": "mode",
    "bassup": "bass_up",
    "bassdown": "bass_down",
    "speedup": "speed_up",
    "speeddown": "speed_down",
    "oscillate": "oscillate",
    "swing": "oscillate",
    "timer": "timer",
    "light": "light",
    "focusin": "focus_in",
    "focusout": "focus_out",
    "blank": "blank",
    **{f"num{i}": f"num_{i}" for i in range(10)},
    **{str(i): f"num_{i}" for i in range(10)},
    **{f"key{i}": f"num_{i}" for i in range(10)},
}


def normalise_name(name: str) -> str:
    """Normalise a button name for alias lookup."""
    return "".join(ch for ch in name.lower() if ch.isalnum())


def canonical_command(name: str) -> str | None:
    """Map a library button name to a canonical command, if known."""
    return COMMAND_ALIASES.get(normalise_name(name))


def slug_command(name: str) -> str:
    """Make a stable command slug from any button name."""
    canonical = canonical_command(name)
    if canonical:
        return canonical
    out: list[str] = []
    for ch in name.lower():
        if ch.isalnum():
            out.append(ch)
        elif out and out[-1] != "_":
            out.append("_")
    return "".join(out).strip("_") or "button"


STREAMER_PLATFORMS: Final = ("androidtv", "androidtv_remote", "apple_tv", "roku", "cast")


def guess_type(domain: str, device_class: str | None, platform: str | None) -> str:
    """Guess a device type for an auto-detected entity.

    The platform goes first: a Fire TV or other Android TV box reports
    ``device_class: tv`` but is a streamer plugged into the TV.
    """
    if platform in STREAMER_PLATFORMS:
        return "streamer"
    if device_class in ("tv",):
        return "tv"
    if device_class in ("speaker", "receiver"):
        return "soundbar" if device_class == "speaker" else "av_receiver"
    if platform in ("samsungtv", "webostv", "bravia", "braviatv", "vizio", "philips_js"):
        return "tv"
    if platform in ("denonavr", "yamaha", "yamaha_musiccast", "onkyo", "sonos"):
        return "av_receiver"
    if domain == "media_player":
        return "tv"
    return "generic"
