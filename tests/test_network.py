"""Network devices: Fire TV over ADB, other integrations' remotes, media_player fallback."""

from __future__ import annotations

import asyncio
from typing import Any

from homeassistant.components.media_player import MediaPlayerEntityFeature as F
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.remote_ua.manager import RemoteManager

FIRE_FEATURES = (
    F.PAUSE
    | F.PLAY
    | F.TURN_ON
    | F.TURN_OFF
    | F.PREVIOUS_TRACK
    | F.NEXT_TRACK
    | F.SELECT_SOURCE
    | F.STOP
    | F.VOLUME_MUTE
    | F.VOLUME_SET
    | F.VOLUME_STEP
)


class Calls:
    """Records service calls to remote, media_player and androidtv."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.calls: list[tuple[str, dict[str, Any]]] = []
        for domain, service in (
            ("remote", "send_command"),
            ("remote", "turn_on"),
            ("remote", "turn_off"),
            ("androidtv", "adb_command"),
            ("media_player", "select_source"),
            ("media_player", "volume_up"),
            ("media_player", "volume_mute"),
            ("media_player", "toggle"),
            ("media_player", "turn_on"),
            ("media_player", "turn_off"),
            ("media_player", "media_play_pause"),
        ):
            hass.services.async_register(domain, service, self._recorder(f"{domain}.{service}"))

    def _recorder(self, name: str):
        async def record(call: ServiceCall) -> None:
            self.calls.append((name, dict(call.data)))

        return record


@pytest.fixture
def calls(hass: HomeAssistant) -> Calls:
    """Fake services."""
    return Calls(hass)


def add_entities(
    hass: HomeAssistant,
    area: str,
    platform: str,
    name: str,
    *,
    remote: bool = True,
    remote_disabled: bool = False,
    features: int = FIRE_FEATURES,
    sources: list[str] | None = None,
) -> tuple[str, str | None]:
    """Register a device with a media_player (and remote) entity in an area."""
    entry = MockConfigEntry(domain=platform)
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={(platform, name)}, name=name
    )
    dr.async_get(hass).async_update_device(device.id, area_id=area)
    ent_reg = er.async_get(hass)
    media = ent_reg.async_get_or_create(
        "media_player", platform, f"{name}-mp", device_id=device.id, config_entry=entry
    ).entity_id
    hass.states.async_set(
        media,
        "playing",
        {
            "friendly_name": name,
            "supported_features": int(features),
            "source_list": sources or [],
            "is_volume_muted": False,
        },
    )
    remote_id = None
    if remote:
        remote_id = ent_reg.async_get_or_create(
            "remote",
            platform,
            f"{name}-remote",
            device_id=device.id,
            config_entry=entry,
            disabled_by=er.RegistryEntryDisabler.USER if remote_disabled else None,
        ).entity_id
        hass.states.async_set(remote_id, "on", {"friendly_name": name})
    return media, remote_id


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


async def test_fire_tv_over_adb(
    hass: HomeAssistant, manager: RemoteManager, area: str, calls: Calls, hass_admin_user
) -> None:
    """A Fire TV (androidtv integration) becomes a full streamer remote."""
    media, remote = add_entities(
        hass, area, "androidtv", "Fire TV", sources=["Netflix", "Prime Video", "YouTube"]
    )
    suggestions = await manager.async_suggestions(area)
    assert [(s["entity_id"], s["type"], s["keymap"]) for s in suggestions] == [
        (media, "streamer", True)
    ], "one suggestion per device, the media player"

    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    assert device["remote_entity"] == remote
    assert device["apps"] == ["Netflix", "Prime Video", "YouTube"]
    view = manager.room_view(hass_admin_user, area)
    fire = view["devices"][0]
    assert fire["missing"] == [], "every streamer button is mapped to a key event"
    apps = next(s for s in fire["remote"] if s["role"] == "apps")
    assert [b["label"] for b in apps["buttons"]] == ["Netflix", "Prime Video", "YouTube"]

    ctx = None
    await manager.async_send(hass_admin_user, device["id"], "up", ctx)
    await manager.async_send(hass_admin_user, device["id"], "num_0", ctx)
    await manager.async_send(hass_admin_user, device["id"], "app_netflix", ctx)
    await manager.async_send(hass_admin_user, device["id"], "power_on", ctx)
    await hass.async_block_till_done()
    # Opening the setup also looks for installed apps, which isn't a key press.
    sent = [c for c in calls.calls if "pm list packages" not in c[1].get("command", "")]
    # Everything goes through the media player: the androidtv remote entity
    # never reconnects after a failed command (see the test below).
    assert sent == [
        ("androidtv.adb_command", {"entity_id": media, "command": "input keyevent 19"}),
        ("androidtv.adb_command", {"entity_id": media, "command": "input keyevent 7"}),
        ("media_player.select_source", {"entity_id": media, "source": "Netflix"}),
        ("media_player.turn_on", {"entity_id": media}),
    ]


async def test_fire_tv_keeps_working_when_its_remote_entity_is_unavailable(
    hass: HomeAssistant, manager: RemoteManager, area: str, calls: Calls, hass_admin_user
) -> None:
    """The androidtv remote entity goes unavailable after one failed ADB command
    and, because it never polls, stays that way; HA then skips it silently.
    Presses must not depend on it."""
    media, remote = add_entities(hass, area, "androidtv", "Fire TV")
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    assert remote is not None
    hass.states.async_set(remote, "unavailable")
    for command in ("ok", "power_off"):
        await manager.async_send(hass_admin_user, device["id"], command, None)
    assert [c for c in calls.calls if "pm list" not in c[1].get("command", "")] == [
        ("androidtv.adb_command", {"entity_id": media, "command": "input keyevent 23"}),
        ("media_player.turn_off", {"entity_id": media}),
    ]


async def test_fire_tv_that_is_not_connected_says_so(
    hass: HomeAssistant, manager: RemoteManager, area: str, calls: Calls, hass_admin_user
) -> None:
    """A press on a Fire TV HA can't reach is an error, not a silent no-op."""
    media, _ = add_entities(hass, area, "androidtv", "Fire TV")
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    hass.states.async_set(media, "unavailable")
    for command in ("up", "power_on", "app_netflix", "play_pause"):
        if command not in device["commands"]:
            continue
        with pytest.raises(HomeAssistantError) as err:
            await manager.async_send(hass_admin_user, device["id"], command, None)
        assert "isn't connected" in (err.value.translation_placeholders or {})["error"], command
    assert [c for c in calls.calls if "pm list" not in c[1].get("command", "")] == []


