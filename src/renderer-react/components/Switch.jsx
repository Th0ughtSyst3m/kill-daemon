import React from 'react';

export default function Switch({ label, checked, onChange }) {
  return (
    <label className="inline-flex items-center gap-3 select-none cursor-pointer">
      <span className="text-sm opacity-90">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition ${checked ? 'bg-emerald-600' : 'bg-zinc-700'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : ''}`}
        />
      </button>
    </label>
  );
}
