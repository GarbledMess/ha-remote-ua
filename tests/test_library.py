"""Library chain: HA core sets, HAIR wigs, Flipper (mocked), imports, identify and bind."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant

from custom_components.remote_ua.ircodec import code_from_identity, code_to_pronto, flipper_identity
from custom_components.remote_ua.library.flipper import FlipperSource, category_for_path
from custom_components.remote_ua.manager import RemoteManager

SAMSUNG_POWER = code_from_identity(flipper_identity("Samsung32", "07 00 00 00", "02 00 00 00"))
SAMSUNG_VOL_UP = code_from_identity(flipper_identity("Samsung32", "07 00 00 00", "07 00 00 00"))
FLIPPER_FILE = """Filetype: IR signals file
Version: 1
name: Power
type: parsed
protocol: NECext
address: EE 87 00 00
command: 5D A2 00 00
#
name: Vol_up
type: parsed
protocol: NECext
address: EE 87 00 00
command: 50 AF 00 00
"""


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


async def test_ha_core_sets_identify_and_bind(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_ws_client, hass_admin_user
) -> None:
    """Two Samsung presses identify HA core's Samsung TV set; binding fills the remote."""
    client = await hass_ws_client(hass)
    res = await ws(client, type="remote_ua/library/search", query="samsung")
    assert any(r["source"] == "ha_core" and r["category"] == "tv" for r in res["result"])

    res = await ws(
        client,
        type="remote_ua/identify",
        area_id=area,
        codes=[SAMSUNG_POWER.as_dict(), SAMSUNG_VOL_UP.as_dict()],
        category="tv",
    )
    best = res["result"][0]
    assert best["source"] == "ha_core" and best["brand"] == "Samsung"
    assert (best["matched"], best["of"]) == (2, 2)
    assert set(best["matched_buttons"]) == {"power", "volume_up"}

    device = manager.create_device(
        hass_admin_user, area, {"name": "TV", "type": "tv", "transmitter": "remote.x"}
    )
    res = await ws(client, type="remote_ua/bind", device_id=device["id"], set_id=best["id"])
    assert res["success"], res
    commands = manager.storage.devices[device["id"]]["commands"]
    assert commands["power"]["source"] == "library"
    assert commands["power"]["library"]["licence"].startswith("MIT")
    assert commands["volume_up"]["code"]["identity"]["protocol"] == "samsung32"
    assert "power" not in res["result"]["missing"]


async def test_bind_keeps_learned_codes(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user
) -> None:
    """Binding a set never overwrites codes already learned unless asked."""
    device = manager.create_device(
        hass_admin_user, area, {"name": "TV", "type": "tv", "transmitter": "remote.x"}
    )
    device["commands"]["power"] = {"source": "migrated", "named_on": "remote.x"}
    sets = await manager.library.async_search("samsung", "tv")
    result = await manager.async_bind_set(hass_admin_user, device["id"], sets[0]["id"])
    assert "power" in result["kept"]
    assert device["commands"]["power"]["source"] == "migrated"


async def test_hair_wigs(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_ws_client
) -> None:
    """HAIR wig files are read from the documented folder; newer majors are refused."""
    folder = Path(hass.config.path("hair", "wigs"))
    await hass.async_add_executor_job(lambda: folder.mkdir(parents=True, exist_ok=True))
    wig = {
        "format": "hair-wig/3",
        "name": "Bedroom soundbar",
        "brand": "Acme",
        "model": "SB1",
        "kind": "soundbar",
        "signals": [
            {
                "alias": "Power",
                "pronto": code_to_pronto(SAMSUNG_POWER),
                "ditto_count": 0,
                "bypass_protocol": False,
            },
            {
                "alias": "Volume Up",
                "pronto": code_to_pronto(SAMSUNG_VOL_UP),
                "ditto_count": 0,
                "bypass_protocol": False,
            },
            {"alias": "Broken", "pronto": "zz"},
        ],
        "future_key": {"kept": True},
    }
    future = {
        "format": "hair-wig/9",
        "name": "Future",
        "signals": [{"alias": "Power", "pronto": code_to_pronto(SAMSUNG_POWER)}],
    }

    def write() -> None:
        (folder / "acme-sb1.wig.json").write_text(json.dumps(wig))
        (folder / "future.wig.json").write_text(json.dumps(future))

    await hass.async_add_executor_job(write)
    client = await hass_ws_client(hass)
    res = await ws(client, type="remote_ua/library/search", query="acme")
    hits = [r for r in res["result"] if r["source"] == "hair"]
    assert [h["name"] for h in hits] == ["Bedroom soundbar"]
    assert hits[0]["category"] == "soundbar"
    got = await ws(client, type="remote_ua/library/get", set_id=hits[0]["id"])
    assert got["result"]["buttons"] == ["power", "volume_up"]
    res = await ws(client, type="remote_ua/library/search", query="future")
    assert not [r for r in res["result"] if r["source"] == "hair"]


async def test_import_flipper_file(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_ws_client
) -> None:
    """Users can bring their own files (the only way in for unclear-licence sources)."""
    client = await hass_ws_client(hass)
    res = await ws(
        client,
        type="remote_ua/library/import",
        text=FLIPPER_FILE,
        name="My amp",
        brand="Acme",
        category="av_receiver",
    )
    assert res["success"], res
    assert res["result"]["buttons"] == ["power", "volume_up"]
    assert res["result"]["licence"] == "user import"
    res = await ws(client, type="remote_ua/library/import", text="nothing useful")
    assert not res["success"]


async def test_flipper_source_fetches_and_caches(hass: HomeAssistant, aioclient_mock) -> None:
    """The Flipper index and files are fetched on demand and cached on disk."""
    aioclient_mock.get(
        "https://api.github.com/repos/UberGuidoZ/Flipper-IRDB/git/trees/main?recursive=1",
        json={
            "tree": [
                {"path": "TVs/Acme/Acme_TV_123.ir", "type": "blob"},
                {"path": "Sound_Bars/Acme/Acme_SB.ir", "type": "blob"},
                {"path": "README.md", "type": "blob"},
            ]
        },
    )
    aioclient_mock.get(
        "https://raw.githubusercontent.com/UberGuidoZ/Flipper-IRDB/main/TVs/Acme/Acme_TV_123.ir",
        text=FLIPPER_FILE,
    )
    source = FlipperSource(hass, "flipper_irdb")
    hits = await source.async_search("acme tv", "tv")
    assert [h.name for h in hits] == ["Acme Acme TV 123"]
    assert hits[0].licence.startswith("CC0")
    code_set = await source.async_get(hits[0].id)
    assert code_set is not None and [b.command for b in code_set.buttons] == ["power", "volume_up"]
    calls = aioclient_mock.call_count

    # A fresh source reads both from the disk cache, with no network.
    again = FlipperSource(hass, "flipper_irdb")
    assert len(await again.async_search("acme", None)) == 2
    assert (await again.async_get(hits[0].id)) is not None
    cached = await again.async_identify_candidates(None, None)
    assert [c.id for c in cached] == [hits[0].id]
    assert aioclient_mock.call_count == calls


def test_flipper_categories() -> None:
    """Database folders map to device types."""
    assert category_for_path("TVs/Samsung/x.ir") == "tv"
    assert category_for_path("Sound_Bars/Sony/x.ir") == "soundbar"
    assert category_for_path("Projectors/Epson/x.ir") == "projector"
    assert category_for_path("Fans/Dyson/x.ir") == "fan"
    assert category_for_path("Misc/x.ir") == "generic"
