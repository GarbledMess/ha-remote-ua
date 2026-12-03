"""Code sets the household imported themselves (Flipper .ir or wig files).

This is also the only way codes from sources whose licence is unclear or
disputed (probonopd/irdb, SmartIR) get in: the user brings the file.
"""

from __future__ import annotations

import json
from typing import Any

from ..ircodec import parse_flipper_file
from ..store import RemoteStorage
from . import CodeSet, SetSummary, make_buttons, matches_query
from .hair import parse_wig

LICENCE = "user import"


def parse_import(record: dict[str, Any], set_id: str) -> CodeSet:
    """Parse a stored import record."""
    text = record["text"]
    if record.get("format") == "wig":
        code_set = parse_wig(json.loads(text), set_id, source="imported")
        code_set.licence = LICENCE
        if record.get("category"):
            code_set.category = record["category"]
        return code_set
    buttons = make_buttons(parse_flipper_file(text))
    return CodeSet(
        id=set_id,
        source="imported",
        name=record.get("name") or "Imported",
        brand=record.get("brand", ""),
        model=record.get("model", ""),
        category=record.get("category") or "generic",
        licence=LICENCE,
        buttons=buttons,
    )


def detect_format(text: str) -> str:
    """Return 'wig' or 'flipper'."""
    stripped = text.lstrip()
    if stripped.startswith("{"):
        return "wig"
    return "flipper"


class ImportedSource:
    """User imports held in our storage."""

    key = "imported"
    title = "Imported"

    def __init__(self, storage: RemoteStorage) -> None:
        """Initialise."""
        self.storage = storage

    def _sets(self) -> dict[str, CodeSet]:
        out: dict[str, CodeSet] = {}
        for key, record in self.storage.imports.items():
            set_id = f"imported:{key}"
            try:
                out[set_id] = parse_import(record, set_id)
            except ValueError, KeyError:
                continue
        return out

    async def async_search(self, query: str, category: str | None) -> list[SetSummary]:
        """Search imports."""
        return [
            SetSummary(s.id, s.source, s.name, s.brand, s.model, s.category, s.licence)
            for s in self._sets().values()
            if matches_query(query, s.name, s.brand, s.model)
        ]

    async def async_get(self, set_id: str) -> CodeSet | None:
        """Return an import."""
        return self._sets().get(set_id)

    async def async_identify_candidates(
        self, brand_hint: str | None, category: str | None
    ) -> list[CodeSet]:
        """All imports."""
        return list(self._sets().values())
