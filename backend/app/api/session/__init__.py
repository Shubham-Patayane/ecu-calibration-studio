from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.models import ConnectRequest, SessionStatus
from app.services.session import session_service

router = APIRouter(prefix="/session", tags=["session"])


@router.get("", response_model=SessionStatus)
def get_session() -> SessionStatus:
    return session_service.status()


@router.post("/connect", response_model=SessionStatus)
async def connect(body: ConnectRequest) -> SessionStatus:
    if body.profile.protocol.value not in {"xcp", "ccp"}:
        raise HTTPException(
            status_code=501,
            detail=f"Protocol '{body.profile.protocol}' is not implemented yet (XCP/CCP only).",
        )
    return await session_service.connect(body.profile)


@router.post("/disconnect", response_model=SessionStatus)
async def disconnect() -> SessionStatus:
    return await session_service.disconnect()
