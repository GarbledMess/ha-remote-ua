"""IR code formats, protocol encoders and decoders.

Codes are held transmitter-neutral as signed microsecond timings (positive is
a mark / carrier on, negative a space) plus a carrier frequency in Hz, with
the decoded identity (protocol, address, command) where one can be found.

This module has no Home Assistant imports so it can be unit-tested alone.
"""

from __future__ import annotations

import base64
import binascii
from dataclasses import dataclass
import re
from typing import Any

DEFAULT_FREQUENCY = 38000
_PRONTO_CLOCK = 0.241246
_BROADLINK_TICK = 32.84  # microseconds per Broadlink IR tick
_TRAILING_GAP = 100_000


class CodeFormatError(ValueError):
    """Raised when a code cannot be parsed."""


@dataclass(frozen=True, slots=True)
class Identity:
    """A decoded protocol identity."""

    protocol: str
    address: int
    command: int
    bits: int = 0

    def key(self) -> tuple[Any, ...]:
        """Return a hashable comparison key."""
        return (self.protocol, self.bits, self.address, self.command)

    def device_key(self) -> tuple[Any, ...]:
        """Return a key identifying the device (protocol + address)."""
        return (self.protocol, self.bits, self.address)

    def as_dict(self) -> dict[str, Any]:
        """Serialise."""
        return {
            "protocol": self.protocol,
            "address": self.address,
            "command": self.command,
            "bits": self.bits,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any] | None) -> Identity | None:
        """Deserialise."""
        if not data:
            return None
        return cls(
            protocol=str(data["protocol"]),
            address=int(data["address"]),
            command=int(data["command"]),
            bits=int(data.get("bits", 0)),
        )


@dataclass(slots=True)
class IRCode:
    """A transmitter-neutral IR code."""

    timings: list[int]
    frequency: int = DEFAULT_FREQUENCY
    identity: Identity | None = None

    def as_dict(self) -> dict[str, Any]:
        """Serialise for storage."""
        out: dict[str, Any] = {"timings": self.timings, "frequency": self.frequency}
        if self.identity:
            out["identity"] = self.identity.as_dict()
        return out

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> IRCode:
        """Deserialise."""
        return cls(
            timings=[int(t) for t in data["timings"]],
            frequency=int(data.get("frequency") or DEFAULT_FREQUENCY),
            identity=Identity.from_dict(data.get("identity")),
        )


# --------------------------------------------------------------------------
# Timing helpers


def normalise_timings(timings: list[int]) -> list[int]:
    """Return signed timings, alternating mark/space, starting with a mark.

    Accepts all-positive lists (alternating by position) and merges adjacent
    durations of the same sign.
    """
    if not timings:
        raise CodeFormatError("empty code")
    if all(t > 0 for t in timings):
        timings = [t if i % 2 == 0 else -t for i, t in enumerate(timings)]
    out: list[int] = []
    for t in timings:
        if t == 0:
            continue
        if out and (out[-1] > 0) == (t > 0):
            out[-1] += t
        else:
            out.append(t)
    while out and out[0] < 0:
        out.pop(0)
    if not out:
        raise CodeFormatError("code has no marks")
    return out


def strip_trailing_space(timings: list[int]) -> list[int]:
    """Drop a trailing space."""
    out = list(timings)
    while out and out[-1] < 0:
        out.pop()
    return out


def _close(value: int, target: int, tolerance: float = 0.3) -> bool:
    return abs(abs(value) - target) <= target * tolerance


def similar(a: list[int], b: list[int], tolerance: float = 0.3) -> bool:
    """Compare two raw codes by their first frame."""
    fa = first_frame(a)
    fb = first_frame(b)
    if abs(len(fa) - len(fb)) > 2 or min(len(fa), len(fb)) < 6:
        return False
    n = min(len(fa), len(fb))
    for x, y in zip(fa[:n], fb[:n], strict=True):
        if (x > 0) != (y > 0):
            return False
        big = max(abs(x), abs(y))
        if abs(abs(x) - abs(y)) > max(big * tolerance, 150):
            return False
    return True


def first_frame(timings: list[int], gap: int = 15000) -> list[int]:
    """Return timings up to the first long space."""
    out: list[int] = []
    for t in timings:
        if t <= -gap:
            break
        out.append(t)
    return out


