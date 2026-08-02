"""Fake live-value waveforms — not real XCP DAQ."""

from __future__ import annotations

import math
import time

# Base value + amplitude for the fake waveform (name → (base, amplitude)).
_BASES: dict[str, tuple[float, float]] = {
    "EngineSpeed": (1850, 420),
    "ThrottlePos": (18, 12),
    "CoolantTemp": (91, 2.5),
    "IntakeAirTemp": (34, 1.8),
    "BatteryVoltage": (13.6, 0.35),
    "FuelRailPressure": (48, 6),
    "Lambda": (1.0, 0.04),
    "IgnitionTiming": (22, 4),
    "VehicleSpeed": (42, 8),
    "MapPressure": (68, 14),
}


def sample_values(names: list[str], known: set[str]) -> list[dict]:
    """Synthesize live-looking values. Replace with XCP DAQ later."""
    now_ms = int(time.time() * 1000)
    t = now_ms / 1000
    out: list[dict] = []

    for index, name in enumerate(names):
        if name not in known:
            continue
        base, amp = _BASES.get(name, (0.0, 1.0))
        phase = index * 0.7
        wobble = (
            math.sin(t * (0.7 + phase * 0.1) + phase) * 0.55
            + math.sin(t * 1.9 + phase) * 0.3
            + math.sin(t * 0.15 + phase * 2) * 0.15
        )
        out.append(
            {
                "name": name,
                "value": base + amp * wobble,
                "timestamp_ms": now_ms,
            }
        )
    return out
