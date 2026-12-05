"""Websocket API: permissions are enforced server-side, per-user state stays per-user."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.ircodec import code_from_identity, code_to_pronto, flipper_identity
from custom_components.remote_ua.manager import RemoteManager


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


async def make_device(client, area: str, **extra: Any) -> str:
    res = await ws(
        client,
        type="remote_ua/device/create",
        area_id=area,
        name="TV",
        device_type="tv",
        backend="broadlink",
        transmitter="remote.living_room",
        **extra,
    )
    assert res["success"], res
    return res["result"]["device_id"]


async def test_non_admin_cannot_edit_or_learn_by_default(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """Default rules: admins only. Enforced in the integration, not the card."""
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    device_id = await make_device(admin, area)

    res = await ws(user, type="remote_ua/device/create", area_id=area, name="X")
    assert not res["success"] and res["error"]["code"] == "unauthorized"
    res = await ws(
        user,
        type="remote_ua/code/paste",
        device_id=device_id,
        command="power",
        code="0000 006D 0000",
    )
    assert not res["success"] and res["error"]["code"] == "unauthorized"
    res = await ws(user, type="remote_ua/capture", area_id=area, receivers=[])
    assert not res["success"] and res["error"]["code"] == "unauthorized"
    res = await ws(user, type="remote_ua/migrate/preview", dashboard_yaml="a: 1")
    assert not res["success"] and res["error"]["code"] == "unauthorized"
    res = await ws(user, type="remote_ua/room/update", area_id=area, roles={"volume": device_id})
    assert not res["success"] and res["error"]["code"] == "unauthorized"

    view = await ws(user, type="remote_ua/room", area_id=area)
    assert view["result"]["permissions"] == {"learn": False, "edit": False, "admin": False}
    assert "setup" not in view["result"]


async def test_room_override_grants_learn(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """A per-room override can open learning to everyone; only admins set it."""
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    device_id = await make_device(admin, area)
    res = await ws(
        admin,
        type="remote_ua/room/update",
        area_id=area,
        permissions={"learn": {"mode": "everyone"}, "edit": {"mode": "inherit"}},
    )
    assert res["success"], res
    pronto = code_to_pronto(
        code_from_identity(flipper_identity("NEC", "04 00 00 00", "08 00 00 00"))
    )
    res = await ws(
        user, type="remote_ua/code/paste", device_id=device_id, command="power", code=pronto
    )
    assert res["success"], res
    assert res["result"]["label"] == "NEC 0x04 / 0x08"
    other = ar.async_get(hass).async_create("Kitchen").id
    res = await ws(user, type="remote_ua/capture", area_id=other, receivers=[])
    assert not res["success"]


async def test_selected_users_rule(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_user,
    hass_read_only_access_token,
) -> None:
    """Selected users get the permission; others do not."""
    manager.options["permissions"] = {
        "learn": {"mode": "selected", "users": [hass_read_only_user.id]},
        "edit": {"mode": "admins", "users": []},
    }
    user = await hass_ws_client(hass, hass_read_only_access_token)
    view = await ws(user, type="remote_ua/room", area_id=area)
    assert view["result"]["permissions"]["learn"] is True
    assert view["result"]["permissions"]["edit"] is False


async def test_admin_saves_the_room_default_for_everyone(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """An admin's "save for everyone" changes the remote of everyone following the default."""
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    await make_device(admin, area)
    layout = (await ws(admin, type="remote_ua/room", area_id=area))["result"]["layout"]
    for section in layout["sections"]:
        if section.get("role") == "numbers":
            section["hidden"] = True
    # Not for people without edit rights.
    res = await ws(user, type="remote_ua/layout/save_default", area_id=area, layout=layout)
    assert not res["success"]
    res = await ws(admin, type="remote_ua/layout/save_default", area_id=area, layout=layout)
    assert res["success"], res
    for client in (admin, user):
        view = (await ws(client, type="remote_ua/room", area_id=area))["result"]
        assert not any(s.get("role") == "numbers" for s in view["sections"])
        assert view["template"]["shared"] is True
    # Saving again updates the same default rather than piling up templates.
    count = len(manager.storage.templates)
    await ws(admin, type="remote_ua/layout/save_default", area_id=area, layout=layout)
    assert len(manager.storage.templates) == count


