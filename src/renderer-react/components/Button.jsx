import React from 'react';
import { motion } from 'framer-motion';
import { pop } from '../motion/presets';

const variants = {
  default: 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white',
  danger: 'bg-red-700 hover:bg-red-600 text-white',
  ghost: 'bg-transparent hover:bg-zinc-800/40 border border-zinc-700 text-white',
  hidden: 'bg-transparent hover:bg-zinc-700 text-white'
};

export default function Button({ variant = 'default', className = '', children, shiny = true, ...props }) {
  return (
    <motion.button
      {...pop}
      className={`group relative inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-medium shadow-sm transition ${variants[variant] || variants.default} ${className}`}
      {...props}
    >
      {children}
      {/* {shiny && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
          <span
            className="absolute -inset-y-2 -left-1/2 w-1/2 skew-x-[-20deg]
                       bg-gradient-to-r from-transparent via-white/25 to-transparent
                       opacity-0 group-hover:opacity-100
                       animate-shine"
          />
        </span>
      )} */}
    </motion.button>
  );
}
