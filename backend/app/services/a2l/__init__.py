"""A2L parse stub — real ASAP2 parser lands here later.

Until then, catalogue size comes from ``testdata`` (fake measurements).
"""

from __future__ import annotations

from app.models import A2lParseRequest, A2lParseResult, Measurement
from app.services import daq as daq_service


def parse_a2l(request: A2lParseRequest) -> A2lParseResult:
    measurements = daq_service.list_measurements()
    return A2lParseResult(
        path=request.path,
        measurement_count=len(measurements),
        characteristic_count=0,
        status="stub",
        message="A2L parser not wired yet — catalogue is from backend/testdata (fake).",
    )


def catalogue() -> list[Measurement]:
    return daq_service.list_measurements()
