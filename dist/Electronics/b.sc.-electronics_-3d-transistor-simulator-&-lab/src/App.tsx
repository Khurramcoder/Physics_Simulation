import React, { useState, useEffect, useMemo } from 'react';
import { CircuitState, ModuleTab, TransistorCalculations } from './types';
import { calculateTransistorState, PRESET_SCENARIOS } from './physics/transistorPhysics';
import { SidebarControls } from './components/SidebarControls';
import { HeaderBar } from './components/HeaderBar';
import { ThreeTransistorStage } from './components/ThreeTransistorStage';
import { CharacteristicCurvesCanvas } from './components/CharacteristicCurvesCanvas';
import { TheoryAndVivaModal } from './components/TheoryAndVivaModal';
import { MathView } from './components/MathView';
import { 
  Cpu, Activity, Zap, Layers, Sparkles, Sliders, 
  HelpCircle, ArrowRight, Gauge, CheckCircle2 
} from 'lucide-react';

export default function App() {
  // Default circuit state: Class-A Linear Amplifier configuration
  const [state, setState] = useState<CircuitState>({
    transistorType: 'NPN',
    material: 'Si',
    V_BB: 2.0,
    V_CC: 12.0,
    R_B: 100000, // 100 kΩ
    R_C: 1000,   // 1 kΩ
    beta_dc: 150,
    temperature: 25,
    acSignal: true,
    acAmplitude: 0.3,
    acFrequency: 1.5,
  });

  const [currentModule, setCurrentModule] = useState<ModuleTab>('carrier_transport');
  const [isVivaOpen, setIsVivaOpen] = useState<boolean>(false);
  const [acPhase, setAcPhase] = useState<number>(0);

  // Animate AC phase for small signal visualization
  useEffect(() => {
    let animId: number;
    let lastT = performance.now();

    const loop = (t: number) => {
      const delta = (t - lastT) / 1000;
      lastT = t;

      if (state.acSignal) {
        setAcPhase((prev) => (prev + delta * state.acFrequency * Math.PI * 2) % (Math.PI * 2));
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [state.acSignal, state.acFrequency]);

  // Real-time Physics Calculations
  const acInstantOffset = state.acSignal ? state.acAmplitude * Math.sin(acPhase) : 0;
  const calculations: TransistorCalculations = useMemo(() => {
    return calculateTransistorState(state, acInstantOffset);
  }, [state, acInstantOffset]);

  const handleReset = () => {
    setState({
      transistorType: 'NPN',
      material: 'Si',
      V_BB: 2.0,
      V_CC: 12.0,
      R_B: 100000,
      R_C: 1000,
      beta_dc: 150,
      temperature: 25,
      acSignal: true,
      acAmplitude: 0.3,
      acFrequency: 1.5,
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0B1120] text-gray-300 font-sans select-none">
      {/* Top Header Bar */}
      <HeaderBar
        state={state}
        calculations={calculations}
        onReset={handleReset}
        onOpenViva={() => setIsVivaOpen(true)}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left Sidebar: Controls & Live Equations */}
        <SidebarControls
          state={state}
          setState={setState}
          calculations={calculations}
          currentModule={currentModule}
          setCurrentModule={setCurrentModule}
          onOpenViva={() => setIsVivaOpen(true)}
        />

        {/* Center Stage: Interactive 3D WebGL Carrier Physics */}
        <main className="flex-1 flex flex-col p-2.5 gap-2.5 overflow-hidden min-w-0 bg-[#0B1120]">
          {/* Top 3D Simulation Stage */}
          <div className="flex-1 min-h-[350px] relative">
            <ThreeTransistorStage
              state={state}
              calculations={calculations}
              currentModule={currentModule}
            />
          </div>

          {/* Module Explanatory Banner & Live Physical Summary */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded p-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded bg-[#06B6D4]/10 border border-[#06B6D4]/30 flex items-center justify-center text-[#06B6D4] font-bold shrink-0 font-mono text-[10px]">
                {currentModule === 'carrier_transport' ? 'M1' : currentModule === 'common_emitter' ? 'M2' : 'M3'}
              </div>
              <div>
                <div className="font-bold text-gray-200 text-xs uppercase tracking-wide">
                  {currentModule === 'carrier_transport' && 'Module 1: Carrier Transport & Dynamic Depletion'}
                  {currentModule === 'common_emitter' && 'Module 2: Common Emitter (CE) Circuit & Hybrid (h) Model'}
                  {currentModule === 'load_line_qpoint' && 'Module 3: DC Load Line & Dynamic Q-Point Analysis'}
                </div>
                <div className="text-[11px] text-gray-400">
                  {currentModule === 'carrier_transport' && 'Emitter injects majority carriers; ~2-5% recombine in thin base (I_B), while ~95-98% are swept into collector (I_C).'}
                  {currentModule === 'common_emitter' && 'CE configuration provides high voltage & current gain. Dynamic input resistance h_ie ≈ ' + calculations.h_ie + ' Ω.'}
                  {currentModule === 'load_line_qpoint' && 'Operating point Q(' + calculations.V_CE.toFixed(2) + 'V, ' + calculations.I_C_mA.toFixed(2) + 'mA) moves dynamically along slope -1/R_C.'}
                </div>
              </div>
            </div>

            {/* Quick Math Summary Pills */}
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <span className="px-2 py-0.5 rounded bg-[#0B1120] border border-[#1E293B] text-[#EC4899] font-bold">
                I_B = {calculations.I_B_uA.toFixed(1)} µA
              </span>
              <span className="text-gray-500">× {state.beta_dc} =</span>
              <span className="px-2 py-0.5 rounded bg-[#0B1120] border border-[#1E293B] text-[#06B6D4] font-bold">
                I_C = {calculations.I_C_mA.toFixed(2)} mA
              </span>
              <span className="text-gray-500">⟹</span>
              <span className="px-2 py-0.5 rounded bg-[#0B1120] border border-[#1E293B] text-[#F59E0B] font-bold">
                I_E = {calculations.I_E_mA.toFixed(2)} mA
              </span>
            </div>
          </div>
        </main>

        {/* Right Data Panel: Real-Time Characteristic Curves */}
        <aside className="w-full lg:w-[420px] xl:w-[460px] border-t lg:border-t-0 lg:border-l border-[#1E293B] p-2.5 flex flex-col h-auto lg:h-full overflow-y-auto custom-scrollbar bg-[#0B1120]">
          <CharacteristicCurvesCanvas
            state={state}
            calculations={calculations}
            acPhase={acPhase}
          />
        </aside>
      </div>

      {/* Chapter 4 Viva Voce & Theory Reference Modal */}
      <TheoryAndVivaModal
        isOpen={isVivaOpen}
        onClose={() => setIsVivaOpen(false)}
      />
    </div>
  );
}
