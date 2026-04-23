import React from 'react';
import Switch from '../../components/Switch.jsx';

export default function OverlaySettings({ cfg, onSet }) {
  return (
    <div className="space-y-8">
      <h3 className="text-2xl font-semibold">Overlay</h3>

      {/* Enable overlay */}
      <div className="flex items-center gap-3">
        <Switch
          label="Enable Overlay"
          checked={!!cfg.overlay_enabled}
          onChange={(v) => onSet('overlay_enabled', v)}
        />
      </div>

      <div className="h-px bg-white/20" />

      {/* Max entries */}
      <div className="flex items-center gap-3">
        <label className="w-48 opacity-80">Max deaths shown</label>
        <input
          type="number" min="1" max="20"
          value={cfg.overlay_max_entries}
          onChange={(e) => onSet('overlay_max_entries', Number(e.target.value))}
          className="w-28 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
      </div>

      <div className="h-px bg-white/20" />

      {/* Time window */}
      <div className="flex items-center gap-3">
        <label className="w-48 opacity-80">Time window (s)</label>
        <input
          type="number" min="10" max="600" step="10"
          value={cfg.overlay_time_window}
          onChange={(e) => onSet('overlay_time_window', Number(e.target.value))}
          className="w-28 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
      </div>

      <div className="h-px bg-white/20" />

      {/* Font size */}
      <div className="flex items-center gap-3">
        <label className="w-48 opacity-80">Font size (pt)</label>
        <input
          type="number" min="8" max="32"
          value={cfg.overlay_font_size}
          onChange={(e) => onSet('overlay_font_size', Number(e.target.value))}
          className="w-28 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
      </div>
    </div>
  );
}
