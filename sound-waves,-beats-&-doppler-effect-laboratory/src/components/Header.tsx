import React, { useState } from 'react';
import { SimulationMode } from '../types';
import { audioEngine } from '../audio/AudioEngine';
import {
  Waves,
  Radio,
  BookOpen,
  Volume2,
  VolumeX,
  Sparkles,
  Info,
  Layers,
  HelpCircle,
  X
} from 'lucide-react';
import { MathFormula } from './MathFormula';

interface HeaderProps {
  mode: SimulationMode;
  setMode: (m: SimulationMode) => void;
}

export const Header: React.FC<HeaderProps> = ({ mode, setMode }) => {
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.5);
  const [showTheoryModal, setShowTheoryModal] = useState<boolean>(false);

  const handleToggleMute = () => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    audioEngine.setMasterVolume(val);
    if (isMuted && val > 0) {
      audioEngine.toggleMute();
      setIsMuted(false);
    }
  };

  return (
    <header id="laboratory-header" className="w-full bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Title & Brand */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-pink-500/20 border border-cyan-500/30 text-cyan-400 shadow-lg shadow-cyan-500/10">
            <Waves className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                Chapter 3: Sound
              </span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">Acoustics Physics Lab</span>
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-100 tracking-tight">
              Wave Superposition, Beats & Doppler Effect
            </h1>
          </div>
        </div>

        {/* Core Navigation Module Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-semibold shadow-inner">
          <button
            id="tab-superposition-btn"
            onClick={() => {
              setMode('superposition');
              audioEngine.stopDoppler();
            }}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition-all ${
              mode === 'superposition'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>1. Superposition & Beats</span>
          </button>

          <button
            id="tab-doppler-btn"
            onClick={() => {
              setMode('doppler');
              audioEngine.stopBeats();
            }}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition-all ${
              mode === 'doppler'
                ? 'bg-red-500 text-slate-950 font-bold shadow-md shadow-red-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>2. Doppler Effect 3D</span>
          </button>

          <button
            id="tab-workbench-btn"
            onClick={() => {
              setMode('workbench');
            }}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 transition-all ${
              mode === 'workbench'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>3. Problem Workbench</span>
          </button>
        </div>

        {/* Master Audio Controls & Info */}
        <div className="flex items-center gap-3">
          {/* Master Volume & Mute */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            <button
              id="master-audio-mute-btn"
              onClick={handleToggleMute}
              className={`p-1 rounded transition-all ${
                isMuted ? 'text-red-400 hover:text-red-300' : 'text-cyan-400 hover:text-cyan-300'
              }`}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              id="master-volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-16 sm:w-20 accent-cyan-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              title="Master Audio Volume"
            />
          </div>

          {/* Theory Reference Modal Button */}
          <button
            id="theory-info-btn"
            onClick={() => setShowTheoryModal(true)}
            className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all"
            title="Acoustics Principles & Formulas Reference"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Acoustic Theory & Formula Reference Modal */}
      {showTheoryModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-slate-100">
                  Chapter 3: Sound Waves Physics Reference
                </h3>
              </div>
              <button
                id="close-theory-modal-btn"
                onClick={() => setShowTheoryModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
              {/* Section 1: Superposition & Beats */}
              <div className="bg-slate-950 p-4 rounded-xl border border-cyan-900/40 flex flex-col gap-2">
                <span className="font-bold text-cyan-300 text-sm">1. Superposition & Beat Frequency</span>
                <p className="leading-relaxed">
                  When two sound waves of slightly different frequencies <MathFormula latex="f_1" /> and <MathFormula latex="f_2" /> interfere, the resulting acoustic pressure oscillates with a modulated amplitude:
                </p>
                <div className="py-1 text-slate-100">
                  <MathFormula
                    latex="\Delta P(t) = 2 \Delta P_m \cos\left(\frac{\omega_1 - \omega_2}{2}t\right) \sin\left(\frac{\omega_1 + \omega_2}{2}t\right)"
                    displayMode
                  />
                </div>
                <p className="leading-relaxed">
                  The ear hears the carrier frequency <MathFormula latex="\nu_{avg} = \frac{\nu_1 + \nu_2}{2}" /> pulsating at the beat rate:
                </p>
                <div className="py-0.5 font-bold text-amber-400">
                  <MathFormula latex="\nu_{beat} = |\nu_1 - \nu_2|" displayMode />
                </div>
              </div>

              {/* Section 2: Doppler Effect */}
              <div className="bg-slate-950 p-4 rounded-xl border border-red-900/40 flex flex-col gap-2">
                <span className="font-bold text-red-400 text-sm">2. General Acoustic Doppler Effect</span>
                <p className="leading-relaxed">
                  The apparent pitch <MathFormula latex="\nu'" /> depends on the velocities of both source (<MathFormula latex="v_s" />) and observer (<MathFormula latex="v_o" />) relative to the stationary medium (<MathFormula latex="v" />):
                </p>
                <div className="py-1 text-slate-100">
                  <MathFormula latex="\nu' = \left(\frac{v \pm v_o}{v \mp v_s}\right) \nu" displayMode />
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li><strong>Approaching:</strong> Top (+) / Bottom (-), pitch increases.</li>
                  <li><strong>Receding:</strong> Top (-) / Bottom (+), pitch decreases.</li>
                  <li><strong>Mach Number:</strong> <MathFormula latex="M = v_s / v" /> (Shockwave cone if <MathFormula latex="M \ge 1" />).</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                id="close-theory-modal-bottom-btn"
                onClick={() => setShowTheoryModal(false)}
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all"
              >
                Close Reference
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
