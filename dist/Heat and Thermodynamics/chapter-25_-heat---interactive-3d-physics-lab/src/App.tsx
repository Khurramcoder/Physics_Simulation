import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ActiveModule,
  JouleState,
  IdealGasState,
  HeatTransferState,
  GasProcess,
  MATERIAL_DATA,
  CONSTANTS,
} from './types';
import { ThreeCanvas } from './components/ThreeCanvas';
import { SidebarControls } from './components/SidebarControls';
import { DiagramPanel } from './components/DiagramPanel';
import { TheoryModal } from './components/TheoryModal';
import { Maximize2, Minimize2, PanelLeftClose, PanelLeft, Sparkles, BookOpen, Layers } from 'lucide-react';

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('JOULE');
  const [isTheoryOpen, setIsTheoryOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // -------------------------------------------------------------
  // STATE 1: JOULE EXPERIMENT
  // -------------------------------------------------------------
  const [jouleState, setJouleState] = useState<JouleState>({
    massKg: 20,
    heightM: 2.0,
    waterMassKg: 0.5,
    waterSpecificHeat: 4186.8, // J/(kg·K)
    initialTempC: 20.0,
    currentTempC: 20.0,
    totalWorkJ: 0,
    totalHeatCal: 0,
    isFalling: false,
    fallProgress: 0,
    paddleSpeed: 18,
    weightsGrounded: false,
    dropCount: 0,
    vibrationAmp: 0,
  });

  // -------------------------------------------------------------
  // STATE 2: IDEAL GAS & FIRST LAW
  // -------------------------------------------------------------
  const [gasState, setGasState] = useState<IdealGasState>({
    process: 'ISOTHERMAL',
    volumeL: 12.0,
    pressureAtm: 2.05,
    temperatureK: 300,
    moles: 1.0,
    gasType: 'diatomic',
    gamma: 1.4,
    heatAddedQ: 0,
    workDoneW: 0,
    deltaEint: 0,
    pistonTargetV: 12.0,
    isSimulating: true,
    isInsulated: false,
    heatSourceState: 'OFF',
    flameIntensity: 0,
    iceIntensity: 0,
    isBarrierRemoved: false,
    cycleStep: 0,
    cyclePlaying: false,
    history: [{ v: 12.0, p: 2.05, t: 300 }],
  });

  // -------------------------------------------------------------
  // STATE 3: HEAT TRANSFER MECHANICS
  // -------------------------------------------------------------
  const [heatTransferState, setHeatTransferState] = useState<HeatTransferState>({
    mode: 'CONDUCTION',
    material: 'COPPER',
    thermalConductivityK: 401,
    areaM2: 0.015, // 150 cm^2
    lengthM: 1.0,
    tempHotC: 150,
    tempColdC: 20,
    conductionRateH: (401 * 0.015 * (150 - 20)) / 1.0, // 781.95 W
    convectionDeltaT: 50,
    fluidViscosity: 'MEDIUM',
    convectionSpeed: 1.0,
    sourceTempK: 1600,
    ambientTempK: 300,
    emissivity: 0.85,
    radiationPowerW: 0.85 * CONSTANTS.STEFAN_BOLTZMANN * 0.05 * (Math.pow(1600, 4) - Math.pow(300, 4)),
    peakWavelengthNm: (CONSTANTS.WIEN_CONSTANT / 1600) * 1e9,
  });

  // -------------------------------------------------------------
  // JOULE EXPERIMENT PHYSICS LOOP (Gravity Fall Animation)
  // -------------------------------------------------------------
  useEffect(() => {
    let animFrame: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (jouleState.isFalling && !jouleState.weightsGrounded) {
        setJouleState((prev) => {
          const fallSpeed = 0.5; // fall progress per second
          const nextProgress = prev.fallProgress + fallSpeed * dt;

          if (nextProgress >= 1.0) {
            // Reached ground! Work is fully dissipated
            const dropWork = 2 * prev.massKg * CONSTANTS.g * prev.heightM;
            const newTotalWork = prev.totalWorkJ + dropWork;
            const newTotalHeatCal = newTotalWork / CONSTANTS.JOULE_EQUIVALENT;
            const deltaT = dropWork / (prev.waterMassKg * prev.waterSpecificHeat);

            return {
              ...prev,
              fallProgress: 1.0,
              isFalling: false,
              weightsGrounded: true,
              totalWorkJ: newTotalWork,
              totalHeatCal: newTotalHeatCal,
              currentTempC: prev.currentTempC + deltaT,
              dropCount: prev.dropCount + 1,
            };
          }

          // In-transit incremental work
          const dWork = 2 * prev.massKg * CONSTANTS.g * prev.heightM * (fallSpeed * dt);
          const dHeatCal = dWork / CONSTANTS.JOULE_EQUIVALENT;
          const dTemp = dWork / (prev.waterMassKg * prev.waterSpecificHeat);

          return {
            ...prev,
            fallProgress: nextProgress,
            totalWorkJ: prev.totalWorkJ + dWork,
            totalHeatCal: prev.totalHeatCal + dHeatCal,
            currentTempC: prev.currentTempC + dTemp,
          };
        });
      }

      animFrame = requestAnimationFrame(loop);
    };

    animFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrame);
  }, [jouleState.isFalling, jouleState.weightsGrounded]);

  // Joule Handlers
  const handleTriggerJouleRelease = useCallback(() => {
    if (jouleState.isFalling) return;
    setJouleState((prev) => ({
      ...prev,
      isFalling: true,
      weightsGrounded: false,
      fallProgress: 0,
    }));
  }, [jouleState.isFalling]);

  const handleResetJoule = useCallback(() => {
    setJouleState((prev) => ({
      ...prev,
      isFalling: false,
      weightsGrounded: false,
      fallProgress: 0,
      currentTempC: prev.initialTempC,
      totalWorkJ: 0,
      totalHeatCal: 0,
      dropCount: 0,
    }));
  }, []);

  const handleBurstJouleDrops = useCallback(() => {
    setJouleState((prev) => {
      const tenDropWork = 10 * (2 * prev.massKg * CONSTANTS.g * prev.heightM);
      const newTotalWork = prev.totalWorkJ + tenDropWork;
      const newTotalHeatCal = newTotalWork / CONSTANTS.JOULE_EQUIVALENT;
      const deltaT = tenDropWork / (prev.waterMassKg * prev.waterSpecificHeat);
      return {
        ...prev,
        totalWorkJ: newTotalWork,
        totalHeatCal: newTotalHeatCal,
        currentTempC: prev.currentTempC + deltaT,
        dropCount: prev.dropCount + 10,
      };
    });
  }, []);

  // -------------------------------------------------------------
  // IDEAL GAS ENGINE CYCLE AUTOMATION
  // -------------------------------------------------------------
  const cycleStates = [
    { name: 'A', v: 8.0, p: 4.0, t: 390 }, // State A: High P, Low V, High T
    { name: 'B', v: 20.0, p: 1.6, t: 390 }, // State B (Isothermal Expansion): Low P, High V, High T
    { name: 'C', v: 24.0, p: 0.9, t: 260 }, // State C (Adiabatic Expansion): Low P, High V, Low T
    { name: 'D', v: 9.6, p: 2.25, t: 260 }, // State D (Isothermal Compression): Mid P, Low V, Low T
  ];

  const handleStepGasCycle = useCallback(() => {
    setGasState((prev) => {
      const nextStep = (prev.cycleStep + 1) % 4;
      const targetState = cycleStates[nextStep];
      const dV = targetState.v - prev.volumeL;
      const dW = ((prev.pressureAtm + targetState.p) / 2) * 101.325 * dV;
      const cv = CONSTANTS.R_GAS / (prev.gamma - 1);
      const dU = prev.moles * cv * (targetState.t - prev.temperatureK);
      const dQ = dU + dW;

      return {
        ...prev,
        cycleStep: nextStep,
        volumeL: targetState.v,
        pressureAtm: targetState.p,
        temperatureK: targetState.t,
        workDoneW: prev.workDoneW + dW,
        heatAddedQ: prev.heatAddedQ + dQ,
        deltaEint: prev.deltaEint + dU,
        history: [...prev.history.slice(-40), { v: targetState.v, p: targetState.p, t: targetState.t }],
      };
    });
  }, []);

  // Auto-play cycle timer
  useEffect(() => {
    if (!gasState.cyclePlaying || gasState.process !== 'CYCLIC') return;

    const timer = setInterval(() => {
      handleStepGasCycle();
    }, 1800);

    return () => clearInterval(timer);
  }, [gasState.cyclePlaying, gasState.process, handleStepGasCycle]);

  const handleSetGasProcess = (proc: GasProcess) => {
    setGasState((prev) => ({
      ...prev,
      process: proc,
      cyclePlaying: false,
      isInsulated: proc === 'ADIABATIC',
      isBarrierRemoved: proc !== 'FREE_EXPANSION' ? false : prev.isBarrierRemoved,
    }));
  };

  const handleToggleGasCyclePlay = () => {
    setGasState((prev) => ({ ...prev, cyclePlaying: !prev.cyclePlaying }));
  };

  const handleReleaseBarrier = () => {
    setGasState((prev) => ({
      ...prev,
      isBarrierRemoved: true,
      volumeL: 24.0, // expands to fill entire vessel
      pressureAtm: prev.pressureAtm / 2.0, // P drops by half
      // T stays constant (W=0, Q=0, deltaEint=0 for free expansion of ideal gas)
    }));
  };

  const handleResetGas = () => {
    setGasState({
      process: 'ISOTHERMAL',
      volumeL: 12.0,
      pressureAtm: 2.05,
      temperatureK: 300,
      moles: 1.0,
      gasType: 'diatomic',
      gamma: 1.4,
      heatAddedQ: 0,
      workDoneW: 0,
      deltaEint: 0,
      pistonTargetV: 12.0,
      isSimulating: true,
      isInsulated: false,
      heatSourceState: 'OFF',
      flameIntensity: 0,
      iceIntensity: 0,
      isBarrierRemoved: false,
      cycleStep: 0,
      cyclePlaying: false,
      history: [{ v: 12.0, p: 2.05, t: 300 }],
    });
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // CSV Export for lab reports
  const handleExportCSV = useCallback(() => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    if (activeModule === 'JOULE') {
      csvContent += 'Timestamp,Mass_kg,Height_m,Drop_Count,Total_Work_J,Total_Heat_Cal,Delta_T_C,Current_Temp_C,Ratio_J\n';
      const dWork = 2 * jouleState.massKg * CONSTANTS.g * jouleState.heightM;
      const ratio = jouleState.totalHeatCal > 0 ? (jouleState.totalWorkJ / jouleState.totalHeatCal).toFixed(4) : '4.1868';
      csvContent += `${new Date().toISOString()},${jouleState.massKg},${jouleState.heightM},${jouleState.dropCount},${jouleState.totalWorkJ.toFixed(2)},${jouleState.totalHeatCal.toFixed(2)},${(jouleState.currentTempC - jouleState.initialTempC).toFixed(4)},${jouleState.currentTempC.toFixed(3)},${ratio}\n`;
    } else if (activeModule === 'IDEAL_GAS') {
      csvContent += 'Timestamp,Process,Volume_L,Pressure_Atm,Temperature_K,Work_Done_W,Heat_Added_Q,Delta_Eint_J\n';
      csvContent += `${new Date().toISOString()},${gasState.process},${gasState.volumeL.toFixed(2)},${gasState.pressureAtm.toFixed(3)},${gasState.temperatureK.toFixed(1)},${gasState.workDoneW.toFixed(2)},${gasState.heatAddedQ.toFixed(2)},${gasState.deltaEint.toFixed(2)}\n`;
    } else {
      csvContent += 'Timestamp,Mode,Material,k_WmK,Area_m2,Length_m,Thot_C,Tcold_C,Rate_W,Radiation_W,Peak_nm\n';
      csvContent += `${new Date().toISOString()},${heatTransferState.mode},${heatTransferState.material},${heatTransferState.thermalConductivityK},${heatTransferState.areaM2},${heatTransferState.lengthM},${heatTransferState.tempHotC},${heatTransferState.tempColdC},${heatTransferState.conductionRateH.toFixed(2)},${heatTransferState.radiationPowerW.toFixed(2)},${heatTransferState.peakWavelengthNm.toFixed(1)}\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `thermosim_${activeModule.toLowerCase()}_data.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [activeModule, jouleState, gasState, heatTransferState]);

  return (
    <div id="app-root" className="flex flex-col w-screen h-screen bg-[#0F172A] text-slate-200 overflow-hidden font-sans select-none">
      {/* Header: Professional Polish style */}
      <header className="h-16 border-b border-slate-700 bg-[#1E293B] flex items-center justify-between px-6 shrink-0 z-20">
        {/* Brand & Chapter */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors mr-1"
            title="Toggle Controls Sidebar"
          >
            {isSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
          </button>

          <div className="w-8 h-8 bg-[#38BDF8] rounded flex items-center justify-center shadow-md shadow-sky-500/20">
            <div className="w-4 h-4 border-2 border-white rotate-45" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center">
            THERMO<span className="text-[#38BDF8]">SIM</span>
            <span className="text-xs font-normal text-slate-400 ml-2 font-mono hidden sm:inline">CHAPTER 25: HEAT</span>
          </h1>
        </div>

        {/* Central Nav Tabs matching theme */}
        <nav className="flex gap-1 bg-slate-900/50 p-1 rounded-lg border border-slate-700">
          <button
            id="nav-tab-joule"
            onClick={() => setActiveModule('JOULE')}
            className={`px-4 py-1.5 rounded-md font-bold text-sm transition-all ${
              activeModule === 'JOULE'
                ? 'bg-[#38BDF8] text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white transition-colors'
            }`}
          >
            Joule Mechanical
          </button>
          <button
            id="nav-tab-gas"
            onClick={() => setActiveModule('IDEAL_GAS')}
            className={`px-4 py-1.5 rounded-md font-bold text-sm transition-all ${
              activeModule === 'IDEAL_GAS'
                ? 'bg-[#38BDF8] text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white transition-colors'
            }`}
          >
            Thermodynamics
          </button>
          <button
            id="nav-tab-heat"
            onClick={() => setActiveModule('HEAT_TRANSFER')}
            className={`px-4 py-1.5 rounded-md font-bold text-sm transition-all ${
              activeModule === 'HEAT_TRANSFER'
                ? 'bg-[#38BDF8] text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white transition-colors'
            }`}
          >
            Heat Transfer
          </button>
        </nav>

        {/* Right Status & Tools */}
        <div className="flex items-center gap-4 text-sm">
          <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>ENGINE READY</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400 font-mono">V 2.4.0</span>
          </div>

          <button
            id="btn-nav-theory"
            onClick={() => setIsTheoryOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-400 border border-slate-700 transition-all shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Theory</span>
          </button>

          <button
            id="btn-nav-fullscreen"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Multi-panel Workspace */}
      <div className="flex-1 flex flex-row min-h-0 overflow-hidden relative">
        {/* Left Sidebar Panel */}
        {isSidebarOpen && (
          <div className="w-80 md:w-84 flex-shrink-0 h-full z-10 animate-in slide-in-from-left duration-200">
            <SidebarControls
              activeModule={activeModule}
              onSelectModule={setActiveModule}
              jouleState={jouleState}
              onUpdateJoule={setJouleState}
              onTriggerJouleRelease={handleTriggerJouleRelease}
              onResetJoule={handleResetJoule}
              onBurstJouleDrops={handleBurstJouleDrops}
              gasState={gasState}
              onUpdateGas={setGasState}
              onSetGasProcess={handleSetGasProcess}
              onStepGasCycle={handleStepGasCycle}
              onToggleGasCyclePlay={handleToggleGasCyclePlay}
              onReleaseBarrier={handleReleaseBarrier}
              onResetGas={handleResetGas}
              heatState={heatTransferState}
              onUpdateHeat={setHeatTransferState}
              onOpenTheory={() => setIsTheoryOpen(true)}
            />
          </div>
        )}

        {/* Center: 3D Three.js Simulation Canvas */}
        <main className="flex-1 relative h-full min-w-0 bg-slate-950 flex flex-col overflow-hidden">
          {/* Subtle Technical Grid overlay from theme */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none z-0"
            style={{
              backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Viewport label badge */}
          <div className="absolute top-3 left-4 text-[10px] text-slate-500 font-mono tracking-widest uppercase bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800 pointer-events-none z-10">
            THREE.JS RENDER VIEWPORT [PHYSICS RIG]
          </div>

          <div className="flex-1 relative min-h-0 z-1">
            <ThreeCanvas
              activeModule={activeModule}
              jouleState={jouleState}
              gasState={gasState}
              heatTransferState={heatTransferState}
              onUpdateJoule={setJouleState}
            />
          </div>
        </main>

        {/* Right / Dynamic Mathematical Plot Panel */}
        <aside className="w-80 md:w-[410px] flex-shrink-0 h-full z-10 bg-[#1E293B] border-l border-slate-700 flex flex-col overflow-hidden">
          <DiagramPanel
            activeModule={activeModule}
            jouleState={jouleState}
            gasState={gasState}
            heatTransferState={heatTransferState}
          />
        </aside>
      </div>

      {/* Footer bar matching Professional Polish theme */}
      <footer className="h-16 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between shrink-0 z-20">
        <div className="flex gap-8 md:gap-12 items-center">
          {activeModule === 'JOULE' && (
            <>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Newtonian Work</span>
                <span className="text-base sm:text-lg font-serif text-slate-300 italic">W = 2mgh</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Heat Equivalent</span>
                <span className="text-base sm:text-lg font-serif text-slate-300 italic">J = W / Q</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Joule Constant</span>
                <span className="text-base sm:text-lg font-serif text-[#38BDF8] font-bold tracking-wider font-mono">4.1868 J/cal</span>
              </div>
            </>
          )}

          {activeModule === 'IDEAL_GAS' && (
            <>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">First Law</span>
                <span className="text-base sm:text-lg font-serif text-slate-300 italic">ΔEint = Q - W</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Work on Boundary</span>
                <span className="text-base sm:text-lg font-serif text-slate-300 italic">W = ∫ P dV</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Gas Constant R</span>
                <span className="text-base sm:text-lg font-serif text-[#38BDF8] font-bold tracking-wider font-mono">8.314 J/(mol·K)</span>
              </div>
            </>
          )}

          {activeModule === 'HEAT_TRANSFER' && (
            <>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Fourier Conduction</span>
                <span className="text-base sm:text-lg font-serif text-slate-300 italic">H = -k A (dT/dx)</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Stefan-Boltzmann</span>
                <span className="text-base sm:text-lg font-serif text-slate-300 italic">P = ε σ A (T⁴ - T₀⁴)</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Wien's Constant</span>
                <span className="text-base sm:text-lg font-serif text-[#38BDF8] font-bold tracking-wider font-mono">2.898 × 10⁻³ m·K</span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-800 rounded-md text-xs border border-slate-700 flex items-center gap-2 text-slate-300 font-mono">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="hidden sm:inline font-bold">RECORDING DATA</span>
          </div>
          <button
            id="btn-export-csv"
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-[#38BDF8]/10 text-[#38BDF8] rounded-md text-xs border border-[#38BDF8]/20 font-bold hover:bg-[#38BDF8]/20 transition-colors uppercase tracking-wider shadow-sm"
          >
            EXPORT DATA (CSV)
          </button>
        </div>
      </footer>

      {/* Chapter 25 Theory & Formulas Reference Modal */}
      <TheoryModal isOpen={isTheoryOpen} onClose={() => setIsTheoryOpen(false)} />
    </div>
  );
}