# --------------------------------------------------------------------------
# Encoders


def _pulse_distance(
    bits: list[int], header: tuple[int, int], mark: int, zero: int, one: int
) -> list[int]:
    out = [header[0], -header[1]]
    for bit in bits:
        out += [mark, -(one if bit else zero)]
    out.append(mark)
    return out


def _lsb_bits(value: int, count: int) -> list[int]:
    return [(value >> i) & 1 for i in range(count)]


def _msb_bits(value: int, count: int) -> list[int]:
    return [(value >> (count - 1 - i)) & 1 for i in range(count)]


def _levels_to_timings(levels: list[int], unit: int) -> list[int]:
    out: list[int] = []
    for level in levels:
        d = unit if level else -unit
        if out and (out[-1] > 0) == (d > 0):
            out[-1] += d
        else:
            out.append(d)
    return strip_trailing_space([t for t in out]) if out else out


def nec_data(address: int, command: int, extended: bool = False) -> int:
    """Return the 32-bit NEC frame for an address/command."""
    if not extended and address <= 0xFF:
        addr = (address & 0xFF) | ((~address & 0xFF) << 8)
    else:
        addr = address & 0xFFFF
    cmd = (command & 0xFF) | ((~command & 0xFF) << 8) if command <= 0xFF else command & 0xFFFF
    return addr | (cmd << 16)


def encode(identity: Identity) -> list[int]:
    """Encode an identity to raw timings."""
    proto = identity.protocol
    if proto == "nec":
        if identity.bits != 32:
            raise CodeFormatError("nec identity needs 32-bit data")
        data = (identity.address & 0xFFFF) | ((identity.command & 0xFFFF) << 16)
        return _pulse_distance(_lsb_bits(data, 32), (9000, 4500), 562, 562, 1687)
    if proto == "samsung32":
        data = (identity.address & 0xFFFF) | ((identity.command & 0xFFFF) << 16)
        return _pulse_distance(_lsb_bits(data, 32), (4500, 4500), 560, 560, 1690)
    if proto == "sirc":
        bits = identity.bits or 12
        addr_bits = bits - 7
        value = (identity.command & 0x7F) | (identity.address << 7)
        frame: list[int] = [2400, -600]
        for bit in _lsb_bits(value, 7 + addr_bits):
            frame += [1200 if bit else 600, -600]
        frame.pop()
        length = sum(abs(t) for t in frame)
        out: list[int] = []
        for i in range(3):
            out += frame
            if i < 2:
                out.append(-(45000 - length))
        return out
    if proto == "rc5":
        cmd = identity.command & 0x7F
        field = 0 if cmd > 0x3F else 1
        frame_bits = [
            1,
            field,
            0,
            *_msb_bits(identity.address & 0x1F, 5),
            *_msb_bits(cmd & 0x3F, 6),
        ]
        levels: list[int] = []
        for bit in frame_bits:
            levels += [0, 1] if bit else [1, 0]
        return _levels_to_timings(levels[1:], 889)
    if proto == "rc6":
        levels = [1, 0]  # start bit
        for _ in range(3):  # mode 0
            levels += [0, 1]
        levels += [0, 0, 1, 1]  # toggle 0, double width
        for bit in [*_msb_bits(identity.address & 0xFF, 8), *_msb_bits(identity.command & 0xFF, 8)]:
            levels += [1, 0] if bit else [0, 1]
        body = _levels_to_timings(levels, 444)
        head = [2666, -889]
        if body and body[0] > 0:
            return head + body
        return [head[0], head[1] + body[0], *body[1:]] if body else head
    raise CodeFormatError(f"cannot encode protocol {proto}")


# --------------------------------------------------------------------------
# Decoders


def _decode_pulse_distance(
    t: list[int], header: tuple[int, int], mark: int, zero: int, one: int, count: int
) -> int | None:
    if len(t) < 2 + count * 2 + 1:
        return None
    if not (_close(t[0], header[0], 0.25) and _close(t[1], header[1], 0.25)):
        return None
    value = 0
    for i in range(count):
        m, s = t[2 + i * 2], t[3 + i * 2]
        if m <= 0 or not _close(m, mark, 0.5) or s >= 0:
            return None
        if _close(s, one, 0.35):
            value |= 1 << i
        elif not _close(s, zero, 0.5):
            return None
    return value


