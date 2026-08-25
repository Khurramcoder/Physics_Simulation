import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MutualInductanceParams } from '../../types';
import { MathView } from '../MathView';
import { Layers, Zap, Gauge, Flame, Sparkles } from 'lucide-react';
import { sound } from '../../utils/audio';

export const MutualInductanceLab3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [params, setParams] = useState<MutualInductanceParams>({
    primaryTurns: 50,
    secondaryTurns: 200,
    distance: 4, // cm
    couplingK: 0.95,
    primaryVoltage: 120, // V_rms
    frequency: 60, // Hz
    coreType: 'iron-core', // 'air' | 'iron-core' | 'toroidal'
  });

  const [isLaminated, setIsLaminated] = useState<boolean>(true);
  const [telemetry, setTelemetry] = useState({
    transformationRatio: 4,
    secondaryVoltage: 480,
    primaryCurrent: 4.0,
    secondaryCurrent: 1.0,
    mutualInductanceM: 0.08,
    efficiencyPercent: 98,
    eddyLossWatts: 2.5,
  });

  const stateRef = useRef({
    time: 0,
    lastTime: performance.now(),
    primaryCoil: null as THREE.Group | null,
    secondaryCoil: null as THREE.Group | null,
    coreMesh: null as THREE.Group | null,
  });

  // Calculate Transformer telemetry
  useEffect(() => {
    const Np = params.primaryTurns;
    const Ns = params.secondaryTurns;
    const a = Ns / Np; // Step ratio

    let k = params.coreType === 'air' ? 0.35 : params.coreType === 'iron-core' ? 0.98 : 0.99;
    const Vp = params.primaryVoltage;
    const Vs = Vp * a * k;

    const loadResistance = 100; // Ohms
    const Is = Vs / loadResistance;
    const Ip = (Is * a) / (k * 0.98);

    const L1 = 0.02 * (Np / 50) * (Np / 50) * (params.coreType === 'air' ? 1 : 800);
    const L2 = 0.02 * (Ns / 50) * (Ns / 50) * (params.coreType === 'air' ? 1 : 800);
    const M = k * Math.sqrt(L1 * L2);

    const eddyLoss = !isLaminated && params.coreType !== 'air' ? 45.0 : 2.0;
    const powerOut = Vs * Is;
    const powerIn = powerOut + eddyLoss + 5.0;
    const efficiency = Math.min(99, Math.max(40, (powerOut / powerIn) * 100));

    setTelemetry({
      transformationRatio: a,
      secondaryVoltage: Vs,
      primaryCurrent: Ip,
      secondaryCurrent: Is,
      mutualInductanceM: M,
      efficiencyPercent: efficiency,
      eddyLossWatts: eddyLoss,
    });
  }, [params, isLaminated]);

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
    grid.position.y = -2.5;
    scene.add(grid);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.6);
    dirLight.position.set(5, 8, 6);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xf59e0b, 0.9);
    fillLight.position.set(-5, -2, -4);
    scene.add(fillLight);

    // --- TRANSFORMER ASSEMBLY ---
    const transformerGroup = new THREE.Group();
    scene.add(transformerGroup);

    // 1. LAMINATED IRON CORE (Rectangular Loop Core)
    const coreGroup = new THREE.Group();
    if (params.coreType !== 'air') {
      const coreMat = new THREE.MeshStandardMaterial({
        color: isLaminated ? 0x475569 : 0x1e293b,
        metalness: 0.85,
        roughness: 0.25,
      });

      // Left Pillar
      const leftGeo = new THREE.BoxGeometry(0.8, 4.2, 1.2);
      const leftPillar = new THREE.Mesh(leftGeo, coreMat);
      leftPillar.position.set(-2.0, 0, 0);
      coreGroup.add(leftPillar);

      // Right Pillar
      const rightPillar = new THREE.Mesh(leftGeo, coreMat);
      rightPillar.position.set(2.0, 0, 0);
      coreGroup.add(rightPillar);

      // Top Yoke
      const topGeo = new THREE.BoxGeometry(4.8, 0.8, 1.2);
      const topYoke = new THREE.Mesh(topGeo, coreMat);
      topYoke.position.set(0, 1.7, 0);
      coreGroup.add(topYoke);

      // Bottom Yoke
      const bottomYoke = new THREE.Mesh(topGeo, coreMat);
      bottomYoke.position.set(0, -1.7, 0);
      coreGroup.add(bottomYoke);
    }
    transformerGroup.add(coreGroup);
    stateRef.current.coreMesh = coreGroup;

    // 2. PRIMARY COIL (Left Pillar)
    const primaryWinding = new THREE.Group();
    const primaryMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.85, roughness: 0.3 });
    const pPoints: THREE.Vector3[] = [];
    const pTurns = 12;
    for (let i = 0; i <= pTurns * 36; i++) {
      const th = (i / 36) * Math.PI * 2;
      const y = (i / (pTurns * 36) - 0.5) * 2.2;
      const x = -2.0 + Math.cos(th) * 0.7;
      const z = Math.sin(th) * 0.7;
      pPoints.push(new THREE.Vector3(x, y, z));
    }
    const pCurve = new THREE.CatmullRomCurve3(pPoints);
    const pGeo = new THREE.TubeGeometry(pCurve, pTurns * 36, 0.06, 8, false);
    const pMesh = new THREE.Mesh(pGeo, primaryMat);
    primaryWinding.add(pMesh);
    transformerGroup.add(primaryWinding);

    // 3. SECONDARY COIL (Right Pillar)
    const secondaryWinding = new THREE.Group();
    const secondaryMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.3 });
    const sPoints: THREE.Vector3[] = [];
    const sTurns = 24;
    for (let i = 0; i <= sTurns * 36; i++) {
      const th = (i / 36) * Math.PI * 2;
      const y = (i / (sTurns * 36) - 0.5) * 2.5;
      const x = 2.0 + Math.cos(th) * 0.7;
      const z = Math.sin(th) * 0.7;
      sPoints.push(new THREE.Vector3(x, y, z));
    }
    const sCurve = new THREE.CatmullRomCurve3(sPoints);
    const sGeo = new THREE.TubeGeometry(sCurve, sTurns * 36, 0.04, 8, false);
    const sMesh = new THREE.Mesh(sGeo, secondaryMat);
    secondaryWinding.add(sMesh);
    transformerGroup.add(secondaryWinding);

    // --- ANIMATION LOOP ---
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min(0.033, (now - stateRef.current.lastTime) / 1000);
      stateRef.current.lastTime = now;
      stateRef.current.time += dt;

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
  }, [params.coreType, isLaminated]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-950 text-blue-400 border border-blue-800">
                Mutual Inductance & Transformers
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                Transformer Core Dynamics & Mutual Coupling
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              Alternating current in the primary winding creates a time-varying magnetic flux linking the secondary winding, transferring electrical power across isolation barriers.
            </p>
          </div>

          <div className="bg-slate-950/80 px-4 py-3 rounded-xl border border-slate-800 flex items-center gap-4 text-xs font-mono">
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Transformation Ratio</span>
              <MathView math="\frac{V_s}{V_p} = \frac{N_s}{N_p} = \frac{I_p}{I_s} = a" className="text-blue-300 font-bold text-xs" />
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Mutual Inductance</span>
              <MathView math="M = k\sqrt{L_1 L_2}" className="text-amber-300 font-bold text-xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D Viewport */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl h-[480px]">
            <div ref={containerRef} className="w-full h-full" />

            {/* Live Telemetry HUD */}
            <div className="absolute top-4 left-4 bg-slate-900/85 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-800 space-y-1.5 text-xs shadow-lg font-mono">
              <div className="flex items-center justify-between gap-6">
                <span className="text-rose-400 font-medium">Primary Input (<MathView math="V_p" />):</span>
                <span className="text-white font-bold">{params.primaryVoltage} V @ {telemetry.primaryCurrent.toFixed(1)} A</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-cyan-400 font-medium">Secondary Output (<MathView math="V_s" />):</span>
                <span className="text-cyan-300 font-bold">{telemetry.secondaryVoltage.toFixed(0)} V @ {telemetry.secondaryCurrent.toFixed(1)} A</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Step Mode:</span>
                <span className={`font-bold ${telemetry.transformationRatio >= 1 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {telemetry.transformationRatio >= 1 ? `Step-Up (${telemetry.transformationRatio.toFixed(1)}x)` : `Step-Down (${telemetry.transformationRatio.toFixed(2)}x)`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-6 pt-1 border-t border-slate-800">
                <span className="text-emerald-400 font-medium">Efficiency:</span>
                <span className="text-emerald-300 font-bold">{telemetry.efficiencyPercent.toFixed(1)}% (Loss: {telemetry.eddyLossWatts.toFixed(1)} W)</span>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsLaminated(!isLaminated);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                    isLaminated
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                      : 'bg-rose-950 text-rose-300 border-rose-700'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>{isLaminated ? 'Laminated Sheets (Low Eddy Loss)' : 'Solid Iron (High Eddy Heating!)'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-blue-400" />
              <span>Transformer Parameters</span>
            </h3>

            {/* Core Type */}
            <div>
              <label className="text-xs text-slate-400 block mb-2 font-medium">Core Configuration:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    sound.playClick();
                    setParams((p) => ({ ...p, coreType: 'iron-core' }));
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                    params.coreType === 'iron-core'
                      ? 'bg-blue-950 text-blue-300 border-blue-700 shadow-sm'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  Iron Core (<MathView math="k \approx 0.98" />)
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    setParams((p) => ({ ...p, coreType: 'air' }));
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                    params.coreType === 'air'
                      ? 'bg-blue-950 text-blue-300 border-blue-700 shadow-sm'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  Air Core (<MathView math="k \approx 0.35" />)
                </button>
              </div>
            </div>

            {/* Primary Turns Np */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Primary Turns (<MathView math="N_p" />):</span>
                <span className="font-mono text-rose-300 font-bold">{params.primaryTurns} turns</span>
              </div>
              <input
                type="range"
                min={20}
                max={200}
                step={10}
                value={params.primaryTurns}
                onChange={(e) => setParams((p) => ({ ...p, primaryTurns: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>

            {/* Secondary Turns Ns */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Secondary Turns (<MathView math="N_s" />):</span>
                <span className="font-mono text-cyan-300 font-bold">{params.secondaryTurns} turns</span>
              </div>
              <input
                type="range"
                min={20}
                max={400}
                step={20}
                value={params.secondaryTurns}
                onChange={(e) => setParams((p) => ({ ...p, secondaryTurns: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Primary Voltage Vp */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Primary Voltage (<MathView math="V_p" />):</span>
                <span className="font-mono text-amber-300 font-bold">{params.primaryVoltage} V</span>
              </div>
              <input
                type="range"
                min={24}
                max={240}
                step={12}
                value={params.primaryVoltage}
                onChange={(e) => setParams((p) => ({ ...p, primaryVoltage: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Transformer Losses Note */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
              <span className="font-bold text-cyan-400 block">Core Loss Minimization:</span>
              <p className="text-slate-400 leading-relaxed">
                Transformers use thin insulated silicon-steel laminations to slice eddy current loops, reducing $I^2 R$ heat loss from hundreds of watts to just a few watts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
