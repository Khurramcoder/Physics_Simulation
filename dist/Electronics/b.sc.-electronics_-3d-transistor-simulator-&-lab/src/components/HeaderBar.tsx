import React from 'react';
import { CircuitState, TransistorCalculations } from '../types';
import { MathView } from './MathView';
import { 
  Zap, Activity, Cpu, RotateCcw, HelpCircle, 
  Sparkles, Maximize2, Gauge, AlertTriangle, CheckCircle2 
} from 'lucide-react';

interface Props {
  state: CircuitState;
  calculations: TransistorCalculations;
  onReset: () => void;
  onOpenViva: () => void;
}

export const HeaderBar: React.FC<Props> = ({ state, calculations, onReset, onOpenViva }) => {
  const { transistorType, material } = state;
  const { 
    V_BE, I_B_uA, V_CE, I_C_mA, I_E_mA, 
    region, powerDissipation_mW, isOverheating 
  } = calculations;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header className="h-12 bg-[#0F172A] border-b border-[#1E293B] px-4 flex items-center justify-between gap-3 select-none shrink-0 z-20">
      {/* Title with Geometric Diamond Badge */}
      <div className="flex items-center gap-3">
        <div className="w-6 h-6 bg-[#F59E0B] rounded-sm rotate-45 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.3)] shrink-0">
          <span className="text-black font-bold text-xs -rotate-45 font-mono">T</span>
        </div>
        <div className="flex items-baseline gap-2">
          <h1 className="text-sm font-bold tracking-widest uppercase text-white">
            Transistor Lab <span className="text-gray-500 font-normal text-xs">| Chapter 04</span>
          </h1>
          <span className="hidden xl:inline text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-1.5 py-0.5 rounded-sm">
            B.Sc. Physics
          </span>
        </div>
      </div>

      {/* Physics Engine Status & Live Readout Meters */}
      <div className="hidden md:flex items-center gap-3 text-[11px]">
        {/* Engine Active Indicator */}
        <div className="flex items-center gap-1.5 text-[#10B981] font-semibold text-[10px] uppercase tracking-wider bg-[#10B981]/10 border border-[#10B981]/30 px-2 py-1 rounded">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
          <span>Physics Engine Active</span>
        </div>

        {/* Base Meter */}
        <div className="bg-[#0B1120] border border-[#1E293B] px-2.5 py-1 rounded text-xs flex items-center gap-2">
          <span className="text-[9px] uppercase text-gray-500 font-semibold">I<sub>B</sub></span>
          <span className="font-mono font-semibold text-[#EC4899]">
            {I_B_uA.toFixed(1)} µA
          </span>
          <span className="text-gray-600">|</span>
          <span className="font-mono text-gray-400 text-[11px]">{V_BE.toFixed(2)}V</span>
        </div>

        {/* Collector Meter */}
        <div className="bg-[#0B1120] border border-[#1E293B] px-2.5 py-1 rounded text-xs flex items-center gap-2">
          <span className="text-[9px] uppercase text-gray-500 font-semibold">I<sub>C</sub></span>
          <span className="font-mono font-semibold text-[#06B6D4]">
            {I_C_mA.toFixed(2)} mA
          </span>
          <span className="text-gray-600">|</span>
          <span className="font-mono text-gray-400 text-[11px]">{V_CE.toFixed(2)}V</span>
        </div>

        {/* Emitter Meter */}
        <div className="bg-[#0B1120] border border-[#1E293B] px-2.5 py-1 rounded text-xs flex items-center gap-2">
          <span className="text-[9px] uppercase text-gray-500 font-semibold">I<sub>E</sub></span>
          <span className="font-mono font-semibold text-[#F59E0B]">
            {I_E_mA.toFixed(2)} mA
          </span>
        </div>

        {/* Operating State Badge */}
        <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 ${
          region === 'active' 
            ? 'bg-[#06B6D4]/10 border-[#06B6D4]/40 text-[#06B6D4]' 
            : region === 'saturation'
            ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[#10B981]'
            : 'bg-red-500/10 border-red-500/40 text-red-400'
        }`}>
          {region} Region
        </div>
      </div>

      {/* Header Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          id="btn-header-reset"
          onClick={onReset}
          className="px-2.5 py-1 rounded bg-[#0B1120] border border-[#1E293B] hover:border-gray-600 text-gray-300 hover:text-white text-xs font-semibold tracking-wide uppercase transition flex items-center gap-1.5"
          title="Reset to Linear Amplifier defaults"
        >
          <RotateCcw className="w-3.5 h-3.5 text-gray-400" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          id="btn-header-viva"
          onClick={onOpenViva}
          className="px-2.5 py-1 rounded bg-[#F59E0B]/20 border border-[#F59E0B]/50 text-[#F59E0B] hover:bg-[#F59E0B]/30 text-xs font-bold tracking-wide uppercase transition flex items-center gap-1.5"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>Viva Guide</span>
        </button>

        <button
          id="btn-header-fullscreen"
          onClick={toggleFullscreen}
          className="p-1.5 rounded bg-[#0B1120] border border-[#1E293B] hover:border-gray-600 text-gray-400 hover:text-white transition"
          title="Toggle Fullscreen"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
