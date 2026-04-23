const {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  Tray,
  Menu,
  nativeImage,
} = require('electron');
const path = require('path');

async function getActiveWinFn() {
  const mod = await import('active-win');
  return mod.default;
}

const config = require('./config');
const db = require('./db');
const { startMonitor } = require('./logMonitor');
const { startOverlayServer } = require('./overlayServer');

let mainWin, overlayWin, tray, trayMenu, stopLog, stopServer, overlayTimer;
let willQuit = false;

const isDev = !app.isPackaged;
const DEV_SERVER_URL = 'http://localhost:5173';

function trayIconForPlatform() {
  if (process.platform === 'darwin') {
    const img = nativeImage.createFromPath(path.join(__dirname, 'assets', 'trayTemplate.png'));
    img.setTemplateImage(true);
    return img;
  }
  return nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.ico'));
}

// --- helpers to keep UI and overlay in sync ---
function broadcastConfig() {
  const all = config.all();
  for (const w of BrowserWindow.getAllWindows()) {
    try { w.webContents.send('cfg:changed', all); } catch {}
  }
}

function updateTrayChecks() {
  if (!trayMenu) return;
  const overlayItem = trayMenu.getMenuItemById('overlay_enabled');
  const autostartItem = trayMenu.getMenuItemById('autostart');
  if (overlayItem) overlayItem.checked = !!config.get('overlay_enabled');
  if (autostartItem) autostartItem.checked = !!config.get('autostart');
  tray?.setContextMenu(trayMenu); // refresh visuals on Windows
}

function setAutostart(enabled) {
  app.setLoginItemSettings({ openAtLogin: !!enabled, args: [] });
  config.set('autostart', !!enabled);
  updateTrayChecks();
  broadcastConfig();
}

/**
 * Ensure overlay is present/visible when enabled.
 * - Recreates window if missing
 * - Starts polling timer if needed
 * - Actively calls showInactive() so it appears immediately
 */
function ensureOverlayStateEnabled() {
  if (process.platform !== 'win32') return;

  // If there’s no server start function in your project, remove this block.
  if (!stopServer) {
    stopServer = startOverlayServer({ db, config });
  }

  if (!overlayWin || overlayWin.isDestroyed()) {
    overlayWin = createOverlayWindow();
  }

  if (!overlayTimer) {
    overlayTimer = setInterval(pollActiveWindowAndToggleOverlay, 1000);
  }

  // Show immediately; polling will continue to manage visibility by active window.
  try { overlayWin.showInactive(); } catch {}
}

async function pollActiveWindowAndToggleOverlay() {
  if (!overlayWin) return;
  if (!config.get('overlay_enabled')) {
    overlayWin.hide();
    return;
  }
  try {
    const activeWin = await getActiveWinFn();
    const info = await activeWin();
    const title = info?.title || '';
    if (/Star Citizen/i.test(title)) overlayWin.showInactive();
    else overlayWin.hide();
  } catch {}
}
// -----------------------------------

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    frame: false,
    transparent: false,
    show: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setHasShadow(true);
  win.on('close', (e) => {
    if (!willQuit) {
      e.preventDefault();
      win.hide();
    }
  });
  if (isDev) win.loadURL(DEV_SERVER_URL);
  else win.loadFile(path.join(__dirname, '../../build/renderer/index.html'));
  return win;
}

function createOverlayWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    frame: false,
    transparent: true,
    resizable: false,
    fullscreen: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadURL('http://localhost:17800/overlay/overlay.html');
  return win;
}

function showMainWindow() {
  if (!mainWin || mainWin.isDestroyed()) mainWin = createMainWindow();
  if (mainWin.isMinimized()) mainWin.restore();
  mainWin.show();
  mainWin.focus();
}
function hideMainWindow() {
  if (mainWin && !mainWin.isDestroyed()) mainWin.hide();
}
function toggleMainWindow() {
  if (!mainWin || mainWin.isDestroyed()) return showMainWindow();
  mainWin.isVisible() && !mainWin.isMinimized() ? hideMainWindow() : showMainWindow();
}

