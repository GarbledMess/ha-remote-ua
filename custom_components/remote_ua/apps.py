"""Friendly names and icons for TV apps.

Android TV and Fire TV report apps by package id (``com.netflix.ninja``).
The androidtv integration names the ones its library knows, and passes the
rest through as ids. This table names the common ones, gives each an icon,
and marks the system packages that are no use as an app button.
"""

from __future__ import annotations

import re

#: Package id -> (name, icon). Names and ids of most entries come from the
#: androidtv library's APPS table; Fire OS system packages were added here.
KNOWN_APPS: dict[str, tuple[str, str]] = {
    "com.netflix.ninja": ("Netflix", "mdi:netflix"),
    "com.amazon.avod": ("Prime Video", "mdi:play-box-outline"),
    "com.amazon.avod.thirdpartyclient": ("Prime Video", "mdi:play-box-outline"),
    "com.amazon.amazonvideo.livingroom": ("Prime Video", "mdi:play-box-outline"),
    "com.amazon.firebat": ("Prime Video", "mdi:play-box-outline"),
    "com.google.android.youtube.tv": ("YouTube", "mdi:youtube"),
    "com.amazon.firetv.youtube": ("YouTube", "mdi:youtube"),
    "com.google.android.youtube.tvkids": ("YouTube Kids", "mdi:youtube"),
    "com.amazon.firetv.youtube.kids": ("YouTube Kids", "mdi:youtube"),
    "com.google.android.youtube.tvmusic": ("YouTube Music", "mdi:youtube"),
    "com.google.android.youtube.tvunplugged": ("YouTube TV", "mdi:youtube-tv"),
    "com.amazon.firetv.youtube.tv": ("YouTube TV", "mdi:youtube-tv"),
    "com.disney.disneyplus": ("Disney+", "mdi:castle"),
    "in.startv.hotstar": ("Disney+ Hotstar", "mdi:castle"),
    "com.hulu.plus": ("Hulu", "mdi:hulu"),
    "com.hulu.livingroomplus": ("Hulu", "mdi:hulu"),
    "com.hbo.hbonow": ("Max", "mdi:movie-open-outline"),
    "com.wbd.stream": ("Max", "mdi:movie-open-outline"),
    "com.apple.atve.amazon.appletv": ("Apple TV", "mdi:apple"),
    "com.apple.atve.android.appletv": ("Apple TV", "mdi:apple"),
    "com.apple.atve.sony.appletv": ("Apple TV", "mdi:apple"),
    "com.cbs.ott": ("Paramount+", "mdi:image-filter-hdr"),
    "com.peacocktv.peacockandroid": ("Peacock", "mdi:feather"),
    "com.plexapp.android": ("Plex", "mdi:plex"),
    "org.jellyfin.androidtv": ("Jellyfin", "mdi:jellyfish"),
    "tv.emby.embyatv": ("Emby", "mdi:emby"),
    "org.xbmc.kodi": ("Kodi", "mdi:kodi"),
    "org.videolan.vlc": ("VLC", "mdi:vlc"),
    "com.spotify.tv.android": ("Spotify", "mdi:spotify"),
    "deezer.android.tv": ("Deezer", "mdi:music"),
    "tunein.player": ("TuneIn Radio", "mdi:radio"),
    "com.amazon.bueller.music": ("Amazon Music", "mdi:music"),
    "tv.twitch.android.app": ("Twitch", "mdi:twitch"),
    "tv.twitch.android.viewer": ("Twitch", "mdi:twitch"),
    "com.valvesoftware.steamlink": ("Steam Link", "mdi:steam"),
    "com.vimeo.android.videoapp": ("Vimeo", "mdi:vimeo"),
    "com.dailymotion.dailymotion": ("Dailymotion", "mdi:play-circle-outline"),
    "com.facebook.katana": ("Facebook Watch", "mdi:facebook"),
    "com.ted.android.tv": ("TED", "mdi:microphone-variant"),
    "com.amazon.imdb.tv.android.app": ("Freevee", "mdi:filmstrip"),
    "com.amazon.cloud9": ("Silk Browser", "mdi:web"),
    "org.mozilla.tv.firefox": ("Firefox", "mdi:firefox"),
    "com.amazon.venezia": ("Appstore", "mdi:shopping-outline"),
    "com.android.vending": ("Play Store", "mdi:google-play"),
    "com.google.android.apps.mediashell": ("Google Cast", "mdi:cast"),
    "com.google.android.videos": ("Google TV", "mdi:filmstrip"),
    "com.google.android.tv": ("Live Channels", "mdi:television-guide"),
    "com.amazon.tv.launcher": ("Home", "mdi:home-outline"),
    "com.google.android.tvlauncher": ("Home", "mdi:home-outline"),
    "com.google.android.apps.tv.launcherx": ("Home", "mdi:home-outline"),
    "com.amazon.tv.settings": ("Settings", "mdi:cog-outline"),
    "com.amazon.tv.settings.v2": ("Settings", "mdi:cog-outline"),
    "com.android.tv.settings": ("Settings", "mdi:cog-outline"),
    "com.mxtech.videoplayer.ad": ("MX Player", "mdi:play-circle-outline"),
    "com.nst.iptvsmarterstvbox": ("IPTV Smarters", "mdi:television-classic"),
    "com.liskovsoft.smarttubetv": ("SmartTube", "mdi:youtube"),
    "com.liskovsoft.smarttubetv.beta": ("SmartTube", "mdi:youtube"),
    "bbc.iplayer.android": ("BBC iPlayer", "mdi:television-classic"),
    "air.ITVMobilePlayer": ("ITVX", "mdi:television-classic"),
    "com.sonyliv": ("SonyLIV", "mdi:television-classic"),
    "com.graymatrix.did": ("ZEE5", "mdi:television-classic"),
}

