import React from 'react';
import { SuperpositionState, DopplerState, SimulationMode, MediumType } from '../types';
import { MEDIUMS, calculateBeats, calculateDopplerFrequency } from '../utils/mathUtils';
import { audioEngine } from '../audio/AudioEngine';
import { MathFormula } from './MathFormula';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  Sliders,
  Sparkles,
  Zap,
  Flame,
  Wind,
  Droplets,
  Radio,
  ArrowRight,
  ArrowLeft,
  ChevronsRight,
  HelpCircle
} from 'lucide-react';

interface SidebarControlsProps {
  mode: SimulationMode;
  superposition: SuperpositionState;
  setSuperposition: React.Dispatch<React.SetStateAction<SuperpositionState>>;
  doppler: DopplerState;
  setDoppler: React.Dispatch<React.SetStateAction<DopplerState>>;
  selectedMedium: MediumType;
  setSelectedMedium: (m: MediumType) => void;
  customSoundSpeed: number;
  setCustomSoundSpeed: (v: number) => void;
  isPaused: boolean;
  setIsPaused: (p: boolean) => void;
  timeScale: number;
  setTimeScale: (ts: number) => void;
  onResetTime: () => void;
}

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  mode,
  superposition,
  setSuperposition,
  doppler,
  setDoppler,
  selectedMedium,
  setSelectedMedium,
  customSoundSpeed,
  setCustomSoundSpeed,
  isPaused,
  setIsPaused,
  timeScale,
  setTimeScale,
  onResetTime,
}) => {
  // Audio handlers for Superposition
  const handleToggleAudioWave1 = () => {
    const nextState = !superposition.isPlaying1;
    setSuperposition(prev => ({
      ...prev,
      isPlaying1: nextState,
      isPlayingBoth: nextState && prev.isPlaying2,
    }));
    audioEngine.startBeats(
      superposition.f1,
      superposition.f2,
      superposition.amp1,
      superposition.amp2,
      nextState,
      superposition.isPlaying2
    );
  };

  const handleToggleAudioWave2 = () => {
    const nextState = !superposition.isPlaying2;
    setSuperposition(prev => ({
      ...prev,
      isPlaying2: nextState,
      isPlayingBoth: prev.isPlaying1 && nextState,
    }));
    audioEngine.startBeats(
      superposition.f1,
      superposition.f2,
      superposition.amp1,
      superposition.amp2,
      superposition.isPlaying1,
      nextState
    );
  };

  const handleToggleBeatsAudio = () => {
    const nextState = !superposition.isPlayingBoth;
    setSuperposition(prev => ({
      ...prev,
      isPlaying1: nextState,
      isPlaying2: nextState,
      isPlayingBoth: nextState,
    }));
    if (nextState) {
      audioEngine.startBeats(
        superposition.f1,
        superposition.f2,
        superposition.amp1,
        superposition.amp2,
        true,
        true
      );
    } else {
      audioEngine.stopBeats();
    }
  };

  const handleToggleDopplerAudio = () => {
    const nextState = !doppler.isPlayingAudio;
    setDoppler(prev => ({ ...prev, isPlayingAudio: nextState }));
    if (nextState) {
      audioEngine.startDoppler(doppler.sourceFreq, true);
    } else {
      audioEngine.stopDoppler();
    }
  };

  // Quick preset frequency buttons for Superposition
  const setBeatsPreset = (f1: number, f2: number) => {
    setSuperposition(prev => ({
      ...prev,
      f1,
      f2,
    }));
    audioEngine.updateBeatsFrequencies(f1, f2, superposition.amp1, superposition.amp2);
  };

  const beats = calculateBeats(superposition.f1, superposition.f2, superposition.amp1, superposition.amp2);
  const dopplerCalc = calculateDopplerFrequency(
    doppler.soundSpeed,
    doppler.observerVelocity * doppler.observerDirection,
    doppler.sourceVelocity * doppler.sourceDirection,
    doppler.sourceFreq
  );

  return (
    <div id="laboratory-sidebar-controls" className="w-full bg-slate-900/95 backdrop-blur border border-slate-800 rounded-xl p-4 flex flex-col gap-4 shadow-xl overflow-y-auto max-h-full">
      {/* Simulation Timeline Controls */}
      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            id="simulation-play-pause-toggle-btn"
            onClick={() => setIsPaused(!isPaused)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
              isPaused
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button
            id="simulation-reset-time-btn"
            onClick={onResetTime}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-all"
            title="Reset Simulation Time"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Time scale speed */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-slate-400 text-[11px]">Speed:</span>
          {[0.25, 0.5, 1, 2].map(scale => (
            <button
              key={scale}
              id={`timescale-${scale}x-btn`}
              onClick={() => setTimeScale(scale)}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-all ${
                timeScale === scale
                  ? 'bg-slate-700 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {scale}x
            </button>
          ))}
        </div>
      </div>

      {/* Medium & Speed of Sound Selection */}
      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 flex flex-col gap-2">
        <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sky-400">
            <Wind className="w-3.5 h-3.5" />
            Medium & Sound Speed (v)
          </span>
          <span className="font-mono text-cyan-300">{doppler.soundSpeed} m/s</span>
        </label>
        <select
          id="acoustic-medium-select"
          value={selectedMedium}
          onChange={e => {
            const m = e.target.value as MediumType;
            setSelectedMedium(m);
            const found = MEDIUMS.find(med => med.id === m);
            if (found && m !== 'custom') {
              setDoppler(d => ({ ...d, soundSpeed: found.speedOfSound }));
            }
          }}
          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          {MEDIUMS.map(med => (
            <option key={med.id} value={med.id}>
              {med.name} ({med.speedOfSound} m/s)
            </option>
          ))}
        </select>
        {selectedMedium === 'custom' && (
          <div className="flex items-center gap-2 mt-1">
            <input
              id="custom-sound-speed-slider"
              type="range"
              min={100}
              max={2000}
              step={5}
              value={customSoundSpeed}
              onChange={e => {
                const val = Number(e.target.value);
                setCustomSoundSpeed(val);
                setDoppler(d => ({ ...d, soundSpeed: val }));
              }}
              className="w-full accent-cyan-500"
            />
            <span className="text-xs font-mono text-cyan-400 w-16 text-right">{customSoundSpeed} m/s</span>
          </div>
        )}
      </div>

      {/* MODULE 1 CONTROLS: SUPERPOSITION & BEATS */}
      {mode === 'superposition' && (
        <div className="flex flex-col gap-4">
          {/* Quick Presets */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Acoustic Presets</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                id="preset-beats-4hz-btn"
                onClick={() => setBeatsPreset(256, 260)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs text-slate-300 transition-all hover:border-cyan-500/40"
              >
                <div className="font-semibold text-cyan-300">Tuning Fork (256/260)</div>
                <div className="text-[10px] text-slate-400">Δν = 4.0 Hz Beat</div>
              </button>
              <button
                id="preset-beats-concert-a-btn"
                onClick={() => setBeatsPreset(440, 444)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs text-slate-300 transition-all hover:border-pink-500/40"
              >
                <div className="font-semibold text-pink-300">Concert A (440/444)</div>
                <div className="text-[10px] text-slate-400">Δν = 4.0 Hz Beat</div>
              </button>
              <button
                id="preset-beats-guitar-btn"
                onClick={() => setBeatsPreset(330, 332)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs text-slate-300 transition-all hover:border-amber-500/40"
              >
                <div className="font-semibold text-amber-300">Guitar E4 (330/332)</div>
                <div className="text-[10px] text-slate-400">Δν = 2.0 Hz Slow Beat</div>
              </button>
              <button
                id="preset-beats-close-btn"
                onClick={() => setBeatsPreset(512, 513)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs text-slate-300 transition-all hover:border-emerald-500/40"
              >
                <div className="font-semibold text-emerald-300">Subtle 1 Hz (512/513)</div>
                <div className="text-[10px] text-slate-400">Δν = 1.0 Hz Throbbing</div>
              </button>
            </div>
          </div>

          {/* Sound Wave 1 (Cyan) */}
          <div className="bg-slate-950/90 p-3 rounded-lg border border-cyan-900/40 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-cyan-400 glow-cyan"></span>
                <span className="text-xs font-bold text-cyan-300">Sound Wave 1 (f₁)</span>
              </div>
              <button
                id="audio-wave1-play-btn"
                onClick={handleToggleAudioWave1}
                className={`p-1.5 rounded-lg text-xs flex items-center gap-1 border transition-all ${
                  superposition.isPlaying1
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                    : 'bg-slate-900 text-cyan-400 border-cyan-500/30 hover:bg-slate-800'
                }`}
                title="Play/Mute Wave 1 Audio Tone"
              >
                {superposition.isPlaying1 ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{superposition.isPlaying1 ? 'Playing' : 'Listen'}</span>
              </button>
            </div>

            {/* f1 slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Frequency f₁:</span>
                <span className="text-cyan-300 font-bold">{superposition.f1} Hz</span>
              </div>
              <input
                id="frequency-f1-slider"
                type="range"
                min={100}
                max={1000}
                step={1}
                value={superposition.f1}
                onChange={e => {
                  const val = Number(e.target.value);
                  setSuperposition(prev => ({ ...prev, f1: val }));
                  audioEngine.updateBeatsFrequencies(val, superposition.f2, superposition.amp1, superposition.amp2);
                }}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Amplitude 1 slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Amplitude ΔPₘ₁:</span>
                <span className="text-slate-200">{superposition.amp1.toFixed(2)}</span>
              </div>
              <input
                id="amplitude-amp1-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={superposition.amp1}
                onChange={e => {
                  const val = Number(e.target.value);
                  setSuperposition(prev => ({ ...prev, amp1: val }));
                  audioEngine.updateBeatsFrequencies(superposition.f1, superposition.f2, val, superposition.amp2);
                }}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Sound Wave 2 (Magenta) */}
          <div className="bg-slate-950/90 p-3 rounded-lg border border-pink-900/40 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-pink-400 glow-magenta"></span>
                <span className="text-xs font-bold text-pink-300">Sound Wave 2 (f₂)</span>
              </div>
              <button
                id="audio-wave2-play-btn"
                onClick={handleToggleAudioWave2}
                className={`p-1.5 rounded-lg text-xs flex items-center gap-1 border transition-all ${
                  superposition.isPlaying2
                    ? 'bg-pink-500 text-slate-950 border-pink-400 font-bold'
                    : 'bg-slate-900 text-pink-400 border-pink-500/30 hover:bg-slate-800'
                }`}
                title="Play/Mute Wave 2 Audio Tone"
              >
                {superposition.isPlaying2 ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{superposition.isPlaying2 ? 'Playing' : 'Listen'}</span>
              </button>
            </div>

            {/* f2 slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Frequency f₂:</span>
                <span className="text-pink-300 font-bold">{superposition.f2} Hz</span>
              </div>
              <input
                id="frequency-f2-slider"
                type="range"
                min={100}
                max={1000}
                step={1}
                value={superposition.f2}
                onChange={e => {
                  const val = Number(e.target.value);
                  setSuperposition(prev => ({ ...prev, f2: val }));
                  audioEngine.updateBeatsFrequencies(superposition.f1, val, superposition.amp1, superposition.amp2);
                }}
                className="w-full accent-pink-500"
              />
            </div>

            {/* Amplitude 2 slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Amplitude ΔPₘ₂:</span>
                <span className="text-slate-200">{superposition.amp2.toFixed(2)}</span>
              </div>
              <input
                id="amplitude-amp2-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={superposition.amp2}
                onChange={e => {
                  const val = Number(e.target.value);
                  setSuperposition(prev => ({ ...prev, amp2: val }));
                  audioEngine.updateBeatsFrequencies(superposition.f1, superposition.f2, superposition.amp1, val);
                }}
                className="w-full accent-pink-500"
              />
            </div>
          </div>

          {/* Master Auditory Beat Pulsation Button */}
          <button
            id="play-both-beats-audio-btn"
            onClick={handleToggleBeatsAudio}
            className={`w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg border ${
              superposition.isPlayingBoth
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 shadow-amber-500/20'
                : 'bg-slate-950 hover:bg-slate-800 text-amber-400 border-amber-500/40 hover:border-amber-400'
            }`}
          >
            <Sparkles className="w-4 h-4 text-current" />
            {superposition.isPlayingBoth ? 'Stop Auditory Beats Synth' : 'Play Both (Synthesize Acoustic Beats)'}
          </button>

          {/* Live LaTeX Formulas */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
              Mathematical Derivation
            </span>
            <div className="text-slate-200 overflow-x-auto py-1">
              <MathFormula
                latex="\Delta P(t) = 2 \Delta P_m \cos\left(\frac{\omega_1 - \omega_2}{2}t\right) \sin\left(\frac{\omega_1 + \omega_2}{2}t\right)"
                displayMode
              />
            </div>
            <div className="text-slate-300 overflow-x-auto py-0.5 font-mono text-[11px]">
              <MathFormula
                latex={`\\nu_{beat} = |\\nu_1 - \\nu_2| = |${superposition.f1} - ${superposition.f2}| = ${beats.beatFreq.toFixed(1)}\\text{ Hz}`}
                displayMode
              />
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2 CONTROLS: DOPPLER EFFECT */}
      {mode === 'doppler' && (
        <div className="flex flex-col gap-4">
          {/* Audio Tone Synth for Doppler */}
          <button
            id="play-doppler-siren-btn"
            onClick={handleToggleDopplerAudio}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg border ${
              doppler.isPlayingAudio
                ? 'bg-red-500 hover:bg-red-400 text-slate-950 border-red-300'
                : 'bg-slate-950 hover:bg-slate-800 text-red-400 border-red-500/40'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            {doppler.isPlayingAudio ? 'Mute 3D Doppler Siren' : 'Enable 3D Doppler Audio Synth'}
          </button>

          {/* Source Controls (Crimson) */}
          <div className="bg-slate-950/90 p-3 rounded-lg border border-red-900/40 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 glow-crimson"></span>
                Sound Source (Police Siren)
              </span>
              <button
                id="source-direction-toggle-btn"
                onClick={() => setDoppler(d => ({ ...d, sourceDirection: d.sourceDirection === 1 ? -1 : 1 }))}
                className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 text-[10px] flex items-center gap-1"
              >
                {doppler.sourceDirection === 1 ? <ArrowRight className="w-3 h-3 text-red-400" /> : <ArrowLeft className="w-3 h-3 text-red-400" />}
                {doppler.sourceDirection === 1 ? 'Moving Right (+x)' : 'Moving Left (-x)'}
              </button>
            </div>

            {/* Source Frequency fs */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Source Pitch (ν):</span>
                <span className="text-red-400 font-bold">{doppler.sourceFreq} Hz</span>
              </div>
              <input
                id="source-frequency-slider"
                type="range"
                min={200}
                max={2500}
                step={25}
                value={doppler.sourceFreq}
                onChange={e => setDoppler(d => ({ ...d, sourceFreq: Number(e.target.value) }))}
                className="w-full accent-red-500"
              />
            </div>

            {/* Source Velocity vs */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Source Speed (vₛ):</span>
                <span className="text-red-400 font-bold">{doppler.sourceVelocity} m/s</span>
              </div>
              <input
                id="source-velocity-slider"
                type="range"
                min={0}
                max={400}
                step={2}
                value={doppler.sourceVelocity}
                onChange={e => setDoppler(d => ({ ...d, sourceVelocity: Number(e.target.value) }))}
                className="w-full accent-red-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0 m/s</span>
                <span>Mach 1: {doppler.soundSpeed} m/s</span>
              </div>
            </div>
          </div>

          {/* Observer Controls (Cyan/Emerald) */}
          <div className="bg-slate-950/90 p-3 rounded-lg border border-cyan-900/40 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 glow-cyan"></span>
                Observer (Listener)
              </span>
              <button
                id="observer-direction-toggle-btn"
                onClick={() => setDoppler(d => ({ ...d, observerDirection: d.observerDirection === 1 ? -1 : 1 }))}
                className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700 text-[10px] flex items-center gap-1"
              >
                {doppler.observerDirection === 1 ? <ArrowRight className="w-3 h-3 text-cyan-400" /> : <ArrowLeft className="w-3 h-3 text-cyan-400" />}
                {doppler.observerDirection === 1 ? 'Moving Right' : 'Moving Left'}
              </button>
            </div>

            {/* Observer Velocity vo */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Observer Speed (vₒ):</span>
                <span className="text-cyan-400 font-bold">{doppler.observerVelocity} m/s</span>
              </div>
              <input
                id="observer-velocity-slider"
                type="range"
                min={0}
                max={150}
                step={1}
                value={doppler.observerVelocity}
                onChange={e => setDoppler(d => ({ ...d, observerVelocity: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          {/* Live Doppler Equation Display */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
              General Doppler Formula
            </span>
            <div className="text-slate-200 overflow-x-auto py-1">
              <MathFormula
                latex="\nu' = \left(\frac{v \pm v_o}{v \mp v_s}\right) \nu"
                displayMode
              />
            </div>
            <div className="text-slate-300 font-mono text-[11px] overflow-x-auto">
              <MathFormula
                latex={`\\lambda' = \\frac{v - v_s}{\\nu} = \\frac{${doppler.soundSpeed} - ${doppler.sourceVelocity}}{${doppler.sourceFreq}} = ${dopplerCalc.wavelengthApproaching.toFixed(3)}\\text{ m}`}
                displayMode
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
