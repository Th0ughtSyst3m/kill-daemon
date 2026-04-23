import React from 'react';

export default function Card({ className = '', children }) {
  return (
    <div className={`rounded-2xl border border-zinc-800 bg-zinc-900/70 backdrop-blur-sm shadow-soft ${className}`}>
      {children}
    </div>
  );
}
