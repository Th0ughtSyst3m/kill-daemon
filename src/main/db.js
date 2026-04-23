// SQLite (better-sqlite3) DB for Windows runtime
// Stores only raw data parsed from Game.log (no derived fields)

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const os = require('os');
const config = require('./config');

function ensureDir(dir) {
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  return dir;
}

function defaultDbPath() {
  const appData =
    process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  const dir = ensureDir(path.join(appData, 'KillDaemonSC'));
  return path.join(dir, 'deaths.db');
}

const DB_PATH = config.get('db_path') || defaultDbPath();

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS deaths (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp REAL,
    victim TEXT,
    killer TEXT,
    weapon TEXT,
    damage_type TEXT,
    zone TEXT
  );
`);

const insertStmt = db.prepare(
  `INSERT INTO deaths(timestamp,victim,killer,weapon,damage_type,zone)
   VALUES (?,?,?,?,?,?)`
);

const recentStmt = db.prepare(
  `SELECT timestamp,victim,killer,weapon,damage_type,zone
     FROM deaths
    ORDER BY timestamp DESC
    LIMIT ?`
);

function insertDeath(rec) {
  insertStmt.run(
    rec.timestamp ?? Math.floor(Date.now() / 1000),
    rec.victim ?? 'unknown',
    rec.killer ?? 'unknown',
    rec.weapon ?? 'unknown',
    rec.damage_type ?? 'unknown',
    rec.zone ?? 'unknown'
  );
}

// Legacy helper kept for overlay/server callers
function recentDeaths({ limit = 20 } = {}) {
  const rows = recentStmt.all(limit);
  return rows.map((r) => ({
    timestamp: r.timestamp,
    victim: r.victim,
    killer: r.killer,
    weapon: r.weapon,
    damage: r.damage_type,
    zone: r.zone,
  }));
}

// Raw, last N seconds — returns raw rows (no PvP/NPC derivation here)
function recentDeathsSince({ seconds = 180, limit = 5 } = {}) {
  const cutoff = Math.floor(Date.now() / 1000) - Number(seconds || 0);
  const stmt = db.prepare(
    `SELECT timestamp,victim,killer,weapon,damage_type,zone
       FROM deaths
      WHERE timestamp >= ?
      ORDER BY timestamp DESC
      LIMIT ?`
  );
  return stmt.all(cutoff, limit);
}

/**
 * NEW: SQL-level filtered query (ALWAYS limit up to 100 matching rows).
 * filters = {
 *   pvpKills, pvpDeaths, npcKills, npcDeaths, pveDeaths, suicides  // booleans
 * }
 *
 * Definitions (with player_handle H, npc_prefixes N*, env_prefixes E*):
 *  - PvP Kill:   killer==H AND victim != H AND victim !startsWith any(N* ∪ E*)
 *  - PvP Death:  victim==H AND killer != H AND killer !startsWith any(N* ∪ E*)
 *  - NPC Kills:  killer==H AND victim startsWith any(N*)
 *  - NPC Deaths: victim==H AND killer startsWith any(N*)
 *  - PvE Deaths: victim==H AND killer startsWith any(E*)
 *  - Suicides:   victim==H AND killer==H
 */
function queryByFilters({ filters = {} } = {}, cfg = config) {
  const handle = (cfg?.get('player_handle') || '').trim();
  const N = (cfg?.get('npc_prefixes') || []).map(String).filter(Boolean);  // NPC
  const E = (cfg?.get('env_prefixes') || []).map(String).filter(Boolean);  // Environment
  const NE = [...N, ...E];

  const wantAny =
    filters.pvpKills || filters.pvpDeaths ||
    filters.npcKills || filters.npcDeaths ||
    filters.pveDeaths || filters.suicides;

  if (!wantAny) return [];
  if (!handle)  return []; // we can’t classify kills/deaths without a handle

  // Helpers to build LIKE chains safely
  const likeChain = (col, prefixes) => {
    if (!prefixes.length) return { clause: '(1=0)', args: [] }; // false
    const parts = prefixes.map(() => `${col} LIKE ?`).join(' OR ');
    const args = prefixes.map(p => `${p}%`);
    return { clause: `(${parts})`, args };
  };
  const notLikeChain = (col, prefixes) => {
    if (!prefixes.length) return { clause: '(1=1)', args: [] }; // true
    const parts = prefixes.map(() => `${col} LIKE ?`).join(' OR ');
    const args = prefixes.map(p => `${p}%`);
    return { clause: `(NOT (${parts}))`, args };
  };

  const catClauses = [];
  const sqlArgs = [];

  // PvP Kills
  if (filters.pvpKills) {
    const notNEVictim = notLikeChain('victim', NE);
    catClauses.push(`(killer = ? AND victim <> ? AND ${notNEVictim.clause})`);
    sqlArgs.push(handle, handle, ...notNEVictim.args);
  }

  // PvP Deaths (exclude suicides)
  if (filters.pvpDeaths) {
    const notNEKiller = notLikeChain('killer', NE);
    catClauses.push(`(victim = ? AND killer <> ? AND ${notNEKiller.clause})`);
    sqlArgs.push(handle, handle, ...notNEKiller.args);
  }

  // NPC Kills
  if (filters.npcKills) {
    const nv = likeChain('victim', N);
    catClauses.push(`(killer = ? AND ${nv.clause})`);
    sqlArgs.push(handle, ...nv.args);
  }

  // NPC Deaths
  if (filters.npcDeaths) {
    const nk = likeChain('killer', N);
    catClauses.push(`(victim = ? AND ${nk.clause})`);
    sqlArgs.push(handle, ...nk.args);
  }

  // PvE Deaths
  if (filters.pveDeaths) {
    const ek = likeChain('killer', E);
    catClauses.push(`(victim = ? AND ${ek.clause})`);
    sqlArgs.push(handle, ...ek.args);
  }

  // Suicides
  if (filters.suicides) {
    catClauses.push(`(victim = ? AND killer = ?)`);
    sqlArgs.push(handle, handle);
  }

  if (!catClauses.length) return [];

  const sql = `
    SELECT timestamp, victim, killer, weapon, damage_type, zone
      FROM deaths
     WHERE ${catClauses.map(c => `(${c})`).join(' OR ')}
     ORDER BY timestamp DESC
     LIMIT 100
  `;

  const stmt = db.prepare(sql);
  const rows = stmt.all(...sqlArgs);

  return rows.map((r) => ({
    timestamp: r.timestamp,
    victim: r.victim,
    killer: r.killer,
    weapon: r.weapon,
    damage: r.damage_type,
    zone: r.zone,
  }));
}

module.exports = {
  insertDeath,
  recentDeaths,
  recentDeathsSince,
  queryByFilters, // now SQL-driven with LIMIT 100
  dbPath: DB_PATH,
};
