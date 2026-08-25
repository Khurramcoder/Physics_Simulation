import React, { useState } from "react";
import { MathFormula } from "./MathFormula";
import { ENGINEERING_APPS } from "../data/physicsData";
import { Cpu, Zap, Activity, Battery, Sliders, CheckCircle } from "lucide-react";

export const EngineeringApps: React.FC = () => {
  const [selectedAppId, setSelectedAppId] = useState<string>(ENGINEERING_APPS[0].id);

  // Dynamic EV BMS Simulation parameters
  const [cellCount, setCellCount] = useState<number>(96); // 96s EV Battery Pack (e.g. Tesla Model 3)
  const [cellNominalV, setCellNominalV] = useState<number>(3.7); // 3.7V Li-ion
  const [cellInternalR, setCellInternalR] = useState<number>(15); // 15 mΩ
  const [packCurrentA, setPackCurrentA] = useState<number>(150); // 150A fast acceleration/draw

  const packNominalV = cellCount * cellNominalV;
  const packInternalR = (cellCount * cellInternalR) / 1000; // in Ohms
  const packDropV = packCurrentA * packInternalR;
  const packTerminalV = packNominalV - packDropV;
  const totalPowerKW = (packTerminalV * packCurrentA) / 1000;
  const heatLossKW = (Math.pow(packCurrentA, 2) * packInternalR) / 1000;
  const packEfficiency = ((totalPowerKW / (totalPowerKW + heatLossKW)) * 100);

  const activeApp = ENGINEERING_APPS.find((a) => a.id === selectedAppId) || ENGINEERING_APPS[0];

  return (
    <div id="module-engineering" className="w-full rounded-2xl bg-slate-900/90 border border-blue-500/30 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Real-World Engineering Applications</h2>
            <p className="text-xs text-blue-400">Industrial & High-Tech DC Systems in Modern Technology</p>
          </div>
        </div>

        {/* Category Badge */}
        <div className="flex flex-wrap gap-1.5">
          {ENGINEERING_APPS.map((app) => (
            <button
              key={app.id}
              id={`btn-app-${app.id}`}
              onClick={() => setSelectedAppId(app.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                selectedAppId === app.id
                  ? "bg-blue-500/20 text-blue-300 border-blue-500/60 shadow"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
              }`}
            >
              {app.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left 7 cols: Interactive System Playground */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Battery className="w-4 h-4 text-blue-400" />
                {activeApp.title}
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-950 text-blue-400 border border-blue-800">
                {activeApp.systemType}
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4">{activeApp.description}</p>

            {/* Interactive EV Battery Pack Diagram */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
                <span>Pack Architecture: {cellCount}S Configuration</span>
                <span className="text-cyan-400 font-bold">V_pack = {packTerminalV.toFixed(1)} V</span>
              </div>

              {/* Dynamic Battery Cell Matrix Grid */}
              <div className="grid grid-cols-12 gap-1 mb-4 p-2.5 bg-slate-950 rounded-lg border border-slate-800 max-h-28 overflow-y-auto">
                {Array.from({ length: Math.min(48, cellCount) }).map((_, i) => (
                  <div
                    key={i}
                    className="h-5 rounded bg-blue-500/30 border border-blue-400/50 flex items-center justify-center text-[8px] font-mono text-blue-200"
                  >
                    {cellNominalV}V
                  </div>
                ))}
              </div>

              {/* Interactive Sliders */}
              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Series Cell Count</span>
                    <span className="font-mono text-cyan-400 font-bold">{cellCount} Cells</span>
                  </div>
                  <input
                    type="range"
                    min="24"
                    max="192"
                    step="12"
                    value={cellCount}
                    onChange={(e) => setCellCount(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Motor Current Draw (I)</span>
                    <span className="font-mono text-amber-400 font-bold">{packCurrentA} A</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="400"
                    step="10"
                    value={packCurrentA}
                    onChange={(e) => setPackCurrentA(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Cell Internal Resistance (r_cell)</span>
                    <span className="font-mono text-rose-400 font-bold">{cellInternalR} mΩ</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={cellInternalR}
                    onChange={(e) => setCellInternalR(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded accent-rose-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Industrial Real-World Significance */}
            <div className="mt-4 p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/20">
              <div className="text-xs font-semibold text-blue-300 mb-1">Engineering Impact</div>
              <p className="text-xs text-slate-300">{activeApp.realWorldSignificance}</p>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Governing Equations & Engineering Output Metrics */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-blue-500/30">
            <div className="text-xs font-mono text-blue-400 font-semibold uppercase tracking-wider mb-2">Governing Physics Equation</div>
            <MathFormula formula={activeApp.governingFormula} block className="text-blue-200 text-sm font-serif" />
          </div>

          {/* Key Metric Meters */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="text-xs font-mono text-slate-300 font-semibold uppercase tracking-wider mb-2">Real-Time Telemetry</div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Total Pack Voltage:</span>
              <span className="text-sm font-mono font-bold text-white">{packTerminalV.toFixed(1)} V</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Traction Motor Power:</span>
              <span className="text-sm font-mono font-bold text-emerald-400">{totalPowerKW.toFixed(1)} kW ({(totalPowerKW * 1.341).toFixed(0)} hp)</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Thermal Heat Dissipation (I²R):</span>
              <span className="text-sm font-mono font-bold text-rose-400">{heatLossKW.toFixed(2)} kW</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Pack Electrical Efficiency:</span>
              <span className="text-sm font-mono font-bold text-cyan-400">{packEfficiency.toFixed(1)} %</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
