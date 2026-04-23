import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card.jsx';
import GeneralSettings from './settings/GeneralSettings.jsx';
import OverlaySettings from './settings/OverlaySettings.jsx';
import { fadeUp } from '../motion/presets';
import Button from '../components/Button.jsx';

export default function SettingsPage({ cfg, onSet, onPickPath, onSetAutostart, onBack }) {
  const [tab, setTab] = useState(0); // 0=General, 1=Overlay

  return (
    <Card className="p-0 overflow-hidden h-full">

      <div className="flex h-full min-h-[480px]">
        {/* Sidebar (can also scroll if needed) */}
        <motion.div
          variants={fadeUp(0)}
          initial="initial"
          animate="animate"
          className="w-72 bg-zinc-800/60 border-r border-zinc-800 p-6 space-y-6 overflow-auto nice-scrollbar"
        >
          <div className="flex items-center gap-3">
            {/* Back arrow BEFORE the vertical line */}
            <Button
              variant="hidden"
              title="Back"
              onClick={onBack}
              className="px-3 py-2 text-lg"
            >
              &lt;
            </Button>
            <div className="h-8 w-[1px] bg-white/40 mx-2" />
            <h2 className="text-3xl font-semibold">Settings</h2>
          </div>

          <div className="space-y-2">
            {['General', 'Overlay'].map((label, i) => (
              <button
                key={label}
                onClick={() => setTab(i)}
                className={`w-full text-left rounded-lg px-3 py-2 font-semibold transition
                  ${tab === i ? 'bg-zinc-900 ring-1 ring-zinc-700' : 'hover:bg-zinc-900/50'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Details (main scrollable area) */}
        <motion.div
          variants={fadeUp(0.2)}
          initial="initial"
          animate="animate"
          className="flex-1 p-6 overflow-auto nice-scrollbar"
        >
          {tab === 0 ? (
            <GeneralSettings
              cfg={cfg}
              onPickPath={onPickPath}
              onSet={onSet}
              onSetAutostart={onSetAutostart}
            />
          ) : (
            <OverlaySettings cfg={cfg} onSet={onSet} />
          )}
        </motion.div>
      </div>
    </Card>
  );
}
