# DEAD LIVES // D.D.L.S. (`dead_lives`)

Local PS1 / *Resident Evil 2 Remake*-inspired third-person 3D clinical-trial forensics game built with Python and WebGL.

Step into Day 01 as rotational intern **Keon Lennedy** descending floor by floor beneath **Precinct 04** to investigate a compromised Phase II clinical trial, operate physical data-hygiene mechanisms, rescue surviving trial participants, and repair live Python & Jupyter analyses against deterministic synthetic clinical-trial data (`data/raw/`).

Runs **100% locally offline** on macOS, Linux, and Windows with zero cloud API keys, zero external bundlers, and sub-10 ms AST-sandboxed Python evaluation.

---

## Quickstart

```bash
uv sync
uv run game
```

Run the automated backend & clinical-data contract self-test across all playable episodes:

```bash
uv run game --self-test
```

---

## Playable Campaign Floors

| Floor | Episode | Engineering Discipline | Signature Mechanics |
| :--- | :--- | :--- | :--- |
| **B1** | **Precinct 04: Experimental Trial Outbreak** | Problem Framing & Data Grain | Visual clinical triage, `240` patients vs. `938` visit rows radar console, 5-lane task dispatch switchboard |
| **B2** | **Server Deck B2: The Bulkhead Motor** | Reproducible Python Systems | 3-shaft `Lockdrive` gears (`Seed = 42`, Docker container, `uv.lock` vs. rusted `pip freeze`), Mr. X-04 corridor audit |
| **B3** | **Bio-Cistern B3: The Flooded Pipeline** | Data Engineering & Schemas | `mmol/mol -> %` unit converter, 3 cistern drain sluices (`many_to_one` joins & clone vat), atomic Parquet press |
| **B4** | **Deep Lab B4: Clinical Core & Leak Origin** | Biostatistics & Multiplicity | 3-seal 95% CI Forest-Plot projector, `SiteD` baseline & dropout audit, 20-biomarker Bonferroni laser, `DEV-LAPTOP-07` trace |

---

## Controls

| Input | Action |
| :--- | :--- |
| `W A S D` + `Shift` | Move & Sprint |
| `Mouse` | Over-the-Shoulder Camera & Aim |
| `LMB` | Fire Tranquilizer Dart (headshot = 1 dart, detonate cryo canisters, shoot red shear pins) |
| `E` | Interact / Rescue Healthy Trial Participants / Operate Terminals |
| `Q` (or `V`) | Project 3D Floor Wayfinder Path to Active Objective |
| `F` | Tactical Front Kick (stagger hostiles / breach boarded secret archives) |
| `H` | Inject Bio Med-Gel (`+55 HP`) |
| `C` | Open Field Case Files Binder |
| `P` / `Esc` | Pause & Settings Menu |
| `Alt + Enter` / `F11` | Toggle Borderless Fullscreen |

---

## Architecture & Repository Layout

```text
dead_lives/
├── README.md                  # Quickstart, floor guide, controls & architecture
├── AGENTS.md                  # 3D WebGL, UI ergonomics & sandbox invariants
├── pyproject.toml             # Python package & `game` CLI entrypoint (uv)
├── uv.lock                    # Pinned cross-platform lockfile
├── data/raw/                  # Deterministic 100% synthetic Phase II trial CSVs + JSON (seed=42)
├── scripts/generate_data.py   # Standard-library deterministic dataset generator
└── src/ddls_game/
    ├── cli.py                 # `game` localhost launcher & `--self-test` runner
    ├── server.py              # ASGI backend & campaign Memory Card persistence
    ├── sandbox.py             # AST-isolated scientific Python evaluator (<10 ms)
    └── static/                # Pure ES-module Three.js PS1 WebGL engine, levels, shaders & UI
```

## License

MIT – see [LICENSE](LICENSE).
