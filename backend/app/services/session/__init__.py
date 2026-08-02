from __future__ import annotations

import asyncio
from datetime import datetime, timezone

from app.config import settings
from app.models import ConnectionState, EcuProfile, SessionStatus


class SessionService:
    """Owns the single active ECU session.

    Connect is mocked (delay only) — swap `_open_link` for ``services.xcp`` later.
    Live values while connected come from ``testdata``, not a real ECU.
    """


    def __init__(self) -> None:
        self._state = ConnectionState.disconnected
        self._profile: EcuProfile | None = None
        self._connected_at: datetime | None = None
        self._error: str | None = None
        self._lock = asyncio.Lock()
        self._connect_task: asyncio.Task[None] | None = None

    def status(self) -> SessionStatus:
        uptime = 0
        if self._state == ConnectionState.connected and self._connected_at is not None:
            uptime = int((datetime.now(timezone.utc) - self._connected_at).total_seconds())
        return SessionStatus(
            state=self._state,
            profile=self._profile,
            connected_at=self._connected_at,
            error=self._error,
            uptime_seconds=uptime,
        )

    async def connect(self, profile: EcuProfile) -> SessionStatus:
        async with self._lock:
            if self._state in (ConnectionState.connected, ConnectionState.connecting):
                return self.status()

            self._profile = profile
            self._error = None
            self._state = ConnectionState.connecting
            self._connected_at = None

            if self._connect_task and not self._connect_task.done():
                self._connect_task.cancel()
            self._connect_task = asyncio.create_task(self._open_link(profile))

        return self.status()

    async def disconnect(self) -> SessionStatus:
        async with self._lock:
            if self._connect_task and not self._connect_task.done():
                self._connect_task.cancel()
                self._connect_task = None

            self._state = ConnectionState.disconnected
            self._connected_at = None
            self._error = None
            return self.status()

    async def _open_link(self, profile: EcuProfile) -> None:
        try:
            await asyncio.sleep(settings.connect_delay_ms / 1000)
            # Real connector: app.services.xcp
            _ = profile
            async with self._lock:
                if self._state != ConnectionState.connecting:
                    return
                self._state = ConnectionState.connected
                self._connected_at = datetime.now(timezone.utc)
                self._error = None
        except asyncio.CancelledError:
            async with self._lock:
                self._state = ConnectionState.disconnected
                self._connected_at = None
            raise
        except Exception as exc:  # noqa: BLE001
            async with self._lock:
                self._state = ConnectionState.error
                self._error = str(exc)
                self._connected_at = None


session_service = SessionService()
