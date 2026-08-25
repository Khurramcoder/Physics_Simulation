import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { Play, Pause, RotateCcw, Zap, Thermometer, Maximize2 } from "lucide-react";

export const ThreeAtomicConductor: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [voltage, setVoltage] = useState<number>(5.0); // Volts
  const [wireLength, setWireLength] = useState<number>(2.0); // meters (scaled)
  const [wireArea, setWireArea] = useState<number>(1.5); // mm²
  const [temperature, setTemperature] = useState<number>(300); // Kelvin
  const [isCrossSectionActive, setIsCrossSectionActive] = useState<boolean>(true);

  // Physics calculations
  const electronDensity = 8.49e28; // Copper free electrons/m³
  const elementaryCharge = 1.602e-19; // C
  const baseResistivity = 1.68e-8; // Ω·m
  const alpha = 0.0039; // /K
  const actualResistivity = baseResistivity * (1 + alpha * (temperature - 293.15));
  const areaM2 = wireArea * 1e-6;
  const resistance = (actualResistivity * wireLength) / areaM2;
  const current = voltage / Math.max(0.001, resistance);
  // Drift velocity: v_d = I / (n * A * e)
  const driftVelocity = current / (electronDensity * areaM2 * elementaryCharge); // m/s
  // Thermal velocity: v_th = sqrt(3 k_B T / m_e)
  const kB = 1.38e-23;
  const me = 9.109e-31;
  const thermalVelocity = Math.sqrt((3 * kB * temperature) / me); // m/s

  const animationRef = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    electrons: THREE.Mesh[];
    electronVelocities: THREE.Vector3[];
    latticeIons: THREE.Mesh[];
    ionBasePositions: THREE.Vector3[];
    crossSectionPlane: THREE.Mesh | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    electrons: [],
    electronVelocities: [],
    latticeIons: [],
    ionBasePositions: [],
    crossSectionPlane: null,
    reqId: null,
  });

  const stateRef = useRef({
    voltage,
    temperature,
    wireLength,
    wireArea,
    isPlaying,
    driftVelocity,
  });

  useEffect(() => {
    stateRef.current = {
      voltage,
      temperature,
      wireLength,
      wireArea,
      isPlaying,
      driftVelocity,
    };
  }, [voltage, temperature, wireLength, wireArea, isPlaying, driftVelocity]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712); // Deep slate
    scene.fog = new THREE.FogExp2(0x030712, 0.035);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3, 11);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.replaceChildren(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLightPos = new THREE.PointLight(0x06b6d4, 3, 20);
    pointLightPos.position.set(6, 4, 4);
    scene.add(pointLightPos);

    const pointLightNeg = new THREE.PointLight(0xec4899, 3, 20);
    pointLightNeg.position.set(-6, 4, 4);
    scene.add(pointLightNeg);

    // Wire Cylindrical Container Shell (Glassmorphism look)
    const wireRadius = 1.6;
    const wireLen = 10;
    const cylinderGeo = new THREE.CylinderGeometry(wireRadius, wireRadius, wireLen, 32, 1, true);
    cylinderGeo.rotateZ(Math.PI / 2);
    const cylinderMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.15,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.8,
      ior: 1.2,
      side: THREE.DoubleSide,
    });
    const wireMesh = new THREE.Mesh(cylinderGeo, cylinderMat);
    scene.add(wireMesh);

    // Wire Wireframe cage
    const wireframeGeo = new THREE.CylinderGeometry(wireRadius, wireRadius, wireLen, 16, 8, true);
    wireframeGeo.rotateZ(Math.PI / 2);
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const wireframeMesh = new THREE.Mesh(wireframeGeo, wireframeMat);
    scene.add(wireframeMesh);

    // Battery Terminal Caps
    const capGeo = new THREE.CylinderGeometry(wireRadius * 1.05, wireRadius * 1.05, 0.4, 32);
    capGeo.rotateZ(Math.PI / 2);

    const posCapMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.8,
      metalness: 0.8,
      roughness: 0.2,
    });
    const posCap = new THREE.Mesh(capGeo, posCapMat);
    posCap.position.x = wireLen / 2 + 0.2;
    scene.add(posCap);

    const negCapMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.8,
      metalness: 0.8,
      roughness: 0.2,
    });
    const negCap = new THREE.Mesh(capGeo, negCapMat);
    negCap.position.x = -wireLen / 2 - 0.2;
    scene.add(negCap);

    // Cross-Sectional Detector Plane
    const planeGeo = new THREE.CircleGeometry(wireRadius * 0.98, 32);
    planeGeo.rotateY(Math.PI / 2);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const crossSectionPlane = new THREE.Mesh(planeGeo, planeMat);
    crossSectionPlane.position.x = 0;
    scene.add(crossSectionPlane);

    // Build 3D Crystal Lattice of Copper Ions (Cu2+)
    const ions: THREE.Mesh[] = [];
    const ionBasePositions: THREE.Vector3[] = [];
    const ionGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const ionMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      emissive: 0x78350f,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.6,
    });

    const numLayersX = 9;
    const numLayersY = 4;
    const numLayersZ = 4;
    const spacingX = (wireLen - 1.2) / (numLayersX - 1);
    const spacingY = 0.7;
    const spacingZ = 0.7;

    for (let ix = 0; ix < numLayersX; ix++) {
      const x = -wireLen / 2 + 0.6 + ix * spacingX;
      for (let iy = 0; iy < numLayersY; iy++) {
        const y = -(numLayersY - 1) * spacingY * 0.5 + iy * spacingY;
        for (let iz = 0; iz < numLayersZ; iz++) {
          const z = -(numLayersZ - 1) * spacingZ * 0.5 + iz * spacingZ;
          if (y * y + z * z < (wireRadius - 0.3) * (wireRadius - 0.3)) {
            const ion = new THREE.Mesh(ionGeo, ionMat);
            const basePos = new THREE.Vector3(x, y, z);
            ion.position.copy(basePos);
            scene.add(ion);
            ions.push(ion);
            ionBasePositions.push(basePos);
          }
        }
      }
    }

    // Build Free Electrons
    const electrons: THREE.Mesh[] = [];
    const electronVelocities: THREE.Vector3[] = [];
    const electronGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const electronMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
    });

    const numElectrons = 140;
    for (let i = 0; i < numElectrons; i++) {
      const electron = new THREE.Mesh(electronGeo, electronMat);
      const x = (Math.random() - 0.5) * (wireLen - 0.5);
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * (wireRadius - 0.3);
      const y = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      electron.position.set(x, y, z);
      scene.add(electron);
      electrons.push(electron);

      // Random thermal velocity vector
      const speed = 0.04;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const vx = speed * Math.sin(phi) * Math.cos(theta);
      const vy = speed * Math.sin(phi) * Math.sin(theta);
      const vz = speed * Math.cos(phi);
      electronVelocities.push(new THREE.Vector3(vx, vy, vz));
    }

    // Store refs
    animationRef.current = {
      renderer,
      scene,
      camera,
      electrons,
      electronVelocities,
      latticeIons: ions,
      ionBasePositions,
      crossSectionPlane,
      reqId: null,
    };

    // Animation Loop
    let time = 0;
    const animate = () => {
      time += 0.02;
      const currentParams = stateRef.current;

      if (currentParams.isPlaying) {
        // Temperature-dependent thermal jitter for ions
        const jitterMagnitude = 0.015 + (currentParams.temperature / 1000) * 0.045;
        for (let i = 0; i < ions.length; i++) {
          const base = ionBasePositions[i];
          ions[i].position.x = base.x + (Math.sin(time * 15 + i * 2.1) + Math.cos(time * 22 + i)) * jitterMagnitude;
          ions[i].position.y = base.y + (Math.cos(time * 17 + i * 3.4) + Math.sin(time * 19 + i)) * jitterMagnitude;
          ions[i].position.z = base.z + (Math.sin(time * 13 + i * 1.7) + Math.cos(time * 25 + i)) * jitterMagnitude;
        }

        // Electron motion = Random thermal walk + net electric field drift (toward Positive terminal +X)
        // Scaled drift speed for visual clarity
        const driftSpeedVisual = (currentParams.voltage / 10.0) * 0.07;

        for (let i = 0; i < electrons.length; i++) {
          const e = electrons[i];
          const v = electronVelocities[i];

          // Small random thermal perturbation
          v.x += (Math.random() - 0.5) * 0.008;
          v.y += (Math.random() - 0.5) * 0.008;
          v.z += (Math.random() - 0.5) * 0.008;

          // Limit thermal speed
          v.clampLength(0.02, 0.06);

          // Update position: thermal + drift (drift moves toward positive cap at +X)
          e.position.x += v.x + driftSpeedVisual;
          e.position.y += v.y;
          e.position.z += v.z;

          // Boundary check - Cylinder radius
          const radialDist = Math.sqrt(e.position.y * e.position.y + e.position.z * e.position.z);
          if (radialDist > wireRadius - 0.25) {
            // Reflect back toward center
            e.position.y *= 0.95;
            e.position.z *= 0.95;
            v.y = -v.y;
            v.z = -v.z;
          }

          // Boundary check - Wire length ends (wrap around for continuous current flow)
          if (e.position.x > wireLen / 2 - 0.3) {
            e.position.x = -wireLen / 2 + 0.3;
          } else if (e.position.x < -wireLen / 2 + 0.3) {
            e.position.x = wireLen / 2 - 0.3;
          }
        }
      }

      // Subtle scene camera sway
      camera.position.x = Math.sin(time * 0.2) * 0.5;
      camera.position.y = 3 + Math.cos(time * 0.15) * 0.2;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      animationRef.current.reqId = requestAnimationFrame(animate);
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
      if (animationRef.current.reqId) {
        cancelAnimationFrame(animationRef.current.reqId);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div id="module-atomic-conductor" className="relative w-full rounded-2xl bg-slate-900/90 border border-cyan-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Canvas Viewport */}
      <div className="relative w-full xl:w-2/3 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* 3D HUD Indicators */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-cyan-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-cyan-300 font-semibold">Positive (+) Terminal (Right)</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-rose-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse" />
            <span className="text-rose-300 font-semibold">Negative (−) Terminal (Left)</span>
          </div>
        </div>

        {/* Live Flow HUD */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="flex items-center gap-2">
            <button
              id="btn-toggle-playback"
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 transition flex items-center gap-1.5 text-xs font-medium"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? "Pause Simulation" : "Resume Flow"}
            </button>
            <button
              id="btn-reset-conductor"
              onClick={() => {
                setVoltage(5.0);
                setWireLength(2.0);
                setWireArea(1.5);
                setTemperature(300);
              }}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition text-xs flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="text-slate-400">
              Electrons: <span className="text-cyan-400 font-bold">140 Sim Agents</span>
            </div>
            <div className="text-slate-400">
              Lattice: <span className="text-amber-400 font-bold">Cu²⁺ Matrix</span>
            </div>
          </div>
        </div>
      </div>

      {/* Physics Control & Equation Panel */}
      <div className="w-full xl:w-1/3 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">Electric Current & Atomic Conductor</h3>
                <p className="text-xs text-cyan-400/80">Drude Model & Free Electron Motion</p>
              </div>
            </div>
          </div>

          {/* Mathematical Model Card */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/20 mb-5">
            <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1">Fundamental Current Equation</div>
            <MathFormula formula="I = \frac{\Delta Q}{\Delta t} = n A v_d e" block className="text-cyan-200 text-sm font-serif" />
            <div className="mt-2 text-xs text-slate-400 leading-relaxed">
              Electrons undergo fast thermal velocities (<span className="text-amber-300">~10⁵ m/s</span>) in random directions while experiencing a slow net drift (<span className="text-cyan-300">v_d</span>) toward the positive potential.
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            {/* Voltage */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>Applied Potential Difference (V)</span>
                <span className="font-mono text-cyan-400 font-bold">{voltage.toFixed(1)} V</span>
              </div>
              <input
                id="slider-voltage"
                type="range"
                min="0"
                max="20"
                step="0.5"
                value={voltage}
                onChange={(e) => setVoltage(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Wire Length */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>Conductor Length (L)</span>
                <span className="font-mono text-cyan-400 font-bold">{wireLength.toFixed(1)} m</span>
              </div>
              <input
                id="slider-length"
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={wireLength}
                onChange={(e) => setWireLength(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Cross Section Area */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>Cross-Sectional Area (A)</span>
                <span className="font-mono text-cyan-400 font-bold">{wireArea.toFixed(2)} mm²</span>
              </div>
              <input
                id="slider-area"
                type="range"
                min="0.5"
                max="4.0"
                step="0.1"
                value={wireArea}
                onChange={(e) => setWireArea(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Temperature */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span className="flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-amber-400" /> Temperature (T)
                </span>
                <span className="font-mono text-amber-400 font-bold">{temperature} K ({temperature - 273}°C)</span>
              </div>
              <input
                id="slider-temperature"
                type="range"
                min="100"
                max="800"
                step="25"
                value={temperature}
                onChange={(e) => setTemperature(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Live Computed Metrics */}
        <div className="mt-6 pt-4 border-t border-slate-800 grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Total Resistance (R)</div>
            <div className="text-sm font-mono font-bold text-cyan-300">
              {resistance < 0.01 ? (resistance * 1000).toFixed(2) + " mΩ" : resistance.toFixed(3) + " Ω"}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Electric Current (I)</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              {current > 1000 ? (current / 1000).toFixed(2) + " kA" : current.toFixed(1) + " A"}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Drift Speed (v_d)</div>
            <div className="text-xs font-mono font-bold text-violet-400">
              {(driftVelocity * 1000).toFixed(3)} mm/s
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[11px] text-slate-400">Thermal Speed (v_th)</div>
            <div className="text-xs font-mono font-bold text-amber-400">
              {(thermalVelocity / 1000).toFixed(1)} km/s
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
