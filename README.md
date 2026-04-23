# Kill Daemon SC

A Star Citizen companion app that monitors your game log in real-time and displays tracked events in a sleek Electron overlay. Built with Electron, React, Vite, and Tailwind CSS.

---

## Features

- Real-time Game.log monitoring via file watching
- SQLite storage for persistent event history
- Filterable event table (PvP kills/deaths, NPC kills/deaths, PvE deaths, suicides)
- In-game transparent overlay (always-on-top, auto-hides when SC is not focused)
- System tray integration with autostart support
- Configurable NPC/environment prefix lists for accurate kill classification
- Auto-detects your player handle from the game log

---

## Screenshots

> Add screenshots here once the UI is updated.

---

## Requirements

- [Node.js](https://nodejs.org/) v20+
- Windows 10/11 (the overlay is Windows-only due to always-on-top + transparency)
- Star Citizen installed

---

## Development Setup

```bash
# 1. Install dependencies (also compiles native modules like better-sqlite3)
npm install

# 2. Start in development mode (Vite dev server + Electron)
npm run dev
```

> `npm run dev` starts the Vite dev server on port 5173, then launches Electron once it's ready. Hot-reload works for the React renderer. Changes to main-process files (`src/main/`) require a full restart.

---

## Building

```bash
# Build the React renderer + package the Electron app (Windows installer)
npm run build:win
```

Output goes to `release/`. This produces:
- `KillDaemonSC Setup.exe` — NSIS installer
- `win-unpacked/` — portable build

> The first build will take a while as `electron-builder` downloads Electron binaries and compiles native modules. Subsequent builds are faster.

**What happens under the hood:**
1. `vite build` compiles the React renderer to `build/renderer/`
2. `electron-builder -w` packages everything (main process, overlay, renderer) into an NSIS installer

---

## Project Structure

```
src/
├── main/
│   ├── main.js          # Electron main process — windows, tray, IPC
│   ├── logMonitor.js    # Game.log file watcher and line parser
│   ├── db.js            # SQLite database (better-sqlite3)
│   ├── config.js        # Persistent config (electron-store)
│   ├── overlayServer.js # Express HTTP server for the overlay
│   ├── preload.js       # Context bridge — exposes IPC to renderer
│   └── assets/
│       ├── tray.ico     # System tray icon
│       └── global.ini   # Star Citizen keybind reference (unused by code)
├── overlay/
│   ├── overlay.html     # In-game overlay DOM
│   ├── overlay.js       # Polls /api/deaths every 500ms, renders list
│   └── overlay.css      # Fixed-position transparent overlay styles
└── renderer-react/
    ├── App.jsx           # Root component — routing, config, data polling
    ├── pages/
    │   ├── Home.jsx      # Kill table + filter toggles
    │   ├── SettingsPage.jsx
    │   └── settings/
    │       ├── GeneralSettings.jsx   # Log path, handle, prefix config
    │       └── OverlaySettings.jsx   # Overlay appearance settings
    └── components/
        ├── KillTable.jsx  # Animated data grid with tooltips
        ├── Button.jsx
        ├── Card.jsx
        └── Switch.jsx
```

---

## How It Works

1. **Log monitoring** — `logMonitor.js` polls `Game.log` every 300ms, streaming only new bytes since the last read. It uses a regex to extract kill events and stores them raw in SQLite.

2. **Classification** — Kill type (PvP, NPC, PvE, suicide) is determined at query time by `db.queryByFilters()` using configurable NPC/environment prefix lists matched against killer/victim names.

3. **Overlay** — A second transparent Electron window sits above the game. It fetches `/api/deaths` from a local Express server (port 17800) every 500ms and renders a right-aligned kill list. It auto-hides when Star Citizen is not the active window.

4. **UI** — The main window is a React app (Vite + Tailwind + Framer Motion). It polls for new kills every 2 seconds and lets you filter by kill type.

---

## Configuration

Settings are stored in `%APPDATA%\killdaemonsc\` (managed by electron-store).

| Setting | Description |
|---|---|
| `log_path` | Full path to your `Game.log` file |
| `player_handle` | Your in-game handle (auto-detected from login events) |
| `npc_prefixes` | Name prefixes used to identify NPC kills (e.g. `PU_`) |
| `env_prefixes` | Prefixes for environmental/PvE deaths (e.g. `CaveKillVolume`, `Kopion_`) |
| `overlay_enabled` | Show/hide the in-game overlay |
| `overlay_max_entries` | Max events shown in the overlay (1–20) |
| `overlay_time_window` | How many seconds back the overlay looks (10–600) |
| `overlay_font_size` | Overlay font size in pt (8–32) |
| `autostart` | Launch with Windows |

---

## Finding Your Game.log

Default path:
```
C:\Program Files\Roberts Space Industries\StarCitizen\LIVE\Game.log
```

Use the **Settings → Game.log Path** picker to configure it.

---

## License

MIT