def _decode_sirc(t: list[int]) -> Identity | None:
    if len(t) < 25 or not (_close(t[0], 2400, 0.25) and _close(t[1], 600, 0.3)):
        return None
    bits: list[int] = []
    i = 2
    while i < len(t) and t[i] > 0:
        if _close(t[i], 1200, 0.3):
            bits.append(1)
        elif _close(t[i], 600, 0.35):
            bits.append(0)
        else:
            return None
        if i + 1 < len(t) and t[i + 1] < -2000:
            break
        i += 2
    if len(bits) not in (12, 15, 20):
        return None
    value = sum(b << n for n, b in enumerate(bits))
    return Identity("sirc", value >> 7, value & 0x7F, len(bits))


def _expand(t: list[int], unit: int) -> list[int] | None:
    levels: list[int] = []
    for d in t:
        n = round(abs(d) / unit)
        if n < 1 or n > 4:
            return None
        levels += [1 if d > 0 else 0] * n
    return levels


def _decode_rc5(t: list[int]) -> Identity | None:
    frame = first_frame(t, 8000)
    if not frame or not (_close(frame[0], 889, 0.3) or _close(frame[0], 1778, 0.3)):
        return None
    levels = _expand(frame, 889)
    if levels is None:
        return None
    levels = [0, *levels]
    if len(levels) % 2:
        levels.append(0)
    if len(levels) != 28:
        return None
    bits: list[int] = []
    for i in range(0, 28, 2):
        pair = (levels[i], levels[i + 1])
        if pair == (0, 1):
            bits.append(1)
        elif pair == (1, 0):
            bits.append(0)
        else:
            return None
    if bits[0] != 1:
        return None
    address = int("".join(map(str, bits[3:8])), 2)
    command = int("".join(map(str, bits[8:14])), 2) | (0 if bits[1] else 0x40)
    return Identity("rc5", address, command)


def _decode_rc6(t: list[int]) -> Identity | None:
    frame = first_frame(t, 8000)
    if len(frame) < 4 or not (_close(frame[0], 2666, 0.25) and _close(frame[1], 889, 0.3)):
        return None
    levels = _expand(frame[2:], 444)
    if levels is None:
        return None
    if len(levels) < 2 + 6 + 4 + 32:
        levels += [0] * (44 - len(levels))
    if levels[0:2] != [1, 0]:
        return None
    data = levels[12:44]
    bits: list[int] = []
    for i in range(0, 32, 2):
        pair = (data[i], data[i + 1])
        if pair == (1, 0):
            bits.append(1)
        elif pair == (0, 1):
            bits.append(0)
        else:
            return None
    value = int("".join(map(str, bits)), 2)
    return Identity("rc6", value >> 8, value & 0xFF)


def decode(timings: list[int]) -> Identity | None:
    """Decode raw timings to a protocol identity, if a known protocol fits."""
    try:
        t = normalise_timings(timings)
    except CodeFormatError:
        return None
    value = _decode_pulse_distance(t, (9000, 4500), 562, 562, 1687, 32)
    if value is not None:
        return Identity("nec", value & 0xFFFF, value >> 16, 32)
    value = _decode_pulse_distance(t, (4500, 4500), 560, 560, 1690, 32)
    if value is not None:
        return Identity("samsung32", value & 0xFFFF, value >> 16, 32)
    for decoder in (_decode_rc6, _decode_sirc, _decode_rc5):
        ident = decoder(t)
        if ident is not None:
            return ident
    return None


def identity_label(identity: Identity) -> str:
    """Human readable protocol label."""
    proto = identity.protocol
    if proto in ("nec", "samsung32"):
        a, c = identity.address, identity.command
        short = (a >> 8) == (~a & 0xFF) or (proto == "samsung32" and (a >> 8) == (a & 0xFF))
        addr = f"0x{a & 0xFF:02X}" if short else f"0x{a:04X}"
        cmd = f"0x{c & 0xFF:02X}" if (c >> 8) == (~c & 0xFF) else f"0x{c:04X}"
        name = "NEC" if proto == "nec" else "Samsung32"
        return f"{name} {addr} / {cmd}"
    if proto == "sirc":
        return f"Sony SIRC-{identity.bits} 0x{identity.address:X} / 0x{identity.command:02X}"
    return f"{proto.upper()} 0x{identity.address:02X} / 0x{identity.command:02X}"


