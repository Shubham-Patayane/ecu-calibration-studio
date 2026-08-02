# Calibration Studio

Desktop-style web UI for ECU calibration and measurement over protocols such as XCP-on-CAN.

> Early UI prototype. Connection is mocked in the browser — no Python backend or real ECU link yet.

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19 + TypeScript + Vite |
| Styling | Per-component CSS + shared tokens (deep blue-grey shell) |
| Backend | Python / FastAPI (session + DAQ mocked; XCP/A2L next) |

## Current features

- **Top bar** — brand, live profile/protocol/link chips, Connect / Disconnect
- **Sidebar** — Setup and Watchlist navigation; minimise to an icon rail, hover 2 s to peek, pin to keep it open (choice is remembered)
- **Setup** — guided vertical flow (profile → transport → session) with progress hero; select or clear a profile, pick the DAQ poll interval
- **Status bar** — connection state, profile, interface, bitrate, session timer
- **Watchlist** — live signal table streamed from the backend DAQ WebSocket at the chosen poll interval
- **Backend link** — Connect / Disconnect call FastAPI; Vite proxies `/api` and `/ws` to `:8000`

Supported protocol options in the UI: **XCP**, **CCP**, **UDS**, **J1939** on **CAN**.

Profiles are saved/imported as JSON files on disk.

## Quick start

Open **two** terminals from the repo root:

```powershell
.\scripts\run_server_dev.cmd
```

```powershell
.\scripts\run_client_dev.cmd
```

| Script | What it does |
|--------|----------------|
| `scripts\run_server_dev.cmd` | Creates `.venv` if needed, installs deps, runs FastAPI on `:8000` |
| `scripts\run_client_dev.cmd` | `npm install` if needed, Vite on `:5173` (proxies `/api` + `/ws`) |

- UI: http://localhost:5173  
- API docs: http://127.0.0.1:8000/docs  

### Frontend (manual)

```powershell
cd frontend
npm install
npm run dev
```

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check + production build |
| `npm run lint` | Oxlint |
| `npm run preview` | Preview the production build |

### Backend (manual)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

See [backend/README.md](backend/README.md) for layout and endpoints.

## Project layout

```text
ecu-calibration-studio/
├── frontend/                 # React app
│   └── src/
│       ├── App.tsx           # Shell + connection state
│       ├── types.ts
│       ├── styles/           # tokens, base, shared buttons
│       ├── components/       # TopBar, Sidebar, StatusBar, Panel, icons
│       ├── features/setup/   # Setup page, hero, profile/protocol/poll defs
│       └── features/watchlist/
├── backend/                  # FastAPI + testdata/ (fake ECU fixtures)
│   └── app/
├── scripts/                  # run_server_dev.cmd, run_client_dev.cmd
├── LICENSE
├── CONTRIBUTING.md
└── README.md
```

## Roadmap

1. Profile manager as the first page (create / select ECU profiles)
2. Persist profiles (JSON) with transport settings owned by each profile
3. Live Watchlist with fake then real signal stream
4. ~~Land FastAPI routes (session → measurements → A2L → DAQ)~~
5. ~~Wire frontend Connect + Watchlist to the API~~
6. Real XCP connector + A2L parse

## Contributing

We are not taking public PRs yet — work currently lands on `main` while the prototype settles. See [CONTRIBUTING.md](CONTRIBUTING.md) for status, local setup, and what will change when we open up.

## License

See [LICENSE](LICENSE).
