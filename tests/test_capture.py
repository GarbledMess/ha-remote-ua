"""Capture, guided learning, sent-and-heard, new-remote-heard and auto-train."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from custom_components.remote_ua.ircodec import code_from_identity, flipper_identity
from custom_components.remote_ua.manager import RemoteManager

from .conftest import FakeReceivers, FakeRemote

NEC_POWER = code_from_identity(flipper_identity("NEC", "04 00 00 00", "08 00 00 00"))
NEC_VOL = code_from_identity(flipper_identity("NEC", "04 00 00 00", "02 00 00 00"))
OTHER = code_from_identity(flipper_identity("Samsung32", "07 00 00 00", "02 00 00 00"))
RX = "infrared.living_room_rx"


async def ws(client, **msg: Any) -> dict[str, Any]:
    await client.send_json_auto_id(msg)
    return await client.receive_json()


async def test_capture_is_per_connection(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_receivers: FakeReceivers,
    hass_ws_client,
    hass_admin_user,
) -> None:
    """Learn mode belongs to one user's session; another session sees nothing."""
    manager.update_room(hass_admin_user, area, {"receivers": [RX]})
    learner = await hass_ws_client(hass)
    bystander = await hass_ws_client(hass)
    res = await ws(learner, type="remote_ua/capture", area_id=area, receivers=[RX])
    assert res["success"]
    sub_id = res["id"]
    fake_receivers.emit(RX, [*NEC_POWER.timings, -40000])
    event = await learner.receive_json()
    assert event["id"] == sub_id
    assert event["event"]["code"]["label"] == "NEC 0x04 / 0x08"

    device = manager.create_device(
        hass_admin_user, area, {"name": "TV", "type": "tv", "transmitter": "infrared.tx"}
    )
    res = await ws(
        learner,
        type="remote_ua/code/store",
        device_id=device["id"],
        command="power",
        code=event["event"]["code"],
    )
    assert res["success"]
    assert manager.storage.devices[device["id"]]["commands"]["power"]["source"] == "captured"

    # The bystander never got the capture event; its next message is its own reply.
    res = await ws(bystander, type="remote_ua/overview")
    assert res["type"] == "result"

    await ws(learner, type="unsubscribe_events", subscription=sub_id)
    # Only the heard-watcher stays subscribed.
    assert fake_receivers.listening(RX) == 1


async def test_sent_and_heard(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_receivers: FakeReceivers,
    fake_remote: FakeRemote,
    hass_admin_user,
) -> None:
    """With a receiver in the room, our own sends are confirmed as heard."""
    manager.update_room(hass_admin_user, area, {"receivers": [RX]})
    device = manager.create_device(
        hass_admin_user, area, {"name": "TV", "type": "tv", "transmitter": "remote.living_room"}
    )
    manager.set_code(hass_admin_user, device["id"], "power", NEC_POWER)
    fake_remote.on_send = lambda data: fake_receivers.emit(RX, NEC_POWER.timings)
    result = await manager.async_send(hass_admin_user, device["id"], "power", None, confirm=True)  # type: ignore[arg-type]
    assert result["heard"] is True
    fake_remote.on_send = None
    import custom_components.remote_ua.manager as m

    m.CONFIRM_WAIT = 0.05
    result = await manager.async_send(hass_admin_user, device["id"], "power", None, confirm=True)  # type: ignore[arg-type]
    assert result["heard"] is False


async def test_new_remote_heard(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_receivers: FakeReceivers,
    hass_ws_client,
    hass_admin_user,
    hass_read_only_access_token,
) -> None:
    """Repeated unknown codes offer setup, only to users who may learn."""
    device = manager.create_device(
        hass_admin_user, area, {"name": "TV", "type": "tv", "transmitter": "remote.x"}
    )
    manager.set_code(hass_admin_user, device["id"], "power", NEC_POWER)
    manager.update_room(hass_admin_user, area, {"receivers": [RX]})
    admin = await hass_ws_client(hass)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await ws(admin, type="remote_ua/subscribe"))["success"]
    assert (await ws(user, type="remote_ua/subscribe"))["success"]
    events: list[dict[str, Any]] = []
    hass.bus.async_listen("remote_ua_new_remote_heard", lambda e: events.append(e.data))

    for _ in range(5):
        fake_receivers.emit(RX, NEC_VOL.timings)  # known device (same address): ignored
    await hass.async_block_till_done()
    assert not events
    for _ in range(3):
        fake_receivers.emit(RX, OTHER.timings)
    await hass.async_block_till_done()
    assert len(events) == 1 and events[0]["protocol"].startswith("Samsung32")
    msg = await admin.receive_json()
    assert msg["event"]["type"] == "remote_heard"
    # The read-only user is not offered it: their next message is their own reply.
    res = await ws(user, type="remote_ua/overview")
    assert res["type"] == "result"


