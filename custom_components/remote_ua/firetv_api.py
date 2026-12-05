"""Fire TV's own remote-control API, the one Amazon's Fire TV phone app uses.

No ADB and no physical remote: Fire TV runs an HTTPS server on port 8080
(self-signed certificate) that takes key presses after a one-time pairing
with a PIN shown on the TV. The server starts on demand, through a DIAL
request on port 8009. Details come from people who reverse-engineered the
app and use it from Home Assistant and Node-RED, not from Amazon docs:
https://community.home-assistant.io/t/rest-commands-for-fire-tv/901314
https://flows.nodered.org/flow/6cc777ad9aa152691273fe2b976f4b29
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.aiohttp_client import async_get_clientsession

_LOGGER = logging.getLogger(__name__)

API_PORT = 8080
WAKE_PORT = 8009
API_KEY = "0987654321"
TIMEOUT = aiohttp.ClientTimeout(total=4)

#: Our command name -> (path, body). Paths both sources above agree on.
ACTIONS: dict[str, tuple[str, dict[str, Any] | None]] = {
    "up": ("/v1/FireTV?action=dpad_up", None),
    "down": ("/v1/FireTV?action=dpad_down", None),
    "left": ("/v1/FireTV?action=dpad_left", None),
    "right": ("/v1/FireTV?action=dpad_right", None),
    "ok": ("/v1/FireTV?action=select", None),
    "back": ("/v1/FireTV?action=back", None),
    "home": ("/v1/FireTV?action=home", None),
    "menu": ("/v1/FireTV?action=menu", None),
    "play_pause": ("/v1/media?action=play", None),
    "fast_forward": (
        "/v1/media?action=scan",
        {"direction": "forward", "keyAction": {"keyActionType": "keyDown"}},
    ),
    "rewind": (
        "/v1/media?action=scan",
        {"direction": "back", "keyAction": {"keyActionType": "keyDown"}},
    ),
}


class FireTvApiError(HomeAssistantError):
    """The Fire TV's API didn't take the request."""


class FireTvAuthError(FireTvApiError):
    """The pairing token was refused (the Fire TV was reset or unpaired)."""


def firetv_host(hass: HomeAssistant, entity_id: str | None) -> str | None:
    """Return the Fire TV's address from its androidtv config entry."""
    if not entity_id:
        return None
    entry = er.async_get(hass).async_get(entity_id)
    if entry is None or entry.config_entry_id is None:
        return None
    config = hass.config_entries.async_get_entry(entry.config_entry_id)
    host = config.data.get("host") if config else None
    return str(host) if host else None


class FireTvApi:
    """Talk to one Fire TV."""

    def __init__(self, hass: HomeAssistant, host: str, token: str | None = None) -> None:
        self.hass = hass
        self.host = host
        self.token = token
        self._session = async_get_clientsession(hass, verify_ssl=False)

    def _headers(self) -> dict[str, str]:
        headers = {
            "X-Api-Key": API_KEY,
            "User-Agent": "okhttp/4.10.0",
            "Content-Type": "application/json; charset=utf-8",
        }
        if self.token:
            headers["X-Client-Token"] = self.token
        return headers

    async def async_wake(self) -> None:
        """Ask the Fire TV to start its remote-control server."""
        try:
            async with self._session.post(
                f"http://{self.host}:{WAKE_PORT}/apps/FireTVRemote", timeout=TIMEOUT
            ):
                pass
        except (aiohttp.ClientError, TimeoutError) as err:
            _LOGGER.debug("Waking the Fire TV remote server at %s failed: %s", self.host, err)

    async def _async_post_once(self, path: str, body: dict[str, Any] | None) -> Any:
        async with self._session.post(
            f"https://{self.host}:{API_PORT}{path}",
            headers=self._headers(),
            json=body,
            data=None if body is not None else b"",
            timeout=TIMEOUT,
        ) as resp:
            if resp.status in (401, 403):
                raise FireTvAuthError(f"Fire TV refused the pairing ({resp.status})")
            if resp.status >= 400:
                raise FireTvApiError(f"Fire TV answered {resp.status} to {path}")
            try:
                return await resp.json(content_type=None)
            except ValueError:
                return None

    async def async_post(self, path: str, body: dict[str, Any] | None = None) -> Any:
        """POST to the API, starting its server first if it isn't running."""
        try:
            return await self._async_post_once(path, body)
        except FireTvApiError:
            raise
        except (aiohttp.ClientError, TimeoutError) as err:
            _LOGGER.debug("Fire TV API at %s not answering (%s), waking it", self.host, err)
        await self.async_wake()
        last: Exception | None = None
        for delay in (0.3, 0.7, 1.5):
            await asyncio.sleep(delay)
            try:
                return await self._async_post_once(path, body)
            except FireTvApiError:
                raise
            except (aiohttp.ClientError, TimeoutError) as err:
                last = err
        raise FireTvApiError(f"Fire TV at {self.host} isn't answering: {last}")

    async def async_show_pin(self) -> None:
        """Show a pairing PIN on the TV."""
        await self.async_post("/v1/FireTV/pin/display", {"friendlyName": "Home Assistant"})

    async def async_verify_pin(self, pin: str) -> str:
        """Check the PIN the person read off the TV. Returns the token."""
        result = await self.async_post("/v1/FireTV/pin/verify", {"pin": pin})
        token = result.get("description") if isinstance(result, dict) else None
        if not token:
            raise FireTvAuthError("That PIN wasn't accepted")
        self.token = str(token)
        return self.token

    async def async_press(self, command: str) -> None:
        """Press one key."""
        path, body = ACTIONS[command]
        await self.async_post(path, body)

    async def async_launch(self, package: str) -> None:
        """Open an app by package id."""
        await self.async_post(f"/v1/FireTV/app/{package}")
