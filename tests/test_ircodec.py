"""Codec tests: encoders, decoders and formats round-trip."""

from __future__ import annotations

import pytest

from custom_components.remote_ua.ircodec import (
    CodeFormatError,
    Identity,
    IRCode,
    broadlink_to_code,
    code_from_identity,
    code_to_broadlink,
    code_to_pronto,
    decode,
    encode,
    flipper_identity,
    identity_label,
    parse_code,
    parse_flipper_file,
    pronto_to_code,
    similar,
)

IDENTITIES = [
    flipper_identity("NEC", "04 00 00 00", "08 00 00 00"),
    flipper_identity("NECext", "EE 87 00 00", "5D A2 00 00"),
    flipper_identity("Samsung32", "07 00 00 00", "02 00 00 00"),
    flipper_identity("SIRC", "01 00 00 00", "15 00 00 00"),
    flipper_identity("SIRC15", "1A 00 00 00", "15 00 00 00"),
    flipper_identity("SIRC20", "5A 0E 00 00", "15 00 00 00"),
    flipper_identity("RC5", "00 00 00 00", "0C 00 00 00"),
    flipper_identity("RC5X", "03 00 00 00", "4C 00 00 00"),
    flipper_identity("RC6", "00 00 00 00", "0C 00 00 00"),
]


@pytest.mark.parametrize("identity", IDENTITIES, ids=lambda i: f"{i.protocol}-{i.bits}")
def test_encode_decode_round_trip(identity: Identity) -> None:
    """Every supported protocol decodes back to itself, through every format."""
    assert identity is not None
    assert decode(encode(identity)) == identity
    code = code_from_identity(identity)
    assert pronto_to_code(code_to_pronto(code)).identity == identity
    via_broadlink = broadlink_to_code(code_to_broadlink(code))
    assert via_broadlink.identity == identity
    assert similar(code.timings, via_broadlink.timings)


def test_decoders_agree_with_ha_core_encoders() -> None:
    """Our decoders read what HA core's infrared-protocols library sends."""
    from infrared_protocols.commands.nec import NECCommand
    from infrared_protocols.commands.samsung import Samsung32Command

    nec = decode(NECCommand(address=0x04, command=0x08).get_raw_timings())
    assert nec == IDENTITIES[0]
    samsung = decode(Samsung32Command(address=0x07, command=0x02).get_raw_timings())
    assert samsung == IDENTITIES[2]


def test_labels() -> None:
    """Labels are short and readable."""
    assert identity_label(IDENTITIES[0]) == "NEC 0x04 / 0x08"
    assert identity_label(IDENTITIES[1]) == "NEC 0x87EE / 0x5D"
    assert identity_label(IDENTITIES[2]) == "Samsung32 0x07 / 0x02"


def test_flipper_file() -> None:
    """Parsed and raw Flipper signals both load; unknown protocols are skipped."""
    text = """Filetype: IR signals file
Version: 1
#
name: Power
type: parsed
protocol: Samsung32
address: 07 00 00 00
command: 02 00 00 00
#
name: Vol_up
type: raw
frequency: 38000
duty_cycle: 0.330000
data: 9000 4500 560 560 560 1690
#
name: Odd
type: parsed
protocol: Kaseikyo
address: 41 54 32 00
command: 05 00 00 00
"""
    signals = parse_flipper_file(text)
    assert [n for n, _ in signals] == ["Power", "Vol_up", "Odd"]
    assert signals[0][1] is not None and signals[0][1].identity == IDENTITIES[2]
    assert signals[1][1] is not None and signals[1][1].timings[:2] == [9000, -4500]
    assert signals[2][1] is None


def test_paste_detection() -> None:
    """Pasted codes in each format are recognised."""
    code = code_from_identity(IDENTITIES[0])
    assert parse_code(code_to_pronto(code)).identity == IDENTITIES[0]
    assert parse_code(code_to_broadlink(code)).identity == IDENTITIES[0]
    assert parse_code("b64:" + code_to_broadlink(code)).identity == IDENTITIES[0]
    raw = ", ".join(str(abs(t)) for t in code.timings)
    assert parse_code(raw).identity == IDENTITIES[0]
    signed = " ".join(str(t) for t in code.timings)
    assert parse_code(f"[{signed}]", "raw").identity == IDENTITIES[0]
    with pytest.raises(CodeFormatError):
        parse_code("")
    with pytest.raises(CodeFormatError):
        parse_code("0000 006D 0005 0000 0001", "pronto")


def test_code_serialisation() -> None:
    """Stored codes survive a round trip."""
    code = code_from_identity(IDENTITIES[3])
    assert IRCode.from_dict(code.as_dict()) == code
    assert code.frequency == 40000
