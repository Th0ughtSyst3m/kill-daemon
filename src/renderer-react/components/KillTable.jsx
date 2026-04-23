import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

function timeAgoFromUnix(tsSec) {
  if (!tsSec) return '';
  const now = Date.now();
  const then = tsSec * 1000;
  const diffMs = Math.max(0, now - then);
  const s = Math.floor(diffMs / 1000);
  if (s < 5) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  const y = Math.floor(d / 365);
  return `${y}y ago`;
}

function FullDateTitle({ ts }) {
  const dt = ts ? new Date(ts * 1000) : null;
  return dt ? dt.toLocaleString() : '';
}

function Cell({ children, className = '' }) {
  return <div className={`px-2 py-1 truncate ${className}`}>{children}</div>;
}

/**
 * TooltipCell
 * - Shows truncated cell text
 * - If text overflows, reveals a tooltip with the full value on hover
 */
function TooltipCell({ text, className = '', colorClass = '' }) {
  const ref = useRef(null);
  const [overflows, setOverflows] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      // The inner span actually carries the text
      const inner = el.querySelector('.tc-inner');
      if (inner) {
        setOverflows(inner.scrollWidth > inner.clientWidth + 1);
      } else {
        setOverflows(el.scrollWidth > el.clientWidth + 1);
      }
    };
    check();
    // re-check on resize
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  return (
    <div
      ref={ref}
      className={`relative px-2 py-1 truncate ${className}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={overflows ? text : undefined}
    >
      <span className={`tc-inner block truncate ${colorClass}`}>{text}</span>

      {/* Tooltip */}
      {overflows && hover && (
        <div
          className="absolute left-2 right-2 -top-1 translate-y-[-100%] z-20 px-2 py-1 rounded-md
                     bg-black/90 border border-white/10 shadow-xl
                     text-[11px] leading-snug text-zinc-100 pointer-events-none"
        >
          {text}
        </div>
      )}
    </div>
  );
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } }
};

const row = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }
};

export default function KillTable({ rows = [] }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="min-w-[720px]"
    >
      {/* Header (sticky within scroll container) */}
      <div className="grid grid-cols-6 gap-2 px-2 py-2 bg-zinc-900/70 backdrop-blur sticky top-0 z-10 border-b border-zinc-800">
        <Cell className="font-semibold">Time</Cell>
        <Cell className="font-semibold">Victim</Cell>
        <Cell className="font-semibold">Killer</Cell>
        <Cell className="font-semibold">Weapon</Cell>
        <Cell className="font-semibold">Damage</Cell>
        <Cell className="font-semibold">Zone</Cell>
      </div>

      {/* Body */}
      <div>
        {rows.map((r, i) => {
          const ts = r.timestamp || 0;
          const ago = timeAgoFromUnix(ts);
          const fullTitle = FullDateTitle({ ts });

          return (
            <motion.div
              key={`${r.timestamp}-${r.victim}-${r.killer}-${i}`}
              variants={row}
              className="grid grid-cols-6 gap-2 px-2 py-2 border-b border-zinc-800/50 hover:bg-zinc-900/40"
            >
              {/* Time: "time ago" with title full date */}
              <Cell className="text-zinc-300" >
                <span title={fullTitle}>{ago}</span>
              </Cell>

              {/* Text cells with overflow-aware tooltip */}
              <TooltipCell text={r.victim} className="" colorClass="text-red-400" />
              <TooltipCell text={r.killer} className="" colorClass="text-emerald-400" />
              <TooltipCell text={r.weapon} className="" colorClass="text-zinc-200" />
              <TooltipCell text={r.damage} className="" colorClass="text-zinc-200" />
              <TooltipCell text={r.zone}   className="" colorClass="text-zinc-200" />
            </motion.div>
          );
        })}
        {rows.length === 0 && (
          <div className="px-3 py-6 text-sm opacity-70">No events yet.</div>
        )}
      </div>
    </motion.div>
  );
}
