"""Fake ECU fixtures — not real A2L / XCP data.

Services import from here while the real connector is unfinished.
"""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from testdata.simulator import sample_values as _simulate

_ROOT = Path(__file__).resolve().parent


@lru_cache(maxsize=1)
def load_measurements() -> list[dict]:
    path = _ROOT / "measurements.json"
    return json.loads(path.read_text(encoding="utf-8"))


def known_names() -> set[str]:
    return {item["name"] for item in load_measurements()}


def sample_values(names: list[str]) -> list[dict]:
    return _simulate(names, known_names())