async def test_layout_edit_is_per_user(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """One user's layout edit never changes another user's remote."""
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    await make_device(admin, area)
    before = (await ws(user, type="remote_ua/room", area_id=area))["result"]
    layout = before["layout"]
    for section in layout["sections"]:
        if section.get("role") == "numbers":
            section["hidden"] = True
    res = await ws(user, type="remote_ua/layout/save", area_id=area, layout=layout)
    assert res["success"], res

    mine = (await ws(user, type="remote_ua/room", area_id=area))["result"]
    theirs = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    assert not any(s.get("role") == "numbers" for s in mine["sections"])
    assert any(s.get("role") == "numbers" for s in theirs["sections"])
    assert mine["template"]["shared"] is False
    assert theirs["template"]["id"] == "builtin:full"

    # The personal copy is invisible to others.
    overview = (await ws(admin, type="remote_ua/overview"))["result"]
    assert all(t["owner"] in (None, overview["user"]["id"]) for t in overview["templates"])


async def test_shared_template_follow_and_fork(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """Following a shared template gets live updates until you edit it."""
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    await make_device(admin, area)
    shared = await ws(
        admin,
        type="remote_ua/template/save",
        name="Simple",
        kind="role",
        shared=True,
        layout={"sections": [{"id": "power", "role": "power"}, {"id": "volume", "role": "volume"}]},
    )
    tid = shared["result"]["id"]
    res = await ws(
        user,
        type="remote_ua/template/save",
        name="Mine",
        kind="role",
        shared=True,
        layout={"sections": []},
    )
    assert res["error"]["code"] == "unauthorized"

    assert (await ws(user, type="remote_ua/layout/choose", area_id=area, template_id=tid))[
        "success"
    ]
    view = (await ws(user, type="remote_ua/room", area_id=area))["result"]
    assert [s["role"] for s in view["sections"]] == ["power", "volume"]

    # Admin improves the shared template: the follower sees it live.
    await ws(
        admin,
        type="remote_ua/template/save",
        template_id=tid,
        name="Simple",
        kind="role",
        shared=True,
        layout={
            "sections": [
                {"id": "power", "role": "power"},
                {"id": "volume", "role": "volume"},
                {"id": "navigation", "role": "navigation"},
            ]
        },
    )
    view = (await ws(user, type="remote_ua/room", area_id=area))["result"]
    assert [s["role"] for s in view["sections"]] == ["power", "volume", "navigation"]

    # The user edits: a personal copy, no longer following.
    layout = view["layout"]
    layout["sections"] = [s for s in layout["sections"] if s.get("role") != "navigation"]
    await ws(user, type="remote_ua/layout/save", area_id=area, layout=layout)
    await ws(
        admin,
        type="remote_ua/template/save",
        template_id=tid,
        name="Simple",
        kind="role",
        shared=True,
        layout={"sections": [{"id": "numbers", "role": "numbers"}]},
    )
    view = (await ws(user, type="remote_ua/room", area_id=area))["result"]
    assert [s["role"] for s in view["sections"]] == ["power", "volume"]
    assert view["template"]["name"] == "Simple (mine)"


async def test_roles_guess_tv_for_power_and_volume(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_ws_client
) -> None:
    """The guess takes power and volume from the TV; the room setup can move them."""
    admin = await hass_ws_client(hass)
    tv = await make_device(admin, area)
    res = await ws(
        admin,
        type="remote_ua/device/create",
        area_id=area,
        name="Soundbar",
        device_type="soundbar",
        transmitter="remote.living_room",
    )
    bar = res["result"]["device_id"]
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    assert view["roles"]["volume"] == tv
    assert view["roles"]["navigation"] == tv
    assert view["roles"]["power"] == tv
    # An explicit assignment wins.
    await ws(admin, type="remote_ua/room/update", area_id=area, roles={"volume": bar})
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    assert view["roles"]["volume"] == bar
    # Room actions can serve power.
    await ws(
        admin,
        type="remote_ua/room/update",
        area_id=area,
        actions=[
            {"name": "All on", "steps": [{"type": "command", "device_id": tv, "command": "power"}]}
        ],
    )
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    action_id = view["actions"][0]["id"]
    await ws(
        admin, type="remote_ua/room/update", area_id=area, roles={"power": f"action:{action_id}"}
    )
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    power = next(s for s in view["sections"] if s.get("role") == "power")
    assert power["buttons"][0]["action_id"] == action_id


async def test_missing_buttons_are_flagged(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_ws_client
) -> None:
    """Buttons with no code are unavailable (greyed out)."""
    admin = await hass_ws_client(hass)
    device_id = await make_device(admin, area)
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    device = next(d for d in view["devices"] if d["id"] == device_id)
    assert "power" in device["missing"]
    power = next(s for s in view["sections"] if s.get("role") == "power")
    assert power["buttons"][0]["available"] is False


async def test_storage_persists(
    hass: HomeAssistant, setup_integration: MockConfigEntry, area: str, hass_ws_client
) -> None:
    """Rooms and devices survive a reload, in versioned storage."""
    admin = await hass_ws_client(hass)
    device_id = await make_device(admin, area)
    assert await hass.config_entries.async_reload(setup_integration.entry_id)
    await hass.async_block_till_done()
    admin = await hass_ws_client(hass)
    view = (await ws(admin, type="remote_ua/room", area_id=area))["result"]
    assert [d["id"] for d in view["devices"]] == [device_id]