async def test_auto_train_broadlink_to_receiver(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_receivers: FakeReceivers,
    fake_remote: FakeRemote,
    hass_ws_client,
    hass_admin_user,
) -> None:
    """The Broadlink replays named commands and the receiver captures them."""
    import custom_components.remote_ua.manager as m

    m.TRAIN_LISTEN = 0.2
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "TV", "type": "tv", "transmitter": "remote.living_room", "broadlink_device": "tv"},
    )
    device["commands"]["power"] = {"source": "migrated", "named_on": "remote.living_room"}
    device["commands"]["mute"] = {"source": "migrated", "named_on": "remote.living_room"}

    def replay(data: dict[str, Any]) -> None:
        if data["command"] == ["power"]:
            fake_receivers.emit(RX, NEC_POWER.timings)
        # "mute" is never heard

    fake_remote.on_send = replay
    client = await hass_ws_client(hass)
    res = await ws(
        client,
        type="remote_ua/train",
        device_id=device["id"],
        commands=["power", "mute"],
        source="remote.living_room",
        target=RX,
    )
    assert res["success"]
    statuses: dict[str, str] = {}
    while True:
        msg = await client.receive_json()
        ev = msg["event"]
        if ev["type"] == "done":
            break
        statuses[ev["command"]] = ev["status"]
    assert statuses == {"power": "learned", "mute": "not_heard"}
    entry = manager.storage.devices[device["id"]]["commands"]["power"]
    assert (
        entry["source"] == "trained"
        and entry["code"]["identity"]["command"] == NEC_POWER.identity.command
    )
    assert entry["named_on"] == "remote.living_room"  # still sendable by name
    assert "code" not in manager.storage.devices[device["id"]]["commands"]["mute"]


async def test_auto_train_to_broadlink(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_remote: FakeRemote,
    hass_admin_user,
) -> None:
    """Stored codes are taught to a Broadlink while it learns; failures are reported."""
    from unittest.mock import AsyncMock, patch

    import custom_components.remote_ua.manager as m

    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "TV", "type": "tv", "transmitter": "infrared.tx", "broadlink_device": "tv"},
    )
    manager.set_code(hass_admin_user, device["id"], "power", NEC_POWER)
    events: list[dict[str, Any]] = []
    import asyncio

    with (
        patch("custom_components.remote_ua.backends.infrared_send", new=AsyncMock()),
        patch.object(m.asyncio, "sleep", new=AsyncMock()),
    ):
        result = await manager.async_train(
            hass_admin_user,
            device_id=device["id"],
            commands=["power"],
            source="infrared.tx",
            target="remote.living_room",
            context=None,
            progress=events.append,
            cancelled=asyncio.Event(),  # type: ignore[arg-type]
        )
        assert result["results"] == [{"command": "power", "status": "learned"}]
        assert (
            manager.storage.devices[device["id"]]["commands"]["power"]["named_on"]
            == "remote.living_room"
        )
        fake_remote.fail_learn = True
        result = await manager.async_train(
            hass_admin_user,
            device_id=device["id"],
            commands=["power"],
            source="infrared.tx",
            target="remote.other",
            context=None,
            progress=events.append,
            cancelled=asyncio.Event(),  # type: ignore[arg-type]
        )
        assert result["results"] == [{"command": "power", "status": "not_heard"}]


async def test_learn_broadlink(
    hass: HomeAssistant,
    manager: RemoteManager,
    area: str,
    fake_remote: FakeRemote,
    hass_ws_client,
    hass_admin_user,
) -> None:
    """Guided learning on a Broadlink uses remote.learn_command as before."""
    device = manager.create_device(
        hass_admin_user,
        area,
        {
            "name": "Soundbar",
            "type": "soundbar",
            "transmitter": "remote.living_room",
            "broadlink_device": "soundbar",
        },
    )
    client = await hass_ws_client(hass)
    res = await ws(client, type="remote_ua/learn/broadlink", device_id=device["id"], command="mute")
    assert res["success"], res
    assert fake_remote.calls[0] == (
        "learn_command",
        {
            "entity_id": "remote.living_room",
            "device": "soundbar",
            "command": ["mute"],
            "command_type": "ir",
            "timeout": 20,
        },
    )
    assert (
        manager.storage.devices[device["id"]]["commands"]["mute"]["named_on"]
        == "remote.living_room"
    )
