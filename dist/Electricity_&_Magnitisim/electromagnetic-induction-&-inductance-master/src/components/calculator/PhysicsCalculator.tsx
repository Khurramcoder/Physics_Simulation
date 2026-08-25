import React, { useState } from 'react';
import { MathView } from '../MathView';
import { Calculator, Zap, Activity, RotateCw, Layers, ArrowRightLeft } from 'lucide-react';
import { sound } from '../../utils/audio';

export const PhysicsCalculator: React.FC = () => {
  const [calcTab, setCalcTab] = useState<'solenoid' | 'rl' | 'motional' | 'generator' | 'transformer'>('solenoid');

  // Solenoid State
  const [solTurns, setSolTurns] = useState<number>(200);
  const [solLengthCm, setSolLengthCm] = useState<number>(15);
  const [solRadiusCm, setSolRadiusCm] = useState<number>(2.0);
  const [solMur, setSolMur] = useState<number>(1000);
  const [solCurrentA, setSolCurrentA] = useState<number>(2.5);

  // RL Transient State
  const [rlInductanceMh, setRlInductanceMh] = useState<number>(50);
  const [rlResistanceOhm, setRlResistanceOhm] = useState<number>(10);
  const [rlVoltageV, setRlVoltageV] = useState<number>(12);
  const [rlTimeMs, setRlTimeMs] = useState<number>(5);

  // Motional EMF State
  const [mBField, setMBField] = useState<number>(1.5);
  const [mVelocity, setMVelocity] = useState<number>(4.0);
  const [mLengthM, setMLengthM] = useState<number>(0.5);
  const [mResOhm, setMResOhm] = useState<number>(2.0);

  // AC Generator State
  const [gTurns, setGTurns] = useState<number>(100);
  const [gAreaM2, setGAreaM2] = useState<number>(0.05);
  const [gBField, setGBField] = useState<number>(1.2);
  const [gRpm, setGRpm] = useState<number>(1800);

  // Transformer State
  const [tNp, setTNp] = useState<number>(100);
  const [tNs, setTNs] = useState<number>(400);
  const [tVp, setTVp] = useState<number>(120);
  const [tLoadOhm, setTLoadOhm] = useState<number>(50);

  // Solenoid math
  const solMu0 = 4 * Math.PI * 1e-7;
  const solAreaM2 = Math.PI * Math.pow(solRadiusCm / 100, 2);
  const solLengthM = solLengthCm / 100;
  const solL = (solMu0 * solMur * Math.pow(solTurns, 2) * solAreaM2) / solLengthM;
  const solB = (solMu0 * solMur * solTurns * solCurrentA) / solLengthM;
  const solEnergy = 0.5 * solL * Math.pow(solCurrentA, 2);
  const solEnergyDensity = Math.pow(solB, 2) / (2 * solMu0 * solMur);

  // RL math
  const rlL_H = rlInductanceMh / 1000;
  const rlTau_s = rlL_H / rlResistanceOhm;
  const rlI_max = rlVoltageV / rlResistanceOhm;
  const rlT_s = rlTimeMs / 1000;
  const rlI_t = rlI_max * (1 - Math.exp(-rlT_s / rlTau_s));
  const rlVL_t = rlVoltageV * Math.exp(-rlT_s / rlTau_s);
  const rlT99_ms = 4.6 * rlTau_s * 1000;

  // Motional math
  const mEmf = mBField * mVelocity * mLengthM;
  const mCurrent = mEmf / mResOhm;
  const mForce = (Math.pow(mBField, 2) * Math.pow(mLengthM, 2) * mVelocity) / mResOhm;
  const mPower = Math.pow(mCurrent, 2) * mResOhm;

  // Generator math
  const gFreq = gRpm / 60;
  const gOmega = 2 * Math.PI * gFreq;
  const gEmfPeak = gTurns * gBField * gAreaM2 * gOmega;
  const gEmfRms = gEmfPeak / Math.SQRT2;

  // Transformer math
  const tRatio = tNs / tNp;
  const tVs = tVp * tRatio;
  const tIs = tVs / tLoadOhm;
  const tIp = tIs * tRatio;
  const tZp = tLoadOhm / Math.pow(tRatio, 2);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-950 text-teal-400 border border-teal-800">
                Precision Laboratory Solvers
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                Electromagnetic Induction Calculator Suite
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              Interactive precision numerical calculators for inductors, transient circuits, motional EMF, transformers, and alternators.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800">
        {[
          { id: 'solenoid', label: '1. Solenoid & Inductance', icon: <Zap className="w-3.5 h-3.5 text-cyan-400" /> },
          { id: 'rl', label: '2. RL Transient Analysis', icon: <Activity className="w-3.5 h-3.5 text-rose-400" /> },
          { id: 'motional', label: '3. Motional EMF & Braking', icon: <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" /> },
          { id: 'generator', label: '4. AC Alternator Specs', icon: <RotateCw className="w-3.5 h-3.5 text-violet-400" /> },
          { id: 'transformer', label: '5. Transformer & Impedance', icon: <Layers className="w-3.5 h-3.5 text-amber-400" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              sound.playClick();
              setCalcTab(tab.id as any);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              calcTab === tab.id
                ? 'bg-slate-800 text-white border-slate-600 shadow-sm'
                : 'text-slate-400 border-transparent hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Calculator Body */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        {/* SOLENOID CALCULATOR */}
        {calcTab === 'solenoid' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-cyan-300">Input Parameters</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Number of Turns (<MathView math="N" />):</label>
                  <input
                    type="number"
                    value={solTurns}
                    onChange={(e) => setSolTurns(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Length (<MathView math="l" /> in cm):</label>
                    <input
                      type="number"
                      value={solLengthCm}
                      onChange={(e) => setSolLengthCm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Radius (<MathView math="r" /> in cm):</label>
                    <input
                      type="number"
                      value={solRadiusCm}
                      onChange={(e) => setSolRadiusCm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Relative Permeability (<MathView math="\mu_r" />):</label>
                    <input
                      type="number"
                      value={solMur}
                      onChange={(e) => setSolMur(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Current (<MathView math="I" /> in Amps):</label>
                    <input
                      type="number"
                      value={solCurrentA}
                      onChange={(e) => setSolCurrentA(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-cyan-300">Computed Laboratory Results</h3>
              <div className="space-y-2.5 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Self-Inductance (<MathView math="L" />):</span>
                  <span className="text-cyan-300 font-bold text-sm">{(solL * 1000).toFixed(3)} mH ({solL.toExponential(3)} H)</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Internal Field (<MathView math="B" />):</span>
                  <span className="text-amber-300 font-bold text-sm">{solB.toFixed(4)} Tesla</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Stored Energy (<MathView math="U = \frac{1}{2}LI^2" />):</span>
                  <span className="text-emerald-300 font-bold text-sm">{(solEnergy * 1000).toFixed(3)} mJ</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Energy Density (<MathView math="u_B" />):</span>
                  <span className="text-purple-300 font-bold text-sm">{solEnergyDensity.toFixed(2)} J/m³</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RL TRANSIENT CALCULATOR */}
        {calcTab === 'rl' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-rose-400">RL Circuit Inputs</h3>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Inductance (<MathView math="L" /> in mH):</label>
                    <input
                      type="number"
                      value={rlInductanceMh}
                      onChange={(e) => setRlInductanceMh(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Resistance (<MathView math="R" /> in Ω):</label>
                    <input
                      type="number"
                      value={rlResistanceOhm}
                      onChange={(e) => setRlResistanceOhm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">DC Voltage (<MathView math="V_0" /> in Volts):</label>
                    <input
                      type="number"
                      value={rlVoltageV}
                      onChange={(e) => setRlVoltageV(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Evaluation Time (<MathView math="t" /> in ms):</label>
                    <input
                      type="number"
                      value={rlTimeMs}
                      onChange={(e) => setRlTimeMs(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-rose-400">Transient Output</h3>
              <div className="space-y-2.5 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Time Constant (<MathView math="\tau = L/R" />):</span>
                  <span className="text-cyan-300 font-bold text-sm">{(rlTau_s * 1000).toFixed(3)} ms</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Steady State Current (<MathView math="I_{\text{max}}" />):</span>
                  <span className="text-amber-300 font-bold text-sm">{rlI_max.toFixed(3)} Amps</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Current at <MathView math={`t=${rlTimeMs}\\text{ms}`} />:</span>
                  <span className="text-emerald-300 font-bold text-sm">{rlI_t.toFixed(3)} A ({((rlI_t / rlI_max) * 100).toFixed(1)}%)</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Back EMF <MathView math={`V_L(${rlTimeMs}\\text{ms})`} />:</span>
                  <span className="text-rose-400 font-bold text-sm">{rlVL_t.toFixed(3)} Volts</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">99% Full Rise Time (<MathView math="4.6\tau" />):</span>
                  <span className="text-purple-300 font-bold text-sm">{rlT99_ms.toFixed(2)} ms</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MOTIONAL EMF CALCULATOR */}
        {calcTab === 'motional' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-emerald-400">Motional Slider Inputs</h3>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Magnetic Field (<MathView math="B" /> in Tesla):</label>
                    <input
                      type="number"
                      value={mBField}
                      onChange={(e) => setMBField(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Velocity (<MathView math="v" /> in m/s):</label>
                    <input
                      type="number"
                      value={mVelocity}
                      onChange={(e) => setMVelocity(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Rod Length (<MathView math="l" /> in meters):</label>
                    <input
                      type="number"
                      value={mLengthM}
                      onChange={(e) => setMLengthM(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Resistance (<MathView math="R" /> in Ω):</label>
                    <input
                      type="number"
                      value={mResOhm}
                      onChange={(e) => setMResOhm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-emerald-400">Lorentz & Power Calculations</h3>
              <div className="space-y-2.5 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Motional EMF (<MathView math="\mathcal{E} = Bvl" />):</span>
                  <span className="text-emerald-300 font-bold text-sm">{mEmf.toFixed(3)} Volts</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Induced Current (<MathView math="I = \mathcal{E}/R" />):</span>
                  <span className="text-cyan-300 font-bold text-sm">{mCurrent.toFixed(3)} Amps</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Opposing Braking Force (<MathView math="F = IlB" />):</span>
                  <span className="text-rose-400 font-bold text-sm">{mForce.toFixed(3)} Newtons</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Electrical Power Dissipated:</span>
                  <span className="text-amber-300 font-bold text-sm">{mPower.toFixed(3)} Watts</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AC GENERATOR CALCULATOR */}
        {calcTab === 'generator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-violet-400">Alternator Generator Specs</h3>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Armature Turns (<MathView math="N" />):</label>
                    <input
                      type="number"
                      value={gTurns}
                      onChange={(e) => setGTurns(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Coil Area (<MathView math="A" /> in m²):</label>
                    <input
                      type="number"
                      value={gAreaM2}
                      onChange={(e) => setGAreaM2(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Magnetic Field (<MathView math="B" /> in Tesla):</label>
                    <input
                      type="number"
                      value={gBField}
                      onChange={(e) => setGBField(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Rotational Speed (RPM):</label>
                    <input
                      type="number"
                      value={gRpm}
                      onChange={(e) => setGRpm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-violet-400">Voltage & Harmonic Output</h3>
              <div className="space-y-2.5 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Electrical Frequency (<MathView math="f" />):</span>
                  <span className="text-cyan-300 font-bold text-sm">{gFreq.toFixed(1)} Hz ({gOmega.toFixed(1)} rad/s)</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Peak Voltage (<MathView math="\mathcal{E}_0 = NBA\omega" />):</span>
                  <span className="text-amber-300 font-bold text-sm">{gEmfPeak.toFixed(2)} Volts</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">RMS Voltage (<MathView math="\mathcal{E}_0/\sqrt{2}" />):</span>
                  <span className="text-violet-300 font-bold text-sm">{gEmfRms.toFixed(2)} Volts</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TRANSFORMER CALCULATOR */}
        {calcTab === 'transformer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-amber-400">Transformer Turns & Load</h3>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Primary Turns (<MathView math="N_p" />):</label>
                    <input
                      type="number"
                      value={tNp}
                      onChange={(e) => setTNp(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Secondary Turns (<MathView math="N_s" />):</label>
                    <input
                      type="number"
                      value={tNs}
                      onChange={(e) => setTNs(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Primary Voltage (<MathView math="V_p" /> in Volts):</label>
                    <input
                      type="number"
                      value={tVp}
                      onChange={(e) => setTVp(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Secondary Load (<MathView math="R_L" /> in Ω):</label>
                    <input
                      type="number"
                      value={tLoadOhm}
                      onChange={(e) => setTLoadOhm(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-base font-bold text-amber-400">Secondary & Reflected Impedance</h3>
              <div className="space-y-2.5 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Turns Ratio (<MathView math="a = N_s/N_p" />):</span>
                  <span className="text-cyan-300 font-bold text-sm">{tRatio.toFixed(2)}x ({tRatio > 1 ? 'Step-Up' : 'Step-Down'})</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Secondary Voltage (<MathView math="V_s" />):</span>
                  <span className="text-amber-300 font-bold text-sm">{tVs.toFixed(1)} Volts</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Secondary Current (<MathView math="I_s" />):</span>
                  <span className="text-emerald-300 font-bold text-sm">{tIs.toFixed(2)} Amps</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Primary Current (<MathView math="I_p" />):</span>
                  <span className="text-rose-400 font-bold text-sm">{tIp.toFixed(2)} Amps</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Reflected Input Impedance (<MathView math="Z_p" />):</span>
                  <span className="text-purple-300 font-bold text-sm">{tZp.toFixed(2)} Ω</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
