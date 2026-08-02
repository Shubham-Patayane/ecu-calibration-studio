from fastapi import APIRouter

from app.api import a2l, measurements, session

api_router = APIRouter(prefix="/api")
api_router.include_router(session.router)
api_router.include_router(measurements.router)
api_router.include_router(a2l.router)
# WebSocket lives at /ws/daq (not under /api) — mounted from main.
