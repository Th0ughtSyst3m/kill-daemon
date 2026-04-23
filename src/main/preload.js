const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  // config
  getConfig: () => ipcRenderer.invoke('cfg:get'),
  setConfig: (k, v) => ipcRenderer.invoke('cfg:set', k, v),

  // live config updates from main (tray, other windows, etc.)
  onConfigChanged: (cb) => {
    const handler = (_evt, newCfg) => cb(newCfg);
    ipcRenderer.on('cfg:changed', handler);
    // optional: return unsubscribe
    return () => ipcRenderer.off('cfg:changed', handler);
  },

  // dialogs
  pickLogPath: () => ipcRenderer.invoke('dlg:pickLog'),

  // db
  getDeaths: (opts) => ipcRenderer.invoke('db:recent', opts || {}),
  getRows:   (opts) => ipcRenderer.invoke('db:query', opts || {}),

  // overlay & app
  showOverlay: (show) => ipcRenderer.invoke('overlay:show', !!show),
  setAutostart: (v) => ipcRenderer.invoke('app:autostart', !!v),

  // window controls
  minimizeWindow: () => ipcRenderer.invoke('win:minimize'),
  closeWindow: () => ipcRenderer.invoke('win:close'),
})
