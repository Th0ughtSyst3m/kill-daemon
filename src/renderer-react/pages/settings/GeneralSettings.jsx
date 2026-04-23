import React, { useState } from 'react';
import Button from '../../components/Button.jsx';
import Switch from '../../components/Switch.jsx';

export default function GeneralSettings({ cfg, onPickPath, onSet, onSetAutostart }) {
  const [handle, setHandle] = useState(cfg.player_handle || '');

  // NPC prefixes (e.g., "PU_")
  const [npcPrefixesText, setNpcPrefixesText] = useState(
    Array.isArray(cfg.npc_prefixes) ? cfg.npc_prefixes.join('\n') : ''
  );

  // Environmental / hazard / system prefixes (e.g., "CaveKillVolume", "Kopion_")
  const [envPrefixesText, setEnvPrefixesText] = useState(
    Array.isArray(cfg.env_prefixes) ? cfg.env_prefixes.join('\n') : ''
  );

  const saveNpcPrefixes = async () => {
    const list = npcPrefixesText
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean);
    await onSet('npc_prefixes', list);
  };

  const saveEnvPrefixes = async () => {
    const list = envPrefixesText
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean);
    await onSet('env_prefixes', list);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">General</h2>

      {/* Game.log path */}
      <div className="space-y-2">
        <div className="text-lg font-semibold">Game.log Path</div>
        <div className="text-sm opacity-80">
          This should point to your active Star Citizen environment’s Game.log
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 truncate bg-zinc-900/60 border border-zinc-800 rounded-xl px-2 py-2 font-mono text-xs">
            {cfg.log_path || ''}
          </div>
          <Button
            variant="ghost"
            onClick={async () => {
              const p = await onPickPath();
              if (p) await onSet('log_path', p);
            }}
          >
            Change
          </Button>
        </div>
      </div>

      <div className="h-px bg-white/20 my-6" />

      {/* Player handle */}
      <div className="space-y-2">
        <div className="text-lg font-semibold">Player Handle</div>
        <div className="text-sm opacity-80">
          Auto-detected from login lines. You can override it here.
        </div>
        <input
          className="w-full rounded-lg bg-zinc-900/60 border border-zinc-800 px-3 py-2 outline-none"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          onBlur={() => onSet('player_handle', handle.trim())}
          placeholder="e.g., Th0ughtSyst3m"
        />
      </div>

      <div className="h-px bg-white/20 my-6" />

      {/* NPC prefixes */}
      <div className="space-y-2">
        <div className="text-lg font-semibold">NPC Prefixes</div>
        <div className="text-sm opacity-80">
          One per line. Any name starting with one of these will be treated as an NPC.
          Used by filters such as <span className="font-mono">NPC Kills</span> and
          <span className="font-mono"> NPC Deaths</span>. (Example: <span className="font-mono">PU_</span>)
        </div>
        <textarea
          className="w-full min-h-[140px] rounded-lg bg-zinc-900/60 border border-zinc-800 px-3 py-2 outline-none font-mono text-xs"
          value={npcPrefixesText}
          onChange={(e) => setNpcPrefixesText(e.target.value)}
          onBlur={saveNpcPrefixes}
          placeholder={`PU_`}
        />
        <div className="flex gap-2">
          <Button variant="ghost" onClick={saveNpcPrefixes}>Save NPC Prefixes</Button>
          <Button
            variant="ghost"
            onClick={() => {
              setNpcPrefixesText('');
              onSet('npc_prefixes', []);
            }}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="h-px bg-white/20 my-6" />

      {/* Environmental prefixes */}
      <div className="space-y-2">
        <div className="text-lg font-semibold">Environmental Prefixes</div>
        <div className="text-sm opacity-80">
          One per line. Names starting with these are treated as environment/hazard/system
          entities (non-player, non-NPC). Used by filters like{' '}
          <span className="font-mono">PvE Deaths</span>. Examples include{' '}
          <span className="font-mono">CaveKillVolume</span>, <span className="font-mono">Kopion_</span>.
        </div>
        <textarea
          className="w-full min-h-[140px] rounded-lg bg-zinc-900/60 border border-zinc-800 px-3 py-2 outline-none font-mono text-xs"
          value={envPrefixesText}
          onChange={(e) => setEnvPrefixesText(e.target.value)}
          onBlur={saveEnvPrefixes}
          placeholder={`CaveKillVolume\nKopion_\nHazard_Pit\nMissionEntitiyStreamable_\nunknown\nARGO_\nvlk_`}
        />
        <div className="flex gap-2">
          <Button variant="ghost" onClick={saveEnvPrefixes}>Save Environmental Prefixes</Button>
          <Button
            variant="ghost"
            onClick={() => {
              setEnvPrefixesText('');
              onSet('env_prefixes', []);
            }}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="h-px bg-white/20 my-6" />

      {/* Autostart */}
      <div className="space-y-2">
        <div className="text-lg font-semibold">Autostart</div>
        <div className="flex items-center gap-3">
          <Switch
            label="Start with OS"
            checked={!!cfg.autostart}
            onChange={async (v) => {
              await onSetAutostart(v);
            }}
          />
        </div>
      </div>
    </div>
  );
}
