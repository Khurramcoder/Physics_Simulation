/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { RutherfordModule } from './components/RutherfordModule';
import { BindingEnergyModule } from './components/BindingEnergyModule';
import { RadioactivityModule } from './components/RadioactivityModule';
import { DecayMechanismsModule } from './components/DecayMechanismsModule';
import { PracticeProblems } from './components/PracticeProblems';
import { Atom, Activity, Layers, Zap, HelpCircle } from 'lucide-react';

export default function App() {
  const [activeModule, setActiveModule] = useState<number>(1);
  const [showConstantsModal, setShowConstantsModal] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-200 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden">
      {/* Immersive Sci-Fi Dot Grid Backdrop */}
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none opacity-40 z-0"></div>

      {/* Topmost Navigation Header & Constants HUD */}
      <Header
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        showConstantsModal={showConstantsModal}
        setShowConstantsModal={setShowConstantsModal}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 lg:px-6 py-6 relative z-10">
        {activeModule === 1 && <RutherfordModule />}
        {activeModule === 2 && <BindingEnergyModule />}
        {activeModule === 3 && <RadioactivityModule />}
        {activeModule === 4 && <DecayMechanismsModule />}
        {activeModule === 5 && <PracticeProblems />}
      </main>

      {/* Sci-Fi Telemetry Footer */}
      <footer className="relative z-10 border-t border-cyan-900/40 bg-[#070b13] text-[11px] font-mono text-slate-500 py-4 mt-12 shadow-[0_0_20px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
              <span>HRK-54</span>
            </div>
            <div className="hidden md:flex items-center gap-3 text-slate-400">
              <span>R₀: 1.20 fm</span>
              <span className="text-slate-700">|</span>
              <span>h: 6.626e-34 J·s</span>
              <span className="text-slate-700">|</span>
              <span>c: 299,792,458 m/s</span>
              <span className="text-slate-700">|</span>
              <span>1 u: 931.494 MeV</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[10px] text-slate-400">
            <button
              onClick={() => setActiveModule(1)}
              className={`px-2 py-0.5 rounded transition-colors ${
                activeModule === 1 ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-800/60' : 'hover:text-cyan-400'
              }`}
            >
              01 SCATTERING
            </button>
            <button
              onClick={() => setActiveModule(2)}
              className={`px-2 py-0.5 rounded transition-colors ${
                activeModule === 2 ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-800/60' : 'hover:text-cyan-400'
              }`}
            >
              02 BINDING
            </button>
            <button
              onClick={() => setActiveModule(3)}
              className={`px-2 py-0.5 rounded transition-colors ${
                activeModule === 3 ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-800/60' : 'hover:text-cyan-400'
              }`}
            >
              03 RADIOACTIVITY
            </button>
            <button
              onClick={() => setActiveModule(4)}
              className={`px-2 py-0.5 rounded transition-colors ${
                activeModule === 4 ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-800/60' : 'hover:text-cyan-400'
              }`}
            >
              04 TUNNELING
            </button>
            <button
              onClick={() => setActiveModule(5)}
              className={`px-2 py-0.5 rounded transition-colors ${
                activeModule === 5 ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-800/60' : 'hover:text-cyan-400'
              }`}
            >
              05 PROBLEMS
            </button>
          </div>

          <div className="text-[10px] text-slate-600 tracking-wider">
            RESEARCH-GRADE SIMULATION // CHAPTER 54
          </div>
        </div>
      </footer>
    </div>
  );
}
