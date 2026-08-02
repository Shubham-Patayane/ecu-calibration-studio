"""DAQ subscription layer.

Catalogue and sample values currently come from ``testdata`` (fake ECU).
Swap the imports below for real A2L catalogue + XCP DAQ later.
"""

from __future__ import annotations

from app.models import Measurement
from testdata import known_names, load_measurements, sample_values as _sample_values

_subscribed: set[str] = set()


def list_measurements() -> list[Measurement]:
    return [Measurement.model_validate(item) for item in load_measurements()]


def subscribe(names: list[str]) -> list[str]:
    known = known_names()
    for name in names:
        if name in known:
            _subscribed.add(name)
    if not _subscribed:
        _subscribed.update(known)
    return sorted(_subscribed)


def unsubscribe(names: list[str]) -> list[str]:
    for name in names:
        _subscribed.discard(name)
    return sorted(_subscribed)


def subscribed_names() -> list[str]:
    if _subscribed:
        return sorted(_subscribed)
    return sorted(known_names())


def sample_values(names: list[str] | None = None) -> list[dict]:
    return _sample_values(names or subscribed_names())
