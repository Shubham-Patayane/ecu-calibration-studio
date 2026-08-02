# Calibration Studio — backend

Python **FastAPI** service for ECU session control, A2L catalogue, and DAQ streaming.

> Session connect and DAQ are **mocked**. Fake signals live in `testdata/` — not real ECU values.

## Layout

```text
backend/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── models/              # Pydantic schemas (mirror frontend types)
│   ├── api/
│   │   ├── session/         # POST /api/session/connect|disconnect
│   │   ├── measurements/    # GET catalogue, subscribe
│   │   ├── a2l/             # POST /api/a2l/parse (stub)
│   │   └── daq/             # WS /ws/daq
│   └── services/
│       ├── session/
│       ├── a2l/
│       ├── daq/             # uses testdata for now
│       └── xcp/             # future connector
├── testdata/                # FAKE ECU fixtures (not real A2L/XCP)
│   ├── measurements.json
│   ├── simulator helpers
│   └── profiles/
├── requirements.txt
└── .env.example
```

## Setup

From the repo root (recommended):

```powershell
.\scripts\run_server_dev.cmd
```

Or manually:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Docs: http://127.0.0.1:8000/docs  
- Health: http://127.0.0.1:8000/health  

## Endpoints

| Concern | Endpoint |
|---------|----------|
| Open session | `POST /api/session/connect` |
| Close session | `POST /api/session/disconnect` |
| Session status | `GET /api/session` |
| Catalogue | `GET /api/measurements` |
| Subscribe | `POST /api/measurements/subscribe` |
| A2L parse (stub) | `POST /api/a2l/parse` |
| Live DAQ | `WS /ws/daq?interval_ms=80` (clamped to 20–5000 ms) |
