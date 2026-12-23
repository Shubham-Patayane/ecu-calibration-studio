# Contributing

Thanks for your interest in Calibration Studio.

## Current status

This project is still an early prototype. The UI is evolving quickly, the ECU link is mocked, and the backend is not wired yet.

**We are not accepting external pull requests right now.** Day-to-day work lands straight on `main` while the foundation settles. Once the app is in a more stable shape, we plan to open the repo for public contributions with a normal fork → branch → PR flow.

Until then:

- Feel free to **star** or **watch** the repo if you want to follow along
- **Issues** and discussion are welcome for bugs, ideas, and protocol questions — just know fixes may take time while the core is still moving
- Please do **not** open PRs yet; they will likely go stale against a shifting `main`

We will update this file when the project is ready for outside contributors.

## Local development

If you want to run the UI yourself:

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

See the [README](README.md) for stack and layout notes.

## When we open up (preview)

This section is a heads-up for later — it is **not** active yet.

Expected flow once contributions are welcome:

1. Open an issue first for anything non-trivial
2. Fork the repo and branch from `main` (or `dev`, if we introduce that)
3. Keep changes focused — one concern per PR
4. Use commit messages like `feat: …`, `fix: …`, `refactor: …`, or `chore: …`
5. Run `npm run lint` and `npm run build` in `frontend/` before opening the PR

Theme colours live in `frontend/src/styles/tokens.css`. Shared base styles and buttons are in `base.css` / `buttons.css`. Component styles stay next to their components.

## License

By contributing later, you agree that your contributions are licensed under the same [GNU AGPL v3](LICENSE) as the rest of the project.
