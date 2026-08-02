from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.models import A2lParseRequest, A2lParseResult, Measurement
from app.services import a2l as a2l_service

router = APIRouter(prefix="/a2l", tags=["a2l"])


@router.post("/parse", response_model=A2lParseResult)
def parse_a2l(body: A2lParseRequest) -> A2lParseResult:
    if not body.path.strip():
        raise HTTPException(status_code=400, detail="A2L path is required.")
    return a2l_service.parse_a2l(body)


@router.get("/catalogue", response_model=list[Measurement])
def catalogue() -> list[Measurement]:
    return a2l_service.catalogue()
