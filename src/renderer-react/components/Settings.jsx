import React from 'react';
import Card from './Card.jsx';
import Button from './Button.jsx';

export default function Settings({ cfg, onPickPath, onChangeNum }) {
  return (
    <Card className="p-4">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-3">Settings</h2>
          <div className="flex items-center gap-3">
            <div className="w-24 opacity-80">Game.log</div>
            <div className="flex-1 bg-zinc-800/80 border border-zinc-700 rounded-xl px-3 py-2 font-mono text-sm overflow-auto">
              {cfg.log_path || ''}
            </div>
            <Button onClick={onPickPath}>Change</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <label className="w-40 opacity-80">Max entries</label>
            <input
              type="number" min="1" max="20"
              value={cfg.overlay_max_entries}
              onChange={e => onChangeNum('overlay_max_entries', Number(e.target.value))}
              className="w-28 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="w-40 opacity-80">Time window (s)</label>
            <input
              type="number" min="10" max="600" step="10"
              value={cfg.overlay_time_window}
              onChange={e => onChangeNum('overlay_time_window', Number(e.target.value))}
              className="w-28 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="w-40 opacity-80">Font size (overlay)</label>
            <input
              type="number" min="8" max="32"
              value={cfg.overlay_font_size}
              onChange={e => onChangeNum('overlay_font_size', Number(e.target.value))}
              className="w-28 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