async def test_fire_tv_without_remote_entity_uses_adb_command(
    hass: HomeAssistant, manager: RemoteManager, area: str, calls: Calls, hass_admin_user
) -> None:
    """With the remote entity disabled, key events go through androidtv.adb_command."""
    media, _ = add_entities(hass, area, "androidtv", "Fire TV", remote_disabled=True)
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    assert device["remote_entity"] is None
    await manager.async_send(hass_admin_user, device["id"], "home", None)
    assert calls.calls == [
        ("androidtv.adb_command", {"entity_id": media, "command": "input keyevent 3"})
    ]


@pytest.mark.parametrize(
    ("platform", "command", "sent"),
    [
        ("androidtv_remote", "ok", "KEYCODE_DPAD_CENTER"),
        ("roku", "ok", "select"),
        ("roku", "rewind", "reverse"),
        ("apple_tv", "back", "menu"),
    ],
)
async def test_other_integrations_key_maps(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    calls: Calls,
    hass_admin_user,
    platform: str,
    command: str,
    sent: str,
) -> None:
    """Known integrations get their own remote key names."""
    media, remote = add_entities(hass, area, platform, "Box")
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Box", "type": "streamer", "backend": "network", "entity_id": media},
    )
    await manager.async_send(hass_admin_user, device["id"], command, None)
    assert calls.calls == [("remote.send_command", {"entity_id": remote, "command": [sent]})]


