/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LivePhysicsData, SimulationParams } from '../types';
import { EnergyBandDiagram } from './EnergyBandDiagram';
import { VICurveChart } from './VICurveChart';
import { Activity, AlertTriangle, CheckCircle2, Cpu, Gauge, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { MathFormula } from './MathFormula';

interface RightDataPanelProps {
  params: SimulationParams;
  physics: LivePhysicsData;
  onSelectVoltage?: (v: number) => void;
}

export const RightDataPanel: React.FC<RightDataPanelProps> = ({
  params,
  physics,
  onSelectVoltage,
}) => {
  return (
    <aside className="w-full lg:w-[420px] h-full flex flex-col bg-slate-900/95 border-l border-slate-800 text-slate-100 select-none overflow-y-auto">
      {/* 1. Real-Time Telemetry & Digital Multimeter Readout */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-950/60 sticky top-0 z-20 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-sky-400" />
            <span>Digital Multimeter & Telemetry</span>
          </div>

          <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
            physics.conductionState === 'Forward Conduction (Knee Passed)'
              ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300 font-semibold glow-emerald'
              : physics.conductionState === 'Avalanche Breakdown'
              ? 'bg-rose-950/80 border-rose-500/60 text-rose-300 font-semibold animate-pulse glow-pink'
              : 'bg-slate-800 border-slate-700 text-slate-300'
          }`}>
            {physics.conductionState}
          </span>
        </div>

        {/* Digital OLED Meter Readouts */}
        <div className="grid grid-cols-2 gap-2">
          {/* Voltmeter */}
          <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-slate-400">BIAS VOLTAGE (V_D)</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-xl font-bold font-mono ${
                params.biasVoltage > 0 ? 'text-emerald-400' : params.biasVoltage < 0 ? 'text-rose-400' : 'text-slate-300'
              }`}>
                {params.biasVoltage > 0 ? `+${params.biasVoltage.toFixed(2)}` : params.biasVoltage.toFixed(2)}
              </span>
              <span className="text-xs font-mono text-slate-400">V</span>
            </div>
          </div>

          {/* Ammeter */}
          <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-slate-400">DIODE CURRENT (I)</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-xl font-bold font-mono ${
                physics.currentMilliamps > 0.1
                  ? 'text-emerald-400'
                  : physics.conductionState === 'Avalanche Breakdown'
                  ? 'text-rose-400'
                  : 'text-amber-400'
              }`}>
                {physics.currentDisplayString}
              </span>
            </div>
          </div>
        </div>

        {/* Mini parameter chips */}
        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono text-slate-400">
          <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
            <div className="text-slate-400">Thermal V_t</div>
            <div className="text-sky-300 font-semibold">{(physics.thermalVoltage * 1000).toFixed(1)} mV</div>
          </div>

          <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
            <div className="text-slate-400">Barrier V_0</div>
            <div className="text-amber-300 font-semibold">{physics.builtInPotential.toFixed(2)} V</div>
          </div>

          <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
            <div className="text-slate-400">Dyn Res r_d</div>
            <div className="text-emerald-300 font-semibold">{physics.dynamicResistance} Ω</div>
          </div>
        </div>
      </div>

      {/* 2. Visualizers Container */}
      <div className="p-3.5 space-y-4 flex-1">
        {/* Energy Band Diagram Canvas */}
        <div className="h-[230px]">
          <EnergyBandDiagram params={params} physics={physics} />
        </div>

        {/* V-I Characteristic Curve Canvas */}
        <div className="h-[240px]">
          <VICurveChart params={params} physics={physics} onSelectVoltage={onSelectVoltage} />
        </div>

        {/* 3. Deep Physics Insights & Module Explanations */}
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2.5 text-xs">
          <div className="font-semibold text-slate-200 flex items-center gap-1.5 font-display">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Theoretical Insights & Physical Mechanics</span>
          </div>

          {params.module === 'lattice' && (
            <div className="text-slate-300 space-y-2 text-[11px] leading-relaxed">
              <p>
                At absolute zero (<MathFormula formula="T = 0\text{ K}" />), all covalent valence electrons are completely localized in chemical bonds. The conduction band is completely empty, and the valence band is completely full (<MathFormula formula="\sigma = 0" />, pure electrical insulator).
              </p>
              <p>
                As temperature increases to <MathFormula formula="T = 300\text{ K}" />, thermal vibrations rupture covalent bonds, yielding an intrinsic concentration of electron-hole pairs <MathFormula formula="n_i \approx 1.5 \times 10^{10}\text{ cm}^{-3}" /> in Silicon.
              </p>
            </div>
          )}

          {params.module === 'junction' && (
            <div className="text-slate-300 space-y-2 text-[11px] leading-relaxed">
              <p>
                Upon contact, concentration gradients force majority electrons from N to P and majority holes from P to N by <strong>diffusion</strong>.
              </p>
              <p>
                Carrier recombination exposes unneutralized donor ions (<MathFormula formula="N_D^+" />) and acceptor ions (<MathFormula formula="N_A^-" />), setting up an internal barrier field <MathFormula formula="\vec{E}_{int}" /> that creates a drift current equal and opposite to diffusion, achieving <strong>dynamic equilibrium</strong> at <MathFormula formula="V_0 = 0.7\text{V}" /> (Si).
              </p>
            </div>
          )}

          {params.module === 'biasing' && (
            <div className="text-slate-300 space-y-2 text-[11px] leading-relaxed">
              {params.biasVoltage > 0 ? (
                <p className="text-emerald-300">
                  <strong>Forward Bias (<MathFormula formula="V > 0" />):</strong> The external field opposes the barrier field, reducing the potential hill to <MathFormula formula="q(V_0 - V)" />. Once <MathFormula formula="V \ge V_\gamma \approx 0.7\text{V}" />, majority carriers cross easily, producing exponential surge current.
                </p>
              ) : params.biasVoltage < -5 ? (
                <p className="text-rose-300">
                  <strong>Avalanche Breakdown (<MathFormula formula="V_R \ge V_{BR}" />):</strong> High reverse electric field accelerates minority carriers to ionize covalent crystal lattice bonds by impact multiplication, creating a cascade surge.
                </p>
              ) : (
                <p className="text-slate-300">
                  <strong>Reverse Bias (<MathFormula formula="V < 0" />):</strong> External field reinforces the barrier field, widening depletion width <MathFormula formula="W" />. Only thermally generated minority carriers contribute to a tiny reverse saturation leakage <MathFormula formula="I_S" />.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
