# Calibration Studio

Desktop-style web UI for ECU calibration and measurement over protocols such as XCP-on-CAN.

> Early UI prototype. Connection is mocked in the browser — no Python backend or real ECU link yet.

## Stack

| Layer | Choice |
|-------|--------|
| UI | React 19 + TypeScript + Vite |
| Styling | CSS modules per component + shared theme |
| Backend (planned) | Python / FastAPI + XCP connector |

## Current features

- **Top bar** — brand, live profile/protocol/link chips, Connect / Disconnect
- **Sidebar** — Setup and Watchlist navigation
- **Setup** — create/import ECU profiles (JSON on disk), transport (protocol, CAN driver/channel), session open/close
- **Status bar** — connection state, profile, interface, bitrate, session timer
- **Watchlist** — placeholder page (live signals next)

Supported protocol options in the UI: **XCP**, **CCP**, **UDS**, **J1939** on **CAN**.

Profiles are saved/imported as JSON files on disk.

## Quick start

```powershell
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check + production build |
| `npm run lint` | Oxlint |
| `npm run preview` | Preview the production build |

## Project layout

```text
ecu-calibration-studio/
├── frontend/                 # React app
│   └── src/
│       ├── App.tsx           # Shell + connection state
│       ├── types.ts
│       ├── styles/           # tokens, base, shared buttons
│       ├── components/       # TopBar, Sidebar, StatusBar, Panel, icons
│       └── features/setup/   # Setup page + profile/protocol defs
├── LICENSE
├── CONTRIBUTING.md
└── README.md
```

## Roadmap (UI)

1. Profile manager as the first page (create / select ECU profiles)
2. Persist profiles (JSON) with transport settings owned by each profile
3. Live Watchlist with fake then real signal stream
4. Wire Connect to a Python FastAPI + XCP backend

## Contributing

We are not taking public PRs yet — work currently lands on `main` while the prototype settles. See [CONTRIBUTING.md](CONTRIBUTING.md) for status, local setup, and what will change when we open up.

## License

See [LICENSE](LICENSE).
