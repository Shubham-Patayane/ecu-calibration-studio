# <img src="assets/logo.svg" alt="" height="32" align="top" /> Calibration Studio

Desktop-style web UI for ECU calibration and measurement over protocols such as XCP-on-CAN.

> Early prototype. Session and live signals are **mocked** in the FastAPI backend (`backend/testdata/`) — not a real ECU or A2L/XCP link yet.

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19 + TypeScript + Vite |
| Styling | Per-component CSS + shared design tokens |
| Backend | Python / FastAPI (mock session + DAQ; real XCP/A2L next) |

## Current features

- **Top bar** — brand, live profile / protocol / link chips, Connect / Disconnect
- **Sidebar** — Setup and Watchlist; minimise to an icon rail, hover ~2 s to peek, pin to keep open (choice remembered)
- **Setup** — vertical guided flow (profile → transport → session) with progress hero; create / import / clear profiles; poll interval for DAQ
- **Watchlist** — live signal table from the DAQ WebSocket while a session is open
- **Status bar** — connection state, profile, interface, bitrate, session timer
- **API link** — Connect / Disconnect call FastAPI; Vite proxies `/api` and `/ws` to `:8000`

Protocol options in the UI: **XCP**, **CCP**, **UDS**, **J1939** on **CAN**.  
ECU profiles are saved and imported as JSON files on disk.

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
| `scripts\run_client_dev.cmd` | `npm install` if needed, starts Vite (proxies `/api` + `/ws`) |

- UI: http://localhost:5173  
- API docs: http://127.0.0.1:8000/docs  
- Health: http://127.0.0.1:8000/health  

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
├── frontend/                      # React app
│   └── src/
│       ├── api/                   # HTTP + DAQ WebSocket client
│       ├── App.tsx                # Shell + session / poll state
│       ├── types.ts
│       ├── styles/                # tokens, base, shared buttons
│       ├── components/            # TopBar, Sidebar, StatusBar, Panel, icons
│       ├── features/setup/        # Setup page, hero, profiles, poll rates
│       └── features/watchlist/    # Live signal table
├── backend/                       # FastAPI service
│   ├── app/                       # routes + services
│   └── testdata/                  # fake measurement catalogue + simulator
├── scripts/                       # run_server_dev.cmd, run_client_dev.cmd
├── assets/                        # README logo
├── LICENSE
├── CONTRIBUTING.md
└── README.md
```

## Roadmap

1. ~~Profile manager (create / select ECU profiles)~~
2. ~~Persist profiles as JSON with per-profile transport settings~~
3. ~~Live Watchlist with mocked DAQ stream~~
4. ~~FastAPI routes (session → measurements → A2L stub → DAQ)~~
5. ~~Wire frontend Connect + Watchlist to the API~~
6. Real XCP connector + A2L parse
7. Calibration / HEX workspace flows

## Contributing

We are not taking public PRs yet — work currently lands on `main` while the prototype settles. See [CONTRIBUTING.md](CONTRIBUTING.md) for status, local setup, and what will change when we open up.

## License

See [LICENSE](LICENSE).
