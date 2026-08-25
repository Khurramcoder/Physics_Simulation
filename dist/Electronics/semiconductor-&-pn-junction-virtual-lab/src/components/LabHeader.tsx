/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Cpu, HelpCircle, Layers, RefreshCw, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import { LabModule, SemiconductorMaterial, SimulationParams } from '../types';

interface LabHeaderProps {
  params: SimulationParams;
  onOpenTheory: () => void;
  onSelectPreset: (preset: {
    material: SemiconductorMaterial;
    module: LabModule;
    temperature: number;
    biasVoltage: number;
  }) => void;
  onReset: () => void;
}

export const LabHeader: React.FC<LabHeaderProps> = ({
  params,
  onOpenTheory,
  onSelectPreset,
  onReset,
}) => {
  return (
    <header className="w-full h-14 bg-slate-950/90 border-b border-slate-800 px-4 flex items-center justify-between z-30 select-none">
      {/* Title & Brand */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white">
          <Cpu className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-slate-100 font-display tracking-tight">
              Semiconductor & PN-Junction Virtual Lab
            </h1>
            <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-800/60 font-semibold">
              B.Sc. Physics
            </span>
          </div>
          <p className="hidden md:block text-[11px] text-slate-400 font-mono">
            Interactive 3D WebGL • Band Theory • Diode V-I Characteristics
          </p>
        </div>
      </div>

      {/* Quick Lab Presets (for instant educational experiments) */}
      <div className="hidden xl:flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800/80 text-xs">
        <span className="text-[10px] font-mono text-slate-400 px-2 uppercase tracking-wider">Presets:</span>
        <button
          onClick={() => onSelectPreset({ material: 'Si', module: 'biasing', temperature: 300, biasVoltage: 0.8 })}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono transition"
        >
          Si Knee (+0.8V)
        </button>
        <button
          onClick={() => onSelectPreset({ material: 'Ge', module: 'biasing', temperature: 300, biasVoltage: 0.4 })}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 text-[11px] font-mono transition"
        >
          Ge Knee (+0.4V)
        </button>
        <button
          onClick={() => onSelectPreset({ material: 'Si', module: 'biasing', temperature: 300, biasVoltage: -8.0 })}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 text-[11px] font-mono transition"
        >
          Breakdown (-8V)
        </button>
        <button
          onClick={() => onSelectPreset({ material: 'Si', module: 'lattice', temperature: 0, biasVoltage: 0 })}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-[11px] font-mono transition"
        >
          0K Insulator
        </button>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <button
          id="btn-open-theory"
          onClick={onOpenTheory}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-semibold font-display transition shadow-sm"
        >
          <BookOpen className="w-4 h-4" />
          <span>Theory & Quiz</span>
        </button>
      </div>
    </header>
  );
};
