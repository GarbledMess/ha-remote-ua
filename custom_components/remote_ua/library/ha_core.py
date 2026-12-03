"""Code sets from Home Assistant core's ``infrared-protocols`` library.

The library has no lookup API (checked for 5.6.1 and 10.x): each code set
is an ``Enum`` under ``infrared_protocols.codes.<brand>.<module>`` whose
members build commands through ``to_command()``. We walk the package once,
off the event loop, and keep what we find. Coverage grows with HA releases.
"""

from __future__ import annotations

from enum import Enum
import importlib
import inspect
import logging
from pathlib import Path
import re
from typing import Any

from homeassistant.core import HomeAssistant

from ..ircodec import IRCode, decode, normalise_timings, strip_trailing_space
from . import CodeSet, SetSummary, make_buttons, matches_query

_LOGGER = logging.getLogger(__name__)

LICENCE = "MIT (home-assistant-libs/infrared-protocols)"

_CATEGORY_WORDS = (
    ("tv", "tv"),
    ("display", "tv"),
    ("projector", "projector"),
    ("fan", "fan"),
    ("audio", "av_receiver"),
    ("amplifier", "av_receiver"),
    ("receiver", "av_receiver"),
    ("home_theater", "soundbar"),
    ("soundbar", "soundbar"),
    ("speaker", "soundbar"),
)


_BRAND_CATEGORY = {"edifier": "soundbar", "marantz": "av_receiver", "nad": "av_receiver"}


def category_for(*names: str) -> str:
    """Guess our device type from module/class names."""
    hay = " ".join(names).lower()
    for word, category in _CATEGORY_WORDS:
        if word in hay:
            return category
    for brand, category in _BRAND_CATEGORY.items():
        if f"codes.{brand}." in hay:
            return category
    return "generic"


def pretty_set_name(brand: str, cls_name: str) -> str:
    """Turn ``SamsungTVCode`` into ``Samsung TV``."""
    core = cls_name.replace("Code", "")
    squashed = brand.replace(" ", "").lower()
    if core.lower().startswith(squashed):
        core = core[len(squashed) :]
    spaced = re.sub(r"(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])", " ", core)
    return f"{brand} {spaced}".strip()


def pretty_brand(raw: str) -> str:
    """Turn a package name into a brand name."""
    words = raw.split("_")
    return " ".join(w.upper() if len(w) <= 3 else w.title() for w in words)


def _command_code(member: Any) -> IRCode | None:
    try:
        command = member.to_command()
        timings = strip_trailing_space(normalise_timings(list(command.get_raw_timings())))
    except Exception:
        return None
    return IRCode(
        timings=timings,
        frequency=int(getattr(command, "modulation", 38000) or 38000),
        identity=decode(timings),
    )


def _module_names(package: Any) -> list[str]:
    """List code modules. Brand folders are namespace packages, so walk files."""
    names: set[str] = set()
    for root in package.__path__:
        base = Path(root)
        for path in base.rglob("*.py"):
            rel = path.relative_to(base).with_suffix("")
            parts = [p for p in rel.parts if p != "__init__"]
            if parts:
                names.add(".".join([package.__name__, *parts]))
    return sorted(names)


def _scan() -> list[CodeSet]:
    """Import every code module and collect code-set enums (blocking)."""
    try:
        codes_pkg = importlib.import_module("infrared_protocols.codes")
    except ImportError:
        return []
    sets: list[CodeSet] = []
    for name in _module_names(codes_pkg):
        try:
            module = importlib.import_module(name)
        except Exception:
            _LOGGER.debug("Could not import %s", name)
            continue
        parts = name.split(".")[2:]
        brand = pretty_brand(parts[0]) if parts else ""
        for cls_name, cls in inspect.getmembers(module, inspect.isclass):
            if (
                not issubclass(cls, Enum)
                or cls.__module__ != module.__name__
                or not hasattr(cls, "to_command")
            ):
                continue
            pairs = [(m.name, _command_code(m)) for m in cls]
            buttons = make_buttons(pairs)
            if not buttons:
                continue
            model = " ".join(parts[1:]).replace("_", " ")
            sets.append(
                CodeSet(
                    id=f"ha_core:{name.removeprefix('infrared_protocols.codes.')}.{cls_name}",
                    source="ha_core",
                    name=pretty_set_name(brand, cls_name),
                    brand=brand,
                    model=model,
                    category=category_for(name, cls_name),
                    licence=LICENCE,
                    buttons=buttons,
                )
            )
    return sets


class HACoreSource:
    """HA core infrared-protocols code sets."""

    key = "ha_core"
    title = "Home Assistant"

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise."""
        self.hass = hass
        self._sets: dict[str, CodeSet] | None = None

    async def _async_sets(self) -> dict[str, CodeSet]:
        if self._sets is None:
            sets = await self.hass.async_add_executor_job(_scan)
            self._sets = {s.id: s for s in sets}
        return self._sets

    async def async_search(self, query: str, category: str | None) -> list[SetSummary]:
        """Search by brand/model/name."""
        sets = await self._async_sets()
        return [
            SetSummary(s.id, s.source, s.name, s.brand, s.model, s.category, s.licence)
            for s in sets.values()
            if matches_query(query, s.name, s.brand, s.model, s.category)
            and (bool(query) or not category or s.category == category)
        ]

    async def async_get(self, set_id: str) -> CodeSet | None:
        """Return a set."""
        return (await self._async_sets()).get(set_id)

    async def async_identify_candidates(
        self, brand_hint: str | None, category: str | None
    ) -> list[CodeSet]:
        """Every set is local, so offer all of them."""
        return list((await self._async_sets()).values())
