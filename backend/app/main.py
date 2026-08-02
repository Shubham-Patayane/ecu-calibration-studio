"""Calibration Studio API."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import api_router
from app.api import daq as daq_api
from app.config import settings

app = FastAPI(
    title="Calibration Studio API",
    version="0.0.1-dev",
    description="Session control, A2L catalogue stub, and DAQ streaming.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
app.include_router(daq_api.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "calibration-studio-api"}
