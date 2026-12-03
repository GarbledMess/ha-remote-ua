"""The code library chain: ordered, pluggable sources of IR code sets."""

from __future__ import annotations

from dataclasses import dataclass, field
import logging
from typing import Any, Protocol

from ..device_types import DEVICE_TYPES, slug_command
from ..ircodec import Identity, IRCode, similar

_LOGGER = logging.getLogger(__name__)


@dataclass(slots=True)
class Button:
    """One button of a code set."""

    name: str
    command: str
    code: IRCode


@dataclass(slots=True)
class CodeSet:
    """A remote's worth of codes from one source."""

    id: str
    source: str
    name: str
    brand: str
    model: str
    category: str
    licence: str
    buttons: list[Button] = field(default_factory=list)

    def summary(self) -> dict[str, Any]:
        """Return a JSON-friendly summary."""
        return {
            "id": self.id,
            "source": self.source,
            "name": self.name,
            "brand": self.brand,
            "model": self.model,
            "category": self.category,
            "licence": self.licence,
            "buttons": [b.command for b in self.buttons],
        }

    def identities(self) -> set[tuple[Any, ...]]:
        """Return the identity keys of every button."""
        return {b.code.identity.key() for b in self.buttons if b.code.identity}


def make_buttons(pairs: list[tuple[str, IRCode | None]]) -> list[Button]:
    """Turn (name, code) pairs into buttons with unique command names."""
    out: list[Button] = []
    seen: set[str] = set()
    for name, code in pairs:
        if code is None:
            continue
        command = slug_command(name)
        if command in seen:
            continue
        seen.add(command)
        out.append(Button(name=name, command=command, code=code))
    return out


@dataclass(slots=True)
class SetSummary:
    """A search hit."""

    id: str
    source: str
    name: str
    brand: str
    model: str
    category: str
    licence: str

    def as_dict(self) -> dict[str, Any]:
        """Serialise."""
        return {
            "id": self.id,
            "source": self.source,
            "name": self.name,
            "brand": self.brand,
            "model": self.model,
            "category": self.category,
            "licence": self.licence,
        }


class LibrarySource(Protocol):
    """A source of code sets."""

    key: str
    title: str

    async def async_search(self, query: str, category: str | None) -> list[SetSummary]:
        """Search code sets by brand/model words."""

    async def async_get(self, set_id: str) -> CodeSet | None:
        """Load one code set."""

    async def async_identify_candidates(
        self, brand_hint: str | None, category: str | None
    ) -> list[CodeSet]:
        """Return code sets to match captured codes against."""


def matches_query(query: str, *fields: str) -> bool:
    """Return True if every query word appears in one of the fields."""
    words = [w for w in query.lower().split() if w]
    hay = " ".join(f.lower() for f in fields if f)
    return all(w in hay for w in words)


class LibraryChain:
    """Ordered library sources; first match wins, all matches offered."""

    def __init__(self, sources: list[LibrarySource]) -> None:
        """Initialise."""
        self.sources = sources

    def source(self, key: str) -> LibrarySource | None:
        """Return a source by key."""
        return next((s for s in self.sources if s.key == key), None)

    async def async_search(
        self, query: str, category: str | None, limit: int = 50
    ) -> list[dict[str, Any]]:
        """Search every source in order."""
        out: list[dict[str, Any]] = []
        for src in self.sources:
            try:
                hits = await src.async_search(query, category)
            except Exception:
                _LOGGER.exception("Library source %s failed to search", src.key)
                continue
            out += [h.as_dict() for h in hits]
            if len(out) >= limit:
                break
        return out[:limit]

    async def async_get(self, set_id: str) -> CodeSet | None:
        """Load a set by its id (``source:key``)."""
        source_key, _, _ = set_id.partition(":")
        src = self.source(source_key)
        if src is None:
            return None
        return await src.async_get(set_id)

    async def async_identify(
        self,
        captured: list[IRCode],
        brand_hint: str | None = None,
        category: str | None = None,
        limit: int = 10,
    ) -> list[dict[str, Any]]:
        """Rank code sets by how many captured codes they contain."""
        results: list[dict[str, Any]] = []
        for src in self.sources:
            try:
                candidates = await src.async_identify_candidates(brand_hint, category)
            except Exception:
                _LOGGER.exception("Library source %s failed to list candidates", src.key)
                continue
            for code_set in candidates:
                matched = match_buttons(code_set, captured)
                if not matched:
                    continue
                results.append(
                    {
                        **code_set.summary(),
                        "matched": len(matched),
                        "of": len(captured),
                        "matched_buttons": matched,
                        "coverage": coverage(code_set, category),
                    }
                )
        results.sort(key=lambda r: (-r["matched"], -r["coverage"]))
        return results[:limit]


def match_buttons(code_set: CodeSet, captured: list[IRCode]) -> list[str]:
    """Return the set's buttons matching each captured code."""
    by_identity: dict[tuple[Any, ...], str] = {}
    for b in code_set.buttons:
        if b.code.identity:
            by_identity.setdefault(b.code.identity.key(), b.command)
    out: list[str] = []
    for code in captured:
        hit: str | None = None
        if code.identity and code.identity.key() in by_identity:
            hit = by_identity[code.identity.key()]
        else:
            for b in code_set.buttons:
                if similar(code.timings, b.code.timings):
                    hit = b.command
                    break
        if hit is not None:
            out.append(hit)
    return out


def coverage(code_set: CodeSet, category: str | None) -> int:
    """Count how many of a device type's commands a set covers."""
    dtype = DEVICE_TYPES.get(category or "")
    if dtype is None:
        return len(code_set.buttons)
    names = {b.command for b in code_set.buttons}
    return sum(1 for c in dtype.command_names() if c in names)


def device_keys(identities: list[Identity]) -> set[tuple[Any, ...]]:
    """Return protocol + address keys."""
    return {i.device_key() for i in identities}


__all__ = [
    "Button",
    "CodeSet",
    "LibraryChain",
    "LibrarySource",
    "SetSummary",
    "make_buttons",
    "matches_query",
]
