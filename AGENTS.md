# AGENTS.md (`dead_lives`)

Standalone repository for **`DEAD LIVES // D.D.L.S.`**, a local PS1 / *Resident Evil 2 Remake*-inspired 3D WebGL + Python clinical-trial forensics game.

## Engineering & Design Invariants

- **Zero Z-Fighting & 100% PS1 Shader Parity:** All opaque world geometry must route through `applyPS1Material` (`uSnap = 360.0`) without coplanar overlapping box faces (`0` Z-fight pairs) and prewarm lights/textures at load time (`0` runtime shader recompilations).
- **13-Inch Laptop Ergonomics (`1280×720`+):** All VS Code Jupyter notebooks (`width: min(1360px, 94vw)`) and side-docked macOS terminals (`width: min(620px, 53vw)`) must render cleanly on `1280×720` screens with single-line commands (`white-space: pre` on `.term-viz-pre`, zero mid-expression wrapping).
- **Grounded Clinical Pedagogy:** All tasks execute live against `data/raw/` (`seed=42`, strictly read-only). Keep narrative and prompts free of unexplained acronyms or opaque drug ciphers (`Treatment` / `Drug` vs. `Placebo`), and use physiological/generalized data rules (e.g., `alt < 0`) rather than brittle magic-number hardcodes.
- **Verification:** Always run `node --check` across `src/ddls_game/static/js/*.js` and `uv run game --self-test` after modifying game logic.
