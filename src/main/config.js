const Store = require('electron-store')

const store = new Store({
  name: 'killdaemonsc',
  defaults: {
    log_path: '',
    overlay_enabled: true,
    overlay_max_entries: 5,
    overlay_time_window: 180,
    overlay_font_size: 12,
    autostart: true,

    // parsed from Game.log, or editable in Settings
    player_handle: '',

    // New split: NPC vs Environment
    // NPCs are denoted by prefixes such as PU_ (can add more as discovered)
    npc_prefixes: [
      'PU_',
    ],
    // Environment / hazard / system actors (expandable)
    env_prefixes: [
      'AIModule_',
      'CaveKillVolume',
      'Kopion_',
      'Hazard_Pit',
      'MissionEntitiyStreamable_',
      'unknown',
      'ARGO_',
      'vlk_',
      'RN_',
    ],
  },
})

module.exports = {
  get: (k) => store.get(k),
  set: (k, v) => store.set(k, v),
  all: () => store.store,
}
