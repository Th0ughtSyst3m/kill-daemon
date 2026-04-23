import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Button from './components/Button.jsx';
import Home from './pages/Home.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { pageVariants } from './motion/presets';

import logo from './assets/logo.png';
import bgMov from './assets/background.mov';

function TitleBar({ onOpenSettings, isSettings }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.35 } }}
      className="drag flex items-center gap-2 px-3 py-2 bg-zinc-800/90 border-b border-zinc-700 shadow-sm"
    >
      <img src={logo} className="h-7" alt="logo" />
      <div className="flex-1" />
      <div className="no-drag flex items-center gap-2">
        {!isSettings && (
          <Button variant="ghost" onClick={onOpenSettings} title="Settings">⚙</Button>
        )}
        <Button
          variant="ghost"
          className="w-9 h-9 px-0"
          onClick={() => window.api.minimizeWindow()}
        >
          _
        </Button>
        <Button
          variant="danger"
          className="w-9 h-9 px-0"
          onClick={() => window.api.closeWindow()}
        >
          ×
        </Button>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [cfg, setCfg] = useState(null);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState('home'); // 'home' | 'settings'

  // Updated multi-toggle filters
  const [filters, setFilters] = useState({
    pvpKills: true,
    pvpDeaths: false,
    npcKills: false,
    npcDeaths: false,
    pveDeaths: false,
    suicides: false,
  });

  const isSettings = page === 'settings';
  const prefersReduced = useReducedMotion();

  const filtersRef = useRef(filters);
  useEffect(() => { filtersRef.current = filters; }, [filters]);

  async function loadCfg() {
    const c = await window.api.getConfig();
    setCfg(c);
  }

  async function refresh(currentFilters) {
    const effective = currentFilters || filtersRef.current;
    const list = await window.api.getRows({ limit: 100, filters: effective });
    setRows(list);
  }

  useEffect(() => {
    loadCfg();
    // subscribe to live cfg changes from main (tray, etc.)
    const off = window.api.onConfigChanged((newCfg) => {
      setCfg(newCfg);
    });
    return () => { if (typeof off === 'function') off(); };
  }, []);

  useEffect(() => {
    refresh(filtersRef.current);
    const id = setInterval(() => refresh(), 2000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    refresh(filters);
  }, [filters]);

  const onSet = async (key, value) => {
    const newCfg = await window.api.setConfig(key, value);
    setCfg(newCfg);
    if (key === 'npc_prefixes' || key === 'env_prefixes' || key === 'player_handle') {
      refresh(filtersRef.current);
    }
  };

  if (!cfg) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Global sleek scrollbar styles (apply via .nice-scrollbar class) */}
      <style>{`
        /* Firefox */
        .nice-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,0.25) transparent;
        }
        /* WebKit (Chrome/Edge) */
        .nice-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .nice-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .nice-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.22);
          border-radius: 8px;
          border: 2px solid transparent;
          background-clip: content-box;
        }
        .nice-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.35);
          background-clip: content-box;
        }
      `}</style>

      <TitleBar
        isSettings={isSettings}
        onOpenSettings={() => setPage('settings')}
      />

      <div className="relative flex-1 overflow-hidden">
        {bgMov && (
          <video
            className="pointer-events-none absolute inset-0 w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          >
            <source src={bgMov} />
          </video>
        )}

        <div className="relative h-full p-4">
          <AnimatePresence mode="wait" initial={!prefersReduced}>
            {isSettings ? (
              <motion.div
                key="settings"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="h-full"
              >
                <SettingsPage
                  cfg={cfg}
                  onSet={onSet}
                  onBack={() => setPage('home')}
                  onPickPath={async () => {
                    const p = await window.api.pickLogPath();
                    if (p) setCfg(await window.api.setConfig('log_path', p));
                  }}
                  onSetAutostart={async (v) => {
                    await window.api.setAutostart(v);
                    loadCfg();
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="home"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="h-full"
              >
                <Home
                  cfg={cfg}
                  rows={rows}
                  filters={filters}
                  onChangeFilters={setFilters}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
