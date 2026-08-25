import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { BatteryCharging, Zap, Gauge, RotateCcw } from "lucide-react";

export const ThreeEmfBattery: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const [emf, setEmf] = useState<number>(12.0); // Volts (Open circuit EMF)
  const [internalR, setInternalR] = useState<number>(1.5); // Ohms (r)
  const [loadR, setLoadR] = useState<number>(6.0); // Ohms (R)

  // Physics calculations
  const totalR = loadR + internalR;
  const current = emf / Math.max(0.01, totalR); // Amperes
  const internalDrop = current * internalR; // Volts (I * r)
  const terminalVoltage = emf - internalDrop; // Volts (V_term = E - Ir)
  const loadPower = current * terminalVoltage; // Watts
  const internalWastePower = current * internalDrop; // Watts (Heat in battery)
  const efficiency = (terminalVoltage / emf) * 100; // %

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    electrolyteIons: THREE.Mesh[];
    ionVelocities: THREE.Vector3[];
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    electrolyteIons: [],
    ionVelocities: [],
    reqId: null,
  });

  const stateRef = useRef({
    current,
    emf,
    internalR,
    loadR,
  });

  useEffect(() => {
    stateRef.current = { current, emf, internalR, loadR };
  }, [current, emf, internalR, loadR]);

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
    dirLight.position.set(4, 8, 5);
    scene.add(dirLight);

    // Battery Outer Glass Tank
    const tankGeo = new THREE.BoxGeometry(6.0, 3.5, 3.0);
    const tankMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.18,
      roughness: 0.1,
      transmission: 0.8,
      ior: 1.3,
    });
    const tank = new THREE.Mesh(tankGeo, tankMat);
    scene.add(tank);

    // Tank Frame / Wireframe
    const frameGeo = new THREE.BoxGeometry(6.02, 3.52, 3.02);
    const frameMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    scene.add(new THREE.Mesh(frameGeo, frameMat));

    // Positive Electrode Plate (Cathode +)
    const plateGeo = new THREE.BoxGeometry(0.3, 3.0, 2.4);
    const posMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
    });
    const posPlate = new THREE.Mesh(plateGeo, posMat);
    posPlate.position.set(2.2, 0, 0);
    scene.add(posPlate);

    // Negative Electrode Plate (Anode -)
    const negMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
    });
    const negPlate = new THREE.Mesh(plateGeo, negMat);
    negPlate.position.set(-2.2, 0, 0);
    scene.add(negPlate);

    // Terminal Posts
    const postGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.2, 16);
    const posPost = new THREE.Mesh(postGeo, posMat);
    posPost.position.set(2.2, 2.2, 0);
    scene.add(posPost);

    const negPost = new THREE.Mesh(postGeo, negMat);
    negPost.position.set(-2.2, 2.2, 0);
    scene.add(negPost);

    // Electrolyte Ions (Chemical energy carrier transport inside battery)
    const ions: THREE.Mesh[] = [];
    const ionVelocities: THREE.Vector3[] = [];
    const ionGeo = new THREE.SphereGeometry(0.12, 12, 12);
    const posIonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const negIonMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    for (let i = 0; i < 70; i++) {
      const isPos = i % 2 === 0;
      const ion = new THREE.Mesh(ionGeo, isPos ? posIonMat : negIonMat);
      ion.position.set(
        (Math.random() - 0.5) * 4.0,
        (Math.random() - 0.5) * 2.8,
        (Math.random() - 0.5) * 2.2
      );
      scene.add(ion);
      ions.push(ion);
      ionVelocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.03
        )
      );
    }

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      electrolyteIons: ions,
      ionVelocities,
      reqId: null,
    };

    let clock = 0;
    const animate = () => {
      clock += 0.016;
      const cur = stateRef.current;

      const flowSpeed = (cur.current / 5.0) * 0.03;

      for (let i = 0; i < ions.length; i++) {
        const ion = ions[i];
        const v = ionVelocities[i];
        const isPos = i % 2 === 0;

        // Inside battery, non-electrostatic chemical force pumps positive ions to (+) cathode and negative ions to (-) anode
        if (isPos) {
          ion.position.x += v.x + flowSpeed;
        } else {
          ion.position.x += v.x - flowSpeed;
        }
        ion.position.y += v.y;
        ion.position.z += v.z;

        // Loop boundaries inside tank
        if (ion.position.x > 2.0) ion.position.x = -2.0;
        if (ion.position.x < -2.0) ion.position.x = 2.0;
        if (ion.position.y > 1.4 || ion.position.y < -1.4) v.y = -v.y;
        if (ion.position.z > 1.2 || ion.position.z < -1.2) v.z = -v.z;
      }

      camera.position.x = Math.sin(clock * 0.15) * 0.7;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      sceneRefs.current.reqId = requestAnimationFrame(animate);
    };

    animate();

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

  // Live Load Line Canvas Plot: V_term vs I
  useEffect(() => {
    if (!chartRef.current) return;
    const canvas = chartRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const pad = 42;
    const gw = width - pad * 2;
    const gh = height - pad * 2;

    // Grid lines
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad + (gh / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(width - pad, y);
      ctx.stroke();

      const x = pad + (gw / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, height - pad);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, pad);
    ctx.lineTo(pad, height - pad);
    ctx.lineTo(width - pad, height - pad);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("Load Current I (Amperes)", width / 2, height - 10);

    ctx.save();
    ctx.translate(14, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Terminal Voltage V_term (V)", 0, 0);
    ctx.restore();

    // Theoretical Load Line: V = E - I * r
    // Max I on graph: I_sc = E / r
    const maxI = Math.max(10, (emf / internalR) * 1.1);
    const maxV = Math.max(15, emf * 1.15);

    // Line from (0, E) to (I_sc, 0)
    const startX = pad;
    const startY = height - pad - (emf / maxV) * gh;
    const iSc = emf / internalR;
    const endX = pad + (iSc / maxI) * gw;
    const endY = height - pad;

    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Operating point
    const opX = pad + (current / maxI) * gw;
    const opY = height - pad - (terminalVoltage / maxV) * gh;

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(opX, height - pad);
    ctx.lineTo(opX, opY);
    ctx.lineTo(pad, opY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(opX, opY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px monospace";
    ctx.fillText(`(${current.toFixed(2)}A, ${terminalVoltage.toFixed(1)}V)`, opX + 8, opY - 8);
  }, [emf, internalR, current, terminalVoltage]);

  return (
    <div id="module-emf-internal-r" className="relative w-full rounded-2xl bg-slate-900/90 border border-sky-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Viewport */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* 3D Cutaway Header */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-sky-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <BatteryCharging className="w-4 h-4 text-sky-400" />
            <span className="text-white font-bold">Chemical EMF Cell Cutaway</span>
            <span className="text-sky-400 font-mono">E = {emf.toFixed(1)}V</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="text-xs text-slate-300">
            Internal Drop: <span className="text-rose-400 font-mono font-bold">Ir = {internalDrop.toFixed(2)} V</span>
          </div>
          <div className="text-xs font-mono text-emerald-400 font-bold">
            Terminal Output: V_term = {terminalVoltage.toFixed(2)} V
          </div>
        </div>
      </div>

      {/* Physics & Load Controls Panel */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">EMF & Internal Resistance Explorer</h3>
              <p className="text-xs text-sky-400/80">Real Battery Modeling & Terminal Voltage Sag</p>
            </div>
          </div>

          {/* Formula Card */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-sky-500/20 mb-4">
            <div className="text-xs font-semibold text-sky-300 uppercase tracking-wider mb-1">Terminal Voltage & Circuit Current</div>
            <MathFormula formula="V_{\text{term}} = \mathcal{E} - I r = \mathcal{E}\left(\frac{R}{R + r}\right), \quad I = \frac{\mathcal{E}}{R + r}" block className="text-sky-200 text-sm font-serif" />
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Open-Circuit EMF (ℰ)</span>
                <span className="font-mono text-sky-400 font-bold">{emf.toFixed(1)} V</span>
              </div>
              <input
                id="slider-emf-voltage"
                type="range"
                min="3.0"
                max="24.0"
                step="0.5"
                value={emf}
                onChange={(e) => setEmf(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Internal Resistance (r)</span>
                <span className="font-mono text-rose-400 font-bold">{internalR.toFixed(2)} Ω</span>
              </div>
              <input
                id="slider-internal-r"
                type="range"
                min="0.2"
                max="5.0"
                step="0.1"
                value={internalR}
                onChange={(e) => setInternalR(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>External Load Resistance (R)</span>
                <span className="font-mono text-emerald-400 font-bold">{loadR.toFixed(1)} Ω</span>
              </div>
              <input
                id="slider-load-r"
                type="range"
                min="0.5"
                max="30.0"
                step="0.5"
                value={loadR}
                onChange={(e) => setLoadR(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>

          {/* Load Line Chart */}
          <div className="mt-5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
              <span>Battery Load Characteristic (V vs I)</span>
              <span className="text-[10px] text-rose-400 font-mono">Slope = -{internalR.toFixed(2)} Ω</span>
            </div>
            <canvas ref={chartRef} width={380} height={150} className="w-full h-32 rounded-lg bg-slate-900/50" />
          </div>
        </div>

        {/* Readout statistics */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Current (I)</div>
            <div className="text-xs font-mono font-bold text-sky-300">{current.toFixed(2)} A</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Load Power</div>
            <div className="text-xs font-mono font-bold text-emerald-400">{loadPower.toFixed(1)} W</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Efficiency</div>
            <div className="text-xs font-mono font-bold text-amber-400">{efficiency.toFixed(1)} %</div>
          </div>
        </div>
      </div>
    </div>
  );
};
