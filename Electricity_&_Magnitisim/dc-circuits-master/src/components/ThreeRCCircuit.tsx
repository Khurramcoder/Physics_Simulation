import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { Zap, Play, Pause, RotateCcw, Activity, ArrowDown, ArrowUp } from "lucide-react";

export const ThreeRCCircuit: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement>(null);

  const [mode, setMode] = useState<"charge" | "discharge" | "open">("charge");
  const [supplyV, setSupplyV] = useState<number>(10.0); // Volts (E)
  const [resistorKOhm, setResistorKOhm] = useState<number>(10.0); // kΩ
  const [capMicroF, setCapMicroF] = useState<number>(500.0); // µF
  const [simSpeed, setSimSpeed] = useState<number>(1.0); // Time scale
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Physics calculations
  const rOhms = resistorKOhm * 1e3;
  const cFarads = capMicroF * 1e-6;
  const tau = rOhms * cFarads; // seconds

  // Live dynamic state tracking for transient simulation
  const transientState = useRef<{
    timeElapsed: number;
    capVoltage: number;
    capCharge: number;
    loopCurrent: number;
    history: { t: number; v: number; i: number; q: number }[];
  }>({
    timeElapsed: 0,
    capVoltage: 0,
    capCharge: 0,
    loopCurrent: 0,
    history: [],
  });

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    plateChargesPos: THREE.Points | null;
    plateChargesNeg: THREE.Points | null;
    eFieldLines: THREE.LineSegments | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    plateChargesPos: null,
    plateChargesNeg: null,
    eFieldLines: null,
    reqId: null,
  });

  const stateRef = useRef({
    mode,
    supplyV,
    rOhms,
    cFarads,
    tau,
    simSpeed,
    isPaused,
  });

  useEffect(() => {
    stateRef.current = {
      mode,
      supplyV,
      rOhms,
      cFarads,
      tau,
      simSpeed,
      isPaused,
    };
  }, [mode, supplyV, rOhms, cFarads, tau, simSpeed, isPaused]);

  // Three.js Scene Setup
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.replaceChildren(renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    dirLight.position.set(5, 8, 5);
    scene.add(dirLight);

    // 3D Parallel Plate Capacitor
    const plateWidth = 3.2;
    const plateHeight = 3.2;
    const plateThickness = 0.15;
    const plateGap = 1.6;

    const plateGeo = new THREE.BoxGeometry(plateThickness, plateHeight, plateWidth);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.2,
    });

    const leftPlate = new THREE.Mesh(plateGeo, plateMat);
    leftPlate.position.set(-plateGap / 2, 0, 0);
    scene.add(leftPlate);

    const rightPlate = new THREE.Mesh(plateGeo, plateMat);
    rightPlate.position.set(plateGap / 2, 0, 0);
    scene.add(rightPlate);

    // Dielectric Slice (Center transparent glass)
    const dielectricGeo = new THREE.BoxGeometry(plateGap * 0.7, plateHeight * 0.9, plateWidth * 0.9);
    const dielectricMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.15,
      roughness: 0.1,
      transmission: 0.8,
    });
    const dielectric = new THREE.Mesh(dielectricGeo, dielectricMat);
    scene.add(dielectric);

    // Surface Charge Particles on Plates
    const chargeCount = 80;
    const posGeo = new THREE.BufferGeometry();
    const posPositions = new Float32Array(chargeCount * 3);
    for (let i = 0; i < chargeCount; i++) {
      posPositions[i * 3] = -plateGap / 2 + 0.12;
      posPositions[i * 3 + 1] = (Math.random() - 0.5) * plateHeight * 0.85;
      posPositions[i * 3 + 2] = (Math.random() - 0.5) * plateWidth * 0.85;
    }
    posGeo.setAttribute("position", new THREE.BufferAttribute(posPositions, 3));
    const posMat = new THREE.PointsMaterial({ color: 0x06b6d4, size: 0.14 });
    const plateChargesPos = new THREE.Points(posGeo, posMat);
    scene.add(plateChargesPos);

    const negGeo = new THREE.BufferGeometry();
    const negPositions = new Float32Array(chargeCount * 3);
    for (let i = 0; i < chargeCount; i++) {
      negPositions[i * 3] = plateGap / 2 - 0.12;
      negPositions[i * 3 + 1] = (Math.random() - 0.5) * plateHeight * 0.85;
      negPositions[i * 3 + 2] = (Math.random() - 0.5) * plateWidth * 0.85;
    }
    negGeo.setAttribute("position", new THREE.BufferAttribute(negPositions, 3));
    const negMat = new THREE.PointsMaterial({ color: 0xf43f5e, size: 0.14 });
    const plateChargesNeg = new THREE.Points(negGeo, negMat);
    scene.add(plateChargesNeg);

    // Electric field lines between plates
    const linesGeo = new THREE.BufferGeometry();
    const linePts: number[] = [];
    for (let y = -1.2; y <= 1.2; y += 0.6) {
      for (let z = -1.2; z <= 1.2; z += 0.6) {
        linePts.push(-plateGap / 2 + 0.1, y, z, plateGap / 2 - 0.1, y, z);
      }
    }
    linesGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
    const linesMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });
    const eFieldLines = new THREE.LineSegments(linesGeo, linesMat);
    scene.add(eFieldLines);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      plateChargesPos,
      plateChargesNeg,
      eFieldLines,
      reqId: null,
    };

    let clock = 0;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const dtReal = (currentTime - lastTime) / 1000;
      lastTime = currentTime;
      clock += 0.016;

      const cur = stateRef.current;

      if (!cur.isPaused && dtReal > 0 && dtReal < 0.1) {
        const dt = dtReal * cur.simSpeed;
        const ts = transientState.current;
        ts.timeElapsed += dt;

        // Differential updates for RC transient
        if (cur.mode === "charge") {
          // Charging equation: dV/dt = (E - V) / RC
          const dV = ((cur.supplyV - ts.capVoltage) / cur.tau) * dt;
          ts.capVoltage = Math.min(cur.supplyV, ts.capVoltage + dV);
          ts.capCharge = ts.capVoltage * cur.cFarads;
          ts.loopCurrent = (cur.supplyV - ts.capVoltage) / cur.rOhms;
        } else if (cur.mode === "discharge") {
          // Discharging equation: dV/dt = -V / RC
          const dV = (-ts.capVoltage / cur.tau) * dt;
          ts.capVoltage = Math.max(0, ts.capVoltage + dV);
          ts.capCharge = ts.capVoltage * cur.cFarads;
          ts.loopCurrent = -ts.capVoltage / cur.rOhms;
        } else {
          // Open circuit (charge holds constant)
          ts.loopCurrent = 0;
        }

        // Store oscilloscope history
        ts.history.push({
          t: ts.timeElapsed,
          v: ts.capVoltage,
          i: ts.loopCurrent * 1e3, // mA
          q: ts.capCharge * 1e6, // µC
        });
        if (ts.history.length > 400) ts.history.shift();

        // Visual charge particle density / opacity
        const chargeRatio = Math.max(0.05, Math.min(1.0, ts.capVoltage / Math.max(1, cur.supplyV)));
        if (plateChargesPos && plateChargesNeg && eFieldLines) {
          (plateChargesPos.material as THREE.PointsMaterial).size = 0.08 + chargeRatio * 0.12;
          (plateChargesNeg.material as THREE.PointsMaterial).size = 0.08 + chargeRatio * 0.12;
          (eFieldLines.material as THREE.LineBasicMaterial).opacity = chargeRatio * 0.8;
        }
      }

      camera.position.x = Math.sin(clock * 0.15) * 1.0;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      sceneRefs.current.reqId = requestAnimationFrame(animate);
    };

    sceneRefs.current.reqId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (sceneRefs.current.reqId) cancelAnimationFrame(sceneRefs.current.reqId);
      renderer.dispose();
    };
  }, []);

  // Real-time Oscilloscope Canvas Drawing
  useEffect(() => {
    let animId: number;
    const renderScope = () => {
      if (scopeCanvasRef.current) {
        const canvas = scopeCanvasRef.current;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const pad = 35;
          const gw = w - pad * 2;
          const gh = h - pad * 2;

          // Background Grid
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1;
          for (let i = 0; i <= 6; i++) {
            ctx.beginPath();
            ctx.moveTo(pad, pad + (gh / 6) * i);
            ctx.lineTo(w - pad, pad + (gh / 6) * i);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(pad + (gw / 6) * i, pad);
            ctx.lineTo(pad + (gw / 6) * i, h - pad);
            ctx.stroke();
          }

          // Axes
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pad, pad);
          ctx.lineTo(pad, h - pad);
          ctx.lineTo(w - pad, h - pad);
          ctx.stroke();

          // Axis Labels
          ctx.fillStyle = "#94a3b8";
          ctx.font = "9px monospace";
          ctx.fillText("Time (s)", w - 40, h - 8);
          ctx.fillText("Voltage V_c(t)", pad + 4, pad - 5);

          const hist = transientState.current.history;
          if (hist.length > 2) {
            // Plot Channel 1: V_C (Cyan)
            const maxV = Math.max(12, supplyV * 1.1);
            ctx.strokeStyle = "#06b6d4";
            ctx.lineWidth = 2.5;
            ctx.beginPath();

            for (let i = 0; i < hist.length; i++) {
              const x = pad + (i / hist.length) * gw;
              const y = h - pad - (hist[i].v / maxV) * gh;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Plot Channel 2: Current I (Emerald)
            const maxI = Math.max(1.0, (supplyV / rOhms) * 1e3 * 1.2); // in mA
            ctx.strokeStyle = "#10b981";
            ctx.lineWidth = 1.5;
            ctx.beginPath();

            for (let i = 0; i < hist.length; i++) {
              const x = pad + (i / hist.length) * gw;
              const y = h - pad - (Math.abs(hist[i].i) / maxI) * (gh * 0.8);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(renderScope);
    };
    renderScope();
    return () => cancelAnimationFrame(animId);
  }, [supplyV, rOhms]);

  return (
    <div id="module-rc-circuits" className="relative w-full rounded-2xl bg-slate-900/90 border border-cyan-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Capacitor Viewport */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* HUD Mode indicator */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="text-white font-bold">Parallel Plate Capacitor</span>
            <span className="text-cyan-400 font-mono">τ = {tau.toFixed(2)}s</span>
          </div>
        </div>

        {/* Switch Control HUD */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/85 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="flex items-center gap-2">
            <button
              id="btn-rc-charge"
              onClick={() => setMode("charge")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 transition ${
                mode === "charge"
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              <ArrowUp className="w-3.5 h-3.5" /> Charge
            </button>

            <button
              id="btn-rc-discharge"
              onClick={() => setMode("discharge")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 transition ${
                mode === "discharge"
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/60 shadow"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              <ArrowDown className="w-3.5 h-3.5" /> Discharge
            </button>

            <button
              id="btn-rc-open"
              onClick={() => setMode("open")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                mode === "open"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/60"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              Open Switch
            </button>
          </div>

          <button
            id="btn-rc-reset"
            onClick={() => {
              transientState.current = {
                timeElapsed: 0,
                capVoltage: 0,
                capCharge: 0,
                loopCurrent: 0,
                history: [],
              };
            }}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Time
          </button>
        </div>
      </div>

      {/* Physics Controls & Digital Scope */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">RC Transient Laboratory</h3>
              <p className="text-xs text-cyan-400/80">Differential Charging & Discharging: τ = RC</p>
            </div>
          </div>

          {/* Mathematical Form */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20 mb-4">
            <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1">
              {mode === "charge" ? "Charging Equation (q → Q_max)" : "Discharging Equation (q → 0)"}
            </div>
            <MathFormula
              formula={
                mode === "charge"
                  ? "V_C(t) = \\mathcal{E}\\left(1 - e^{-t/RC}\\right), \\quad i(t) = \\frac{\\mathcal{E}}{R} e^{-t/RC}"
                  : "V_C(t) = V_0 e^{-t/RC}, \\quad i(t) = -\\frac{V_0}{R} e^{-t/RC}"
              }
              block
              className="text-cyan-200 text-sm font-serif"
            />
          </div>

          {/* Sliders */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Supply Voltage (E)</span>
                <span className="font-mono text-cyan-400 font-bold">{supplyV.toFixed(1)} V</span>
              </div>
              <input
                id="slider-rc-emf"
                type="range"
                min="2.0"
                max="24.0"
                step="0.5"
                value={supplyV}
                onChange={(e) => setSupplyV(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Series Resistance (R)</span>
                <span className="font-mono text-cyan-400 font-bold">{resistorKOhm.toFixed(1)} kΩ</span>
              </div>
              <input
                id="slider-rc-r"
                type="range"
                min="1.0"
                max="50.0"
                step="1.0"
                value={resistorKOhm}
                onChange={(e) => setResistorKOhm(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Capacitance (C)</span>
                <span className="font-mono text-cyan-400 font-bold">{capMicroF.toFixed(0)} µF</span>
              </div>
              <input
                id="slider-rc-c"
                type="range"
                min="50"
                max="1000"
                step="50"
                value={capMicroF}
                onChange={(e) => setCapMicroF(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          </div>

          {/* Real-time Oscilloscope Scope Screen */}
          <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" /> V_c(t)
                <span className="w-2 h-2 rounded-full bg-emerald-400 ml-2" /> i(t)
              </span>
              <span className="text-[10px] text-cyan-400 font-mono">Digital Storage Scope</span>
            </div>
            <canvas ref={scopeCanvasRef} width={380} height={140} className="w-full h-32 rounded-lg bg-slate-900/50" />
          </div>
        </div>

        {/* Milestone stats */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-slate-400">Time Constant (τ)</div>
            <div className="text-xs font-mono font-bold text-cyan-400">{tau.toFixed(2)} s</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-slate-400">63.2% Target</div>
            <div className="text-xs font-mono font-bold text-emerald-400">{(supplyV * 0.632).toFixed(2)} V</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-slate-400">Max Stored Energy</div>
            <div className="text-xs font-mono font-bold text-amber-400">
              {(0.5 * cFarads * Math.pow(supplyV, 2) * 1e3).toFixed(1)} mJ
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
