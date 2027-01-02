<div align="center">
  <img src="assets/ddls-logo.jpg" alt="Data-Driven Life Sciences" width="96" />
  <h1>DeaD LiveS // D.D.L.S.</h1>
  <p>
    <strong>D</strong>ea<strong>D</strong> <strong>L</strong>ive<strong>S</strong> &ndash; an anagram-style letter-play on <strong>D</strong>ata-<strong>D</strong>riven <strong>L</strong>ife <strong>S</strong>ciences (<strong>D.D.L.S.</strong>).
  </p>
</div>

**DeaD LiveS** is the optional, purely recreational companion game of the **Data-Driven Life Sciences** initiative. Explore a retro PS1 / *Resident Evil 2*-inspired clinical-trial outbreak across 7 underground floors, rescue trial participants, and fix broken Python notebooks and CLI checks – 100% locally in your browser (offline, no accounts, no API keys).

| 3D Facility Exploration | In-Game Python & CLI Tasks |
| :---: | :---: |
| ![3D Gameplay](assets/screenshot-gameplay.png) | ![In-Game VS Code Notebook](assets/screenshot-ide.png) |

---

## Quickstart

### 1. Install `uv` (Recommended)

[`uv`](https://docs.astral.sh/uv/) manages the Python version and virtual environment automatically. Install it via your OS package manager so it stays tracked and easy to update or remove:

| OS | Command |
| :--- | :--- |
| **macOS** *(Homebrew)* | `brew install uv` |
| **Windows** *(WinGet)* | `winget install --id=astral-sh.uv -e` |
| **Linux** *(Fedora / Arch)* | `sudo dnf install uv` · `sudo pacman -S uv` |
| **Linux** *(Ubuntu / Debian)* | `sudo apt install pipx && pipx install uv` |

*(Alternatives: `scoop install main/uv` on Windows; `brew install uv` on Linuxbrew.)*

### 2. Clone the Repository

```bash
git clone https://github.com/ddls-labs/dead_lives.git
cd dead_lives
```

### 3. Sync & Launch

**macOS / Linux:**

```bash
uv sync && .venv/bin/game
```

**Windows (PowerShell):**

```powershell
uv sync; .\.venv\Scripts\game.exe
```

> **IDE Auto-Activation Tip:** After running `uv sync` once, if your IDE (VS Code, Cursor, PyCharm) auto-activates `.venv` in its integrated terminal, just run:
> ```bash
> game
> ```

Running `game` starts a local server (`http://127.0.0.1:8420`) and opens the game automatically in a browser window. Press `Ctrl+C` in the terminal anytime to stop the server.

---

## Controls

| Input | Action |
| :--- | :--- |
| `W A S D` + `Shift` | Move & Sprint |
| `Mouse` + `RMB` | Look around; hold `RMB` for precision aim & laser sight |
| `LMB` | Fire tranquilizer dart (tranquilize hostiles & detonate cryo barrels) |
| `E` | Interact, operate consoles, rescue trial participants |
| `Q` | Project 3D floor path to current objective |
| `F` / `H` | Front kick (stagger hostiles & breach secret walls) / Use Med-Gel |
| `C` / `P` (`Esc`) | Case Files binder / Pause & episode select |

## License

MIT – see [LICENSE](LICENSE).
