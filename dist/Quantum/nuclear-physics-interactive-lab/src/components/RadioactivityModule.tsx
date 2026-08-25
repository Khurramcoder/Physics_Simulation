import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend, 
  Filler,
  ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { 
  Activity, 
  Play, 
  Pause, 
  RotateCcw, 
  Sliders, 
  Clock, 
  Radio, 
  BookOpen, 
  CheckCircle2, 
  Info,
  Calendar,
  Sparkles,
  Gauge
} from 'lucide-react';
import { RADIOACTIVE_ISOTOPES_PRESETS } from '../data/constants';
import { CHAPTER_54_DERIVATIONS } from '../data/derivations';
import { RadioactiveIsotope } from '../types';
import { MathView } from './MathView';
import { playGeigerClick } from '../utils/audio';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface LatticeParticle {
  id: number;
  decayed: boolean;
  decayTime: number | null;
}

export const RadioactivityModule: React.FC = () => {
  // Preset selector
  const [selectedIsotope, setSelectedIsotope] = useState<RadioactiveIsotope>(
    RADIOACTIVE_ISOTOPES_PRESETS[0] // Carbon-14
  );

  // Simulation Kinetic Parameters
  const [halfLife, setHalfLife] = useState<number>(5.0); // arbitrary simulation seconds for interactive view
  const [initialNucleiCount, setInitialNucleiCount] = useState<number>(400);
  const [simTime, setSimTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1.0);

  // Radiometric Dating Calculator State
  const [datingRemainingPercent, setDatingRemainingPercent] = useState<number>(25.0); // 25% remaining = 2 half-lives

  // Discrete Particle Decay Chamber State
  const [particles, setParticles] = useState<LatticeParticle[]>(() =>
    Array.from({ length: 400 }, (_, i) => ({ id: i, decayed: false, decayTime: null }))
  );

  const derivation = CHAPTER_54_DERIVATIONS.find((d) => d.id === 'decay_law_proofs')!;
  const lastDecaySoundRef = useRef<number>(0);

  // Decay constant lambda
  const lambda = Math.LN2 / halfLife;
  const meanLife = 1 / lambda;

  // Reset simulation
  const handleReset = () => {
    setSimTime(0);
    setParticles(
      Array.from({ length: initialNucleiCount }, (_, i) => ({
        id: i,
        decayed: false,
        decayTime: null,
      }))
    );
  };

  // Update initial particles if count slider changes
  useEffect(() => {
    handleReset();
  }, [initialNucleiCount]);

  // Simulation Tick Loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const dt = 0.05 * simSpeed;
      setSimTime((prev) => prev + dt);

      // Probabilistic decay for each undecayed particle
      // Probability of decay in time dt: P = 1 - exp(-lambda * dt)
      const pDecay = 1 - Math.exp(-lambda * dt);

      setParticles((prevParticles) => {
        let decayOccurred = false;
        const next = prevParticles.map((p) => {
          if (!p.decayed && Math.random() < pDecay) {
            decayOccurred = true;
            return { ...p, decayed: true, decayTime: simTime };
          }
          return p;
        });

        if (decayOccurred) {
          const now = Date.now();
          if (now - lastDecaySoundRef.current > 60) {
            playGeigerClick();
            lastDecaySoundRef.current = now;
          }
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isRunning, simSpeed, lambda, simTime]);

  // Undecayed & Activity Stats
  const activeCount = particles.filter((p) => !p.decayed).length;
  const currentActivitySim = (lambda * activeCount).toFixed(1);

  // Chart Data: Theoretical continuous N(t) and Activity R(t) curve
  const chartData = useMemo(() => {
    const timeSteps = 50;
    const maxPlotTime = halfLife * 4.5;
    const tValues: number[] = [];
    const nValues: { x: number; y: number }[] = [];
    const rValues: { x: number; y: number }[] = [];

    for (let i = 0; i <= timeSteps; i++) {
      const t = (i / timeSteps) * maxPlotTime;
      tValues.push(t);
      const N_t = initialNucleiCount * Math.exp(-lambda * t);
      nValues.push({ x: t, y: N_t });
      rValues.push({ x: t, y: N_t * lambda });
    }

    // Milestone points: T1/2, 2*T1/2, 3*T1/2, 4*T1/2, tau
    const milestones = [
      { t: halfLife, label: 'T₁/₂ (50%)', frac: 0.5 },
      { t: 2 * halfLife, label: '2 T₁/₂ (25%)', frac: 0.25 },
      { t: 3 * halfLife, label: '3 T₁/₂ (12.5%)', frac: 0.125 },
      { t: meanLife, label: 'τ (36.8%)', frac: 1 / Math.E },
    ].map((m) => ({
      x: m.t,
      y: initialNucleiCount * m.frac,
      label: m.label,
    }));

    return {
      datasets: [
        {
          label: 'Undecayed Nuclei N(t) = N₀ e^(-λt)',
          data: nValues,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          fill: true,
          borderWidth: 2.5,
          tension: 0.2,
          pointRadius: 0,
        },
        {
          label: 'Milestones (Half-Lives & Mean Life)',
          data: milestones,
          borderColor: '#f59e0b',
          backgroundColor: '#f59e0b',
          pointRadius: 6,
          pointHoverRadius: 8,
          showLine: false,
        },
        {
          label: 'Live Simulation Current (t, N)',
          data: [{ x: simTime, y: activeCount }],
          borderColor: '#38bdf8',
          backgroundColor: '#38bdf8',
          pointRadius: 8,
          showLine: false,
        },
      ],
    };
  }, [halfLife, initialNucleiCount, lambda, meanLife, simTime, activeCount]);

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'linear',
        title: {
          display: true,
          text: 'Elapsed Time t (seconds)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' },
        },
        min: 0,
        max: halfLife * 4.5,
        grid: { color: 'rgba(51, 65, 85, 0.4)' },
        ticks: { color: '#cbd5e1' },
      },
      y: {
        title: {
          display: true,
          text: 'Number of Active Parent Nuclei N(t)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' },
        },
        min: 0,
        max: initialNucleiCount * 1.05,
        grid: { color: 'rgba(51, 65, 85, 0.4)' },
        ticks: { color: '#cbd5e1' },
      },
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#e2e8f0', font: { size: 11 } },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#10b981',
        callbacks: {
          label: (context) => {
            const raw = context.raw as { x: number; y: number; label?: string };
            if (raw.label) return `${raw.label}: N = ${raw.y.toFixed(0)} nuclei`;
            return `t = ${raw.x.toFixed(2)} s, N = ${raw.y.toFixed(0)} (${((raw.y / initialNucleiCount) * 100).toFixed(1)}%)`;
          },
        },
      },
    },
  };

  // Radiometric Dating Calculation for real isotope
  const datingResults = useMemo(() => {
    const fraction = datingRemainingPercent / 100;
    const daughterFraction = 1 - fraction;
    const daughterToParentRatio = daughterFraction / fraction;

    // t = (T1/2 / ln 2) * ln(1 + ND / NP)
    const elapsedHalfLives = -Math.log2(fraction);
    const ageSeconds = elapsedHalfLives * selectedIsotope.halfLifeValue;

    // Convert seconds to human-readable unit
    const yr = 365.25 * 24 * 3600;
    let ageDisplay = '';
    if (ageSeconds >= yr * 1e6) {
      ageDisplay = `${(ageSeconds / (yr * 1e6)).toFixed(3)} million years`;
    } else if (ageSeconds >= yr) {
      ageDisplay = `${(ageSeconds / yr).toLocaleString(undefined, { maximumFractionDigits: 1 })} years`;
    } else if (ageSeconds >= 24 * 3600) {
      ageDisplay = `${(ageSeconds / (24 * 3600)).toFixed(2)} days`;
    } else {
      ageDisplay = `${ageSeconds.toFixed(3)} seconds`;
    }

    return {
      elapsedHalfLives: elapsedHalfLives.toFixed(3),
      daughterToParentRatio: daughterToParentRatio.toFixed(3),
      ageDisplay,
    };
  }, [datingRemainingPercent, selectedIsotope]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Module Title Banner & Isotope Selector HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-cyan-900/40 shadow-[0_0_20px_rgba(0,255,255,0.03)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400">
            <span className="w-1.5 h-3.5 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
            MODULE 03 // HALLIDAY & RESNICK §54-4
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight mt-1">
            Laws of Radioactivity, Decay Kinetics &amp; Dating
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Statistical decay law N(t) = N₀ e^(-λt), half-life T₁/₂, mean lifetime τ = 1/λ, Geiger counter emulation, and radiometric dating.
          </p>
        </div>

        {/* Real Isotope Preset Selector */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#05070a] border border-slate-800 font-mono">
          {RADIOACTIVE_ISOTOPES_PRESETS.slice(0, 5).map((iso) => (
            <button
              key={iso.id}
              onClick={() => setSelectedIsotope(iso)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedIsotope.id === iso.id
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                  : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-900 border border-transparent'
              }`}
            >
              {iso.symbol} ({iso.name.split(' ')[0]})
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Visualizer & Kinetics (7 Cols) + Mathematical Proofs (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Live Particle Chamber & Exponential Decay Graph (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Decay Graph Container */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#05070a] border border-cyan-900/40 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Radioactive Exponential Decay Plot</h3>
              </div>

              {/* Play / Pause / Reset Controls */}
              <div className="flex items-center gap-1.5 bg-[#0a0f18] p-1.5 rounded-xl border border-slate-800 text-xs font-mono">
                <button
                  onClick={() => setIsRunning(!isRunning)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors"
                >
                  {isRunning ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
                <button
                  onClick={handleReset}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                  title="Reset Nuclei Sample"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-3 bg-slate-700 mx-1" />
                <span className="font-mono text-[11px] text-slate-400 px-1">
                  t = {simTime.toFixed(1)} s ({ (simTime / halfLife).toFixed(2) } T₁/₂)
                </span>
              </div>
            </div>

            {/* Chart Canvas */}
            <div className="w-full h-[280px] sm:h-[300px]">
              <Line data={chartData} options={chartOptions} />
            </div>

            {/* Live Metrics HUD */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Remaining Parents (N)</div>
                <div className="font-mono font-bold text-emerald-300 text-sm">
                  {activeCount} / {initialNucleiCount}
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  {((activeCount / initialNucleiCount) * 100).toFixed(1)}% undecayed
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Current Activity R(t)</div>
                <div className="font-mono font-bold text-amber-300 text-sm">
                  {currentActivitySim} Bq
                </div>
                <div className="text-[10px] font-mono text-slate-500">R = λ N(t)</div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Decay Constant (λ)</div>
                <div className="font-mono font-bold text-cyan-300 text-sm">
                  {lambda.toFixed(3)} s⁻¹
                </div>
                <div className="text-[10px] font-mono text-slate-500">λ = ln(2) / T₁/₂</div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Mean Lifetime (τ)</div>
                <div className="font-mono font-bold text-rose-300 text-sm">
                  {meanLife.toFixed(2)} s
                </div>
                <div className="text-[10px] font-mono text-slate-500">τ = 1 / λ</div>
              </div>
            </div>
          </div>

          {/* Discrete 2D Particle Decay Chamber (Visual Lattice) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-slate-800 space-y-3 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
                <span className="w-1.5 h-3 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
                DISCRETE STOCHASTIC DECAY CHAMBER ({initialNucleiCount} NUCLEI)
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" /> Parent ({selectedIsotope.symbol})
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-700" /> Daughter ({selectedIsotope.daughterSymbol})
                </span>
              </div>
            </div>

            {/* Particle Dots Grid */}
            <div className="p-3 rounded-xl bg-black/50 border border-slate-800 grid grid-cols-20 sm:grid-cols-25 gap-1 max-h-[140px] overflow-y-auto">
              {particles.map((p) => (
                <div
                  key={p.id}
                  className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                    p.decayed
                      ? 'bg-slate-700 opacity-40'
                      : 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                  }`}
                  title={p.decayed ? `Decayed at t = ${p.decayTime?.toFixed(1)}s` : 'Active radioactive parent'}
                />
              ))}
            </div>

            {/* Kinetic Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1 font-mono">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Simulation Half-Life (T₁/₂):</span>
                  <span className="font-mono text-emerald-300 font-bold">{halfLife.toFixed(1)} s</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="15.0"
                  step="0.5"
                  value={halfLife}
                  onChange={(e) => setHalfLife(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Simulation Speed:</span>
                  <span className="font-mono text-amber-300 font-bold">{simSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.2"
                  value={simSpeed}
                  onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Radiometric Dating Interactive Tool */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-slate-800 space-y-3 shadow-inner">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
              <span className="w-1.5 h-3 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></span>
              RADIOMETRIC DATING SOLVER ({selectedIsotope.name} — T₁/₂ = {selectedIsotope.halfLifeDisplay})
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Remaining Parent Fraction <span className="font-mono text-cyan-400">N(t) / N₀</span>:
                </span>
                <span className="font-mono font-bold text-cyan-300 bg-[#05070a] px-2.5 py-1 rounded-lg border border-slate-800">
                  {datingRemainingPercent.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="100.0"
                step="0.5"
                value={datingRemainingPercent}
                onChange={(e) => setDatingRemainingPercent(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Daughter / Parent Ratio (ND / NP)</div>
                <div className="font-mono font-bold text-amber-300 text-sm">
                  {datingResults.daughterToParentRatio}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Elapsed Half-Lives</div>
                <div className="font-mono font-bold text-emerald-300 text-sm">
                  {datingResults.elapsedHalfLives} T₁/₂
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Calculated Sample Age</div>
                <div className="font-mono font-bold text-cyan-300 text-sm">
                  {datingResults.ageDisplay}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Step-by-Step Mathematical Derivation Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-cyan-900/40 space-y-4 max-h-[840px] overflow-y-auto shadow-2xl">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 glow-emerald">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Mathematical Proof & Derivation</h3>
                <p className="text-[11px] font-mono text-slate-400">{derivation.subtitle}</p>
              </div>
            </div>

            {/* Summary Formula Card */}
            <div className="p-3.5 rounded-xl bg-black/50 border border-emerald-500/30 text-center shadow-inner">
              <div className="text-[11px] text-emerald-300 font-mono uppercase tracking-wider font-semibold mb-1">
                DECAY LAW & HALF-LIFE EXACT RELATIONS
              </div>
              <MathView math={derivation.summaryFormula} displayMode />
            </div>

            {/* Step-by-Step Proofs */}
            <div className="space-y-3.5">
              {derivation.steps.map((step, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    {step.title}
                  </div>
                  <div className="overflow-x-auto py-1 text-slate-100 bg-[#05070a]/80 rounded-lg px-2 border border-slate-800/80">
                    <MathView math={step.latex} displayMode />
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    {step.explanation}
                  </p>
                  {step.subtext && (
                    <p className="text-[11px] text-slate-500 italic font-sans">
                      {step.subtext}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Physical Insight */}
            <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800 text-xs text-slate-300 space-y-1">
              <div className="font-mono font-semibold text-emerald-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-emerald-400" /> STATISTICAL NATURE OF RADIOACTIVITY
              </div>
              <p className="text-slate-400 leading-relaxed font-sans">
                {derivation.physicalInsight}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
