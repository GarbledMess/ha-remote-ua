"""Code sets from the Flipper Zero IR databases, fetched on demand and cached.

Licences, read from each repository's LICENSE file on 2026-12-03:
- UberGuidoZ/Flipper-IRDB: CC0 1.0 Universal.
- flipperdevices/irdb: MIT.

Nothing is bundled. The repository file list is fetched once (GitHub trees
API) and cached for a week; individual ``.ir`` files are fetched from
raw.githubusercontent.com when first used and kept on disk.
"""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
import time
from typing import Any

from aiohttp import ClientError, ClientTimeout
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from ..const import CACHE_DIR
from ..ircodec import parse_flipper_file
from . import CodeSet, SetSummary, make_buttons, matches_query

_LOGGER = logging.getLogger(__name__)

INDEX_TTL = 7 * 24 * 3600
MAX_CACHED_FILES = 3000
MAX_IDENTIFY_FETCH = 25
TIMEOUT = ClientTimeout(total=30)


REPOS: dict[str, dict[str, str]] = {
    "flipper_irdb": {
        "repo": "UberGuidoZ/Flipper-IRDB",
        "branch": "main",
        "licence": "CC0-1.0 (UberGuidoZ/Flipper-IRDB)",
        "title": "Flipper-IRDB",
    },
    "flipper_official": {
        "repo": "flipperdevices/irdb",
        "branch": "master",
        "licence": "MIT (flipperdevices/irdb)",
        "title": "Flipper irdb",
    },
}

_CATEGORY_WORDS = (
    ("soundbar", "soundbar"),
    ("sound_bar", "soundbar"),
    ("receiver", "av_receiver"),
    ("amplifier", "av_receiver"),
    ("audio", "av_receiver"),
    ("projector", "projector"),
    ("fan", "fan"),
    ("stream", "streamer"),
    ("set_top", "streamer"),
    ("tv", "tv"),
    ("television", "tv"),
    ("monitor", "tv"),
)


def category_for_path(path: str) -> str:
    """Guess a device type from a database path."""
    hay = path.lower().replace(" ", "_").replace("-", "_")
    top = hay.split("/", 1)[0]
    for word, category in _CATEGORY_WORDS:
        if word in top:
            return category
    return "generic"


def split_path(path: str) -> tuple[str, str]:
    """Return (brand, model) from ``Category/Brand/.../Model.ir``."""
    parts = path.split("/")
    brand = parts[1] if len(parts) > 2 else ""
    model = parts[-1].removesuffix(".ir")
    return brand.replace("_", " "), model.replace("_", " ")


