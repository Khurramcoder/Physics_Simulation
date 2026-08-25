import React, { useState } from 'react';
import { 
  Atom, 
  Activity, 
  Layers, 
  Zap, 
  HelpCircle, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  Info,
  Radio
} from 'lucide-react';
import { PHYSICAL_CONSTANTS } from '../data/constants';
import { MathView } from './MathView';
import { setMuteState, getMuteState } from '../utils/audio';

interface HeaderProps {
  activeModule: number;
  setActiveModule: (module: number) => void;
  showConstantsModal: boolean;
  setShowConstantsModal: (show: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  setActiveModule,
  showConstantsModal,
  setShowConstantsModal,
}) => {
  const [isMuted, setIsMuted] = useState(getMuteState());

  const handleToggleMute = () => {
    const nextState = !isMuted;
    setIsMuted(nextState);
    setMuteState(nextState);
  };

  const modules = [
    {
      id: 1,
      num: '01',
      tag: 'SCATTERING',
      title: 'Rutherford Scattering',
      icon: Atom,
    },
    {
      id: 2,
      num: '02',
      tag: 'BINDING',
      title: 'Binding Energy & Stability',
      icon: Layers,
    },
    {
      id: 3,
      num: '03',
      tag: 'RADIOACTIVITY',
      title: 'Decay Kinetics & Dating',
      icon: Activity,
    },
    {
      id: 4,
      num: '04',
      tag: 'TUNNELING',
      title: 'Tunneling & Q-Values',
      icon: Zap,
    },
    {
      id: 5,
      num: '05',
      tag: 'ASSESSMENT',
      title: 'Problem Solver Suite',
      icon: HelpCircle,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0a0f18] border-b border-cyan-900/50 shadow-[0_0_20px_rgba(0,255,255,0.05)] backdrop-blur-md">
      {/* Upper Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Reactor Logo */}
        <div className="flex items-center gap-3.5">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-500 flex items-center justify-center bg-cyan-950/50 shadow-[0_0_10px_rgba(34,211,238,0.5)]">
            <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_6px_#22d3ee]"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-cyan-400 tracking-wider text-sm flex items-center gap-1.5">
                NUCLEAR.PHYSICS <span className="text-slate-600">//</span> <span className="text-slate-300">V54.1</span>
              </span>
              <span className="hidden sm:inline px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-800/60">
                HRK 5TH ED.
              </span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 hidden md:block">
              HALLIDAY · RESNICK · KRANE // CHAPTER 54 INTERACTIVE SIMULATOR
            </div>
          </div>
        </div>

        {/* Center Console Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none" aria-label="Module Navigation">
          {modules.map((m, idx) => {
            const isActive = activeModule === m.id;
            const isFirst = idx === 0;
            const isLast = idx === modules.length - 1;
            return (
              <button
                key={m.id}
                id={`tab-module-${m.id}`}
                onClick={() => setActiveModule(m.id)}
                className={`px-3 py-1.5 text-xs font-mono font-semibold transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap border ${
                  isFirst ? 'rounded-l-lg' : ''
                } ${isLast ? 'rounded-r-lg' : ''} ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-500/60 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                    : 'bg-[#05070a]/80 text-slate-400 border-slate-800 hover:text-cyan-300 hover:bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <span className={isActive ? 'text-cyan-400 font-bold' : 'text-slate-600'}>{m.num}</span>
                <span>{m.tag}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Telemetry Cluster */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-none">
              N-DENSITY CONSTANT
            </span>
            <span className="text-xs font-mono text-emerald-400 font-medium">
              ρ ≈ 2.3e17 kg/m³
            </span>
          </div>

          <div className="hidden sm:block h-6 w-[1px] bg-slate-800"></div>

          {/* Telemetry Status Indicator */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"></div>
            <span className="text-[10px] font-mono tracking-wider text-slate-300 hidden sm:inline">
              SIMULATION ACTIVE
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              id="btn-constants-modal"
              onClick={() => setShowConstantsModal(true)}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-[#05070a] hover:bg-slate-900 border border-slate-800 hover:border-cyan-900/60 text-xs font-mono text-slate-300 hover:text-cyan-300 transition-colors flex items-center gap-1.5 shadow-inner"
              title="Fundamental Nuclear Physical Constants Reference"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline text-[11px]">CONSTANTS</span>
            </button>

            <button
              id="btn-audio-toggle"
              onClick={handleToggleMute}
              className={`p-1.5 rounded-lg border text-xs font-mono transition-all ${
                isMuted
                  ? 'bg-[#05070a] border-slate-800 text-slate-500 hover:text-slate-400'
                  : 'bg-cyan-950/40 border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/40 glow-cyan'
              }`}
              title={isMuted ? 'Unmute Audio Feedback & Geiger Counter' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

      </div>

      {/* Fundamental Constants Modal */}
      {showConstantsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0a0f18] border border-cyan-900/50 rounded-2xl max-w-2xl w-full p-6 shadow-[0_0_40px_rgba(0,0,0,0.8)] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-5 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></div>
                <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                  Nuclear Physics Constants Reference
                </h3>
              </div>
              <button
                onClick={() => setShowConstantsModal(false)}
                className="text-slate-400 hover:text-cyan-300 px-2.5 py-1 rounded bg-[#05070a] border border-slate-800 text-xs font-mono transition-colors"
              >
                [ESC / CLOSE]
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-1.5">
                <div className="text-cyan-400 font-mono font-semibold uppercase text-[11px] tracking-wider">Atomic Mass Unit (u)</div>
                <div className="font-mono text-slate-200">1 u = 1.660539 × 10⁻²⁷ kg</div>
                <div className="font-mono text-cyan-300 font-bold">1 u · c² = 931.494095 MeV</div>
                <p className="text-[11px] text-slate-500 font-sans">Defined as 1/12th the neutral mass of Carbon-12 atom.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-1.5">
                <div className="text-amber-400 font-mono font-semibold uppercase text-[11px] tracking-wider">Proton & Neutron Masses</div>
                <div className="font-mono text-slate-200">m_p = 1.007276 u (938.272 MeV)</div>
                <div className="font-mono text-slate-200">m_n = 1.008665 u (939.565 MeV)</div>
                <p className="text-[11px] text-slate-500 font-sans">m(¹H atom) = 1.007825 u with orbital electron.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-1.5">
                <div className="text-emerald-400 font-mono font-semibold uppercase text-[11px] tracking-wider">Coulomb Constant</div>
                <div className="font-mono text-slate-200">k_e · e² = 1.43996 MeV · fm</div>
                <div className="font-mono text-slate-200">ε₀ = 8.854187 × 10⁻¹² F/m</div>
                <p className="text-[11px] text-slate-500 font-sans">Useful for direct energy evaluation in nuclear fm scale.</p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-1.5">
                <div className="text-rose-400 font-mono font-semibold uppercase text-[11px] tracking-wider">Nuclear Radius & Density</div>
                <div className="font-mono text-slate-200">R = R₀ A^(1/3), R₀ = 1.20 fm</div>
                <div className="font-mono text-rose-300 font-bold">ρ_core ≈ 2.3 × 10¹⁷ kg/m³</div>
                <p className="text-[11px] text-slate-500 font-sans">Constant mass density across all stable atomic nuclei.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-xs text-cyan-200 font-mono flex items-center justify-between">
              <div>
                <span className="text-[10px] text-cyan-500 uppercase font-bold tracking-widest block">HRK CODATA SPECIFICATION</span>
                <span className="text-xs text-slate-300">Physics Vol. 2 (5th Ed.) Chapter 54 Reference Standard</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