async def test_media_player_fallback_and_custom_commands(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    calls: Calls,
    hass_admin_user,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    """An unknown integration's media player gives media controls; the rest can be set by hand."""
    media, _ = add_entities(
        hass,
        area,
        "sonos",
        "Speaker",
        remote=False,
        features=F.VOLUME_STEP | F.VOLUME_MUTE | F.PLAY | F.PAUSE,
    )
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Speaker", "type": "soundbar", "backend": "network", "entity_id": media},
    )
    assert set(device["commands"]) == {"volume_up", "volume_down", "mute", "play_pause"}
    await manager.async_send(hass_admin_user, device["id"], "mute", None)
    assert calls.calls == [
        ("media_player.volume_mute", {"entity_id": media, "is_volume_muted": True})
    ]

    # Read-only users cannot set commands; admins can, and a refresh keeps them.
    user = await hass_ws_client(hass, hass_read_only_access_token)
    action = {"kind": "service", "service": "media_player.toggle"}
    res = await ws(
        user, type="remote_ua/code/network", device_id=device["id"], command="power", action=action
    )
    assert not res["success"] and res["error"]["code"] == "unauthorized"
    admin = await hass_ws_client(hass)
    res = await ws(
        admin, type="remote_ua/code/network", device_id=device["id"], command="power", action=action
    )
    assert res["success"], res
    bad = await ws(
        admin,
        type="remote_ua/code/network",
        device_id=device["id"],
        command="power",
        action={"kind": "service", "service": "lock.unlock"},
    )
    assert not bad["success"], "only media_player actions are allowed"
    res = await ws(admin, type="remote_ua/device/update", device_id=device["id"], refresh=True)
    assert res["success"], res
    assert device["commands"]["power"]["custom"] is True
    await manager.async_send(hass_admin_user, device["id"], "power", None)
    assert calls.calls[-1] == ("media_player.toggle", {"entity_id": media})


async def test_choosing_apps(
    hass: HomeAssistant, manager: RemoteManager, area: str, calls: Calls, hass_admin_user
) -> None:
    """The apps shown are the ones picked; others are removed."""
    media, _ = add_entities(hass, area, "androidtv", "Fire TV", sources=["Netflix", "YouTube"])
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    manager.update_device(hass_admin_user, device["id"], {"apps": ["YouTube"]})
    assert [c for c in device["commands"] if c.startswith("app_")] == ["app_youtube"]
    setup = manager.room_view(hass_admin_user, area)["setup"]["devices"][0]
    assert setup["app_sources"] == ["Netflix", "YouTube"]


async def test_fire_tv_presses_made_while_busy_go_out_together(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user
) -> None:
    """Presses that queue behind a slow ADB call share one ``input keyevent`` call."""
    media, _ = add_entities(hass, area, "androidtv", "Fire TV")
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    sent: list[str] = []
    release = asyncio.Event()

    async def slow_send(call: ServiceCall) -> None:
        sent.append(call.data["command"])
        if len(sent) == 1:
            await release.wait()

    hass.services.async_register("androidtv", "adb_command", slow_send)

    def press(command: str) -> asyncio.Task[Any]:
        return hass.async_create_task(
            manager.async_send(hass_admin_user, device["id"], command, None)
        )

    first = press("down")
    await asyncio.sleep(0)
    await asyncio.sleep(0)
    waiting = [press(c) for c in ("down", "down", "right")]
    await asyncio.sleep(0)
    assert not any(t.done() for t in waiting), "presses wait for the busy call"
    release.set()
    await asyncio.gather(first, *waiting)
    assert sent == ["input keyevent 20", "input keyevent 20 20 22"]

    # A failed call fails every press it carried, and the queue keeps working.
    async def broken(call: ServiceCall) -> None:
        raise HomeAssistantError("adb down")

    hass.services.async_register("androidtv", "adb_command", broken)
    with pytest.raises(HomeAssistantError):
        await manager.async_send(hass_admin_user, device["id"], "up", None)
    hass.services.async_register("androidtv", "adb_command", slow_send)
    await manager.async_send(hass_admin_user, device["id"], "up", None)
    assert sent[-1] == "input keyevent 19"
