# Copilot instructions for KillDaemonSC (sc-overlay-electron)

Purpose: give an AI coding agent the key knowledge to be productive quickly in this Electron + Vite + React project.

- Project layout & big picture
  - Electron main process: `src/main/main.js` (app lifecycle, tray, IPC). Read this first to understand app flow.
  - Background services: `src/main/logMonitor.js` (tails Game.log and inserts into DB) and `src/main/overlayServer.js` (express server serving `/overlay` static files and `/api/deaths`).
  - Persistence: `src/main/db.js` (better-sqlite3 DB; exposes `insertDeath`, `recentDeathsSince`, `queryByFilters`) and `src/main/config.js` (electron-store for runtime settings).
  - Renderer: `src/renderer-react/` (React + Vite). Dev server is at `http://localhost:5173` and main window loads that in dev; build output is in `build/renderer/` for production.
  - Overlay: static files in `src/overlay/` (overlay.html, overlay.js, overlay.css) are served by the internal overlay server at port 17800 and loaded into a transparent always-on-top BrowserWindow on Windows.

- Key workflows and commands
  - Dev: `npm run dev` — runs `electron-builder install-app-deps`, starts `vite`, waits on `http://localhost:5173`, then launches Electron. Use this to iterate on renderer and main together.
  - Build renderer only: `npm run build:renderer` (Vite build -> `build/renderer`).
  - Full build: `npm run build` (renderer build + `electron-builder`). For Windows: `npm run build:win`.
  - Rebuild native app deps: `npm run rebuild` or `postinstall` runs `electron-builder install-app-deps` (important when `better-sqlite3` or `active-win` are optional deps).

- Platform-specific notes
  - Overlay is Windows-only (main.js checks `process.platform==='win32'`). Most overlay code paths and `better-sqlite3` are intended for Windows builds. Guard changes with platform checks where appropriate.
  - Optional native deps: `better-sqlite3` (DB) and `active-win` (detect active window). Accept that in dev on non-Windows these may be absent; code dynamically imports `active-win`.

- IPC & Integration points
  - IPC channels used by renderers: `cfg:get`, `cfg:set`, `db:recent`, `db:query`, `dlg:pickLog`, `overlay:show`, `app:autostart`, `win:minimize`, `win:close`. See `src/main/main.js` for handlers.
  - Overlay server endpoints: `/api/deaths` (JSON, calls `db.recentDeathsSince`), static assets under `/overlay` map to `src/overlay/`.
  - DB query contract: `queryByFilters(filters, cfg)` — uses `player_handle`, `npc_prefixes`, and `env_prefixes` from config to classify rows. Keep LIMIT 100 enforced by SQL; follow patterns in `src/main/db.js` when extending queries.

- Conventions & patterns to follow
  - Minimize changes to IPC channel names and JSON shapes — both overlay and renderer expect specific fields (timestamp, victim, killer, weapon, damage/ damage_type, zone).
  - Config values live in `electron-store` (`src/main/config.js`). Use `config.get('key')`/`config.set('key', val')` and call `broadcastConfig()` or trigger IPC responses when mutating to keep windows in sync.
  - Tailing logic (logMonitor): be conservative with regexes and never assume line endings — mimic existing `deathRe` and handle rotations by checking file size.

- Tests & quick verifications
  - There are no automated tests. Quick local checks:
    - Run `npm run dev`, open the main window, use Settings to point `log_path` to a test file, and append lines matching `<Actor Death>` to verify DB insertions.
    - For overlay testing, ensure on Windows the overlay server is running on port 17800 and open `http://localhost:17800/overlay/overlay.html` in a browser.

- Files to inspect when making changes
  - `src/main/main.js` — orchestration and IPC.
  - `src/main/logMonitor.js` — parsing rules for Game.log (regex `deathRe`, `handleRes`). Update carefully.
  - `src/main/db.js` — SQL queries and schema; `queryByFilters` contains complex classification logic.
  - `src/overlay/*` — static overlay UI; changes here affect the always-on-top overlay.
  - `src/renderer-react/*` — main app UI; dev server is Vite.

- When in doubt
  - Run the app in dev (`npm run dev`) and observe console logs from both Vite and Electron. Use `ipcMain` handlers in `main.js` as the source of truth for allowed IPC channels. Prefer reading real runtime behavior over assumptions.

If any of the above sections are unclear or you want me to expand (examples, common PR patterns, or automated checks), tell me what to add and I will iterate.