function createTray() {
  tray = new Tray(trayIconForPlatform());
  trayMenu = Menu.buildFromTemplate([
    { label: 'Show / Hide', click: () => toggleMainWindow() },
    {
      id: 'overlay_enabled',
      label: 'Enable Overlay',
      type: 'checkbox',
      checked: !!config.get('overlay_enabled'),
      click: (i) => {
        config.set('overlay_enabled', i.checked);
        if (i.checked) {
          ensureOverlayStateEnabled();
        } else {
          overlayWin?.hide();
        }
        updateTrayChecks();
        broadcastConfig();
      },
    },
    {
      id: 'autostart',
      label: 'Start with OS',
      type: 'checkbox',
      checked: !!config.get('autostart'),
      click: (i) => {
        setAutostart(i.checked); // handles config + sync
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        willQuit = true;
        app.quit();
      },
    },
  ]);
  tray.setToolTip('KillDaemonSC');
  tray.setContextMenu(trayMenu);
  tray.on('click', () => toggleMainWindow());
}

function startEverything() {
  stopLog = startMonitor(config.get('log_path'), db, config);
  if (process.platform === 'win32') {
    stopServer = startOverlayServer({ db, config });
    overlayWin = createOverlayWindow();
    overlayTimer = setInterval(pollActiveWindowAndToggleOverlay, 1000);
  }
}

app.whenReady().then(() => {
  mainWin = createMainWindow();
  createTray();
  setAutostart(!!config.get('autostart')); // normalize on boot + sync
  startEverything();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) mainWin = createMainWindow();
    showMainWindow();
  });
});

app.on('window-all-closed', () => {});
app.on('before-quit', () => {
  willQuit = true;
  if (overlayTimer) { clearInterval(overlayTimer); overlayTimer = null; }
  if (stopLog) stopLog();
  if (stopServer) { stopServer(); stopServer = null; }
});

// IPC
ipcMain.handle('cfg:get', () => config.all());

ipcMain.handle('cfg:set', (e, key, value) => {
  if (key === 'log_path') {
    if (stopLog) stopLog();
    config.set(key, value);
    stopLog = startMonitor(value, db, config);
  } else if (key === 'overlay_enabled') {
    config.set(key, value);
    if (process.platform === 'win32') {
      if (value) {
        ensureOverlayStateEnabled();
      } else {
        overlayWin?.hide();
      }
    }
  } else if (key === 'autostart') {
    // If renderer decides to set autostart, route via helper for OS integration
    setAutostart(!!value);
  } else {
    config.set(key, value);
  }

  updateTrayChecks();
  broadcastConfig();
  return config.all();
});

// Legacy recent (kept for overlay/server use)
ipcMain.handle('db:recent', (e, opts) => db.recentDeaths(opts || {}));

// Filtered query straight from DB
ipcMain.handle('db:query', (e, opts) => db.queryByFilters(opts || {}, config));

ipcMain.handle('dlg:pickLog', async () => {
  const res = await dialog.showOpenDialog(mainWin, {
    title: 'Select Game.log',
    properties: ['openFile'],
    filters: [
      { name: 'Game.log', extensions: ['log'] },
      { name: 'All files', extensions: ['*'] },
    ],
  });
  if (res.canceled || !res.filePaths.length) return null;
  return res.filePaths[0];
});

ipcMain.handle('overlay:show', (e, show) => {
  if (process.platform === 'win32') {
    if (show) ensureOverlayStateEnabled();
    else overlayWin?.hide();
  }
});

ipcMain.handle('app:autostart', (e, enabled) => {
  setAutostart(!!enabled); // updates config, tray, and broadcasts
  return config.get('autostart');
});

ipcMain.handle('win:minimize', (e) => BrowserWindow.fromWebContents(e.sender)?.minimize());
ipcMain.handle('win:close', () => hideMainWindow());
