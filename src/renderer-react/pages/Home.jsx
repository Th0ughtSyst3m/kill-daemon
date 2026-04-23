import React from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card.jsx';
import KillTable from '../components/KillTable.jsx';
import textLogo from '../assets/text_logo.png';
import { fadeUp } from '../motion/presets';
import Button from '../components/Button.jsx';

// Toggle spec
const TOGGLES = [
  { key: 'pvpKills',  label: 'PvP Kills'  },
  { key: 'pvpDeaths', label: 'PvP Deaths' },
  { key: 'npcKills',  label: 'NPC Kills'  },
  { key: 'npcDeaths', label: 'NPC Deaths' },
  { key: 'pveDeaths', label: 'PvE Deaths' },
  { key: 'suicides',  label: 'Suicides'   },
];

export default function Home({ cfg, rows, filters, onChangeFilters }) {
  const toggle = (k) => {
    onChangeFilters({ ...filters, [k]: !filters[k] });
  };

  const anySelected = Object.values(filters).some(Boolean);

  return (
    <motion.div className="h-full flex flex-col gap-4" initial="initial" animate="animate">
      {/* Top ~30%: centered text logo */}
      <motion.div variants={fadeUp(0)}>
        <div className="p-6 flex items-center justify-center basis-[30%] min-h-[30%]">
          <img src={textLogo} alt="KillDaemonSC" className="h-24 md:h-32" />
        </div>
      </motion.div>

      {/* Bottom ~70% */}
      <motion.div variants={fadeUp(0.5)} className="flex-1 min-h-0 flex flex-col">
        <Card className="flex-1 min-h-0 flex flex-col">
          {/* Header (non-scrolling) */}
          <div className="p-3 md:p-4 border-b border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              {TOGGLES.map((t) => (
                <Button
                  key={t.key}
                  variant={filters[t.key] ? 'default' : 'ghost'}
                  onClick={() => toggle(t.key)}
                  className={`px-3 py-1 text-sm ${filters[t.key] ? 'ring-1 ring-emerald-400/40 shadow-glow' : ''}`}
                >
                  {t.label}
                </Button>
              ))}
              <div className="flex-1" />
              {/* Show current handle if known */}
              <div className="text-xs md:text-sm opacity-80">
                {cfg.player_handle ? `Handle: ${cfg.player_handle}` : 'Handle: (detecting...)'}
              </div>
            </div>
          </div>

          {/* Scrollable area (apply the sleek scrollbar class here) */}
          <div className="flex-1 min-h-0">
            <div className="h-full overflow-auto nice-scrollbar">
              {!anySelected ? (
                <div className="p-6 text-sm opacity-75">
                  Select one or more filters above to display results.
                </div>
              ) : (
                <KillTable rows={rows} />
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
