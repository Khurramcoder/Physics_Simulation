import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  Layers, 
  Flame, 
  Split, 
  ShieldCheck, 
  Scale, 
  Calculator, 
  BookOpen, 
  CheckCircle2, 
  Info,
  Sparkles,
  Zap
} from 'lucide-react';
import { NUCLIDE_DATA_LIBRARY, PHYSICAL_CONSTANTS } from '../data/constants';
import { CHAPTER_54_DERIVATIONS } from '../data/derivations';
import { NuclideData } from '../types';
import { MathView } from './MathView';
import { playReactionPulse } from '../utils/audio';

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

export const BindingEnergyModule: React.FC = () => {
  const [selectedNuclide, setSelectedNuclide] = useState<NuclideData>(
    NUCLIDE_DATA_LIBRARY.find((n) => n.symbol === '⁵⁶Fe') || NUCLIDE_DATA_LIBRARY[16]
  );
  const [activeRegion, setActiveRegion] = useState<'all' | 'fusion' | 'peak' | 'fission'>('all');
  const [showSEMFOverlay, setShowSEMFOverlay] = useState<boolean>(true);
  
  // Custom Mass Defect Calculator State
  const [customZ, setCustomZ] = useState<number>(1);
  const [customN, setCustomN] = useState<number>(1);
  const [customMass, setCustomMass] = useState<number>(2.014102);

  // Derivation
  const derivation = CHAPTER_54_DERIVATIONS.find((d) => d.id === 'binding_energy_mass_defect')!;

  // Semi-Empirical Mass Formula (Liquid Drop Model - Bethe-Weizsäcker)
  // Parameters in MeV
  const semfCurve = useMemo(() => {
    const av = 15.75;
    const as = 17.8;
    const ac = 0.711;
    const asym = 23.7;

    const points: { A: number; ebPerA: number }[] = [];
    for (let A = 2; A <= 240; A += 2) {
      // Valley of stability empirical relation for Z
      const Z = Math.round(A / (2 + 0.015 * Math.pow(A, 2 / 3)));
      const N = A - Z;

      let delta = 0;
      if (Z % 2 === 0 && N % 2 === 0) {
        delta = 12.0 / Math.sqrt(A); // even-even
      } else if (Z % 2 !== 0 && N % 2 !== 0) {
        delta = -12.0 / Math.sqrt(A); // odd-odd
      }

      const eb =
        av * A -
        as * Math.pow(A, 2 / 3) -
        ac * ((Z * (Z - 1)) / Math.pow(A, 1 / 3)) -
        asym * (Math.pow(A - 2 * Z, 2) / A) +
        delta;

      const ebPerA = Math.max(0, eb / A);
      points.push({ A, ebPerA });
    }
    return points;
  }, []);

  // Filtered nuclides based on active region
  const highlightedNuclides = useMemo(() => {
    if (activeRegion === 'fusion') return NUCLIDE_DATA_LIBRARY.filter((n) => n.A <= 20);
    if (activeRegion === 'peak') return NUCLIDE_DATA_LIBRARY.filter((n) => n.A >= 40 && n.A <= 70);
    if (activeRegion === 'fission') return NUCLIDE_DATA_LIBRARY.filter((n) => n.A >= 80);
    return NUCLIDE_DATA_LIBRARY;
  }, [activeRegion]);

  // Chart.js Data Configuration
  const chartData = useMemo(() => {
    const sortedNuclides = [...NUCLIDE_DATA_LIBRARY].sort((a, b) => a.A - b.A);
    const experimentalPoints = sortedNuclides.map((n) => ({
      x: n.A,
      y: n.bindingEnergyPerNucleon,
      nuclide: n,
    }));

    const semfPoints = semfCurve.map((p) => ({
      x: p.A,
      y: p.ebPerA,
    }));

    return {
      datasets: [
        {
          label: 'Experimental Data (Nuclides)',
          data: experimentalPoints,
          borderColor: '#38bdf8',
          backgroundColor: (ctx: { raw?: { nuclide?: NuclideData } }) => {
            const n = ctx.raw?.nuclide;
            if (!n) return '#38bdf8';
            if (n.symbol === selectedNuclide.symbol) return '#f59e0b';
            if (n.A === 4) return '#ec4899'; // He-4 peak
            if (n.A === 56 || n.A === 62) return '#10b981'; // Fe-56 / Ni-62 peak
            return '#0284c7';
          },
          pointRadius: (ctx: { raw?: { nuclide?: NuclideData } }) => {
            const n = ctx.raw?.nuclide;
            if (!n) return 4;
            if (n.symbol === selectedNuclide.symbol) return 8;
            if (n.A <= 16 || n.A === 56 || n.A === 62 || n.A === 238) return 6;
            return 4;
          },
          pointHoverRadius: 9,
          pointBorderWidth: 2,
          pointBorderColor: '#ffffff',
          showLine: true,
          tension: 0.25,
          borderWidth: 2,
          fill: {
            target: 'origin',
            above: 'rgba(56, 189, 248, 0.05)',
          },
        },
        ...(showSEMFOverlay
          ? [
              {
                label: 'Liquid Drop Model (Bethe-Weizsäcker SEMF)',
                data: semfPoints,
                borderColor: '#f59e0b',
                borderDash: [5, 5],
                borderWidth: 1.5,
                pointRadius: 0,
                fill: false,
                tension: 0.3,
              },
            ]
          : []),
      ],
    };
  }, [selectedNuclide, showSEMFOverlay, semfCurve]);

  // Chart Options
  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event, elements) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        const sortedNuclides = [...NUCLIDE_DATA_LIBRARY].sort((a, b) => a.A - b.A);
        const clickedNuclide = sortedNuclides[index];
        if (clickedNuclide) {
          setSelectedNuclide(clickedNuclide);
          playReactionPulse(true);
        }
      }
    },
    scales: {
      x: {
        type: 'linear',
        title: {
          display: true,
          text: 'Mass Number A (Number of Nucleons)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' },
        },
        min: 0,
        max: 245,
        grid: { color: 'rgba(51, 65, 85, 0.4)' },
        ticks: { color: '#cbd5e1', stepSize: 20 },
      },
      y: {
        title: {
          display: true,
          text: 'Binding Energy per Nucleon EB/A (MeV / nucleon)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' },
        },
        min: 0,
        max: 9.5,
        grid: { color: 'rgba(51, 65, 85, 0.4)' },
        ticks: { color: '#cbd5e1', stepSize: 1.0 },
      },
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e2e8f0',
          font: { size: 11 },
          boxWidth: 14,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#38bdf8',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context) => {
            const raw = context.raw as { x: number; y: number; nuclide?: NuclideData };
            if (raw.nuclide) {
              return [
                `Nuclide: ${raw.nuclide.name} (${raw.nuclide.symbol})`,
                `Mass Number A: ${raw.x}`,
                `EB / A: ${raw.y.toFixed(3)} MeV / nucleon`,
                `Total EB: ${raw.nuclide.bindingEnergy.toFixed(2)} MeV`,
                `Atomic Mass: ${raw.nuclide.atomicMass.toFixed(6)} u`,
              ];
            }
            return `SEMF Model: ${raw.y.toFixed(3)} MeV / nucleon`;
          },
        },
      },
    },
  };

  // Custom mass defect calculations
  const customMassDefect = useMemo(() => {
    const A = customZ + customN;
    const constituentsMass = customZ * PHYSICAL_CONSTANTS.mH1_u + customN * PHYSICAL_CONSTANTS.mn_u;
    const deltaM_u = constituentsMass - customMass;
    const totalEB_MeV = deltaM_u * PHYSICAL_CONSTANTS.u_MeV;
    const ebPerNucleon = A > 0 ? totalEB_MeV / A : 0;

    return {
      A,
      constituentsMass: constituentsMass.toFixed(6),
      deltaM_u: deltaM_u.toFixed(6),
      deltaM_kg: (deltaM_u * PHYSICAL_CONSTANTS.u_kg).toExponential(4),
      totalEB_MeV: totalEB_MeV.toFixed(3),
      ebPerNucleon: ebPerNucleon.toFixed(3),
    };
  }, [customZ, customN, customMass]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Module Title Banner & Region Filter HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-cyan-900/40 shadow-[0_0_20px_rgba(0,255,255,0.03)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-amber-400">
            <span className="w-1.5 h-3.5 bg-amber-500 shadow-[0_0_8px_#f59e0b]"></span>
            MODULE 02 // HALLIDAY & RESNICK §54-3
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight mt-1">
            Nuclear Binding Energy &amp; The Curve of Stability
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Interactive binding energy per nucleon curve, Liquid Drop Bethe-Weizsäcker model, Fusion (A &lt; 20), Peak stability (Fe-56, Ni-62), and Fission (A &gt; 80).
          </p>
        </div>

        {/* Region Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#05070a] border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setActiveRegion('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeRegion === 'all'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/60 shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-900 border border-transparent'
            }`}
          >
            Full Curve (A=1–238)
          </button>
          <button
            onClick={() => {
              setActiveRegion('fusion');
              setSelectedNuclide(NUCLIDE_DATA_LIBRARY[4]); // He-4
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeRegion === 'fusion'
                ? 'bg-rose-950 text-rose-300 border border-rose-500/60 glow-rose'
                : 'text-slate-400 hover:text-rose-300 hover:bg-slate-900 border border-transparent'
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> Fusion (A &lt; 20)
          </button>
          <button
            onClick={() => {
              setActiveRegion('peak');
              setSelectedNuclide(NUCLIDE_DATA_LIBRARY[16]); // Fe-56
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeRegion === 'peak'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/60 glow-emerald'
                : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-900 border border-transparent'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Peak (Fe-56, Ni-62)
          </button>
          <button
            onClick={() => {
              setActiveRegion('fission');
              setSelectedNuclide(NUCLIDE_DATA_LIBRARY[28]); // U-235
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeRegion === 'fission'
                ? 'bg-amber-950 text-amber-300 border border-amber-500/60 glow-amber'
                : 'text-slate-400 hover:text-amber-300 hover:bg-slate-900 border border-transparent'
            }`}
          >
            <Split className="w-3.5 h-3.5" /> Fission (A &gt; 80)
          </button>
        </div>
      </div>

      {/* Main Grid: Chart & Inspector (7 Cols) + Mathematical Proofs (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive 2D Chart.js Plot & Nuclide Inspector (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Chart Container */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#05070a] border border-cyan-900/40 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Binding Energy per Nucleon Curve</h3>
              </div>

              {/* SEMF Overlay Toggle */}
              <label className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-cyan-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSEMFOverlay}
                  onChange={(e) => setShowSEMFOverlay(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span>Liquid Drop Model (SEMF) Curve</span>
              </label>
            </div>

            {/* Chart Canvas */}
            <div className="w-full h-[340px] sm:h-[380px]">
              <Line data={chartData} options={chartOptions} />
            </div>

            <div className="text-[11px] font-mono text-slate-500 text-center">
              💡 <em>Click any point along the curve to inspect nuclide energetics and mass defect in real-time.</em>
            </div>
          </div>

          {/* Active Region Physics Callout Card */}
          <div className="p-4 rounded-2xl bg-[#0a0f18] border border-slate-800 text-xs text-slate-300 shadow-inner">
            {activeRegion === 'fusion' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-mono font-bold text-rose-400">
                  <Flame className="w-4 h-4" /> THERMONUCLEAR FUSION ZONE (LIGHT NUCLEI, A &lt; 20)
                </div>
                <p className="text-slate-300 leading-relaxed font-sans">
                  The initial slope of the curve is extremely steep. Combining Deuterium (1.11 MeV/A) and Tritium (2.83 MeV/A) into Helium-4 (7.07 MeV/A) releases a massive jump of ΔE = 17.59 MeV, or 3.5 MeV per nucleon!
                </p>
              </div>
            )}
            {activeRegion === 'peak' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-mono font-bold text-emerald-400">
                  <ShieldCheck className="w-4 h-4" /> PEAK OF NUCLEAR STABILITY (NICKEL-62 &amp; IRON-56, A ≈ 56–62)
                </div>
                <p className="text-slate-300 leading-relaxed font-sans">
                  Nickel-62 has the highest binding energy per nucleon (8.795 MeV/A), closely followed by Iron-56 (8.790 MeV/A). Residing at the absolute nuclear energy minimum, they cannot release net energy via fusion or fission.
                </p>
              </div>
            )}
            {activeRegion === 'fission' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-mono font-bold text-amber-400">
                  <Split className="w-4 h-4" /> INDUCED NUCLEAR FISSION ZONE (HEAVY NUCLEI, A &gt; 80)
                </div>
                <p className="text-slate-300 leading-relaxed font-sans">
                  Due to cumulative Coulomb proton repulsion, EB/A declines from 8.8 MeV to 7.6 MeV for Uranium-235. Splitting U-235 into medium fragments climbs back toward 8.5 MeV/A, releasing ≈ 200 MeV per fission event!
                </p>
              </div>
            )}
            {activeRegion === 'all' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-mono font-bold text-cyan-400">
                  <Info className="w-4 h-4" /> GLOBAL BINDING ENERGY SATURATION PROFILE
                </div>
                <p className="text-slate-300 leading-relaxed font-sans">
                  The nearly constant EB/A ≈ 8 MeV/nucleon for A &gt; 30 confirms the <strong>saturation property</strong> of the strong nuclear force: each nucleon interacts only with its immediate nearest neighbors, exactly like molecules in a liquid drop.
                </p>
              </div>
            )}
          </div>

          {/* Selected Nuclide Energetics Card & Quick Selector */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-slate-800 space-y-3 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="text-xs font-mono font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-3 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></span>
                SELECTED NUCLIDE: <span className="text-cyan-300 font-mono font-bold">{selectedNuclide.name} ({selectedNuclide.symbol})</span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                {['²H', '⁴He', '¹²C', '¹⁶O', '⁵⁶Fe', '⁶²Ni', '²⁰⁸Pb', '²³⁵U', '²³⁸U'].map((sym) => (
                  <button
                    key={sym}
                    onClick={() => {
                      const found = NUCLIDE_DATA_LIBRARY.find((n) => n.symbol === sym);
                      if (found) setSelectedNuclide(found);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                      selectedNuclide.symbol === sym
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold glow-cyan'
                        : 'bg-[#05070a] text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Protons / Neutrons</div>
                <div className="font-mono font-bold text-white text-sm">
                  Z={selectedNuclide.Z}, N={selectedNuclide.N}
                </div>
                <div className="text-[10px] font-mono text-slate-500">A = {selectedNuclide.A}</div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Atomic Mass (m)</div>
                <div className="font-mono font-bold text-amber-300 text-sm">
                  {selectedNuclide.atomicMass.toFixed(6)} u
                </div>
                <div className="text-[10px] font-mono text-slate-500">Neutral atom mass</div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">Total Binding Energy</div>
                <div className="font-mono font-bold text-emerald-300 text-sm">
                  {selectedNuclide.bindingEnergy.toFixed(2)} MeV
                </div>
                <div className="text-[10px] font-mono text-slate-500">Δm · c²</div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400">EB per Nucleon</div>
                <div className="font-mono font-bold text-cyan-300 text-sm">
                  {selectedNuclide.bindingEnergyPerNucleon.toFixed(3)} MeV/A
                </div>
                <div className="text-[10px] font-mono text-slate-500">Stability metric</div>
              </div>
            </div>
          </div>

          {/* Interactive Mass Defect Calculator */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-slate-800 space-y-3 shadow-inner">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
              <span className="w-1.5 h-3 bg-amber-500 shadow-[0_0_8px_#f59e0b]"></span>
              MASS DEFECT & ENERGY EQUIVALENCE CALCULATOR
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-slate-400 font-mono block mb-1">Protons (Z):</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={customZ}
                  onChange={(e) => setCustomZ(parseInt(e.target.value) || 1)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#05070a] border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-mono block mb-1">Neutrons (N):</label>
                <input
                  type="number"
                  min="0"
                  max="180"
                  value={customN}
                  onChange={(e) => setCustomN(parseInt(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#05070a] border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-mono block mb-1">Measured Mass (u):</label>
                <input
                  type="number"
                  step="0.000001"
                  value={customMass}
                  onChange={(e) => setCustomMass(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#05070a] border border-slate-700 text-white font-mono"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-black/40 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div>
                <span className="text-slate-400 text-[10px]">Mass Defect Δm:</span>
                <div className="font-mono font-bold text-amber-300">
                  {customMassDefect.deltaM_u} u
                </div>
                <div className="text-[10px] text-slate-500">{customMassDefect.deltaM_kg} kg</div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px]">Total Binding Energy EB:</span>
                <div className="font-mono font-bold text-emerald-300">
                  {customMassDefect.totalEB_MeV} MeV
                </div>
                <div className="text-[10px] text-slate-500">Δm × 931.494 MeV</div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px]">Binding Energy / Nucleon:</span>
                <div className="font-mono font-bold text-cyan-300">
                  {customMassDefect.ebPerNucleon} MeV/A
                </div>
                <div className="text-[10px] text-slate-500">A = {customMassDefect.A}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Step-by-Step Mathematical Derivation Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-cyan-900/40 space-y-4 max-h-[840px] overflow-y-auto shadow-2xl">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 glow-amber">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Mathematical Proof & Derivation</h3>
                <p className="text-[11px] font-mono text-slate-400">{derivation.subtitle}</p>
              </div>
            </div>

            {/* Summary Formula Card */}
            <div className="p-3.5 rounded-xl bg-black/50 border border-amber-500/30 text-center shadow-inner">
              <div className="text-[11px] text-amber-300 font-mono uppercase tracking-wider font-semibold mb-1">
                RELATIVISTIC BINDING ENERGY FORMULA
              </div>
              <MathView math={derivation.summaryFormula} displayMode />
            </div>

            {/* Step-by-Step Proofs */}
            <div className="space-y-3.5">
              {derivation.steps.map((step, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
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
              <div className="font-mono font-semibold text-cyan-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-cyan-400" /> ASTROPHYSICAL & NUCLEAR INSIGHT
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
