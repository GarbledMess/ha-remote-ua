"""Code sets from HAIR wig files, if HAIR is installed.

Uses only HAIR's documented wig format (``docs/wig-format.md``): JSON files
named ``*.wig.json`` in ``/config/hair/wigs/`` with ``format`` ``hair-wig/N``
and ``signals`` of ``alias`` + learned-format ``pronto``. Never HAIR's
websocket commands or internals; if anything here breaks, only this source
is lost.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant

from ..ircodec import CodeFormatError, IRCode, pronto_to_code
from . import CodeSet, SetSummary, make_buttons, matches_query

_LOGGER = logging.getLogger(__name__)

MAX_KNOWN_MAJOR = 5
MAX_SIZE = 16 * 1024 * 1024
LICENCE = "user's own (HAIR wig)"

KIND_TO_CATEGORY = {
    "tv": "tv",
    "monitor": "tv",
    "projector": "projector",
    "settopbox": "streamer",
    "player": "streamer",
    "soundbar": "soundbar",
    "receiver": "av_receiver",
    "amplifier": "av_receiver",
    "preamp": "av_receiver",
    "speaker": "soundbar",
    "minisystem": "soundbar",
    "fan": "fan",
    "ceilingfan": "fan",
    "airpurifier": "fan",
}


class WigError(ValueError):
    """A wig file could not be read."""


def parse_wig(data: dict[str, Any], set_id: str, source: str = "hair") -> CodeSet:
    """Parse a wig document."""
    fmt = str(data.get("format", ""))
    if not fmt.startswith("hair-wig/"):
        raise WigError("not a wig file")
    try:
        major = int(fmt.split("/", 1)[1])
    except ValueError as err:
        raise WigError("bad wig format version") from err
    if major > MAX_KNOWN_MAJOR:
        raise WigError(f"wig format {fmt} is newer than this integration understands")
    signals = data.get("signals") or []
    pairs: list[tuple[str, IRCode | None]] = []
    for sig in signals:
        alias = str(sig.get("alias", "")).strip()
        pronto = sig.get("pronto")
        if not alias or not isinstance(pronto, str):
            continue
        try:
            pairs.append((alias, pronto_to_code(pronto)))
        except CodeFormatError:
            pairs.append((alias, None))
    brand = str(data.get("brand") or "")
    model = str(data.get("model") or "")
    kind = "".join(ch for ch in str(data.get("kind") or "").lower() if ch.isalnum())
    return CodeSet(
        id=set_id,
        source=source,
        name=str(data.get("name") or f"{brand} {model}".strip() or set_id),
        brand=brand,
        model=model,
        category=KIND_TO_CATEGORY.get(kind, "generic"),
        licence=LICENCE,
        buttons=make_buttons(pairs),
    )


def _read_wigs(folder: Path) -> dict[str, CodeSet]:
    out: dict[str, CodeSet] = {}
    if not folder.is_dir():
        return out
    for path in sorted(folder.glob("*.wig.json")):
        try:
            if path.stat().st_size > MAX_SIZE:
                continue
            data = json.loads(path.read_text(encoding="utf-8"))
            code_set = parse_wig(data, f"hair:{path.name}")
        except (OSError, ValueError) as err:
            _LOGGER.debug("Skipping wig %s: %s", path.name, err)
            continue
        out[code_set.id] = code_set
    return out


class HairSource:
    """HAIR wigs read live from the wig folder."""

    key = "hair"
    title = "HAIR"

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise."""
        self.hass = hass
        self.folder = Path(hass.config.path("hair", "wigs"))

    async def _async_sets(self) -> dict[str, CodeSet]:
        return await self.hass.async_add_executor_job(_read_wigs, self.folder)

    async def async_search(self, query: str, category: str | None) -> list[SetSummary]:
        """Search wigs."""
        return [
            SetSummary(s.id, s.source, s.name, s.brand, s.model, s.category, s.licence)
            for s in (await self._async_sets()).values()
            if matches_query(query, s.name, s.brand, s.model)
            and (bool(query) or not category or s.category == category)
        ]

    async def async_get(self, set_id: str) -> CodeSet | None:
        """Load a wig."""
        return (await self._async_sets()).get(set_id)

    async def async_identify_candidates(
        self, brand_hint: str | None, category: str | None
    ) -> list[CodeSet]:
        """All wigs are local."""
        return list((await self._async_sets()).values())
