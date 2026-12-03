"""Shared listening on native infrared receivers.

Each listener (a user's capture session, an auto-train job, the
"new remote heard" watcher, a sent-and-heard check) registers its own
callback, so one user's capture never changes anything for another user.
"""

from __future__ import annotations

from collections.abc import Callable
import logging
from typing import Any

from homeassistant.components.infrared import (
    InfraredReceivedSignal,
    async_subscribe_receiver,
)
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError

from .ircodec import CodeFormatError, IRCode, decode, normalise_timings, strip_trailing_space

_LOGGER = logging.getLogger(__name__)

Listener = Callable[[str, IRCode], None]


def signal_to_code(signal: InfraredReceivedSignal) -> IRCode | None:
    """Convert a received signal to a stored code."""
    try:
        timings = strip_trailing_space(normalise_timings(list(signal.timings)))
    except CodeFormatError:
        return None
    if len(timings) < 4:
        return None
    frequency = getattr(signal, "modulation", None) or 38000
    return IRCode(timings=timings, frequency=int(frequency), identity=decode(timings))


class CaptureHub:
    """Fan out received IR signals to listeners, one HA subscription each."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise."""
        self.hass = hass
        self._listeners: dict[str, set[Listener]] = {}
        self._unsubs: dict[str, CALLBACK_TYPE] = {}

    @callback
    def async_listen(self, receiver: str, listener: Listener) -> CALLBACK_TYPE:
        """Listen to one receiver. Raises HomeAssistantError if it is unknown."""
        if receiver not in self._unsubs:
            self._unsubs[receiver] = async_subscribe_receiver(
                self.hass, receiver, self._make_handler(receiver)
            )
        listeners = self._listeners.setdefault(receiver, set())
        listeners.add(listener)

        @callback
        def remove() -> None:
            listeners.discard(listener)
            if not listeners:
                self._listeners.pop(receiver, None)
                unsub = self._unsubs.pop(receiver, None)
                if unsub is not None:
                    unsub()

        return remove

    @callback
    def async_listen_many(self, receivers: list[str], listener: Listener) -> CALLBACK_TYPE:
        """Listen to several receivers, skipping ones that are missing."""
        removers: list[CALLBACK_TYPE] = []
        for receiver in receivers:
            try:
                removers.append(self.async_listen(receiver, listener))
            except HomeAssistantError as err:
                _LOGGER.debug("Cannot listen to %s: %s", receiver, err)

        @callback
        def remove() -> None:
            for remover in removers:
                remover()

        return remove

    def _make_handler(self, receiver: str) -> Callable[[InfraredReceivedSignal], None]:
        @callback
        def handle(signal: InfraredReceivedSignal) -> None:
            code = signal_to_code(signal)
            if code is None:
                return
            for listener in tuple(self._listeners.get(receiver, ())):
                try:
                    listener(receiver, code)
                except Exception:
                    _LOGGER.exception("IR listener failed")

        return handle

    @callback
    def async_shutdown(self) -> None:
        """Drop every subscription."""
        for unsub in self._unsubs.values():
            unsub()
        self._unsubs.clear()
        self._listeners.clear()

    def active(self) -> dict[str, Any]:
        """Debug info."""
        return {r: len(ls) for r, ls in self._listeners.items()}
