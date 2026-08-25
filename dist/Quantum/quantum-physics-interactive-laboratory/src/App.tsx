import React, { useState } from 'react';
import { ActiveModule } from './types';
import { Header } from './components/Header';
import { BlackBodyModule } from './components/BlackBodyModule';
import { PhotoelectricModule } from './components/PhotoelectricModule';
import { ComptonModule } from './components/ComptonModule';
import { QuizModule } from './components/QuizModule';
import { ConstantsModal } from './components/ConstantsModal';
import { Sparkles, Info, ShieldCheck, Flame, Zap, Orbit } from 'lucide-react';

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('blackbody');
  const [isConstantsModalOpen, setIsConstantsModalOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#0A0C10] text-[#E0E0E0] flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200">
      {/* Top Navigation Header */}
      <Header
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        onOpenConstants={() => setIsConstantsModalOpen(true)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 space-y-4">
        {/* Module Sub-Header Banner / Technical HUD Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0D1117] p-3.5 rounded-xl border border-[#2D333B] shadow-lg">
          <div className="flex items-center gap-3">
            {activeModule === 'blackbody' && (
              <>
                <span className="p-2 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20 font-mono text-xs font-bold">
                  MOD_01
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-wide">
                      Black Body Radiation & Planck Quantum Model
                    </h2>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono text-orange-400 bg-orange-500/10 border border-orange-500/20">
                      THERMAL_SPECTRA
                    </span>
                  </div>
                  <p className="text-xs text-[#8B949E]">
                    Cavity resonator absorption, Wien displacement peak, and UV Catastrophe resolution
                  </p>
                </div>
              </>
            )}

            {activeModule === 'photoelectric' && (
              <>
                <span className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono text-xs font-bold">
                  MOD_02
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-wide">
                      Photoelectric Effect & Einstein's Photon Theory
                    </h2>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20">
                      PHOTON_KINEMATICS
                    </span>
                  </div>
                  <p className="text-xs text-[#8B949E]">
                    Vacuum phototube kinematics, work function Φ, stopping potential V₀, and photocurrent
                  </p>
                </div>
              </>
            )}

            {activeModule === 'compton' && (
              <>
                <span className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono text-xs font-bold">
                  MOD_03
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-wide">
                      The Compton Effect & Relativistic Photon Scattering
                    </h2>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20">
                      RELATIVISTIC_COLLISION
                    </span>
                  </div>
                  <p className="text-xs text-[#8B949E]">
                    Elastic photon-electron collision, Compton shift Δλ = λ_c(1 - cos ϕ), and recoil mechanics
                  </p>
                </div>
              </>
            )}

            {activeModule === 'quiz' && (
              <>
                <span className="p-2 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 font-mono text-xs font-bold">
                  MOD_04
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#E0E0E0] uppercase tracking-wide">
                      Quantum Physics Mastery Assessment
                    </h2>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono text-green-400 bg-green-500/10 border border-green-500/20">
                      EVALUATION_MATRIX
                    </span>
                  </div>
                  <p className="text-xs text-[#8B949E]">
                    Formative evaluation spanning theoretical proofs, spectral kinematics, and calculations
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto font-mono">
            <button
              onClick={() => setIsConstantsModalOpen(true)}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161B22] hover:bg-[#21262D] border border-[#30363D] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>CONSTANTS_SHEET</span>
            </button>
          </div>
        </div>

        {/* Dynamic Module Component Rendering */}
        {activeModule === 'blackbody' && <BlackBodyModule />}
        {activeModule === 'photoelectric' && <PhotoelectricModule />}
        {activeModule === 'compton' && <ComptonModule />}
        {activeModule === 'quiz' && <QuizModule />}
      </main>

      {/* Footer / Telemetry Bar */}
      <footer className="mt-auto px-6 py-2.5 border-t border-[#2D333B] bg-[#0D1117] flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-[#8B949E] gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[#484F58] font-bold">QUANTUM LAB SUITE</span>
          <span>&copy; 2026 EDU-COLLAB</span>
        </div>
        <div className="flex items-center gap-4 text-[#8B949E]">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
            LATENCY: 12ms
          </span>
          <span>RENDER: WebGL_2.0</span>
          <span>SESSION: #QX-911</span>
        </div>
      </footer>

      {/* Physical Constants Modal */}
      <ConstantsModal
        isOpen={isConstantsModalOpen}
        onClose={() => setIsConstantsModalOpen(false)}
      />
    </div>
  );
}
