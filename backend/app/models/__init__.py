"""Shared Pydantic models — keep in step with frontend/src/types.ts."""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field


class ProtocolId(str, Enum):
    xcp = "xcp"
    ccp = "ccp"
    uds = "uds"
    j1939 = "j1939"


class ConnectionState(str, Enum):
    disconnected = "disconnected"
    connecting = "connecting"
    connected = "connected"
    error = "error"


class EcuProfile(BaseModel):
    """Transport lives on the profile — choosing a profile configures the whole stack."""

    id: str
    label: str
    protocol: ProtocolId = ProtocolId.xcp
    driver: str = "kvaser"
    channel: int = 0
    canIdMaster: str = "0x600"
    canIdSlave: str = "0x601"
    bitrate: int = 500_000
    seedKey: str = "none"
    savedAs: str | None = None
    a2lPath: str | None = None


class ConnectRequest(BaseModel):
    profile: EcuProfile


class SessionStatus(BaseModel):
    state: ConnectionState
    profile: EcuProfile | None = None
    connected_at: datetime | None = None
    error: str | None = None
    uptime_seconds: int = 0


class Measurement(BaseModel):
    """Slim catalogue entry from a parsed A2L (or mock catalogue)."""

    id: str
    name: str
    unit: str = ""
    datatype: str = "FLOAT32_IEEE"
    address: str | None = None
    rate_hz: int = 10
    decimals: int = 2


class SubscribeRequest(BaseModel):
    names: list[str] = Field(default_factory=list)


class A2lParseRequest(BaseModel):
    path: str
    profile_id: str | None = None


class A2lParseResult(BaseModel):
    path: str
    measurement_count: int
    characteristic_count: int = 0
    status: Literal["ok", "stub"] = "stub"
    message: str = "A2L parser not wired yet — returning mock catalogue."