# --------------------------------------------------------------------------
# Flipper parsed signals


def _le(value: str) -> int:
    parts = value.split()
    return sum(int(p, 16) << (8 * i) for i, p in enumerate(parts))


def flipper_identity(protocol: str, address: str, command: str) -> Identity | None:
    """Convert a Flipper ``type: parsed`` signal to an identity."""
    a = _le(address)
    c = _le(command)
    p = protocol.upper()
    if p == "NEC":
        return Identity(
            "nec", nec_data(a & 0xFF, c & 0xFF) & 0xFFFF, nec_data(0, c & 0xFF) >> 16, 32
        )
    if p == "NECEXT":
        return Identity("nec", a & 0xFFFF, c & 0xFFFF, 32)
    if p == "SAMSUNG32":
        return Identity(
            "samsung32", (a & 0xFF) | ((a & 0xFF) << 8), (c & 0xFF) | ((~c & 0xFF) << 8), 32
        )
    if p == "SIRC":
        return Identity("sirc", a & 0x1F, c & 0x7F, 12)
    if p == "SIRC15":
        return Identity("sirc", a & 0xFF, c & 0x7F, 15)
    if p == "SIRC20":
        return Identity("sirc", a & 0x1FFF, c & 0x7F, 20)
    if p == "RC5":
        return Identity("rc5", a & 0x1F, c & 0x3F)
    if p == "RC5X":
        return Identity("rc5", a & 0x1F, c & 0x7F)
    if p == "RC6":
        return Identity("rc6", a & 0xFF, c & 0xFF)
    return None


def code_from_identity(identity: Identity, frequency: int | None = None) -> IRCode:
    """Build a code from an identity."""
    freq = frequency or (
        40000
        if identity.protocol == "sirc"
        else 36000
        if identity.protocol in ("rc5", "rc6")
        else DEFAULT_FREQUENCY
    )
    return IRCode(timings=encode(identity), frequency=freq, identity=identity)


def parse_flipper_file(text: str) -> list[tuple[str, IRCode | None]]:
    """Parse a Flipper ``.ir`` file into (button name, code) pairs.

    Buttons whose protocol cannot be encoded are returned with ``None``.
    """
    signals: list[dict[str, str]] = []
    current: dict[str, str] = {}
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or ":" not in line:
            continue
        key, _, value = line.partition(":")
        key = key.strip().lower()
        value = value.strip()
        if key == "name":
            if current.get("name"):
                signals.append(current)
            current = {"name": value}
        elif current:
            current[key] = value
    if current.get("name"):
        signals.append(current)

    out: list[tuple[str, IRCode | None]] = []
    for sig in signals:
        code: IRCode | None = None
        if sig.get("type") == "parsed":
            ident = flipper_identity(
                sig.get("protocol", ""), sig.get("address", ""), sig.get("command", "")
            )
            if ident is not None:
                code = code_from_identity(ident)
        elif sig.get("type") == "raw" and sig.get("data"):
            try:
                raw = [int(x) for x in sig["data"].split()]
                timings = normalise_timings(raw)
                code = IRCode(
                    timings=timings,
                    frequency=int(sig.get("frequency") or DEFAULT_FREQUENCY),
                    identity=decode(timings),
                )
            except ValueError, CodeFormatError:
                code = None
        out.append((sig["name"], code))
    return out


# --------------------------------------------------------------------------
# Pronto


