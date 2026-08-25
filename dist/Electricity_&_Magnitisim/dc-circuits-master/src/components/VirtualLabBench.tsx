import React, { useState } from "react";
import { MathFormula } from "./MathFormula";
import { VIRTUAL_LABS } from "../data/physicsData";
import { FlaskConical, Sliders, CheckCircle2, RotateCcw, Plus, Trash2, Download } from "lucide-react";

export const VirtualLabBench: React.FC = () => {
  const [selectedLabId, setSelectedLabId] = useState<string>(VIRTUAL_LABS[0].id);
  const activeLab = VIRTUAL_LABS.find((l) => l.id === selectedLabId) || VIRTUAL_LABS[0];

  // Specific lab state variables
  // Wheatstone Bridge: R1/R2 = R3/Rx -> Rx = R3 * (R2/R1)
  const [r1, setR1] = useState<number>(100);
  const [r2, setR2] = useState<number>(200);
  const [r3, setR3] = useState<number>(50);
  const unknownRx = 100; // Target unknown resistance = 100 Ohms

  // Galvanometer deflection: (V_B - V_D)
  const bridgeV = 10;
  const vb = bridgeV * (r2 / (r1 + r2));
  const vd = bridgeV * (unknownRx / (r3 + unknownRx));
  const bridgeDeflection = (vb - vd) * 10; // in mA or scale div

  // Data Table Logging
  const [dataLogs, setDataLogs] = useState<Array<{ id: number; r3Val: number; defl: number; calcRx: number }>>([
    { id: 1, r3Val: 40, defl: -1.2, calcRx: 80 },
    { id: 2, r3Val: 50, defl: 0.0, calcRx: 100 },
  ]);

  const handleAddLog = () => {
    const calc = r3 * (r2 / r1);
    setDataLogs([
      ...dataLogs,
      {
        id: Date.now(),
        r3Val: r3,
        defl: parseFloat(bridgeDeflection.toFixed(2)),
        calcRx: parseFloat(calc.toFixed(1)),
      },
    ]);
  };

  const handleClearLogs = () => {
    setDataLogs([]);
  };

  return (
    <div id="module-virtual-lab" className="w-full rounded-2xl bg-slate-900/90 border border-emerald-500/30 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Virtual Physics Laboratory</h2>
            <p className="text-xs text-emerald-400">Standard Experimental Apparatus, Galvanometer Null Balancing & Data Logging</p>
          </div>
        </div>

        {/* Experiment Selector Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {VIRTUAL_LABS.map((lab) => (
            <button
              key={lab.id}
              id={`tab-lab-${lab.id}`}
              onClick={() => setSelectedLabId(lab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                selectedLabId === lab.id
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
              }`}
            >
              {lab.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Bench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left: Apparatus Schematic & Interactive Workbench (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 relative">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-mono text-emerald-400 font-semibold uppercase tracking-wider">
                {activeLab.title} Schematic
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                {activeLab.category.toUpperCase()}
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4">{activeLab.description}</p>

            {/* Interactive Wheatstone Bridge Diagram & Null Indicator */}
            <div className="relative w-full h-56 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-center p-4">
              {/* Galvanometer Meter Display in Center */}
              <div className="flex flex-col items-center bg-slate-950 p-3 rounded-xl border border-slate-800 shadow-inner">
                <div className="text-[10px] text-slate-400 font-mono mb-1">Center-Zero Galvanometer</div>
                <div className="w-36 h-16 relative flex items-end justify-center overflow-hidden border-b-2 border-slate-700">
                  {/* Gauge Arc */}
                  <div className="absolute inset-x-0 bottom-0 top-0 border-t-2 border-emerald-500/30 rounded-t-full" />
                  {/* Zero Tick */}
                  <div className="absolute top-1 w-0.5 h-3 bg-emerald-400" />
                  {/* Needle */}
                  <div
                    className="w-0.5 h-12 bg-rose-500 origin-bottom transition-transform duration-200 shadow-lg"
                    style={{
                      transform: `rotate(${Math.max(-45, Math.min(45, bridgeDeflection * 15))}deg)`,
                    }}
                  />
                </div>
                <div className="flex justify-between w-full text-[9px] font-mono text-slate-500 mt-1">
                  <span>-30 div</span>
                  <span className="text-emerald-400 font-bold">0 (Null)</span>
                  <span>+30 div</span>
                </div>
                <div className="mt-1 text-xs font-mono font-bold text-white">
                  Deflection:{" "}
                  <span className={Math.abs(bridgeDeflection) < 0.1 ? "text-emerald-400" : "text-rose-400"}>
                    {bridgeDeflection.toFixed(2)} mA
                  </span>
                </div>
              </div>
            </div>

            {/* Bridge Balancing Controls */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400 mb-1">Ratio Arm R1</div>
                <div className="text-xs font-mono font-bold text-cyan-400 mb-2">{r1} Ω</div>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="50"
                  value={r1}
                  onChange={(e) => setR1(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400 mb-1">Ratio Arm R2</div>
                <div className="text-xs font-mono font-bold text-cyan-400 mb-2">{r2} Ω</div>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="50"
                  value={r2}
                  onChange={(e) => setR2(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/40">
                <div className="text-[10px] text-emerald-400 mb-1">Decade Box R3 (Tuning)</div>
                <div className="text-xs font-mono font-bold text-emerald-300 mb-2">{r3} Ω</div>
                <input
                  id="slider-tuning-r3"
                  type="range"
                  min="10"
                  max="120"
                  step="2"
                  value={r3}
                  onChange={(e) => setR3(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
              <button
                id="btn-log-lab-data"
                onClick={handleAddLog}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
              >
                <Plus className="w-4 h-4" /> Record Data Point
              </button>

              {Math.abs(bridgeDeflection) < 0.1 && (
                <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 font-bold animate-pulse">
                  <CheckCircle2 className="w-4 h-4" /> Null Balance Condition Satisfied!
                </div>
              )}
            </div>
          </div>

          {/* Procedure Steps Accordion */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <h4 className="text-xs font-mono text-slate-300 font-semibold uppercase tracking-wider mb-3">Experimental Procedure</h4>
            <div className="space-y-2">
              {activeLab.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Derivation Formula & Observation Log Table (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Mathematical Formula */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-emerald-500/30">
            <div className="text-xs font-mono text-emerald-400 font-semibold uppercase tracking-wider mb-2">Governing Formula</div>
            <MathFormula formula={activeLab.formula} block className="text-emerald-200 text-sm font-serif" />
            <div className="mt-3 text-xs text-slate-400">
              At null point, no current passes through the galvanometer (<MathFormula formula="I_G = 0" className="inline text-emerald-300" />), yielding the exact analytical equation.
            </div>
          </div>

          {/* Observation Table */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-slate-300 font-semibold uppercase tracking-wider">Experimental Observations</span>
              <button
                id="btn-clear-lab-logs"
                onClick={handleClearLogs}
                className="text-[11px] text-slate-400 hover:text-rose-400 transition flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear Table
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2">#</th>
                    <th className="pb-2">R3 (Ω)</th>
                    <th className="pb-2">Deflection</th>
                    <th className="pb-2">Calculated Rx (Ω)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {dataLogs.map((row, idx) => (
                    <tr key={row.id} className="text-slate-300">
                      <td className="py-2 text-slate-500">{idx + 1}</td>
                      <td className="py-2">{row.r3Val}</td>
                      <td className="py-2">
                        <span className={Math.abs(row.defl) < 0.1 ? "text-emerald-400 font-bold" : "text-slate-400"}>
                          {row.defl}
                        </span>
                      </td>
                      <td className="py-2 font-bold text-cyan-400">{row.calcRx}</td>
                    </tr>
                  ))}
                  {dataLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-500 text-xs font-sans">
                        No observation points recorded yet. Adjust R3 and click "Record Data Point".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Error Analysis Card */}
            <div className="mt-4 p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Target Resistance:</span>
                <span className="font-mono text-white">100.0 Ω</span>
              </div>
              <div className="flex justify-between text-slate-400 mt-1">
                <span>Calculated Rx (at R3 = {r3}Ω):</span>
                <span className="font-mono text-cyan-400 font-bold">{(r3 * (r2 / r1)).toFixed(1)} Ω</span>
              </div>
              <div className="flex justify-between text-slate-400 mt-1">
                <span>Experimental Percentage Error:</span>
                <span className="font-mono text-emerald-400 font-bold">
                  {Math.abs((((r3 * (r2 / r1) - unknownRx) / unknownRx) * 100)).toFixed(2)} %
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
