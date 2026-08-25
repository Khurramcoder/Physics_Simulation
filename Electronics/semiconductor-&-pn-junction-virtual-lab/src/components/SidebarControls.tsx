/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DopingType, LabModule, LivePhysicsData, SemiconductorMaterial, SimulationParams } from '../types';
import { MATERIALS_MAP } from '../physics/semiconductorMath';
import { MathFormula } from './MathFormula';
import {
  Activity,
  Atom,
  ChevronRight,
  Flame,
  Gauge,
  Info,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Zap,
} from 'lucide-react';

interface SidebarControlsProps {
  params: SimulationParams;
  physics: LivePhysicsData;
  onChangeParams: (newParams: Partial<SimulationParams>) => void;
  onResetDefaults: () => void;
}

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  params,
  physics,
  onChangeParams,
  onResetDefaults,
}) => {
  const currentMaterial = MATERIALS_MAP[params.material];

  return (
    <aside className="w-full lg:w-[370px] h-full flex flex-col bg-slate-900/95 border-r border-slate-800 text-slate-100 select-none overflow-y-auto">
      {/* 1. Module Navigation Tabs */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/60 sticky top-0 z-20 backdrop-blur-md">
        <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          <span>Curriculum Modules (B.Sc. Physics)</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800">
          <button
            id="tab-module-1"
            onClick={() => onChangeParams({ module: 'lattice' })}
            className={`flex flex-col items-center justify-center p-2 rounded-lg text-center transition-all ${
              params.module === 'lattice'
                ? 'bg-sky-500/20 border border-sky-500/50 text-sky-300 font-semibold shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Atom className="w-4 h-4 mb-1" />
            <span className="text-[10px] leading-tight font-display">1. Lattice</span>
          </button>

          <button
            id="tab-module-2"
            onClick={() => onChangeParams({ module: 'junction' })}
            className={`flex flex-col items-center justify-center p-2 rounded-lg text-center transition-all ${
              params.module === 'junction'
                ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300 font-semibold shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Sliders className="w-4 h-4 mb-1" />
            <span className="text-[10px] leading-tight font-display">2. PN Junction</span>
          </button>

          <button
            id="tab-module-3"
            onClick={() => onChangeParams({ module: 'biasing' })}
            className={`flex flex-col items-center justify-center p-2 rounded-lg text-center transition-all ${
              params.module === 'biasing'
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-semibold shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Zap className="w-4 h-4 mb-1" />
            <span className="text-[10px] leading-tight font-display">3. Biasing</span>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-5 flex-1">
        {/* 2. Material Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Semiconductor Material
            </span>
            <span className="font-mono text-[11px] text-sky-400">
              V_γ = {currentMaterial.barrierPotential}V
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['Si', 'Ge', 'GaAs'] as SemiconductorMaterial[]).map((matKey) => {
              const mat = MATERIALS_MAP[matKey];
              const isSelected = params.material === matKey;
              return (
                <button
                  key={matKey}
                  id={`btn-mat-${matKey.toLowerCase()}`}
                  onClick={() => onChangeParams({ material: matKey })}
                  className={`p-2.5 rounded-xl border text-left transition flex flex-col ${
                    isSelected
                      ? 'bg-sky-950/60 border-sky-500 text-white glow-sky'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span className="text-xs font-bold font-display">{mat.symbol}</span>
                  <span className="text-[10px] text-slate-400 font-mono">Eg: {mat.bandGap300K} eV</span>
                  <span className="text-[9px] text-sky-400 font-mono mt-0.5">V_0: {mat.barrierPotential}V</span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80">
            {currentMaterial.description}
          </p>
        </div>

        {/* 3. Module Specific Controls */}
        {params.module === 'lattice' && (
          <div className="space-y-4 p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
            <div className="text-xs font-semibold text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
              <Atom className="w-3.5 h-3.5" />
              Doping & Impurity Type
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'intrinsic', label: 'Intrinsic (Pure)', sub: 'Si / Ge' },
                { id: 'n-type', label: 'N-Type (Donor)', sub: '+5 P / As' },
                { id: 'p-type', label: 'P-Type (Acceptor)', sub: '+3 Boron' },
              ].map((d) => (
                <button
                  key={d.id}
                  id={`btn-doping-${d.id}`}
                  onClick={() => onChangeParams({ dopingType: d.id as DopingType })}
                  className={`p-2 rounded-lg border text-center transition ${
                    params.dopingType === d.id
                      ? d.id === 'n-type'
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-semibold'
                        : d.id === 'p-type'
                        ? 'bg-pink-950/60 border-pink-500 text-pink-300 font-semibold'
                        : 'bg-sky-950/60 border-sky-500 text-sky-300 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[11px] font-display">{d.label}</div>
                  <div className="text-[9px] font-mono text-slate-400">{d.sub}</div>
                </button>
              ))}
            </div>

            <div className="text-[11px] text-slate-300 space-y-1 pt-1">
              {params.dopingType === 'intrinsic' && (
                <p>Pure semiconductor crystal lattice where carrier concentration <MathFormula formula="n = p = n_i" /> is purely thermally generated.</p>
              )}
              {params.dopingType === 'n-type' && (
                <p className="text-emerald-300">Pentavalent impurity (e.g. Phosphorus <MathFormula formula="P^{+5}" />) provides 4 valence bonding electrons + <strong>1 extra free conduction electron</strong> (<MathFormula formula="n \gg p" />).</p>
              )}
              {params.dopingType === 'p-type' && (
                <p className="text-pink-300">Trivalent impurity (e.g. Boron <MathFormula formula="B^{+3}" />) creates a deficiency of 1 electron, leaving a <strong>mobile hole</strong> vacancy (<MathFormula formula="p \gg n" />).</p>
              )}
            </div>
          </div>
        )}

        {params.module === 'junction' && (
          <div className="space-y-4 p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
            <div className="text-xs font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Doping Concentrations (cm⁻³)
            </div>

            {/* Acceptor Doping NA */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-pink-400 font-mono">Acceptor N_A (P-Side):</span>
                <span className="font-mono text-pink-300">10^{Math.round(Math.log10(params.acceptorDoping))} cm⁻³</span>
              </div>
              <input
                id="slider-acceptor-doping"
                type="range"
                min="14"
                max="18"
                step="0.5"
                value={Math.log10(params.acceptorDoping)}
                onChange={(e) => onChangeParams({ acceptorDoping: Math.pow(10, parseFloat(e.target.value)) })}
                className="w-full accent-pink-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Donor Doping ND */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-emerald-400 font-mono">Donor N_D (N-Side):</span>
                <span className="font-mono text-emerald-300">10^{Math.round(Math.log10(params.donorDoping))} cm⁻³</span>
              </div>
              <input
                id="slider-donor-doping"
                type="range"
                min="14"
                max="18"
                step="0.5"
                value={Math.log10(params.donorDoping)}
                onChange={(e) => onChangeParams({ donorDoping: Math.pow(10, parseFloat(e.target.value)) })}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={params.showElectricField}
                  onChange={(e) => onChangeParams({ showElectricField: e.target.checked })}
                  className="rounded accent-amber-500"
                />
                <span>Show Internal <MathFormula formula="\vec{E}_{int}" /> Vectors</span>
              </label>
            </div>
          </div>
        )}

        {/* 4. Bias Voltage Slider (Always active or prominent in Module 3) */}
        <div className="space-y-3 p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Bias Voltage (V_BIAS)
            </span>
            <span className={`font-mono font-bold text-sm px-2 py-0.5 rounded ${
              params.biasVoltage > 0
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/50'
                : params.biasVoltage < 0
                ? 'bg-rose-950/80 text-rose-300 border border-rose-600/50'
                : 'bg-slate-800 text-slate-300'
            }`}>
              {params.biasVoltage > 0 ? `+${params.biasVoltage.toFixed(2)}` : params.biasVoltage.toFixed(2)} V
            </span>
          </div>

          <input
            id="slider-bias-voltage"
            type="range"
            min="-10"
            max="2"
            step="0.02"
            value={params.biasVoltage}
            onChange={(e) => onChangeParams({ biasVoltage: parseFloat(e.target.value) })}
            className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />

          {/* Quick Presets for Voltage */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            <button
              id="preset-breakdown"
              onClick={() => onChangeParams({ biasVoltage: -currentMaterial.breakdownVoltage - 0.5 })}
              className="px-1.5 py-1 rounded text-[10px] font-mono bg-rose-950/40 border border-rose-800/50 text-rose-300 hover:bg-rose-900/60 transition"
              title="Avalanche Breakdown"
            >
              Breakdown
            </button>
            <button
              id="preset-reverse"
              onClick={() => onChangeParams({ biasVoltage: -3.0 })}
              className="px-1.5 py-1 rounded text-[10px] font-mono bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition"
            >
              -3.0V (Rev)
            </button>
            <button
              id="preset-zero"
              onClick={() => onChangeParams({ biasVoltage: 0.0 })}
              className="px-1.5 py-1 rounded text-[10px] font-mono bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition"
            >
              0.0V (Eq)
            </button>
            <button
              id="preset-forward"
              onClick={() => onChangeParams({ biasVoltage: currentMaterial.barrierPotential + 0.15 })}
              className="px-1.5 py-1 rounded text-[10px] font-mono bg-emerald-950/40 border border-emerald-800/50 text-emerald-300 hover:bg-emerald-900/60 transition"
              title="Forward Knee"
            >
              +{currentMaterial.barrierPotential}V (Knee)
            </button>
          </div>
        </div>

        {/* 5. Temperature Control Slider */}
        <div className="space-y-2 p-3.5 rounded-xl bg-slate-950/50 border border-slate-800/80">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              Absolute Temperature (T)
            </span>
            <span className="font-mono text-sm text-rose-400 font-bold">
              {params.temperature} K ({params.temperature - 273}°C)
            </span>
          </div>

          <input
            id="slider-temperature"
            type="range"
            min="0"
            max="400"
            step="5"
            value={params.temperature}
            onChange={(e) => onChangeParams({ temperature: parseInt(e.target.value, 10) })}
            className="w-full accent-rose-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />

          <div className="flex justify-between text-[10px] font-mono text-slate-400 pt-1">
            <button onClick={() => onChangeParams({ temperature: 0 })} className="hover:text-sky-300">0K (Abs Zero)</button>
            <button onClick={() => onChangeParams({ temperature: 77 })} className="hover:text-sky-300">77K (Liquid N₂)</button>
            <button onClick={() => onChangeParams({ temperature: 300 })} className="hover:text-rose-300">300K (Room)</button>
            <button onClick={() => onChangeParams({ temperature: 400 })} className="hover:text-rose-300">400K (Hot)</button>
          </div>
        </div>

        {/* 6. Live LaTeX Formula Derivations */}
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1.5">
            <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              Governing Physics Equations
            </span>
          </div>

          {/* Shockley Diode Equation */}
          <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800/80 space-y-1">
            <div className="text-[10px] text-slate-400">Shockley Diode Equation:</div>
            <div className="text-sky-300 py-1 text-center">
              <MathFormula formula="I = I_S \left( e^{\frac{qV}{n k T}} - 1 \right)" displayMode />
            </div>
          </div>

          {/* Built-in Barrier Equation */}
          <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800/80 space-y-1">
            <div className="text-[10px] text-slate-400">Built-in Barrier Potential:</div>
            <div className="text-amber-300 py-1 text-center">
              <MathFormula formula="V_0 = \frac{k T}{q} \ln\left( \frac{N_A N_D}{n_i^2} \right) = " />
              <strong className="text-amber-200 ml-1">{physics.builtInPotential.toFixed(3)} V</strong>
            </div>
          </div>

          {/* Depletion Width Equation */}
          <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800/80 space-y-1">
            <div className="text-[10px] text-slate-400">Depletion Layer Width (W):</div>
            <div className="text-emerald-300 py-1 text-center">
              <MathFormula formula="W = \sqrt{\frac{2 \varepsilon_s (V_0 - V)}{q}\left(\frac{1}{N_A} + \frac{1}{N_D}\right)}" displayMode />
            </div>
          </div>
        </div>

        {/* 7. Simulation Playback Controls */}
        <div className="flex items-center gap-2 pt-2">
          <button
            id="btn-play-pause"
            onClick={() => onChangeParams({ isPaused: !params.isPaused })}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition shadow-lg ${
              params.isPaused
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white glow-emerald'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            {params.isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{params.isPaused ? 'Resume Lab' : 'Pause'}</span>
          </button>

          <button
            id="btn-reset-defaults"
            onClick={onResetDefaults}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            title="Reset All Parameters to Default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
