import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SelfInductanceParams } from '../../types';
import { MathView } from '../MathView';
import { Power, Activity, Sparkles, Zap, Layers, RefreshCw } from 'lucide-react';
import { sound } from '../../utils/audio';

export const SelfInductanceLab3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  const [params, setParams] = useState<SelfInductanceParams>({
    turns: 150,
    length: 12, // cm
    radius: 2.0, // cm
    coreMaterial: 'iron', // 'air' | 'iron' | 'ferrite'
    supplyVoltage: 12, // Volts
    resistance: 4.0, // Ohms
    switchState: 'closed',
    inductance: 0.15,
  });

  const [hasFlybackDiode, setHasFlybackDiode] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState({
    inductanceH: 0,
    timeConstantTau: 0,
    steadyCurrent: 0,
    instantCurrent: 0,
    instantBackEmf: 0,
    storedEnergyJoules: 0,
    energyDensity: 0,
    magneticFieldTesla: 0,
  });

  const stateRef = useRef({
    switchClosed: true,
    currentI: 0,
    backEmf: 0,
    circuitTime: 0,
    lastTime: performance.now(),
    sparkActive: false,
    sparkMesh: null as THREE.Group | null,
    coilGroup: null as THREE.Group | null,
    coreMesh: null as THREE.Mesh | null,
    history: [] as { time: number; current: number; backEmf: number }[],
  });

  // Calculate Inductance L and properties
  const computeInductance = () => {
    const mu0 = 4 * Math.PI * 1e-7;
    let mu_r = 1.0;
    if (params.coreMaterial === 'iron') mu_r = 1500;
    else if (params.coreMaterial === 'ferrite') mu_r = 600;

    const N = params.turns;
    const l = params.length / 100; // meters
    const r = params.radius / 100; // meters
    const A = Math.PI * r * r;

    // L = mu0 * mu_r * N^2 * A / l
    const L = (mu0 * mu_r * N * N * A) / l;
    return { L, mu_r, A, l };
  };

  const toggleCircuitSwitch = () => {
    sound.playSwitchToggle();
    const nextState = !stateRef.current.switchClosed;
    stateRef.current.switchClosed = nextState;

    if (!nextState) {
      // Opening switch causes massive dI/dt inductive kick!
      if (!hasFlybackDiode) {
        sound.playSparkDischarge();
        stateRef.current.sparkActive = true;
        setTimeout(() => {
          stateRef.current.sparkActive = false;
        }, 150);
      }
    }

    setParams((p) => ({ ...p, switchState: nextState ? 'closed' : 'open' }));
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b13);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Floor
    const grid = new THREE.GridHelper(16, 16, 0x1e293b, 0x0f172a);
    grid.position.y = -2.2;
    scene.add(grid);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.6);
    dirLight.position.set(5, 8, 6);
    scene.add(dirLight);

    // --- 3D SOLENOID WITH CORE ---
    const solenoidGroup = new THREE.Group();
    scene.add(solenoidGroup);
    stateRef.current.coilGroup = solenoidGroup;

    // Core Cylinder
    const coreGeo = new THREE.CylinderGeometry(0.7, 0.7, 6.0, 32);
    let coreColor = 0x64748b;
    if (params.coreMaterial === 'air') coreColor = 0x38bdf8;
    else if (params.coreMaterial === 'ferrite') coreColor = 0x1e293b;

    const coreMat = new THREE.MeshStandardMaterial({
      color: coreColor,
      metalness: params.coreMaterial === 'air' ? 0 : 0.8,
      roughness: 0.25,
      transparent: params.coreMaterial === 'air',
      opacity: params.coreMaterial === 'air' ? 0.2 : 1.0,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.rotation.z = Math.PI / 2;
    solenoidGroup.add(coreMesh);
    stateRef.current.coreMesh = coreMesh;

    // Wire Turns
    const points: THREE.Vector3[] = [];
    const steps = 30 * 36;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / 36) * Math.PI * 2;
      const x = (i / steps - 0.5) * 5.2;
      const y = Math.cos(theta) * 0.85;
      const z = Math.sin(theta) * 0.85;
      points.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const wireGeo = new THREE.TubeGeometry(curve, steps, 0.05, 8, false);
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
    const wireMesh = new THREE.Mesh(wireGeo, copperMat);
    solenoidGroup.add(wireMesh);

    // --- SPARK GAP / INDUCTIVE KICK VISUALIZER ---
    const sparkGroup = new THREE.Group();
    sparkGroup.position.set(3.5, 0.5, 1.5);

    for (let i = 0; i < 8; i++) {
      const sparkLineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8),
      ]);
      const sparkMat = new THREE.LineBasicMaterial({ color: 0xa855f7, linewidth: 2 });
      const sparkLine = new THREE.Line(sparkLineGeo, sparkMat);
      sparkGroup.add(sparkLine);
    }
    scene.add(sparkGroup);
    stateRef.current.sparkMesh = sparkGroup;

    // --- ANIMATION & RL CIRCUIT EQUATIONS ---
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min(0.033, (now - stateRef.current.lastTime) / 1000);
      stateRef.current.lastTime = now;

      const { L, mu_r, A, l } = computeInductance();
      const R = params.resistance;
      const V0 = params.supplyVoltage;
      const tau = L / R; // Time constant in seconds
      const s = stateRef.current;

      const I_steady = V0 / R;

      if (s.switchClosed) {
        // Current Growth: I(t) = I_steady * (1 - e^(-t/tau))
        // dI/dt = (V0 - I*R)/L
        const dI = ((V0 - s.currentI * R) / L) * dt;
        s.currentI += dI;
        s.backEmf = -L * ((V0 - s.currentI * R) / L); // e_L = -L(dI/dt)
      } else {
        // Switch Open: Decay with or without flyback clamp
        if (hasFlybackDiode) {
          // Normal diode decay: I(t) = I_0 * e^(-t/tau)
          const dI = (-(s.currentI * R) / L) * dt;
          s.currentI += dI;
          s.backEmf = -s.currentI * R;
        } else {
          // Rapid air breakdown / spark gap: R_spark ~ 5000 Ohms
          const R_spark = 4000;
          const tau_spark = L / R_spark;
          const dI = (-(s.currentI * R_spark) / L) * dt;
          s.backEmf = -s.currentI * R_spark; // huge kV spike!
          s.currentI += dI;
        }
      }

      if (s.currentI < 0.0001) s.currentI = 0;

      // Stored Energy U = 0.5 * L * I^2
      const U = 0.5 * L * s.currentI * s.currentI;
      const B = (4 * Math.PI * 1e-7 * mu_r * params.turns * s.currentI) / l;
      const uB = (B * B) / (2 * 4 * Math.PI * 1e-7 * mu_r);

      setTelemetry({
        inductanceH: L,
        timeConstantTau: tau,
        steadyCurrent: I_steady,
        instantCurrent: s.currentI,
        instantBackEmf: s.backEmf,
        storedEnergyJoules: U,
        energyDensity: uB,
        magneticFieldTesla: B,
      });

      // Spark mesh visibility
      if (s.sparkMesh) {
        s.sparkMesh.visible = s.sparkActive;
      }

      // Record history
      s.history.push({ time: performance.now() / 1000, current: s.currentI, backEmf: s.backEmf });
      if (s.history.length > 250) s.history.shift();

      drawTransientOscilloscope(I_steady, V0);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [params.turns, params.length, params.radius, params.coreMaterial, params.supplyVoltage, params.resistance, hasFlybackDiode]);

  const drawTransientOscilloscope = (maxI: number, maxV: number) => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.75);
    ctx.lineTo(w, h * 0.75);
    ctx.stroke();

    const history = stateRef.current.history;
    if (history.length < 2) return;

    // Current Waveform I(t) (Emerald)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const iScale = (h * 0.6) / Math.max(0.1, maxI);
    history.forEach((pt, i) => {
      const px = (i / 250) * w;
      const py = h * 0.75 - pt.current * iScale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Back EMF Waveform V_L(t) (Rose)
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const vScale = (h * 0.3) / Math.max(1, maxV);
    history.forEach((pt, i) => {
      const px = (i / 250) * w;
      const py = h * 0.5 - pt.backEmf * vScale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-950 text-rose-400 border border-rose-800">
                Self-Inductance & Transients
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                Solenoid Geometry & RL Circuit Dynamics
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              An inductor opposes any instantaneous change in electric current by producing a counter-electromotive force <MathView math="e_L = -L \frac{di}{dt}" />, storing energy in its magnetic field.
            </p>
          </div>

          <div className="bg-slate-950/80 px-4 py-3 rounded-xl border border-slate-800 flex items-center gap-4 text-xs font-mono">
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Self-Inductance</span>
              <MathView math="L = \frac{\mu_0 \mu_r N^2 A}{l}" className="text-rose-300 font-bold text-xs" />
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Stored Energy</span>
              <MathView math="U = \frac{1}{2} L I^2" className="text-amber-300 font-bold text-xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D Viewport & Oscilloscope */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl h-[480px]">
            <div ref={containerRef} className="w-full h-full" />

            {/* Live Telemetry HUD */}
            <div className="absolute top-4 left-4 bg-slate-900/85 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-800 space-y-1.5 text-xs shadow-lg font-mono">
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Inductance (<MathView math="L" />):</span>
                <span className="text-rose-300 font-bold">{(telemetry.inductanceH * 1000).toFixed(2)} mH</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Time Constant (<MathView math="\tau = L/R" />):</span>
                <span className="text-cyan-300 font-bold">{(telemetry.timeConstantTau * 1000).toFixed(2)} ms</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Current (<MathView math="I(t)" />):</span>
                <span className="text-emerald-300 font-bold">{telemetry.instantCurrent.toFixed(2)} A (max {telemetry.steadyCurrent.toFixed(2)} A)</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Back EMF (<MathView math="e_L" />):</span>
                <span className="text-amber-300 font-bold">{telemetry.instantBackEmf.toFixed(2)} V</span>
              </div>
              <div className="flex items-center justify-between gap-6 pt-1 border-t border-slate-800">
                <span className="text-purple-400 font-medium">Stored Magnetic Energy:</span>
                <span className="text-purple-300 font-bold">{(telemetry.storedEnergyJoules * 1000).toFixed(2)} mJ</span>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleCircuitSwitch}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition cursor-pointer shadow-md ${
                    params.switchState === 'closed'
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>Switch: {params.switchState === 'closed' ? 'Disconnect (Break Circuit)' : 'Connect (Close Switch)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 text-slate-300 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasFlybackDiode}
                    onChange={(e) => setHasFlybackDiode(e.target.checked)}
                    className="rounded bg-slate-800 border-slate-700 text-purple-500 focus:ring-purple-500"
                  />
                  <span>Flyback Snubber Diode (Prevent Spark)</span>
                </label>
              </div>
            </div>
          </div>

          {/* RL Transient Oscilloscope */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  RL Transient Oscilloscope (<MathView math="I(t)" /> vs <MathView math="V_L(t)" />)
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> Current <MathView math="I(t)" />
                </span>
                <span className="flex items-center gap-1.5 text-rose-300">
                  <span className="w-2.5 h-0.5 bg-rose-400 inline-block" /> Back EMF <MathView math="V_L(t)" />
                </span>
              </div>
            </div>
            <canvas ref={chartCanvasRef} width={700} height={120} className="w-full h-[120px] rounded-lg border border-slate-800/80" />
          </div>
        </div>

        {/* Parameters Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-400" />
              <span>Solenoid Geometry</span>
            </h3>

            {/* Core Material */}
            <div>
              <label className="text-xs text-slate-400 block mb-2 font-medium">Core Material (<MathView math="\mu_r" />):</label>
              <div className="grid grid-cols-3 gap-2">
                {(['air', 'ferrite', 'iron'] as const).map((core) => (
                  <button
                    key={core}
                    onClick={() => {
                      sound.playClick();
                      setParams((p) => ({ ...p, coreMaterial: core }));
                    }}
                    className={`py-2 px-2 rounded-xl text-xs capitalize font-semibold transition cursor-pointer border ${
                      params.coreMaterial === core
                        ? 'bg-rose-950 text-rose-300 border-rose-700 shadow-sm'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {core === 'air' ? 'Air (1)' : core === 'ferrite' ? 'Ferrite (600)' : 'Soft Iron (1500)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Turns N */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Total Turns (<MathView math="N" />):</span>
                <span className="font-mono text-cyan-300 font-bold">{params.turns} turns</span>
              </div>
              <input
                type="range"
                min={50}
                max={500}
                step={25}
                value={params.turns}
                onChange={(e) => setParams((p) => ({ ...p, turns: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Length L */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Solenoid Length:</span>
                <span className="font-mono text-amber-300 font-bold">{params.length} cm</span>
              </div>
              <input
                type="range"
                min={5}
                max={25}
                step={1}
                value={params.length}
                onChange={(e) => setParams((p) => ({ ...p, length: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Supply Voltage */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">DC Supply Voltage (<MathView math="V_0" />):</span>
                <span className="font-mono text-emerald-300 font-bold">{params.supplyVoltage} V</span>
              </div>
              <input
                type="range"
                min={2}
                max={24}
                step={2}
                value={params.supplyVoltage}
                onChange={(e) => setParams((p) => ({ ...p, supplyVoltage: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>

            {/* Resistance R */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Series Resistance (<MathView math="R" />):</span>
                <span className="font-mono text-rose-300 font-bold">{params.resistance.toFixed(1)} Ω</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={20.0}
                step={1.0}
                value={params.resistance}
                onChange={(e) => setParams((p) => ({ ...p, resistance: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>

            {/* Inductive Kickback Explanation */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
              <span className="font-bold text-rose-400 block">Why inductive sparks occur:</span>
              <p className="text-slate-400 leading-relaxed">
                When opening a switch, the current drops towards zero almost instantly (<MathView math="dt \to 0" />). Because <MathView math="e_L = -L \frac{di}{dt}" />, this produces an enormous reverse voltage spike capable of ionizing air into a conductive plasma spark!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