def pronto_to_code(text: str) -> IRCode:
    """Parse a learned-format (0000) Pronto hex code."""
    words = text.split()
    try:
        nums = [int(w, 16) for w in words]
    except ValueError as err:
        raise CodeFormatError("pronto code has non-hex words") from err
    if len(nums) < 6 or nums[0] != 0:
        raise CodeFormatError("only learned (0000) Pronto codes are supported")
    freq_word, once, repeat = nums[1], nums[2], nums[3]
    if freq_word == 0:
        raise CodeFormatError("pronto frequency is zero")
    body = nums[4:]
    if len(body) != 2 * (once + repeat):
        raise CodeFormatError("pronto length does not match its header")
    period = freq_word * _PRONTO_CLOCK
    pairs = body[: 2 * once] if once else body[2 * once :]
    timings: list[int] = []
    for i, n in enumerate(pairs):
        us = round(n * period)
        timings.append(us if i % 2 == 0 else -us)
    timings = strip_trailing_space(normalise_timings(timings))
    return IRCode(timings=timings, frequency=round(1_000_000 / period), identity=decode(timings))


def code_to_pronto(code: IRCode) -> str:
    """Render a code as learned-format Pronto hex."""
    word = round(1_000_000 / (code.frequency * _PRONTO_CLOCK))
    period = word * _PRONTO_CLOCK
    t = list(code.timings)
    if t and t[-1] > 0:
        t.append(-_TRAILING_GAP)
    units = [max(1, round(abs(x) / period)) for x in t]
    words = [0, word, len(units) // 2, 0, *units]
    return " ".join(f"{w:04X}" for w in words)


# --------------------------------------------------------------------------
# Broadlink


def broadlink_to_code(text: str) -> IRCode:
    """Parse a base64 Broadlink IR packet."""
    text = text.strip()
    if text.startswith("b64:"):
        text = text[4:]
    try:
        data = base64.b64decode(text, validate=False)
    except (binascii.Error, ValueError) as err:
        raise CodeFormatError("not valid base64") from err
    if len(data) < 6 or data[0] != 0x26:
        raise CodeFormatError("not a Broadlink IR packet")
    length = data[2] | (data[3] << 8)
    payload = data[4 : 4 + length]
    values: list[int] = []
    i = 0
    while i < len(payload):
        v = payload[i]
        if v == 0:
            if i + 2 >= len(payload):
                break
            v = (payload[i + 1] << 8) | payload[i + 2]
            i += 3
        else:
            i += 1
        values.append(round(v * _BROADLINK_TICK))
    timings = [v if n % 2 == 0 else -v for n, v in enumerate(values)]
    timings = strip_trailing_space(normalise_timings(timings))
    return IRCode(timings=timings, frequency=DEFAULT_FREQUENCY, identity=decode(timings))


def code_to_broadlink(code: IRCode) -> str:
    """Render a code as a base64 Broadlink IR packet."""
    t = list(code.timings)
    if t and t[-1] > 0:
        t.append(-_TRAILING_GAP)
    payload = bytearray()
    for x in t:
        ticks = max(1, round(abs(x) / _BROADLINK_TICK))
        if ticks > 255:
            payload += bytes([0, (ticks >> 8) & 0xFF, ticks & 0xFF])
        else:
            payload.append(ticks)
    packet = bytearray([0x26, 0x00, len(payload) & 0xFF, len(payload) >> 8]) + payload
    return base64.b64encode(bytes(packet)).decode()


# --------------------------------------------------------------------------
# Paste auto-detection

_PRONTO_RE = re.compile(r"^\s*0000(\s+[0-9a-fA-F]{4}){5,}\s*$")
_NUMS_RE = re.compile(r"[+-]?\d+")


def parse_code(text: str, fmt: str = "auto") -> IRCode:
    """Parse a pasted code in raw timings, Pronto or Broadlink base64 form."""
    text = text.strip()
    if not text:
        raise CodeFormatError("empty code")
    if fmt == "pronto" or (fmt == "auto" and _PRONTO_RE.match(text)):
        return pronto_to_code(text)
    if fmt == "broadlink" or (
        fmt == "auto"
        and (
            text.startswith(("b64:", "JgB", "sgB"))
            or not _NUMS_RE.fullmatch(text.split()[0].strip("[,"))
        )
    ):
        return broadlink_to_code(text)
    if fmt in ("auto", "raw"):
        nums = [int(n) for n in _NUMS_RE.findall(text)]
        if len(nums) < 4:
            raise CodeFormatError("too few timings")
        timings = strip_trailing_space(normalise_timings(nums))
        return IRCode(timings=timings, identity=decode(timings))
    raise CodeFormatError(f"unknown format {fmt}")
