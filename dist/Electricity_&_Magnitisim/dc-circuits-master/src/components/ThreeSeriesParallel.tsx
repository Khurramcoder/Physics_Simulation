import React, { useEffect, useRef, useState } from "react";
import { MathFormula } from "./MathFormula";
import { GitCommit, Split, TrendingUp, RotateCcw } from "lucide-react";

export const ThreeSeriesParallel: React.FC = () => {
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);
  const [circuitType, setCircuitType] = useState<"series" | "parallel" | "maxpower">("series");

  // State for Series / Parallel
  const [vSupply, setVSupply] = useState<number>(12.0); // Volts
  const [r1, setR1] = useState<number>(10.0); // Ohms
  const [r2, setR2] = useState<number>(20.0); // Ohms
  const [r3, setR3] = useState<number>(30.0); // Ohms

  // State for Max Power Transfer
  const [vThevenin, setVThevenin] = useState<number>(12.0); // Volts
  const [rThevenin, setRThevenin] = useState<number>(8.0); // Ohms
  const [rLoad, setRLoad] = useState<number>(8.0); // Ohms

  // Physics calculations
  // 1. Series:
  const rEqSeries = r1 + r2 + r3;
  const iSeries = vSupply / Math.max(0.1, rEqSeries);
  const v1Series = iSeries * r1;
  const v2Series = iSeries * r2;
  const v3Series = iSeries * r3;

  // 2. Parallel:
  const rEqParallel = 1 / (1 / Math.max(0.1, r1) + 1 / Math.max(0.1, r2) + 1 / Math.max(0.1, r3));
  const iTotalParallel = vSupply / Math.max(0.1, rEqParallel);
  const i1Parallel = vSupply / Math.max(0.1, r1);
  const i2Parallel = vSupply / Math.max(0.1, r2);
  const i3Parallel = vSupply / Math.max(0.1, r3);

  // 3. Max Power:
  const iLoad = vThevenin / Math.max(0.1, rThevenin + rLoad);
  const pLoad = Math.pow(iLoad, 2) * rLoad;
  const pMax = Math.pow(vThevenin, 2) / (4 * Math.max(0.1, rThevenin));

  // Render Power vs R_L curve on canvas
  useEffect(() => {
    if (circuitType !== "maxpower" || !chartCanvasRef.current) return;
    const canvas = chartCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pad = 40;
    const gw = w - pad * 2;
    const gh = h - pad * 2;

    // Grid
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(pad, pad + (gh / 4) * i);
      ctx.lineTo(w - pad, pad + (gh / 4) * i);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pad + (gw / 4) * i, pad);
      ctx.lineTo(pad + (gw / 4) * i, h - pad);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, pad);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("Load Resistance R_L (Ω)", w / 2, h - 8);

    ctx.save();
    ctx.translate(14, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Load Power P_L (W)", 0, 0);
    ctx.restore();

    // Plot P_L(R_L) curve
    const maxRL = 30.0;
    const maxP = pMax * 1.25;

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();

    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const rl = (i / steps) * maxRL;
      const il = vThevenin / Math.max(0.01, rThevenin + rl);
      const pl = Math.pow(il, 2) * rl;

      const px = pad + (rl / maxRL) * gw;
      const py = h - pad - (pl / maxP) * gh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Current Operating Point
    const opX = pad + (rLoad / maxRL) * gw;
    const opY = h - pad - (pLoad / maxP) * gh;

    // Peak Marker line
    const peakX = pad + (rThevenin / maxRL) * gw;
    const peakY = h - pad - (pMax / maxP) * gh;

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#10b981";
    ctx.beginPath();
    ctx.moveTo(peakX, h - pad);
    ctx.lineTo(peakX, peakY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#10b981";
    ctx.font = "9px monospace";
    ctx.fillText(`Peak (R_L = R_th = ${rThevenin}Ω)`, peakX, peakY - 8);

    // Current Point
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(opX, opY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [circuitType, vThevenin, rThevenin, rLoad, pLoad, pMax]);

  return (
    <div id="module-network-analysis" className="w-full rounded-2xl bg-slate-900/90 border border-indigo-500/30 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <GitCommit className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Circuit Networks & Equivalent Resistance</h2>
            <p className="text-xs text-indigo-400">Series Dividers, Parallel Branches & Maximum Power Transfer</p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex gap-2">
          <button
            id="tab-net-series"
            onClick={() => setCircuitType("series")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
              circuitType === "series"
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/60 shadow"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            <GitCommit className="w-3.5 h-3.5" /> Series Network
          </button>

          <button
            id="tab-net-parallel"
            onClick={() => setCircuitType("parallel")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
              circuitType === "parallel"
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/60 shadow"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            <Split className="w-3.5 h-3.5" /> Parallel Network
          </button>

          <button
            id="tab-net-maxpower"
            onClick={() => setCircuitType("maxpower")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
              circuitType === "maxpower"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/60 shadow"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Max Power Transfer
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Column (7 cols): Interactive Schematic & Controls */}
        <div className="lg:col-span-7 space-y-6">
          {circuitType === "series" && (
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
              <h3 className="text-xs font-mono text-indigo-400 uppercase tracking-wider mb-2">Series Circuit & Voltage Divider</h3>
              <p className="text-xs text-slate-300 mb-4">
                Current is identical across all series components (<MathFormula formula="I_1 = I_2 = I_3 = I" className="inline text-cyan-300" />), while supply voltage divides proportionally to resistance.
              </p>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Resistor R1</div>
                  <div className="text-xs font-mono font-bold text-amber-400">{r1} Ω</div>
                  <div className="text-[10px] font-mono text-cyan-400 mt-1">V1 = {v1Series.toFixed(2)} V</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Resistor R2</div>
                  <div className="text-xs font-mono font-bold text-amber-400">{r2} Ω</div>
                  <div className="text-[10px] font-mono text-cyan-400 mt-1">V2 = {v2Series.toFixed(2)} V</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Resistor R3</div>
                  <div className="text-xs font-mono font-bold text-amber-400">{r3} Ω</div>
                  <div className="text-[10px] font-mono text-cyan-400 mt-1">V3 = {v3Series.toFixed(2)} V</div>
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Supply Voltage (V)</span>
                    <span className="font-mono text-cyan-400 font-bold">{vSupply.toFixed(1)} V</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="36"
                    step="1"
                    value={vSupply}
                    onChange={(e) => setVSupply(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Resistor R1</span>
                    <span className="font-mono text-amber-400 font-bold">{r1} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="1"
                    value={r1}
                    onChange={(e) => setR1(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-amber-400 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Resistor R2</span>
                    <span className="font-mono text-amber-400 font-bold">{r2} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="1"
                    value={r2}
                    onChange={(e) => setR2(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {circuitType === "parallel" && (
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
              <h3 className="text-xs font-mono text-indigo-400 uppercase tracking-wider mb-2">Parallel Circuit & Current Divider</h3>
              <p className="text-xs text-slate-300 mb-4">
                Voltage is identical across all parallel branches (<MathFormula formula="V_1 = V_2 = V_3 = V" className="inline text-cyan-300" />), while current divides inversely to branch resistance.
              </p>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Branch 1 (R1={r1}Ω)</div>
                  <div className="text-xs font-mono font-bold text-emerald-400">I1 = {i1Parallel.toFixed(2)} A</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Branch 2 (R2={r2}Ω)</div>
                  <div className="text-xs font-mono font-bold text-emerald-400">I2 = {i2Parallel.toFixed(2)} A</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-400">Branch 3 (R3={r3}Ω)</div>
                  <div className="text-xs font-mono font-bold text-emerald-400">I3 = {i3Parallel.toFixed(2)} A</div>
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Resistor R1</span>
                    <span className="font-mono text-amber-400 font-bold">{r1} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={r1}
                    onChange={(e) => setR1(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-amber-400 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Resistor R2</span>
                    <span className="font-mono text-amber-400 font-bold">{r2} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={r2}
                    onChange={(e) => setR2(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {circuitType === "maxpower" && (
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
              <h3 className="text-xs font-mono text-amber-400 uppercase tracking-wider mb-2">Maximum Power Transfer Theorem</h3>
              <p className="text-xs text-slate-300 mb-4">
                Maximum power is transferred from a source network to a load when the load resistance equals the Thévenin internal resistance (<MathFormula formula="R_L = R_{th}" className="inline text-amber-300" />).
              </p>

              <canvas ref={chartCanvasRef} width={420} height={180} className="w-full h-44 rounded-xl bg-slate-900 border border-slate-800 mb-4" />

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Source Thévenin Resistance (R_th)</span>
                    <span className="font-mono text-emerald-400 font-bold">{rThevenin.toFixed(1)} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="20"
                    step="1"
                    value={rThevenin}
                    onChange={(e) => setRThevenin(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-emerald-400 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Variable Load Resistance (R_L)</span>
                    <span className="font-mono text-amber-400 font-bold">{rLoad.toFixed(1)} Ω</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    step="0.5"
                    value={rLoad}
                    onChange={(e) => setRLoad(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Mathematical Form & Equivalence Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-indigo-500/30">
            <div className="text-xs font-mono text-indigo-400 font-semibold uppercase tracking-wider mb-2">Governing Formula</div>
            <MathFormula
              formula={
                circuitType === "series"
                  ? "R_{\\text{eq}} = \\sum_{i=1}^n R_i, \\quad V_k = V_{\\text{total}} \\left(\\frac{R_k}{R_{\\text{eq}}}\\right)"
                  : circuitType === "parallel"
                  ? "\\frac{1}{R_{\\text{eq}}} = \\sum_{i=1}^n \\frac{1}{R_i}, \\quad I_k = I_{\\text{total}} \\left(\\frac{R_{\\text{eq}}}{R_k}\\right)"
                  : "P_L = I_L^2 R_L = \\frac{V_{\\text{th}}^2 R_L}{(R_{\\text{th}} + R_L)^2}, \\quad P_{\\max} = \\frac{V_{\\text{th}}^2}{4 R_{\\text{th}}}"
              }
              block
              className="text-indigo-200 text-sm font-serif"
            />
          </div>

          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="text-xs font-mono text-slate-300 font-semibold uppercase tracking-wider mb-2">Equivalence Metrics</div>

            {circuitType === "series" && (
              <>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Total Equivalent Resistance (R_eq):</span>
                  <span className="font-mono text-white font-bold">{rEqSeries.toFixed(1)} Ω</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Total Circuit Current (I):</span>
                  <span className="font-mono text-cyan-400 font-bold">{iSeries.toFixed(3)} A</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Total Power Dissipation:</span>
                  <span className="font-mono text-rose-400 font-bold">{(vSupply * iSeries).toFixed(2)} W</span>
                </div>
              </>
            )}

            {circuitType === "parallel" && (
              <>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Total Equivalent Resistance (R_eq):</span>
                  <span className="font-mono text-white font-bold">{rEqParallel.toFixed(2)} Ω</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Total Source Current (I_total):</span>
                  <span className="font-mono text-emerald-400 font-bold">{iTotalParallel.toFixed(2)} A</span>
                </div>
              </>
            )}

            {circuitType === "maxpower" && (
              <>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Current Load Power (P_L):</span>
                  <span className="font-mono text-amber-400 font-bold">{pLoad.toFixed(2)} W</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Theoretical Max Power (P_max):</span>
                  <span className="font-mono text-emerald-400 font-bold">{pMax.toFixed(2)} W</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Efficiency at Current Load:</span>
                  <span className="font-mono text-cyan-400 font-bold">
                    {((rLoad / (rThevenin + rLoad)) * 100).toFixed(1)} %
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
