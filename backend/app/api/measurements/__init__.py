from __future__ import annotations

from fastapi import APIRouter

from app.models import Measurement, SubscribeRequest
from app.services import daq as daq_service

router = APIRouter(prefix="/measurements", tags=["measurements"])


@router.get("", response_model=list[Measurement])
def list_measurements() -> list[Measurement]:
    return daq_service.list_measurements()


@router.get("/subscribed", response_model=list[str])
def list_subscribed() -> list[str]:
    return daq_service.subscribed_names()


@router.post("/subscribe", response_model=list[str])
def subscribe(body: SubscribeRequest) -> list[str]:
    return daq_service.subscribe(body.names)


@router.post("/unsubscribe", response_model=list[str])
def unsubscribe(body: SubscribeRequest) -> list[str]:
    return daq_service.unsubscribe(body.names)
