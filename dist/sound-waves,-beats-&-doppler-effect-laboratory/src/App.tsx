import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SimulationMode, MediumType, SuperpositionState, DopplerState, ProblemPreset } from './types';
import { Header } from './components/Header';
import { SidebarControls } from './components/SidebarControls';
import { ThreeSimulation } from './components/ThreeSimulation';
import { Oscilloscope } from './components/Oscilloscope';
import { ProblemSolver } from './components/ProblemSolver';
import { audioEngine } from './audio/AudioEngine';

export default function App() {
  const [mode, setMode] = useState<SimulationMode>('superposition');

  // Superposition State
  const [superposition, setSuperposition] = useState<SuperpositionState>({
    f1: 256,
    f2: 260,
    amp1: 0.8,
    amp2: 0.8,
    phase1: 0,
    phase2: 0,
    isPlaying1: false,
    isPlaying2: false,
    isPlayingBoth: false,
  });

  // Doppler State
  const [doppler, setDoppler] = useState<DopplerState>({
    sourceFreq: 1125,
    sourceVelocity: 29,
    sourceDirection: 1,
    observerVelocity: 0,
    observerDirection: 1,
    sourcePos: -25,
    observerPos: 20,
    soundSpeed: 343,
    isPlayingAudio: false,
    showWavefronts: true,
    showMachCone: true,
    showVectors: true,
    cameraView: 'perspective',
  });

  // Medium settings
  const [selectedMedium, setSelectedMedium] = useState<MediumType>('air_20');
  const [customSoundSpeed, setCustomSoundSpeed] = useState<number>(340);

  // Time & Animation Control
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [timeScale, setTimeScale] = useState<number>(1.0);
  const [simTime, setSimTime] = useState<number>(0);

  // Animation Loop for Simulation Time
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (!isPaused) {
        setSimTime(t => t + delta * timeScale);
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPaused, timeScale]);

  // Audio callback when instant Doppler frequency changes
  const handleInstantFreqChange = useCallback((fObs: number, distance: number, pan: number) => {
    if (doppler.isPlayingAudio) {
      audioEngine.updateDoppler(fObs, distance, pan);
    }
  }, [doppler.isPlayingAudio]);

  // Load Preset Case into Doppler simulation
  const handleLoadPresetToDoppler = (preset: ProblemPreset) => {
    setDoppler(prev => ({
      ...prev,
      sourceFreq: preset.given.sourceFreq,
      soundSpeed: preset.given.soundSpeed,
      sourceVelocity: preset.given.vs,
      sourceDirection: preset.given.vsDirection === 'away' ? -1 : 1,
      observerVelocity: preset.given.vo,
      observerDirection: preset.given.voDirection === 'away' ? -1 : 1,
      sourcePos: -25,
      observerPos: 20,
    }));
  };

  const handleResetTime = () => {
    setSimTime(0);
    setDoppler(prev => ({
      ...prev,
      sourcePos: -25,
      observerPos: 20,
    }));
  };

  return (
    <div id="sound-laboratory-app" className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Header */}
      <Header mode={mode} setMode={setMode} />

      {/* Main Content Layout */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-4 md:p-5 flex flex-col gap-4">
        {mode !== 'workbench' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch flex-1">
            {/* Left Column: Interactive Sidebar Controls (3.5 cols) */}
            <div className="lg:col-span-4 xl:col-span-3 flex flex-col">
              <SidebarControls
                mode={mode}
                superposition={superposition}
                setSuperposition={setSuperposition}
                doppler={doppler}
                setDoppler={setDoppler}
                selectedMedium={selectedMedium}
                setSelectedMedium={setSelectedMedium}
                customSoundSpeed={customSoundSpeed}
                setCustomSoundSpeed={setCustomSoundSpeed}
                isPaused={isPaused}
                setIsPaused={setIsPaused}
                timeScale={timeScale}
                setTimeScale={setTimeScale}
                onResetTime={handleResetTime}
              />
            </div>

            {/* Center Column: 3D Three.js Simulation Viewport (5.5 cols) */}
            <div className="lg:col-span-8 xl:col-span-5 flex flex-col min-h-[420px]">
              <ThreeSimulation
                mode={mode}
                superposition={superposition}
                doppler={doppler}
                setDoppler={setDoppler}
                isPaused={isPaused}
                timeScale={timeScale}
                simTime={simTime}
                onInstantFreqChange={handleInstantFreqChange}
              />
            </div>

            {/* Right Column: Oscilloscope & Acoustic Data Panel (3 cols) */}
            <div className="lg:col-span-12 xl:col-span-4 flex flex-col">
              <Oscilloscope
                mode={mode}
                superposition={superposition}
                doppler={doppler}
                simTime={simTime}
              />
            </div>
          </div>
        ) : (
          /* Module 3: Problem Solver & Workbench View */
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Mini 3D Simulator in Workbench */}
              <div className="lg:col-span-7 min-h-[320px]">
                <ThreeSimulation
                  mode="doppler"
                  superposition={superposition}
                  doppler={doppler}
                  setDoppler={setDoppler}
                  isPaused={isPaused}
                  timeScale={timeScale}
                  simTime={simTime}
                  onInstantFreqChange={handleInstantFreqChange}
                />
              </div>
              {/* Mini Oscilloscope in Workbench */}
              <div className="lg:col-span-5">
                <Oscilloscope
                  mode="doppler"
                  superposition={superposition}
                  doppler={doppler}
                  simTime={simTime}
                />
              </div>
            </div>

            {/* Full Problem Solver Workbench */}
            <ProblemSolver
              onLoadPresetToDoppler={handleLoadPresetToDoppler}
              doppler={doppler}
            />
          </div>
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="w-full bg-slate-950 border-t border-slate-800/80 px-4 py-2 text-xs text-slate-400 font-mono flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            Superposition & Wave Beats
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-pink-400">
            <span className="w-2 h-2 rounded-full bg-pink-400"></span>
            Acoustic Pressure ΔP(t)
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Acoustic Doppler ν'
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <span>WebGL 3D (Three.js)</span>
          <span>•</span>
          <span>Web Audio API Synth</span>
          <span>•</span>
          <span>KaTeX Physics LaTeX</span>
        </div>
      </footer>
    </div>
  );
}
