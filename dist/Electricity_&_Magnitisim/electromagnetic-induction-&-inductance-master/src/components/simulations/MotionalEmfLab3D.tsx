import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MotionalEmfParams } from '../../types';
import { MathView } from '../MathView';
import { Play, Pause, RotateCcw, ArrowRight, Gauge, Zap } from 'lucide-react';
import { sound } from '../../utils/audio';

export const MotionalEmfLab3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [params, setParams] = useState<MotionalEmfParams>({
    rodVelocity: 4.0,
    magneticField: 1.8,
    railSeparation: 1.5,
    resistance: 2.0,
    rodMass: 0.2,
    brakingActive: true,
    showFlemingsRule: true,
  });

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [rodX, setRodX] = useState<number>(-3.5);
  const [telemetry, setTelemetry] = useState({
    emf: 0,
    current: 0,
    lorentzForce: 0,
    mechPower: 0,
    elecPower: 0,
  });

  const stateRef = useRef({
    rodX: -3.5,
    rodVx: 4.0,
    rodMesh: null as THREE.Group | null,
    currentParticles: null as THREE.Points | null,
    bVectorsGroup: null as THREE.Group | null,
    flemingsGroup: null as THREE.Group | null,
    lightBulb: null as THREE.PointLight | null,
    bulbMesh: null as THREE.Mesh | null,
  });

  const resetRod = () => {
    sound.playClick();
    stateRef.current.rodX = -3.5;
    stateRef.current.rodVx = params.rodVelocity;
    setRodX(-3.5);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b13);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 7, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Grid Floor
    const grid = new THREE.GridHelper(16, 16, 0x1e293b, 0x0f172a);
    grid.position.y = -1.5;
    scene.add(grid);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    dirLight.position.set(4, 10, 6);
    scene.add(dirLight);

    // --- U-SHAPED CONDUCTING RAILS ---
    const railGroup = new THREE.Group();
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.2,
    });

    const railLength = 10;
    const halfSep = params.railSeparation * 0.5;

    // Top rail
    const topRailGeo = new THREE.BoxGeometry(railLength, 0.15, 0.2);
    const topRail = new THREE.Mesh(topRailGeo, railMat);
    topRail.position.set(0, 0, -halfSep);
    railGroup.add(topRail);

    // Bottom rail
    const bottomRail = new THREE.Mesh(topRailGeo, railMat);
    bottomRail.position.set(0, 0, halfSep);
    railGroup.add(bottomRail);

    // End connector wire & Resistor / Lamp
    const endGeo = new THREE.BoxGeometry(0.2, 0.15, params.railSeparation);
    const endBar = new THREE.Mesh(endGeo, railMat);
    endBar.position.set(-railLength / 2, 0, 0);
    railGroup.add(endBar);

    // Resistor Load Block
    const resGeo = new THREE.BoxGeometry(0.6, 0.4, 0.4);
    const resMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.3 });
    const resistor = new THREE.Mesh(resGeo, resMat);
    resistor.position.set(-railLength / 2, 0.3, 0);
    railGroup.add(resistor);

    // Lightbulb indicator
    const bulbGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(-railLength / 2, 0.8, 0);
    railGroup.add(bulb);
    stateRef.current.bulbMesh = bulb;

    const bulbLight = new THREE.PointLight(0xfef08a, 0, 6);
    bulbLight.position.set(-railLength / 2, 0.8, 0);
    railGroup.add(bulbLight);
    stateRef.current.lightBulb = bulbLight;

    scene.add(railGroup);

    // --- SLIDING CONDUCTING ROD ---
    const rodGroup = new THREE.Group();
    const rodGeo = new THREE.CylinderGeometry(0.12, 0.12, params.railSeparation + 0.6, 16);
    const rodCopperMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2,
    });
    const rod = new THREE.Mesh(rodGeo, rodCopperMat);
    rod.rotation.x = Math.PI / 2;
    rod.position.y = 0.1;
    rodGroup.add(rod);

    // Velocity Vector Arrow
    const velArrow = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0.4, 0),
      1.5,
      0x10b981,
      0.3,
      0.2
    );
    rodGroup.add(velArrow);

    // Lorentz Magnetic Force Arrow (Opposing Motion)
    const forceArrow = new THREE.ArrowHelper(
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 0.4, 0),
      1.2,
      0xef4444,
      0.3,
      0.2
    );
    rodGroup.add(forceArrow);

    rodGroup.position.set(stateRef.current.rodX, 0, 0);
    scene.add(rodGroup);
    stateRef.current.rodMesh = rodGroup;

    // --- MAGNETIC FIELD VECTORS (B-field into the plane / down) ---
    const bVectorsGroup = new THREE.Group();
    const rows = 5;
    const cols = 9;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - cols / 2 + 0.5) * 0.9;
        const z = (r - rows / 2 + 0.5) * 0.45;
        const bArrow = new THREE.ArrowHelper(
          new THREE.Vector3(0, -1, 0),
          new THREE.Vector3(x, 1.2, z),
          0.9,
          0x0284c7,
          0.2,
          0.1
        );
        bVectorsGroup.add(bArrow);
      }
    }
    scene.add(bVectorsGroup);
    stateRef.current.bVectorsGroup = bVectorsGroup;

    // --- FLEMING'S RIGHT-HAND RULE 3D GIZMO ---
    const flemingsGroup = new THREE.Group();
    flemingsGroup.position.set(3.5, 2.5, -3.0);

    // 1. Thumb -> Velocity v (Green)
    const vVec = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1.4, 0x10b981, 0.3, 0.15);
    flemingsGroup.add(vVec);

    // 2. Index -> Magnetic Field B (Blue)
    const bVec = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 0), 1.4, 0x0284c7, 0.3, 0.15);
    flemingsGroup.add(bVec);

    // 3. Middle -> Induced Current I (Amber)
    const iVec = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), 1.4, 0xf59e0b, 0.3, 0.15);
    flemingsGroup.add(iVec);

    scene.add(flemingsGroup);
    stateRef.current.flemingsGroup = flemingsGroup;

    // --- ANIMATION LOOP ---
    let animId: number;
    let lastT = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;

      const B = params.magneticField;
      const L = params.railSeparation;
      const R = params.resistance;
      const m = params.rodMass;
      const s = stateRef.current;

      if (isRunning) {
        // Physics: EMF = B * v * L
        const emf = B * s.rodVx * L;
        const current = emf / R;
        // Lorentz braking force F_B = I * L * B = (B^2 * L^2 * v) / R
        const lorentzForce = current * L * B;

        if (params.brakingActive) {
          // Decelerate due to magnetic braking
          const a = -lorentzForce / m;
          s.rodVx += a * dt;
          if (s.rodVx < 0.05) s.rodVx = 0.05; // tiny creep
        } else {
          s.rodVx = params.rodVelocity; // constant motorized drive
        }

        s.rodX += s.rodVx * dt;
        if (s.rodX > 4.2) {
          s.rodX = -3.5;
          s.rodVx = params.rodVelocity;
        }

        setRodX(s.rodX);

        // Power calculations
        const mechPower = lorentzForce * s.rodVx;
        const elecPower = current * current * R;

        setTelemetry({
          emf,
          current,
          lorentzForce,
          mechPower,
          elecPower,
        });

        // Bulb brightness
        const intensity = Math.min(3.0, elecPower * 0.2);
        if (stateRef.current.lightBulb) stateRef.current.lightBulb.intensity = intensity;
        if (stateRef.current.bulbMesh) {
          (stateRef.current.bulbMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity * 1.5;
        }
      }

      if (s.rodMesh) {
        s.rodMesh.position.x = s.rodX;
      }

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
  }, [params.magneticField, params.railSeparation, params.resistance, params.rodMass, params.brakingActive, isRunning]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-950 text-amber-400 border border-amber-800">
                Motional EMF & Lorentz Force
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                Conducting Rod on Rails & Magnetic Braking
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              When a conductor cuts magnetic flux lines, free charges inside experience magnetic Lorentz force <MathView math="\mathbf{F} = q(\mathbf{v} \times \mathbf{B})" />, setting up a motional EMF.
            </p>
          </div>

          <div className="bg-slate-950/80 px-4 py-3 rounded-xl border border-slate-800 flex items-center gap-4 text-xs font-mono">
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Motional EMF</span>
              <MathView math="\mathcal{E} = B v l" className="text-amber-300 font-bold text-xs" />
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Braking Force</span>
              <MathView math="F = \frac{B^2 l^2 v}{R}" className="text-rose-400 font-bold text-xs" />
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

            {/* Live HUD */}
            <div className="absolute top-4 left-4 bg-slate-900/85 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-800 space-y-1.5 text-xs shadow-lg font-mono">
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Induced Motional EMF:</span>
                <span className="text-amber-300 font-bold">{telemetry.emf.toFixed(2)} Volts</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Induced Current <MathView math="I = \mathcal{E}/R" />:</span>
                <span className="text-cyan-300 font-bold">{telemetry.current.toFixed(2)} Amps</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Lorentz Opposing Force:</span>
                <span className="text-rose-400 font-bold">{telemetry.lorentzForce.toFixed(2)} N</span>
              </div>
              <div className="flex items-center justify-between gap-6 pt-1 border-t border-slate-800">
                <span className="text-emerald-400 font-medium">Power Balance (<MathView math="P_{\text{mech}} = P_{\text{elec}}" />):</span>
                <span className="text-emerald-300 font-bold">{telemetry.elecPower.toFixed(2)} Watts</span>
              </div>
            </div>

            {/* Right Hand Rule Floating Guide */}
            <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md p-3 rounded-xl border border-slate-800 space-y-1 text-[11px] shadow-lg">
              <span className="font-bold text-white block mb-1">Fleming's Right-Hand Rule:</span>
              <div className="flex items-center gap-2 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                <span>Thumb: Motion / Velocity (<MathView math="\mathbf{v}" />)</span>
              </div>
              <div className="flex items-center gap-2 text-sky-400">
                <span className="w-2.5 h-2.5 rounded bg-sky-500" />
                <span>Index Finger: Magnetic Field (<MathView math="\mathbf{B}" />)</span>
              </div>
              <div className="flex items-center gap-2 text-amber-400">
                <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                <span>Middle Finger: Induced Current (<MathView math="\mathbf{I}" />)</span>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsRunning(!isRunning)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition cursor-pointer"
                >
                  {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isRunning ? 'Pause' : 'Resume'}</span>
                </button>

                <button
                  onClick={resetRod}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer border border-slate-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Re-launch Slider</span>
                </button>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 text-slate-300 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={params.brakingActive}
                    onChange={(e) => setParams((p) => ({ ...p, brakingActive: e.target.checked }))}
                    className="rounded bg-slate-800 border-slate-700 text-rose-500 focus:ring-rose-500"
                  />
                  <span>Lorentz Magnetic Braking</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Parameters Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-400" />
              <span>Slider Parameters</span>
            </h3>

            {/* Launch Velocity */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Initial Velocity (<MathView math="v_0" />):</span>
                <span className="font-mono text-emerald-300 font-bold">{params.rodVelocity.toFixed(1)} m/s</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={10.0}
                step={0.5}
                value={params.rodVelocity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setParams((p) => ({ ...p, rodVelocity: val }));
                  stateRef.current.rodVx = val;
                }}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>

            {/* Magnetic Field B */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Magnetic Field (<MathView math="B" />):</span>
                <span className="font-mono text-sky-300 font-bold">{params.magneticField.toFixed(1)} Tesla</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={params.magneticField}
                onChange={(e) => setParams((p) => ({ ...p, magneticField: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>

            {/* Rail Separation L */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Rail Separation (<MathView math="l" />):</span>
                <span className="font-mono text-amber-300 font-bold">{params.railSeparation.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={2.5}
                step={0.1}
                value={params.railSeparation}
                onChange={(e) => setParams((p) => ({ ...p, railSeparation: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Resistance R */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Circuit Resistance (<MathView math="R" />):</span>
                <span className="font-mono text-rose-300 font-bold">{params.resistance.toFixed(1)} Ω</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={8.0}
                step={0.5}
                value={params.resistance}
                onChange={(e) => setParams((p) => ({ ...p, resistance: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>

            {/* Conservation of Energy Proof */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-2">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>Energy Conservation Theorem:</span>
              </span>
              <p className="text-slate-400 leading-relaxed">
                Mechanical power required to pull the rod equals exact Joule heating in the resistor:
              </p>
              <div className="text-slate-200 font-mono text-[11px] bg-slate-900/90 p-2 rounded border border-slate-800 text-center">
                <MathView math="P_{\text{mech}} = F v = \frac{B^2 l^2 v^2}{R} = I^2 R = P_{\text{elec}}" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
