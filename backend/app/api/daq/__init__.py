from __future__ import annotations

import asyncio
import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.models import ConnectionState
from app.services import daq as daq_service
from app.services.session import session_service

router = APIRouter(tags=["daq"])

DEFAULT_INTERVAL_MS = 80
MIN_INTERVAL_MS = 20
MAX_INTERVAL_MS = 5_000


def _tick_seconds(raw: str | None) -> float:
    """Clamp the client-requested poll interval so one client cannot hammer the loop."""
    try:
        interval_ms = int(raw) if raw else DEFAULT_INTERVAL_MS
    except ValueError:
        interval_ms = DEFAULT_INTERVAL_MS
    return min(max(interval_ms, MIN_INTERVAL_MS), MAX_INTERVAL_MS) / 1000


@router.websocket("/ws/daq")
async def daq_stream(websocket: WebSocket) -> None:
    """Push mock DAQ samples while a session is connected."""
    await websocket.accept()
    tick_seconds = _tick_seconds(websocket.query_params.get("interval_ms"))
    try:
        while True:
            status = session_service.status()
            if status.state != ConnectionState.connected:
                await websocket.send_text(
                    json.dumps(
                        {
                            "type": "status",
                            "state": status.state.value,
                            "error": status.error,
                            "samples": [],
                        }
                    )
                )
            else:
                samples = daq_service.sample_values(daq_service.subscribed_names())
                await websocket.send_text(
                    json.dumps(
                        {
                            "type": "daq",
                            "state": status.state.value,
                            "samples": samples,
                        }
                    )
                )
            await asyncio.sleep(tick_seconds)
    except WebSocketDisconnect:
        return
