"""Fast keys (learned sendevent presses) and friendly app names for Fire TV."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall
import pytest

from custom_components.remote_ua.apps import app_display, is_system_app, parse_pm_list
from custom_components.remote_ua.fastkeys import parse_devices, parse_press
from custom_components.remote_ua.manager import RemoteManager

from .test_network import add_entities

# One press of Up on a Bluetooth remote, as `getevent` prints it, with a
# held repeat, and another device's noise around it.
PRESS_UP = """\
add device 1: /dev/input/event2
  name:     "gpio-keys"
/dev/input/event2: 0003 0000 00000010
/dev/input/event4: 0004 0004 000c0042
/dev/input/event4: 0001 0067 00000001
/dev/input/event4: 0000 0000 00000000
/dev/input/event4: 0001 0067 00000002
/dev/input/event4: 0000 0000 00000000
/dev/input/event4: 0004 0004 000c0042
/dev/input/event4: 0001 0067 00000000
/dev/input/event4: 0000 0000 00000000
/dev/input/event4: 0001 006c 00000001
interrupted
"""

DEVICES = """\
add device 1: /dev/input/event2
  name:     "gpio-keys"
add device 2: /dev/input/event4
  name:     "Amazon Fire TV Remote"
"""

UP_SCRIPT = (
    "sendevent /dev/input/event4 4 4 786498 && sendevent /dev/input/event4 1 103 1"
    " && sendevent /dev/input/event4 0 0 0 && sendevent /dev/input/event4 0 0 0"
    " && sendevent /dev/input/event4 4 4 786498 && sendevent /dev/input/event4 1 103 0"
    " && sendevent /dev/input/event4 0 0 0"
)


def test_parse_press_keeps_one_press() -> None:
    press = parse_press(PRESS_UP)
    assert press is not None
    assert press.path == "/dev/input/event4"
    assert press.events == [
        (4, 4, 0xC0042),
        (1, 103, 1),
        (0, 0, 0),
        (0, 0, 0),
        (4, 4, 0xC0042),
        (1, 103, 0),
        (0, 0, 0),
    ], "the auto-repeat is dropped, and it stops after the key comes up"
    assert parse_press("interrupted\n") is None, "no press, nothing learned"
    assert parse_devices(DEVICES) == {
        "/dev/input/event2": "gpio-keys",
        "/dev/input/event4": "Amazon Fire TV Remote",
    }


class FakeAdb:
    """androidtv.adb_command that answers like a Fire TV, into adb_response."""

    def __init__(self, hass: HomeAssistant, media: str) -> None:
        self.hass = hass
        self.media = media
        self.shell: list[str] = []
        self.remote: list[str] = []
        self.answer: Callable[[str], str] = lambda cmd: ""
        hass.services.async_register("androidtv", "adb_command", self._adb)
        hass.services.async_register("remote", "send_command", self._remote)

    async def _adb(self, call: ServiceCall) -> None:
        command = call.data["command"]
        token, _, rest = command.partition("; ")
        self.shell.append(rest)
        out = "\n".join(x for x in (token.removeprefix("echo "), self.answer(rest)) if x)
        state = self.hass.states.get(self.media)
        assert state is not None
        self.hass.states.async_set(
            self.media, state.state, {**state.attributes, "adb_response": out}
        )

    async def _remote(self, call: ServiceCall) -> None:
        self.remote.extend(call.data["command"])


def fire_tv_answers(path: str = "/dev/input/event4") -> Callable[[str], str]:
    def answer(cmd: str) -> str:
        if "getevent ) &" in cmd:
            return PRESS_UP
        if cmd.startswith("getevent -p"):
            return DEVICES.replace("/dev/input/event4", path)
        if cmd.startswith("pm list packages"):
            return "package:com.netflix.ninja\npackage:com.amazon.firebat"
        if "sendevent" in cmd:
            if "/dev/input/event4" in cmd and path != "/dev/input/event4":
                return "could not open /dev/input/event4, No such file or directory"
            return "rua_ok"
        return ""

    return answer


@pytest.fixture
def fire_tv(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user
) -> tuple[dict[str, Any], FakeAdb]:
    media, _ = add_entities(hass, area, "androidtv", "Fire TV")
    adb = FakeAdb(hass, media)
    adb.answer = fire_tv_answers()
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    return device, adb


async def test_learn_and_send_fast_keys(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user, fire_tv
) -> None:
    device, adb = fire_tv
    result = await manager.async_learn_fast_key(hass_admin_user, device["id"], "up")
    assert result == {"learned": True, "device": "Amazon Fire TV Remote"}
    setup = manager.room_view(hass_admin_user, area)["setup"]["devices"][0]
    assert setup["fast_keys"] == ["up"]
    assert "ok" in setup["fast_commands"]

    adb.shell.clear()
    await manager.async_send(hass_admin_user, device["id"], "up", None)
    assert adb.shell == [f"{UP_SCRIPT} && echo rua_ok"]
    assert adb.remote == [], "a learned key skips input keyevent"

    # A key with nothing learned goes the usual way.
    adb.shell.clear()
    await manager.async_send(hass_admin_user, device["id"], "home", None)
    assert adb.remote == ["input keyevent 3"]


async def test_fast_keys_follow_the_remote_to_a_new_path(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, fire_tv
) -> None:
    device, adb = fire_tv
    await manager.async_learn_fast_key(hass_admin_user, device["id"], "up")
    # The remote reconnected and came back as event5.
    adb.answer = fire_tv_answers("/dev/input/event5")
    adb.shell.clear()
    await manager.async_send(hass_admin_user, device["id"], "up", None)
    assert adb.shell[-1] == UP_SCRIPT.replace("event4", "event5") + " && echo rua_ok"
    assert adb.remote == []
    assert manager.storage.devices[device["id"]]["fast_keys"]["up"]["path"] == "/dev/input/event5"


async def test_fast_keys_fall_back_when_the_remote_is_gone(
    hass: HomeAssistant, manager: RemoteManager, hass_admin_user, fire_tv
) -> None:
    device, adb = fire_tv
    await manager.async_learn_fast_key(hass_admin_user, device["id"], "up")
    adb.answer = lambda cmd: "No such file or directory" if "sendevent" in cmd else ""
    await manager.async_send(hass_admin_user, device["id"], "up", None)
    assert adb.remote == ["input keyevent 19"], "the press still happens, the slow way"

    manager.forget_fast_keys(hass_admin_user, device["id"])
    adb.shell.clear()
    await manager.async_send(hass_admin_user, device["id"], "up", None)
    assert adb.shell == []


def test_app_names() -> None:
    assert app_display("com.netflix.ninja") == ("Netflix", "mdi:netflix")
    assert app_display("Amazon Video") == ("Prime Video", "mdi:play-box-outline")
    assert app_display("YouTube (FireTV)") == ("YouTube", "mdi:youtube")
    assert app_display("com.example.coolStreamTV") == ("Cool Stream", "mdi:application-outline")
    assert is_system_app("com.amazon.device.software.ota")
    assert is_system_app("com.amazon.tv.ime")
    assert not is_system_app("com.amazon.tv.launcher"), "Home is a known app"
    assert not is_system_app("com.example.app")
    assert parse_pm_list("package:a.b\npackage:c.d\n") == ["a.b", "c.d"]


async def test_apps_get_names_icons_and_installed_ones(
    hass: HomeAssistant, manager: RemoteManager, area: str, hass_admin_user
) -> None:
    media, _ = add_entities(
        hass,
        area,
        "androidtv",
        "Fire TV",
        sources=["com.amazon.tv.launcher", "com.amazon.device.sync", "com.netflix.ninja"],
    )
    adb = FakeAdb(hass, media)
    adb.answer = fire_tv_answers()
    device = manager.create_device(
        hass_admin_user,
        area,
        {"name": "Fire TV", "type": "streamer", "backend": "network", "entity_id": media},
    )
    assert device["apps"] == ["com.netflix.ninja"], "no Home or system packages by default"

    # An app saved before names existed shows its friendly name and icon.
    manager.update_device(
        hass_admin_user, device["id"], {"apps": ["com.netflix.ninja", "com.amazon.tv.launcher"]}
    )
    device["commands"]["app_com_netflix_ninja"]["label"] = "com.netflix.ninja"
    view = manager.room_view(hass_admin_user, area)
    apps = next(s for s in view["devices"][0]["remote"] if s["role"] == "apps")
    assert [(b["label"], b["icon"]) for b in apps["buttons"]] == [
        ("Netflix", "mdi:netflix"),
        ("Home", "mdi:home-outline"),
    ]

    # Opening the setup looks up installed apps, then offers them too.
    await hass.async_block_till_done()
    assert manager.installed_apps[media] == ["com.netflix.ninja", "com.amazon.firebat"]
    setup = manager.room_view(hass_admin_user, area)["setup"]["devices"][0]
    assert setup["app_sources"] == [
        "com.amazon.tv.launcher",
        "com.netflix.ninja",
        "com.amazon.firebat",
    ]
    assert setup["app_names"]["com.amazon.firebat"] == "Prime Video"