class FlipperSource:
    """One Flipper IR database."""

    def __init__(self, hass: HomeAssistant, key: str) -> None:
        """Initialise."""
        self.hass = hass
        self.key = key
        meta = REPOS[key]
        self.title = meta["title"]
        self.repo = meta["repo"]
        self.branch = meta["branch"]
        self.licence = meta["licence"]
        self.cache = Path(hass.config.path(".storage", CACHE_DIR, key))
        self._index: list[str] | None = None
        self._index_lock = asyncio.Lock()
        self._sets: dict[str, CodeSet] = {}

    # ----------------------------------------------------------------- cache

    def _read_cached_index(self) -> tuple[float, list[str]] | None:
        path = self.cache / "index.json"
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except OSError, ValueError:
            return None
        return float(data.get("fetched", 0)), list(data.get("paths", []))

    def _write_cached_index(self, paths: list[str]) -> None:
        self.cache.mkdir(parents=True, exist_ok=True)
        (self.cache / "index.json").write_text(
            json.dumps({"fetched": time.time(), "paths": paths}), encoding="utf-8"
        )

    def _file_path(self, path: str) -> Path:
        safe = path.replace("/", "__")
        return self.cache / "files" / safe

    def _read_cached_file(self, path: str) -> str | None:
        try:
            return self._file_path(path).read_text(encoding="utf-8")
        except OSError:
            return None

    def _write_cached_file(self, path: str, text: str) -> None:
        folder = self.cache / "files"
        folder.mkdir(parents=True, exist_ok=True)
        files = sorted(folder.iterdir(), key=lambda p: p.stat().st_mtime)
        for old in files[: max(0, len(files) - MAX_CACHED_FILES + 1)]:
            old.unlink(missing_ok=True)
        self._file_path(path).write_text(text, encoding="utf-8")

    def _cached_paths(self) -> list[str]:
        folder = self.cache / "files"
        if not folder.is_dir():
            return []
        return [p.name.replace("__", "/") for p in folder.iterdir()]

    # ---------------------------------------------------------------- remote

    async def _async_index(self) -> list[str]:
        async with self._index_lock:
            if self._index is not None:
                return self._index
            cached = await self.hass.async_add_executor_job(self._read_cached_index)
            if cached and time.time() - cached[0] < INDEX_TTL:
                self._index = cached[1]
                return self._index
            session = async_get_clientsession(self.hass)
            url = f"https://api.github.com/repos/{self.repo}/git/trees/{self.branch}?recursive=1"
            try:
                async with session.get(
                    url, timeout=TIMEOUT, headers={"Accept": "application/vnd.github+json"}
                ) as resp:
                    resp.raise_for_status()
                    data: dict[str, Any] = await resp.json()
            except (ClientError, TimeoutError, ValueError) as err:
                _LOGGER.warning("Could not fetch the %s index: %s", self.title, err)
                self._index = cached[1] if cached else []
                return self._index
            paths = [
                item["path"]
                for item in data.get("tree", [])
                if item.get("type") == "blob" and str(item.get("path", "")).endswith(".ir")
            ]
            await self.hass.async_add_executor_job(self._write_cached_index, paths)
            self._index = paths
            return paths

    async def _async_file(self, path: str) -> str | None:
        text = await self.hass.async_add_executor_job(self._read_cached_file, path)
        if text is not None:
            return text
        session = async_get_clientsession(self.hass)
        url = f"https://raw.githubusercontent.com/{self.repo}/{self.branch}/{path}"
        try:
            async with session.get(url, timeout=TIMEOUT) as resp:
                resp.raise_for_status()
                text = await resp.text()
        except (ClientError, TimeoutError) as err:
            _LOGGER.debug("Could not fetch %s: %s", url, err)
            return None
        await self.hass.async_add_executor_job(self._write_cached_file, path, text)
        return text

    def _set_id(self, path: str) -> str:
        return f"{self.key}:{path}"

    async def _async_load(self, path: str) -> CodeSet | None:
        set_id = self._set_id(path)
        if set_id in self._sets:
            return self._sets[set_id]
        text = await self._async_file(path)
        if text is None:
            return None
        brand, model = split_path(path)
        code_set = CodeSet(
            id=set_id,
            source=self.key,
            name=f"{brand} {model}".strip(),
            brand=brand,
            model=model,
            category=category_for_path(path),
            licence=self.licence,
            buttons=make_buttons(parse_flipper_file(text)),
        )
        self._sets[set_id] = code_set
        return code_set

    # ---------------------------------------------------------------- source

    async def async_search(self, query: str, category: str | None) -> list[SetSummary]:
        """Search the file list."""
        if not query:
            return []
        out: list[SetSummary] = []
        for path in await self._async_index():
            if not matches_query(query, path.replace("_", " ")):
                continue
            cat = category_for_path(path)
            brand, model = split_path(path)
            out.append(
                SetSummary(
                    self._set_id(path),
                    self.key,
                    f"{brand} {model}".strip(),
                    brand,
                    model,
                    cat,
                    self.licence,
                )
            )
        if category:
            out.sort(key=lambda s: s.category != category)
        return out[:200]

    async def async_get(self, set_id: str) -> CodeSet | None:
        """Fetch and parse one file."""
        return await self._async_load(set_id.split(":", 1)[1])

    async def async_identify_candidates(
        self, brand_hint: str | None, category: str | None
    ) -> list[CodeSet]:
        """Already-cached files, plus a brand's files when a brand is given."""
        paths = set(await self.hass.async_add_executor_job(self._cached_paths))
        if brand_hint:
            hint = brand_hint.lower()
            brand_paths = [
                p
                for p in await self._async_index()
                if split_path(p)[0].lower() == hint
                and (not category or category_for_path(p) == category)
            ]
            paths.update(brand_paths[:MAX_IDENTIFY_FETCH])
        out: list[CodeSet] = []
        for path in sorted(paths):
            code_set = await self._async_load(path)
            if code_set is not None:
                out.append(code_set)
        return out
