import React from 'react';
import {
  ActiveModule,
  JouleState,
  IdealGasState,
  HeatTransferState,
  GasProcess,
  HeatTransferMode,
  MATERIAL_DATA,
  CONSTANTS,
} from '../types';
import { MathFormula } from './MathFormula';
import {
  Play,
  RotateCcw,
  Flame,
  Snowflake,
  Shield,
  Layers,
  ArrowRight,
  Maximize2,
  Gauge,
  Thermometer,
  Zap,
  Sparkles,
  RefreshCw,
  Sliders,
  Award,
} from 'lucide-react';

interface SidebarControlsProps {
  activeModule: ActiveModule;
  onSelectModule: (m: ActiveModule) => void;
  jouleState: JouleState;
  onUpdateJoule: (updater: (prev: JouleState) => JouleState) => void;
  onTriggerJouleRelease: () => void;
  onResetJoule: () => void;
  onBurstJouleDrops: () => void;
  gasState: IdealGasState;
  onUpdateGas: (updater: (prev: IdealGasState) => IdealGasState) => void;
  onSetGasProcess: (proc: GasProcess) => void;
  onStepGasCycle: () => void;
  onToggleGasCyclePlay: () => void;
  onReleaseBarrier: () => void;
  onResetGas: () => void;
  heatState: HeatTransferState;
  onUpdateHeat: (updater: (prev: HeatTransferState) => HeatTransferState) => void;
  onOpenTheory: () => void;
}

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  activeModule,
  onSelectModule,
  jouleState,
  onUpdateJoule,
  onTriggerJouleRelease,
  onResetJoule,
  onBurstJouleDrops,
  gasState,
  onUpdateGas,
  onSetGasProcess,
  onStepGasCycle,
  onToggleGasCyclePlay,
  onReleaseBarrier,
  onResetGas,
  heatState,
  onUpdateHeat,
  onOpenTheory,
}) => {
  return (
    <aside id="sidebar-controls" className="w-full h-full flex flex-col bg-[#1E293B] border-r border-slate-700 select-none overflow-hidden text-slate-200">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-700 bg-slate-900/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#38BDF8]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8] font-bold shadow-sm">
              <Flame className="w-4 h-4 text-[#F97316]" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">Control Deck</h2>
              <p className="text-[10px] text-slate-400 font-mono">Parameters & Simulation Engine</p>
            </div>
          </div>
          <button
            id="btn-open-theory-sidebar"
            onClick={onOpenTheory}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs transition-colors border border-slate-700"
            title="View Chapter 25 Theory"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Formulas</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Controls Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* ========================================================================= */}
        {/* MODULE 1: JOULE'S MECHANICAL EQUIVALENT */}
        {/* ========================================================================= */}
        {activeModule === 'JOULE' && (
          <div className="space-y-5">
            {/* Input Parameters Container */}
            <div>
              <h3 className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Input Parameters</span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                  Drops: {jouleState.dropCount}
                </span>
              </h3>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/70 space-y-4">
                {/* Mass Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label className="text-slate-300">Twin Mass (each m)</label>
                    <span className="font-mono text-[#38BDF8] font-bold">{jouleState.massKg.toFixed(1)} kg</span>
                  </div>
                  <input
                    id="slider-joule-mass"
                    type="range"
                    min={5}
                    max={50}
                    step={1}
                    value={jouleState.massKg}
                    disabled={jouleState.isFalling}
                    onChange={(e) => {
                      const m = parseFloat(e.target.value);
                      onUpdateJoule((prev) => ({ ...prev, massKg: m }));
                    }}
                    className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                  />
                </div>

                {/* Height Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label className="text-slate-300">Drop Height (h)</label>
                    <span className="font-mono text-[#38BDF8] font-bold">{jouleState.heightM.toFixed(2)} m</span>
                  </div>
                  <input
                    id="slider-joule-height"
                    type="range"
                    min={0.5}
                    max={5.0}
                    step={0.1}
                    value={jouleState.heightM}
                    disabled={jouleState.isFalling}
                    onChange={(e) => {
                      const h = parseFloat(e.target.value);
                      onUpdateJoule((prev) => ({ ...prev, heightM: h }));
                    }}
                    className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                  />
                </div>

                {/* Water Mass in Calorimeter */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label className="text-slate-300">Water Mass (m_w)</label>
                    <span className="font-mono text-[#38BDF8] font-bold">{jouleState.waterMassKg.toFixed(2)} kg</span>
                  </div>
                  <input
                    id="slider-joule-water-mass"
                    type="range"
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    value={jouleState.waterMassKg}
                    disabled={jouleState.isFalling}
                    onChange={(e) => {
                      const mw = parseFloat(e.target.value);
                      onUpdateJoule((prev) => ({ ...prev, waterMassKg: mw }));
                    }}
                    className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                  />
                </div>

                {/* Paddle Speed */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label className="text-slate-300">Paddle Spin (ω)</label>
                    <span className="font-mono text-[#38BDF8] font-bold">{jouleState.paddleSpeed.toFixed(0)} rad/s</span>
                  </div>
                  <input
                    id="slider-joule-speed"
                    type="range"
                    min={5}
                    max={40}
                    step={1}
                    value={jouleState.paddleSpeed}
                    onChange={(e) => {
                      const s = parseFloat(e.target.value);
                      onUpdateJoule((prev) => ({ ...prev, paddleSpeed: s }));
                    }}
                    className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                  />
                </div>
              </div>
            </div>

            {/* Execution Controls Section matching theme */}
            <div className="pt-2 border-t border-slate-700/80">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Execution Controls</h3>

              <button
                id="btn-release-weights"
                onClick={onTriggerJouleRelease}
                disabled={jouleState.isFalling || (!jouleState.weightsGrounded && jouleState.fallProgress > 0)}
                className="w-full bg-[#F97316] hover:bg-[#ea580c] text-white font-bold py-3 rounded-lg mb-3 shadow-lg shadow-orange-900/30 text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{jouleState.isFalling ? 'WEIGHTS FALLING...' : 'RELEASE WEIGHTS'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  id="btn-reset-joule"
                  onClick={onResetJoule}
                  className="w-full border border-slate-600 bg-slate-800 hover:bg-slate-700 py-2.5 rounded-lg text-xs font-semibold text-slate-200 uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RESET</span>
                </button>

                <button
                  id="btn-burst-joule"
                  onClick={onBurstJouleDrops}
                  className="w-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20 text-[#38BDF8] py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>10X BURST</span>
                </button>
              </div>
            </div>

            {/* Real-time Summary Card */}
            <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-4 space-y-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Experimental Readout</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-800/90 p-2.5 rounded-lg border border-slate-700">
                  <div className="text-[10px] text-slate-400 uppercase">Total Work (W)</div>
                  <div className="font-mono text-white font-bold text-sm">{jouleState.totalWorkJ.toFixed(1)} J</div>
                </div>
                <div className="bg-slate-800/90 p-2.5 rounded-lg border border-slate-700">
                  <div className="text-[10px] text-slate-400 uppercase">Heat (Q)</div>
                  <div className="font-mono text-[#F97316] font-bold text-sm">{jouleState.totalHeatCal.toFixed(1)} cal</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODULE 2: IDEAL GAS & FIRST LAW OF THERMODYNAMICS */}
        {/* ========================================================================= */}
        {activeModule === 'IDEAL_GAS' && (
          <div className="space-y-5">
            {/* Thermodynamic Process Tabs */}
            <div>
              <h3 className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Thermodynamic Paths</span>
              </h3>

              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                <button
                  id="proc-isothermal"
                  onClick={() => onSetGasProcess('ISOTHERMAL')}
                  className={`py-2 px-1.5 rounded-md border text-center transition-all ${
                    gasState.process === 'ISOTHERMAL'
                      ? 'bg-[#38BDF8] text-slate-950 border-[#38BDF8] shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  Isothermal (ΔT=0)
                </button>

                <button
                  id="proc-adiabatic"
                  onClick={() => onSetGasProcess('ADIABATIC')}
                  className={`py-2 px-1.5 rounded-md border text-center transition-all ${
                    gasState.process === 'ADIABATIC'
                      ? 'bg-[#F97316] text-slate-950 border-[#F97316] shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  Adiabatic (Q=0)
                </button>

                <button
                  id="proc-isochoric"
                  onClick={() => onSetGasProcess('ISOCHORIC')}
                  className={`py-2 px-1.5 rounded-md border text-center transition-all ${
                    gasState.process === 'ISOCHORIC'
                      ? 'bg-emerald-400 text-slate-950 border-emerald-400 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  Isochoric (ΔV=0)
                </button>

                <button
                  id="proc-isobaric"
                  onClick={() => onSetGasProcess('ISOBARIC')}
                  className={`py-2 px-1.5 rounded-md border text-center transition-all ${
                    gasState.process === 'ISOBARIC'
                      ? 'bg-rose-500 text-slate-950 border-rose-400 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  Isobaric (ΔP=0)
                </button>

                <button
                  id="proc-cyclic"
                  onClick={() => onSetGasProcess('CYCLIC')}
                  className={`py-2 px-1.5 rounded-md border text-center transition-all ${
                    gasState.process === 'CYCLIC'
                      ? 'bg-purple-400 text-slate-950 border-purple-400 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  Engine Cycle
                </button>

                <button
                  id="proc-free-exp"
                  onClick={() => onSetGasProcess('FREE_EXPANSION')}
                  className={`py-2 px-1.5 rounded-md border text-center transition-all ${
                    gasState.process === 'FREE_EXPANSION'
                      ? 'bg-cyan-400 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  Free Exp.
                </button>
              </div>
            </div>

            {/* Parameter Sliders */}
            <div>
              <h3 className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider mb-3">Thermodynamic State Variables</h3>
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/70 space-y-4">
                {/* Volume Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label className="text-slate-300">Piston Volume (V)</label>
                    <span className="font-mono text-[#38BDF8] font-bold">{gasState.volumeL.toFixed(1)} L</span>
                  </div>
                  <input
                    id="slider-gas-volume"
                    type="range"
                    min={5}
                    max={30}
                    step={0.5}
                    value={gasState.volumeL}
                    disabled={gasState.process === 'ISOCHORIC' || gasState.cyclePlaying}
                    onChange={(e) => {
                      const newV = parseFloat(e.target.value);
                      const oldV = gasState.volumeL;
                      const oldP = gasState.pressureAtm;
                      const oldT = gasState.temperatureK;
                      
                      let newP = oldP;
                      let newT = oldT;
                      let dW = 0;
                      let dQ = 0;
                      let dU = 0;

                      if (gasState.process === 'ISOTHERMAL') {
                        newT = oldT;
                        newP = (gasState.moles * CONSTANTS.R_GAS_ATM_L * newT) / newV;
                        dW = gasState.moles * CONSTANTS.R_GAS * newT * Math.log(newV / oldV);
                        dQ = dW;
                        dU = 0;
                      } else if (gasState.process === 'ADIABATIC') {
                        const gamma = gasState.gamma;
                        newT = oldT * Math.pow(oldV / newV, gamma - 1);
                        newP = (gasState.moles * CONSTANTS.R_GAS_ATM_L * newT) / newV;
                        dQ = 0;
                        const cv = CONSTANTS.R_GAS / (gamma - 1);
                        dU = gasState.moles * cv * (newT - oldT);
                        dW = -dU;
                      } else if (gasState.process === 'ISOBARIC') {
                        newP = oldP;
                        newT = (newP * newV) / (gasState.moles * CONSTANTS.R_GAS_ATM_L);
                        dW = newP * 101.325 * (newV - oldV);
                        const cp = (CONSTANTS.R_GAS * gasState.gamma) / (gasState.gamma - 1);
                        dQ = gasState.moles * cp * (newT - oldT);
                        dU = dQ - dW;
                      }

                      onUpdateGas((prev) => ({
                        ...prev,
                        volumeL: newV,
                        pressureAtm: newP,
                        temperatureK: newT,
                        workDoneW: prev.workDoneW + dW,
                        heatAddedQ: prev.heatAddedQ + dQ,
                        deltaEint: prev.deltaEint + dU,
                        history: [...prev.history.slice(-40), { v: newV, p: newP, t: newT }],
                      }));
                    }}
                    className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                  />
                </div>

                {/* Temperature Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <label className="text-slate-300">Temperature (T)</label>
                    <span className="font-mono text-[#F97316] font-bold">{Math.round(gasState.temperatureK)} K</span>
                  </div>
                  <input
                    id="slider-gas-temp"
                    type="range"
                    min={150}
                    max={600}
                    step={5}
                    value={gasState.temperatureK}
                    disabled={gasState.process === 'ISOTHERMAL' || gasState.cyclePlaying}
                    onChange={(e) => {
                      const newT = parseFloat(e.target.value);
                      const oldT = gasState.temperatureK;
                      let newP = gasState.pressureAtm;
                      let newV = gasState.volumeL;
                      let dQ = 0;
                      let dW = 0;
                      let dU = 0;

                      const cv = CONSTANTS.R_GAS / (gasState.gamma - 1);
                      dU = gasState.moles * cv * (newT - oldT);

                      if (gasState.process === 'ISOCHORIC') {
                        newP = (gasState.moles * CONSTANTS.R_GAS_ATM_L * newT) / newV;
                        dW = 0;
                        dQ = dU;
                      } else if (gasState.process === 'ISOBARIC') {
                        newV = (gasState.moles * CONSTANTS.R_GAS_ATM_L * newT) / newP;
                        dW = newP * 101.325 * (newV - gasState.volumeL);
                        dQ = dU + dW;
                      }

                      onUpdateGas((prev) => ({
                        ...prev,
                        temperatureK: newT,
                        pressureAtm: newP,
                        volumeL: Math.min(30, Math.max(5, newV)),
                        heatAddedQ: prev.heatAddedQ + dQ,
                        workDoneW: prev.workDoneW + dW,
                        deltaEint: prev.deltaEint + dU,
                        history: [...prev.history.slice(-40), { v: newV, p: newP, t: newT }],
                      }));
                    }}
                    className="w-full accent-[#F97316] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                  />
                </div>

                {/* Gas Degrees of Freedom / Gamma Selector */}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-700/80">
                  <span className="text-slate-400">Gas Type (γ = Cp/Cv):</span>
                  <div className="flex gap-1.5">
                    <button
                      id="btn-monatomic"
                      onClick={() => onUpdateGas((prev) => ({ ...prev, gasType: 'monatomic', gamma: 1.67 }))}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                        gasState.gamma === 1.67
                          ? 'bg-[#38BDF8] text-slate-950'
                          : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-white'
                      }`}
                    >
                      Monatomic (5/3)
                    </button>
                    <button
                      id="btn-diatomic"
                      onClick={() => onUpdateGas((prev) => ({ ...prev, gasType: 'diatomic', gamma: 1.40 }))}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                        gasState.gamma === 1.40
                          ? 'bg-[#38BDF8] text-slate-950'
                          : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-white'
                      }`}
                    >
                      Diatomic (7/5)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Execution Controls & Reservoir Accessories */}
            <div className="pt-2 border-t border-slate-700/80">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Thermal Reservoir & Actions</h3>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <button
                  id="btn-heat-burner"
                  onClick={() =>
                    onUpdateGas((prev) => ({
                      ...prev,
                      heatSourceState: prev.heatSourceState === 'HEATING' ? 'OFF' : 'HEATING',
                    }))
                  }
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${
                    gasState.heatSourceState === 'HEATING'
                      ? 'bg-[#F97316] text-white border-[#F97316] shadow-lg shadow-orange-900/30'
                      : 'bg-slate-800 text-[#F97316] border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Burner</span>
                </button>

                <button
                  id="btn-cool-ice"
                  onClick={() =>
                    onUpdateGas((prev) => ({
                      ...prev,
                      heatSourceState: prev.heatSourceState === 'COOLING' ? 'OFF' : 'COOLING',
                    }))
                  }
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all ${
                    gasState.heatSourceState === 'COOLING'
                      ? 'bg-[#38BDF8] text-slate-950 border-[#38BDF8] shadow-lg shadow-sky-500/30'
                      : 'bg-slate-800 text-[#38BDF8] border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>Ice Bath</span>
                </button>

                <button
                  id="btn-reset-gas"
                  onClick={onResetGas}
                  className="flex items-center justify-center gap-1 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold uppercase tracking-wider border border-slate-700 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Free Expansion Barrier Trigger */}
              {gasState.process === 'FREE_EXPANSION' && (
                <div className="mb-3">
                  <button
                    id="btn-release-barrier"
                    onClick={onReleaseBarrier}
                    className="w-full flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-[#38BDF8] hover:bg-[#0ea5e9] text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-sky-500/20"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>
                      {gasState.isBarrierRemoved ? 'Barrier Pulled (Free Exp.)' : 'Pull Partition Wall'}
                    </span>
                  </button>
                </div>
              )}

              {/* Engine Cycle Step/Play */}
              {gasState.process === 'CYCLIC' && (
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    id="btn-cycle-play"
                    onClick={onToggleGasCyclePlay}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-purple-500/20"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{gasState.cyclePlaying ? 'Pause' : 'Auto Cycle'}</span>
                  </button>

                  <button
                    id="btn-cycle-step"
                    onClick={onStepGasCycle}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold uppercase tracking-wider border border-slate-700"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>Step ({gasState.cycleStep + 1}/4)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Real-time First Law Ledger */}
            <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-4 space-y-3">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex justify-between">
                <span>First Law Accounting</span>
                <span className="font-mono text-[#38BDF8]">ΔEint = Q - W</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                <div className="p-2.5 rounded-lg bg-slate-800/90 border border-slate-700">
                  <div className="text-slate-400 text-[10px] uppercase">ΔEint</div>
                  <div className="font-mono text-rose-400 font-bold text-xs mt-0.5">
                    {gasState.deltaEint.toFixed(0)} J
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-800/90 border border-slate-700">
                  <div className="text-slate-400 text-[10px] uppercase">Heat Q</div>
                  <div className="font-mono text-[#F97316] font-bold text-xs mt-0.5">
                    {gasState.heatAddedQ.toFixed(0)} J
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-800/90 border border-slate-700">
                  <div className="text-slate-400 text-[10px] uppercase">Work W</div>
                  <div className="font-mono text-[#38BDF8] font-bold text-xs mt-0.5">
                    {gasState.workDoneW.toFixed(0)} J
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODULE 3: HEAT TRANSFER MECHANICS */}
        {/* ========================================================================= */}
        {activeModule === 'HEAT_TRANSFER' && (
          <div className="space-y-5">
            {/* Mode Switcher */}
            <div>
              <h3 className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider mb-3">Transfer Mechanisms</h3>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900/60 rounded-lg border border-slate-700">
                <button
                  id="mode-conduction"
                  onClick={() => onUpdateHeat((prev) => ({ ...prev, mode: 'CONDUCTION' }))}
                  className={`py-2 rounded-md text-xs font-bold transition-all ${
                    heatState.mode === 'CONDUCTION'
                      ? 'bg-[#38BDF8] text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Conduction
                </button>
                <button
                  id="mode-convection"
                  onClick={() => onUpdateHeat((prev) => ({ ...prev, mode: 'CONVECTION' }))}
                  className={`py-2 rounded-md text-xs font-bold transition-all ${
                    heatState.mode === 'CONVECTION'
                      ? 'bg-[#38BDF8] text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Convection
                </button>
                <button
                  id="mode-radiation"
                  onClick={() => onUpdateHeat((prev) => ({ ...prev, mode: 'RADIATION' }))}
                  className={`py-2 rounded-md text-xs font-bold transition-all ${
                    heatState.mode === 'RADIATION'
                      ? 'bg-[#38BDF8] text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Radiation
                </button>
              </div>
            </div>

            {/* CONDUCTION CONTROLS */}
            {heatState.mode === 'CONDUCTION' && (
              <div className="space-y-4">
                {/* Material Presets */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/70 space-y-3">
                  <div className="text-xs text-[#38BDF8] font-bold uppercase tracking-wider">Material Presets (Thermal Conductivity k)</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {Object.entries(MATERIAL_DATA).map(([key, mat]) => (
                      <button
                        key={key}
                        id={`mat-${key.toLowerCase()}`}
                        onClick={() => {
                          const k = mat.k;
                          const H = (k * heatState.areaM2 * (heatState.tempHotC - heatState.tempColdC)) / heatState.lengthM;
                          onUpdateHeat((prev) => ({
                            ...prev,
                            material: key as any,
                            thermalConductivityK: k,
                            conductionRateH: H,
                          }));
                        }}
                        className={`p-2 rounded-lg border text-center text-[10px] font-bold transition-all ${
                          heatState.material === key
                            ? 'bg-[#38BDF8] text-slate-950 border-[#38BDF8] shadow-sm'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <div className="truncate">{mat.name}</div>
                        <div className="text-[9px] opacity-80 font-mono">{mat.k} W/m·K</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conduction Sliders */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/70 space-y-4">
                  {/* Hot Reservoir Temp */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Hot Reservoir (T_H)</label>
                      <span className="font-mono text-[#F97316] font-bold">{heatState.tempHotC} °C</span>
                    </div>
                    <input
                      id="slider-temp-hot"
                      type="range"
                      min={50}
                      max={300}
                      step={5}
                      value={heatState.tempHotC}
                      onChange={(e) => {
                        const th = parseFloat(e.target.value);
                        const H = (heatState.thermalConductivityK * heatState.areaM2 * (th - heatState.tempColdC)) / heatState.lengthM;
                        onUpdateHeat((prev) => ({ ...prev, tempHotC: th, conductionRateH: H }));
                      }}
                      className="w-full accent-[#F97316] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>

                  {/* Cold Reservoir Temp */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Cold Reservoir (T_C)</label>
                      <span className="font-mono text-[#38BDF8] font-bold">{heatState.tempColdC} °C</span>
                    </div>
                    <input
                      id="slider-temp-cold"
                      type="range"
                      min={0}
                      max={40}
                      step={2}
                      value={heatState.tempColdC}
                      onChange={(e) => {
                        const tc = parseFloat(e.target.value);
                        const H = (heatState.thermalConductivityK * heatState.areaM2 * (heatState.tempHotC - tc)) / heatState.lengthM;
                        onUpdateHeat((prev) => ({ ...prev, tempColdC: tc, conductionRateH: H }));
                      }}
                      className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>

                  {/* Rod Length (L) */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Rod Length (L)</label>
                      <span className="font-mono text-[#38BDF8] font-bold">{heatState.lengthM.toFixed(2)} m</span>
                    </div>
                    <input
                      id="slider-rod-length"
                      type="range"
                      min={0.4}
                      max={2.0}
                      step={0.05}
                      value={heatState.lengthM}
                      onChange={(e) => {
                        const l = parseFloat(e.target.value);
                        const H = (heatState.thermalConductivityK * heatState.areaM2 * (heatState.tempHotC - heatState.tempColdC)) / l;
                        onUpdateHeat((prev) => ({ ...prev, lengthM: l, conductionRateH: H }));
                      }}
                      className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>

                  {/* Cross-sectional Area (A) */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Cross Area (A)</label>
                      <span className="font-mono text-[#38BDF8] font-bold">{(heatState.areaM2 * 10000).toFixed(0)} cm²</span>
                    </div>
                    <input
                      id="slider-rod-area"
                      type="range"
                      min={0.005}
                      max={0.03}
                      step={0.001}
                      value={heatState.areaM2}
                      onChange={(e) => {
                        const a = parseFloat(e.target.value);
                        const H = (heatState.thermalConductivityK * a * (heatState.tempHotC - heatState.tempColdC)) / heatState.lengthM;
                        onUpdateHeat((prev) => ({ ...prev, areaM2: a, conductionRateH: H }));
                      }}
                      className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* CONVECTION CONTROLS */}
            {heatState.mode === 'CONVECTION' && (
              <div className="space-y-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/70 space-y-4">
                  <div className="text-xs text-[#38BDF8] font-bold uppercase tracking-wider">Rayleigh-Bénard Buoyancy Fluid</div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Temperature Difference (ΔT)</label>
                      <span className="font-mono text-[#F97316] font-bold">{heatState.convectionDeltaT} °C</span>
                    </div>
                    <input
                      id="slider-convection-dt"
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={heatState.convectionDeltaT}
                      onChange={(e) => {
                        const dt = parseFloat(e.target.value);
                        onUpdateHeat((prev) => ({ ...prev, convectionDeltaT: dt }));
                      }}
                      className="w-full accent-[#F97316] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <label className="text-xs text-slate-400 font-medium">Fluid Viscosity:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['LOW', 'MEDIUM', 'HIGH'] as const).map((visc) => (
                        <button
                          key={visc}
                          id={`visc-${visc.toLowerCase()}`}
                          onClick={() => onUpdateHeat((prev) => ({ ...prev, fluidViscosity: visc }))}
                          className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                            heatState.fluidViscosity === visc
                              ? 'bg-[#38BDF8] text-slate-950 border-[#38BDF8] shadow-sm'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                          }`}
                        >
                          {visc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* RADIATION CONTROLS */}
            {heatState.mode === 'RADIATION' && (
              <div className="space-y-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/70 space-y-4">
                  <div className="text-xs text-[#38BDF8] font-bold uppercase tracking-wider">Stefan-Boltzmann & Wien's Law</div>

                  {/* Source Temperature */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Source Temperature (T)</label>
                      <span className="font-mono text-[#F97316] font-bold">{heatState.sourceTempK} K</span>
                    </div>
                    <input
                      id="slider-rad-temp"
                      type="range"
                      min={400}
                      max={3200}
                      step={50}
                      value={heatState.sourceTempK}
                      onChange={(e) => {
                        const t = parseFloat(e.target.value);
                        const area = 0.05;
                        const p = heatState.emissivity * CONSTANTS.STEFAN_BOLTZMANN * area * (Math.pow(t, 4) - Math.pow(heatState.ambientTempK, 4));
                        const lambdaNm = (CONSTANTS.WIEN_CONSTANT / t) * 1e9;
                        onUpdateHeat((prev) => ({
                          ...prev,
                          sourceTempK: t,
                          radiationPowerW: p,
                          peakWavelengthNm: lambdaNm,
                        }));
                      }}
                      className="w-full accent-[#F97316] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>

                  {/* Emissivity */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <label className="text-slate-300">Surface Emissivity (ε)</label>
                      <span className="font-mono text-[#38BDF8] font-bold">{heatState.emissivity.toFixed(2)}</span>
                    </div>
                    <input
                      id="slider-rad-emissivity"
                      type="range"
                      min={0.1}
                      max={1.0}
                      step={0.05}
                      value={heatState.emissivity}
                      onChange={(e) => {
                        const eps = parseFloat(e.target.value);
                        const area = 0.05;
                        const p = eps * CONSTANTS.STEFAN_BOLTZMANN * area * (Math.pow(heatState.sourceTempK, 4) - Math.pow(heatState.ambientTempK, 4));
                        onUpdateHeat((prev) => ({ ...prev, emissivity: eps, radiationPowerW: p }));
                      }}
                      className="w-full accent-[#38BDF8] bg-slate-800 h-2 rounded-lg cursor-pointer appearance-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
