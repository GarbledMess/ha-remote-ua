"""Import from a hand-written button-card Broadlink dashboard."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from custom_components.remote_ua.manager import RemoteManager
from custom_components.remote_ua.migration import learned_chars, parse_dashboard

DASHBOARD = """
title: Old remote
views:
  - cards:
      - type: grid
        cards:
          - type: custom:button-card
            template: ir_button
            name: Power
            variables: {remote_entity: remote.den, device: tv, command: power, char: a}
          - type: custom:button-card
            template: ir_blank
          - type: custom:button-card
            template: ir_button
            variables: {remote_entity: remote.den, device: tv, command: volume_up, char: l}
          - type: custom:button-card
            template: ir_button
            variables: {remote_entity: remote.den, device: tv, command: num_2, char: A}
          - type: custom:button-card
            template: ir_button
            variables: {remote_entity: remote.den, device: tv, command: pip, char: Q}
      - type: grid
        cards:
          - type: custom:button-card
            template: ir_button
            variables: {remote_entity: remote.den, device: soundbar, command: power, char: I}
          - type: custom:button-card
            template: ir_button
            variables: {remote_entity: remote.den, device: soundbar, command: 'n', char: 'n'}
      - type: custom:button-card
        entity: input_text.ir_remote_state
        tap_action: {action: call-service}
"""


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


def test_parse_dashboard() -> None:
    """Buttons are grouped per Broadlink device; YAML 1.1 'n' stays a string."""
    devices = parse_dashboard(DASHBOARD)
    assert [(d.remote_entity, d.device) for d in devices] == [
        ("remote.den", "tv"),
        ("remote.den", "soundbar"),
    ]
    assert [b.char for b in devices[0].buttons] == ["a", "l", "A", "Q"]
    assert devices[1].buttons[1].char == "n"


def test_learned_chars() -> None:
    """State is mode char, last char, then the learned set."""
    assert learned_chars("0aalA") == {"a", "l", "A"}
    assert learned_chars("1-") == set()
    assert learned_chars("unknown") == set()
    assert learned_chars(None) == set()


async def test_preview_and_run(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """Learned buttons import as Broadlink named commands; the rest stay greyed."""
    hass.states.async_set("input_text.ir_remote_state", "0Ia" + "lI")
    client = await hass_ws_client(hass)
    res = await ws(client, type="remote_ua/migrate/preview", dashboard_yaml=DASHBOARD)
    assert res["success"], res
    tv = res["result"]["devices"][0]
    assert tv["type"] == "tv"
    assert {c["command"]: c["learned"] for c in tv["commands"]} == {
        "power": True,
        "volume_up": True,
        "num_2": False,
        "pip": False,
    }

    user = await hass_ws_client(hass, hass_read_only_access_token)
    res = await ws(user, type="remote_ua/migrate/run", dashboard_yaml=DASHBOARD, area_id=area)
    assert res["error"]["code"] == "unauthorized"

    res = await ws(client, type="remote_ua/migrate/run", dashboard_yaml=DASHBOARD, area_id=area)
    assert res["success"], res
    room = manager.storage.rooms[area]
    devices = [manager.storage.devices[d] for d in room["device_ids"]]
    assert [(d["name"], d["type"], d["broadlink_device"]) for d in devices] == [
        ("TV", "tv", "tv"),
        ("Soundbar", "soundbar", "soundbar"),
    ]
    assert set(devices[0]["commands"]) == {"power", "volume_up"}
    assert devices[0]["commands"]["power"] == {
        **devices[0]["commands"]["power"],
        "source": "migrated",
        "named_on": "remote.den",
    }
    assert set(devices[1]["commands"]) == {"power"}
    # Running again is idempotent.
    await ws(client, type="remote_ua/migrate/run", dashboard_yaml=DASHBOARD, area_id=area)
    assert len(manager.storage.rooms[area]["device_ids"]) == 2
    # The old helper was not touched.
    assert hass.states.get("input_text.ir_remote_state").state == "0IalI"


async def test_reads_dashboard_from_config_only(
    hass: HomeAssistant, manager: RemoteManager, hass_ws_client
) -> None:
    """Only YAML inside the config folder can be read."""
    client = await hass_ws_client(hass)
    res = await ws(client, type="remote_ua/migrate/preview", dashboard_path="../../etc/passwd")
    assert not res["success"]
    res = await ws(client, type="remote_ua/migrate/preview", dashboard_path="www/missing.yaml")
    assert res["error"]["code"] == "not_found"