#: Icons for names the androidtv integration already gives (lower case).
_ICON_BY_NAME: dict[str, str] = {name.lower(): icon for name, icon in KNOWN_APPS.values()}

#: Names the androidtv library uses that read oddly on a button.
_RENAMES = {
    "amazon prime video": "Prime Video",
    "amazon video": "Prime Video",
    "prime video (firetv)": "Prime Video",
    "firetv store": "Appstore",
    "hbo max": "Max",
    "imdb tv": "Freevee",
    "apple tv+": "Apple TV",
}

#: Packages that run in the background and are no use as an app button.
_SYSTEM = re.compile(
    r"^(android|com\.android\.(?!vending|tv\.settings)|com\.google\.android\.(gms|gsf|katniss|tvrecommendations|leanbacklauncher\.recommendations)"
    r"|com\.amazon\.(device|platform|ags|dcp|kindle|tv\.(?!launcher|settings)|tcomm|alexa|aiv\.|ftv|whisper|ssm|ods|vizzini|application|communication|logan|net|storm|wifi|sync|client|bluetooth|android\.|webview|cardinal|katoch|naatyam|connectivity|systemui|providers|settings\.|hedwig|minerva|privacy|identity|firecast|dp\.|imp|nfc|recess|shoptv|smartthings|unifiedshare|zeroconf|livingroom\.(?!video)))"
)

_GENERIC_ICON = "mdi:application-outline"


def is_package(source: str) -> bool:
    """Whether a source is a raw package id rather than a name."""
    return bool(re.fullmatch(r"[A-Za-z][\w]*(\.[\w]+)+", source))


def is_system_app(source: str) -> bool:
    """Whether a source is a background system package, not an app to launch."""
    return is_package(source) and source not in KNOWN_APPS and bool(_SYSTEM.match(source))


def _pretty_package(package: str) -> str:
    """Make a readable name from an unknown package id."""
    skip = {"com", "org", "net", "tv", "android", "app", "apps", "amazon", "firetv", "atv"}
    parts = [p for p in package.split(".") if p.lower() not in skip and not p.isdigit()]
    word = parts[-1] if parts else package.rsplit(".", 1)[-1]
    word = re.sub(r"(androidtv|firetv|tv)$", "", word, flags=re.IGNORECASE) or word
    word = re.sub(r"([a-z])([A-Z])", r"\1 \2", word).replace("_", " ")
    return word[:1].upper() + word[1:]


def app_display(source: str) -> tuple[str, str]:
    """Return a friendly (name, icon) for an app source."""
    if source in KNOWN_APPS:
        return KNOWN_APPS[source]
    if is_package(source):
        return _pretty_package(source), _GENERIC_ICON
    name = _RENAMES.get(source.lower(), source)
    name = re.sub(r"\s*\((FireTV|Fire TV|\d)\)$", "", name)
    return name, _ICON_BY_NAME.get(name.lower(), _GENERIC_ICON)


def pm_list_command() -> str:
    """Shell command listing which of the known apps are installed."""
    patterns = " ".join(f"-e package:{p}" for p in sorted(KNOWN_APPS))
    return f"pm list packages | grep -xF {patterns}"


def parse_pm_list(output: str) -> list[str]:
    """Return the package ids from ``pm list packages`` output."""
    return [
        line.split(":", 1)[1].strip()
        for line in output.splitlines()
        if line.startswith("package:") and line.split(":", 1)[1].strip()
    ]
