# Test data (not real ECU)

Everything in this folder is **fake** — for UI/API development only.

| File | What it is |
|------|------------|
| `measurements.json` | Mock MEASUREMENT catalogue (names, units, fake addresses) |
| `simulator.py` | Fake live values (sine wobble) — **not** XCP DAQ |
| `profiles/bench-ecu.json` | Example profile payload for manual API tests |

When a real A2L + XCP connector lands, services stop reading from here and this folder stays as fixtures / demos only.
