import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  Zap, 
  ShieldAlert, 
  Atom, 
  Calculator, 
  BookOpen, 
  CheckCircle2, 
  Info, 
  RotateCcw,
  Sparkles,
  ArrowRight,
  Gauge
} from 'lucide-react';
import { NUCLEAR_REACTIONS_LIBRARY, PHYSICAL_CONSTANTS } from '../data/constants';
import { CHAPTER_54_DERIVATIONS } from '../data/derivations';
import { NuclearReactionPreset } from '../types';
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

export const DecayMechanismsModule: React.FC = () => {
  // Alpha Decay Potential Well State
  const [alphaEnergy, setAlphaEnergy] = useState<number>(5.5); // in MeV
  const [daughterZ, setDaughterZ] = useState<number>(82); // Lead-208 daughter
  const [nuclearRadiusR, setNuclearRadiusR] = useState<number>(7.0); // in fm

  // Beta Spectrum State
  const [betaEndpointQ, setBetaEndpointQ] = useState<number>(1.16); // in MeV (e.g. Bismuth-210)
  const [selectedBetaEnergy, setSelectedBetaEnergy] = useState<number>(0.45); // in MeV
  const [decayType, setDecayType] = useState<'beta-minus' | 'beta-plus'>('beta-minus');

  // Nuclear Reaction Calculator State
  const [selectedReactionPreset, setSelectedReactionPreset] = useState<NuclearReactionPreset>(
    NUCLEAR_REACTIONS_LIBRARY[0]
  );
  const [mTarget, setMTarget] = useState<number>(NUCLEAR_REACTIONS_LIBRARY[0].target.mass);
  const [mProjectile, setMProjectile] = useState<number>(NUCLEAR_REACTIONS_LIBRARY[0].projectile.mass);
  const [mProduct, setMProduct] = useState<number>(NUCLEAR_REACTIONS_LIBRARY[0].product.mass);
  const [mEjected, setMEjected] = useState<number>(NUCLEAR_REACTIONS_LIBRARY[0].ejected.mass);

  const derivation = CHAPTER_54_DERIVATIONS.find((d) => d.id === 'quantum_tunneling_and_beta_spectrum')!;

  // Handle Preset Change
  const applyReactionPreset = (preset: NuclearReactionPreset) => {
    setSelectedReactionPreset(preset);
    setMTarget(preset.target.mass);
    setMProjectile(preset.projectile.mass);
    setMProduct(preset.product.mass);
    setMEjected(preset.ejected.mass);
    playReactionPulse(preset.id !== 'rutherford_proton');
  };

  // Alpha Barrier & Tunneling calculations (WKB Gamow approximation)
  const alphaStats = useMemo(() => {
    // Coulomb barrier peak at r = R: V_peak = (1/4*pi*eps0) * (2 * daughterZ * e^2) / R
    const V_peak = (PHYSICAL_CONSTANTS.ke_e2_MeV_fm * 2 * daughterZ) / nuclearRadiusR; // in MeV
    // Classical turning point r_c where V(r_c) = E_alpha
    const r_c = (PHYSICAL_CONSTANTS.ke_e2_MeV_fm * 2 * daughterZ) / Math.max(alphaEnergy, 0.5); // in fm

    // Gamow exponent G approx: G ~ C * Z_daughter / sqrt(E_alpha)
    const gamowG = (1.26 * daughterZ) / Math.sqrt(Math.max(alphaEnergy, 0.1));
    const transmissionProb = Math.exp(-2 * Math.min(gamowG * 0.45, 60));

    // Approximate half life using Geiger-Nuttall empirical relation
    const log10T12_s = 1.61 * (daughterZ / Math.sqrt(alphaEnergy)) - 28.5;
    let t12Display = '';
    if (log10T12_s > 15) {
      t12Display = `~ 10^${log10T12_s.toFixed(0)} years (Extremely Long)`;
    } else if (log10T12_s > 7.5) {
      t12Display = `~ ${(Math.pow(10, log10T12_s) / (3.15e7)).toExponential(2)} years`;
    } else if (log10T12_s > 0) {
      t12Display = `~ ${Math.pow(10, log10T12_s).toFixed(1)} seconds`;
    } else {
      t12Display = `~ ${Math.pow(10, log10T12_s).toExponential(2)} seconds (Microscopic)`;
    }

    return {
      V_peak: V_peak.toFixed(1),
      r_c: r_c.toFixed(1),
      transmissionProb: transmissionProb.toExponential(3),
      t12Display,
      isTunnelingPossible: alphaEnergy < V_peak,
    };
  }, [alphaEnergy, daughterZ, nuclearRadiusR]);

  // Potential Well Curve Data for Canvas/Chart
  const potentialWellData = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    // Deep attractive nuclear well for r < R
    for (let r = 0.5; r <= nuclearRadiusR; r += 0.5) {
      points.push({ x: r, y: -40.0 }); // typical nuclear potential depth -40 MeV
    }
    // Vertical wall at r = R
    points.push({ x: nuclearRadiusR, y: parseFloat(alphaStats.V_peak) });
    // Coulomb 1/r repulsive barrier for r > R
    for (let r = nuclearRadiusR + 0.5; r <= 40; r += 1.0) {
      const v = (PHYSICAL_CONSTANTS.ke_e2_MeV_fm * 2 * daughterZ) / r;
      points.push({ x: r, y: v });
    }

    return {
      datasets: [
        {
          label: 'Nuclear Potential V(r) (MeV)',
          data: points,
          borderColor: '#f43f5e',
          borderWidth: 2.5,
          pointRadius: 0,
          fill: false,
          tension: 0.1,
        },
        {
          label: `Alpha Energy E_alpha = ${alphaEnergy} MeV`,
          data: [
            { x: 0.5, y: alphaEnergy },
            { x: parseFloat(alphaStats.r_c), y: alphaEnergy },
            { x: 40, y: alphaEnergy },
          ],
          borderColor: '#06b6d4',
          borderDash: [6, 4],
          borderWidth: 2,
          pointRadius: 0,
        },
      ],
    };
  }, [nuclearRadiusR, daughterZ, alphaStats, alphaEnergy]);

  // Beta Decay Continuous Spectrum Chart Data
  const betaSpectrumData = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    const Q = betaEndpointQ;
    const steps = 60;

    // Fermi Beta Decay phase-space formula: N(Ek) ~ sqrt(Ek * (Ek + 2*me*c^2)) * (Q - Ek)^2
    for (let i = 0; i <= steps; i++) {
      const Ek = (i / steps) * Q;
      const me_c2 = 0.511; // MeV
      const pe = Math.sqrt(Math.max(Ek * (Ek + 2 * me_c2), 0));
      const p_nu = Q - Ek;
      const intensity = pe * Math.pow(Math.max(p_nu, 0), 2);
      points.push({ x: Ek, y: intensity });
    }

    // Normalize intensity
    const maxVal = Math.max(...points.map((p) => p.y), 1);
    const normalizedPoints = points.map((p) => ({ x: p.x, y: (p.y / maxVal) * 100 }));

    return {
      datasets: [
        {
          label: `Continuous Beta Energy Distribution N(Ek)`,
          data: normalizedPoints,
          borderColor: '#818cf8',
          backgroundColor: 'rgba(129, 140, 248, 0.15)',
          fill: true,
          borderWidth: 2.5,
          tension: 0.3,
          pointRadius: 0,
        },
        {
          label: `Selected Beta Electron Ek = ${selectedBetaEnergy.toFixed(2)} MeV`,
          data: [
            {
              x: selectedBetaEnergy,
              y: ((points.find((p) => p.x >= selectedBetaEnergy)?.y || 0) / maxVal) * 100,
            },
          ],
          borderColor: '#f59e0b',
          backgroundColor: '#f59e0b',
          pointRadius: 7,
          showLine: false,
        },
      ],
    };
  }, [betaEndpointQ, selectedBetaEnergy]);

  // 3-Body Beta Sharing calculation
  const betaSharing = useMemo(() => {
    const Ek_beta = Math.min(selectedBetaEnergy, betaEndpointQ);
    const E_neutrino = Math.max(0, betaEndpointQ - Ek_beta);
    const neutrinoPercent = ((E_neutrino / betaEndpointQ) * 100).toFixed(1);
    const betaPercent = ((Ek_beta / betaEndpointQ) * 100).toFixed(1);

    return {
      Ek_beta: Ek_beta.toFixed(3),
      E_neutrino: E_neutrino.toFixed(3),
      neutrinoPercent,
      betaPercent,
    };
  }, [selectedBetaEnergy, betaEndpointQ]);

  // Nuclear Reaction Q-Value Calculation
  const reactionResults = useMemo(() => {
    const massReactants = mProjectile + mTarget;
    const massProducts = mProduct + mEjected;
    const deltaM_u = massReactants - massProducts;
    const Q_MeV = deltaM_u * PHYSICAL_CONSTANTS.u_MeV;
    const isExothermic = Q_MeV >= 0;

    // Threshold energy for endothermic reaction: K_th = |Q| * (1 + m_projectile / m_target)
    const thresholdFactor = 1 + mProjectile / mTarget;
    const K_th = !isExothermic ? Math.abs(Q_MeV) * thresholdFactor : 0;

    return {
      massReactants: massReactants.toFixed(6),
      massProducts: massProducts.toFixed(6),
      deltaM_u: deltaM_u.toFixed(6),
      Q_MeV: Q_MeV.toFixed(3),
      isExothermic,
      K_th: K_th.toFixed(3),
      thresholdFactor: thresholdFactor.toFixed(4),
    };
  }, [mTarget, mProjectile, mProduct, mEjected]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Module Title Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-cyan-900/40 shadow-[0_0_20px_rgba(0,255,255,0.03)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-rose-400">
            <span className="w-1.5 h-3.5 bg-rose-500 shadow-[0_0_8px_#f43f5e]"></span>
            MODULE 04 // HALLIDAY & RESNICK §54-5 TO §54-7
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight mt-1">
            Quantum Tunneling in Alpha Decay, Beta Spectra &amp; Reaction Q-Values
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Gamow barrier penetration, Geiger-Nuttall exponential half-life law, 3-body continuous beta decay neutrino kinetics, and reaction threshold energies.
          </p>
        </div>
      </div>

      {/* Main Grid: Interactive Sections (7 Cols) + Mathematical Proofs (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Subsection 1: Alpha Decay Potential Well & Quantum Tunneling */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#05070a] border border-cyan-900/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-sm font-mono font-bold text-white">
                <span className="w-1.5 h-3 bg-rose-500 shadow-[0_0_8px_#f43f5e]"></span>
                ALPHA DECAY NUCLEAR POTENTIAL BARRIER & GAMOW TUNNELING
              </div>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 glow-rose">
                WKB Wave Transmission
              </span>
            </div>

            {/* Potential Well Chart */}
            <div className="w-full h-[220px]">
              <Line
                data={potentialWellData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      title: { display: true, text: 'Distance from Center r (fm)', color: '#94a3b8', font: { family: 'monospace' } },
                      grid: { color: 'rgba(51, 65, 85, 0.4)' },
                      ticks: { color: '#cbd5e1', font: { family: 'monospace' } },
                    },
                    y: {
                      title: { display: true, text: 'Potential V(r) (MeV)', color: '#94a3b8', font: { family: 'monospace' } },
                      min: -45,
                      max: 40,
                      grid: { color: 'rgba(51, 65, 85, 0.4)' },
                      ticks: { color: '#cbd5e1', font: { family: 'monospace' } },
                    },
                  },
                  plugins: {
                    legend: { labels: { color: '#e2e8f0', font: { size: 10, family: 'monospace' } } },
                  },
                }}
              />
            </div>

            {/* Alpha Kinetic Energy & Barrier Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Alpha Particle Energy (E_α):</span>
                  <span className="font-mono text-cyan-300 font-bold">{alphaEnergy.toFixed(1)} MeV</span>
                </div>
                <input
                  type="range"
                  min="3.5"
                  max="9.5"
                  step="0.1"
                  value={alphaEnergy}
                  onChange={(e) => setAlphaEnergy(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>3.5 MeV (U-238)</span>
                  <span>5.5 MeV</span>
                  <span>9.0 MeV (Po-212)</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Daughter Charge (Z_daughter):</span>
                  <span className="font-mono text-amber-300 font-bold">{daughterZ} (Lead)</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="92"
                  step="1"
                  value={daughterZ}
                  onChange={(e) => setDaughterZ(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Z = 60 (Nd)</span>
                  <span>Z = 82 (Pb)</span>
                  <span>Z = 92 (U)</span>
                </div>
              </div>
            </div>

            {/* Gamow Barrier Output Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Coulomb Peak Barrier</div>
                <div className="font-mono font-bold text-rose-300">{alphaStats.V_peak} MeV</div>
                <div className="text-[10px] text-slate-500">Classically Forbidden</div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Barrier Width (rc - R)</div>
                <div className="font-mono font-bold text-amber-300">
                  {(parseFloat(alphaStats.r_c) - nuclearRadiusR).toFixed(1)} fm
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Gamow Transmission (T)</div>
                <div className="font-mono font-bold text-emerald-300">{alphaStats.transmissionProb}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <div className="text-[10px] text-slate-400">Geiger-Nuttall T₁/₂</div>
                <div className="font-mono font-bold text-cyan-300 text-[11px] truncate">
                  {alphaStats.t12Display}
                </div>
              </div>
            </div>
          </div>

          {/* Subsection 2: Continuous Beta Decay Spectrum & 3-Body Neutrino Sharing */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#05070a] border border-cyan-900/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-sm font-mono font-bold text-white">
                <span className="w-1.5 h-3 bg-indigo-500 shadow-[0_0_8px_#6366f1]"></span>
                BETA DECAY CONTINUOUS ENERGY SPECTRUM & NEUTRINO HYPOTHESIS
              </div>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-800/60 glow-cyan">
                3-Body Kinematics
              </span>
            </div>

            {/* Spectrum Chart */}
            <div className="w-full h-[200px]">
              <Line
                data={betaSpectrumData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      title: { display: true, text: 'Beta Kinetic Energy Ek (MeV)', color: '#94a3b8', font: { family: 'monospace' } },
                      grid: { color: 'rgba(51, 65, 85, 0.4)' },
                      ticks: { color: '#cbd5e1', font: { family: 'monospace' } },
                    },
                    y: {
                      title: { display: true, text: 'Relative Intensity N(Ek)', color: '#94a3b8', font: { family: 'monospace' } },
                      grid: { color: 'rgba(51, 65, 85, 0.4)' },
                      ticks: { color: '#cbd5e1', font: { family: 'monospace' } },
                    },
                  },
                  plugins: {
                    legend: { labels: { color: '#e2e8f0', font: { size: 10, family: 'monospace' } } },
                  },
                }}
              />
            </div>

            {/* Beta Kinetic Energy Sharing Slider */}
            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Select Beta Particle Kinetic Energy (<span className="font-mono text-indigo-300">E_β</span>):
                </span>
                <span className="font-mono font-bold text-indigo-300 bg-[#0a0f18] px-2.5 py-1 rounded-lg border border-slate-800">
                  {selectedBetaEnergy.toFixed(3)} MeV (Endpoint Q = {betaEndpointQ} MeV)
                </span>
              </div>
              <input
                type="range"
                min="0.0"
                max={betaEndpointQ}
                step="0.02"
                value={selectedBetaEnergy}
                onChange={(e) => setSelectedBetaEnergy(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
              />
            </div>

            {/* 3-Body Energy Sharing Visualizer Bar */}
            <div className="p-3.5 rounded-xl bg-[#0a0f18] border border-slate-800 space-y-2 text-xs font-mono shadow-inner">
              <div className="text-slate-400 font-medium">Energy Conservation Sharing: Q_β = E_β + E_ν</div>
              <div className="w-full h-4 rounded-full bg-slate-900 flex overflow-hidden border border-slate-700/50">
                <div
                  style={{ width: `${betaSharing.betaPercent}%` }}
                  className="bg-indigo-500 flex items-center justify-center text-[9px] font-bold text-white shadow-[0_0_8px_#6366f1]"
                  title={`Beta Particle: ${betaSharing.Ek_beta} MeV`}
                >
                  β: {betaSharing.betaPercent}%
                </div>
                <div
                  style={{ width: `${betaSharing.neutrinoPercent}%` }}
                  className="bg-amber-500 flex items-center justify-center text-[9px] font-bold text-slate-950 shadow-[0_0_8px_#f59e0b]"
                  title={`Neutrino: ${betaSharing.E_neutrino} MeV`}
                >
                  ν: {betaSharing.neutrinoPercent}%
                </div>
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-300">
                <span className="text-indigo-400">Beta Particle: {betaSharing.Ek_beta} MeV</span>
                <span className="text-amber-400">Neutrino (ν / ν̄): {betaSharing.E_neutrino} MeV</span>
              </div>
            </div>
          </div>

          {/* Subsection 3: Nuclear Reaction Q-Value & Threshold Calculator */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#05070a] border border-cyan-900/40 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-sm font-mono font-bold text-white">
                <span className="w-1.5 h-3 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
                NUCLEAR REACTION Q-VALUE &amp; THRESHOLD CALCULATOR
              </div>
              <div className="flex items-center gap-1 overflow-x-auto font-mono">
                {NUCLEAR_REACTIONS_LIBRARY.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyReactionPreset(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      selectedReactionPreset.id === preset.id
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/60 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                        : 'bg-[#0a0f18] text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {preset.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Reaction Symbolic Equation */}
            <div className="p-3.5 rounded-xl bg-[#0a0f18] border border-slate-800 text-center shadow-inner font-mono">
              <div className="text-xs text-slate-400 mb-1">{selectedReactionPreset.name}</div>
              <div className="text-base font-bold text-white font-mono flex items-center justify-center gap-2 flex-wrap">
                <span className="text-cyan-300">{selectedReactionPreset.projectile.symbol}</span>
                <span>+</span>
                <span className="text-cyan-300">{selectedReactionPreset.target.symbol}</span>
                <ArrowRight className="w-4 h-4 text-cyan-400" />
                <span className="text-emerald-300">{selectedReactionPreset.product.symbol}</span>
                <span>+</span>
                <span className="text-emerald-300">{selectedReactionPreset.ejected.symbol}</span>
                <span>+</span>
                <span className={reactionResults.isExothermic ? 'text-emerald-400 font-bold glow-emerald' : 'text-rose-400 font-bold glow-rose'}>
                  Q
                </span>
              </div>
            </div>

            {/* Editable Masses */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Projectile Mass (u):</label>
                <input
                  type="number"
                  step="0.000001"
                  value={mProjectile}
                  onChange={(e) => setMProjectile(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0a0f18] border border-slate-700 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Target Mass (u):</label>
                <input
                  type="number"
                  step="0.000001"
                  value={mTarget}
                  onChange={(e) => setMTarget(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0a0f18] border border-slate-700 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Product Mass (u):</label>
                <input
                  type="number"
                  step="0.000001"
                  value={mProduct}
                  onChange={(e) => setMProduct(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0a0f18] border border-slate-700 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Ejected Mass (u):</label>
                <input
                  type="number"
                  step="0.000001"
                  value={mEjected}
                  onChange={(e) => setMEjected(parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0a0f18] border border-slate-700 text-white font-mono"
                />
              </div>
            </div>

            {/* Q-Value Results */}
            <div className="p-3.5 rounded-xl bg-[#0a0f18] border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono shadow-inner">
              <div>
                <span className="text-slate-400 text-[10px]">Reaction Q-Value:</span>
                <div
                  className={`text-lg font-mono font-bold ${
                    reactionResults.isExothermic ? 'text-emerald-300' : 'text-rose-400'
                  }`}
                >
                  {reactionResults.Q_MeV} MeV
                </div>
                <div className="text-[10px] text-slate-500 font-sans">
                  {reactionResults.isExothermic ? 'Exothermic (Energy Released)' : 'Endothermic (Energy Absorbed)'}
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px]">Mass Defect (Δm):</span>
                <div className="text-base font-mono font-bold text-amber-300">
                  {reactionResults.deltaM_u} u
                </div>
                <div className="text-[10px] text-slate-500 font-sans">Reactants - Products</div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px]">Threshold Kinetic Energy (K_th):</span>
                <div className="text-base font-mono font-bold text-cyan-300">
                  {reactionResults.isExothermic ? '0.000 MeV' : `${reactionResults.K_th} MeV`}
                </div>
                <div className="text-[10px] text-slate-500 font-sans">
                  {!reactionResults.isExothermic ? '|Q| · (1 + ma/mX)' : 'Spontaneous / Zero-barrier'}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Step-by-Step Mathematical Derivations Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-cyan-900/40 space-y-4 max-h-[940px] overflow-y-auto shadow-2xl">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 glow-rose">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Mathematical Proof & Derivation</h3>
                <p className="text-[11px] font-mono text-slate-400">{derivation.subtitle}</p>
              </div>
            </div>

            {/* Summary Formula Card */}
            <div className="p-3.5 rounded-xl bg-black/50 border border-rose-500/30 text-center shadow-inner">
              <div className="text-[11px] text-rose-300 font-mono uppercase tracking-wider font-semibold mb-1">
                GAMOW TRANSMISSION & REACTION ENERGY LAWS
              </div>
              <MathView math={derivation.summaryFormula} displayMode />
            </div>

            {/* Step-by-Step Proofs */}
            <div className="space-y-3.5">
              {derivation.steps.map((step, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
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
              <div className="font-mono font-semibold text-rose-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-rose-400" /> PHYSICAL & COSMOLOGICAL INSIGHT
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
