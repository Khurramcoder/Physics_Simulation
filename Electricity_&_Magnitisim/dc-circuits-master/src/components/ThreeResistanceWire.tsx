import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { MATERIALS } from "../data/physicsData";
import { Layers, Thermometer, Ruler, CircleDot, Zap } from "lucide-react";

export const ThreeResistanceWire: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("copper");
  const [lengthM, setLengthM] = useState<number>(3.0); // meters
  const [radiusMm, setRadiusMm] = useState<number>(1.2); // mm
  const [tempK, setTempK] = useState<number>(293); // Kelvin

  const currentMat = MATERIALS.find((m) => m.id === selectedMaterialId) || MATERIALS[0];

  // Physics formulas
  const areaM2 = Math.PI * Math.pow(radiusMm * 1e-3, 2);
  const tempDiff = tempK - 293.15;
  const tempAdjustedResistivity = currentMat.resistivity * (1 + currentMat.tempCoeff * tempDiff);
  const resistance = (tempAdjustedResistivity * lengthM) / areaM2;
  const conductivity = 1 / Math.max(1e-12, tempAdjustedResistivity);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    wireMesh: THREE.Mesh | null;
    latticeParticles: THREE.Points | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    wireMesh: null,
    latticeParticles: null,
    reqId: null,
  });

  const stateRef = useRef({
    lengthM,
    radiusMm,
    tempK,
    currentMat,
  });

  useEffect(() => {
    stateRef.current = {
      lengthM,
      radiusMm,
      tempK,
      currentMat,
    };
  }, [lengthM, radiusMm, tempK, currentMat]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3, 9);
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

    // Dynamic Wire Mesh
    const wireGeo = new THREE.CylinderGeometry(radiusMm * 0.8, radiusMm * 0.8, lengthM * 2.0, 32);
    wireGeo.rotateZ(Math.PI / 2);
    const wireMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(currentMat.threeColor),
      metalness: 0.8,
      roughness: 0.3,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);

    // Lattice vibration particles
    const particleCount = 200;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * lengthM * 1.8;
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * radiusMm * 0.7;
      pPos[i * 3 + 1] = Math.cos(angle) * r;
      pPos[i * 3 + 2] = Math.sin(angle) * r;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.08,
      transparent: true,
      opacity: 0.8,
    });
    const latticeParticles = new THREE.Points(pGeo, pMat);
    scene.add(latticeParticles);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      wireMesh,
      latticeParticles,
      reqId: null,
    };

    let clock = 0;
    const animate = () => {
      clock += 0.016;
      const cur = stateRef.current;

      if (wireMesh) {
        // Morph dimensions dynamically
        const targetRadius = cur.radiusMm * 0.7;
        const targetLength = cur.lengthM * 1.8;

        wireMesh.scale.set(targetRadius, targetLength / 2.0, targetRadius);
        (wireMesh.material as THREE.MeshStandardMaterial).color.set(cur.currentMat.threeColor);
      }

      // Jitter lattice particles based on temperature
      if (latticeParticles) {
        const jitter = 0.005 + (cur.tempK / 1000) * 0.02;
        const positions = latticeParticles.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          positions[i * 3 + 1] += (Math.random() - 0.5) * jitter;
          positions[i * 3 + 2] += (Math.random() - 0.5) * jitter;
        }
        latticeParticles.geometry.attributes.position.needsUpdate = true;
      }

      camera.position.x = Math.sin(clock * 0.15) * 0.8;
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

  return (
    <div id="module-resistance-wire" className="relative w-full rounded-2xl bg-slate-900/90 border border-blue-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Wire Canvas */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* HUD Material badge */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-blue-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: currentMat.color }} />
            <span className="text-white font-bold">{currentMat.name}</span>
            <span className="text-blue-400 font-mono">ρ = {currentMat.resistivity.toExponential(2)} Ω·m</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="text-xs text-slate-300">
            Current Geometry: <span className="text-cyan-400 font-mono font-bold">L = {lengthM.toFixed(1)}m</span>,{" "}
            <span className="text-cyan-400 font-mono font-bold">A = {(areaM2 * 1e6).toFixed(2)} mm²</span>
          </div>
          <div className="text-xs font-mono text-emerald-400 font-bold">
            Total Resistance: {resistance < 1 ? (resistance * 1000).toFixed(2) + " mΩ" : resistance.toFixed(3) + " Ω"}
          </div>
        </div>
      </div>

      {/* Physics Derivation & Controls Panel */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Resistance & Geometry Simulator</h3>
              <p className="text-xs text-blue-400/80">Factors Affecting Electrical Resistance: R = ρL/A</p>
            </div>
          </div>

          {/* Formula Card */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-blue-500/20 mb-4">
            <div className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1">Geometric Law of Resistance</div>
            <MathFormula formula="R = \rho(T) \frac{L}{A} = \rho_0 [1 + \alpha(T - T_0)] \frac{L}{\pi r^2}" block className="text-blue-200 text-sm font-serif" />
          </div>

          {/* Material Selector Chips */}
          <div className="mb-4">
            <div className="text-xs font-medium text-slate-300 mb-2">Select Conductor Material:</div>
            <div className="grid grid-cols-4 gap-1.5">
              {MATERIALS.slice(0, 8).map((mat) => (
                <button
                  key={mat.id}
                  id={`btn-material-${mat.id}`}
                  onClick={() => setSelectedMaterialId(mat.id)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition text-center truncate ${
                    selectedMaterialId === mat.id
                      ? "bg-blue-500/20 text-blue-300 border-blue-500/60 shadow"
                      : "bg-slate-800/60 text-slate-400 border-slate-700 hover:bg-slate-800"
                  }`}
                >
                  {mat.symbol}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1"><Ruler className="w-3.5 h-3.5 text-cyan-400" /> Length (L)</span>
                <span className="font-mono text-cyan-400 font-bold">{lengthM.toFixed(1)} m</span>
              </div>
              <input
                id="slider-wire-length"
                type="range"
                min="0.5"
                max="10.0"
                step="0.5"
                value={lengthM}
                onChange={(e) => setLengthM(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1"><CircleDot className="w-3.5 h-3.5 text-cyan-400" /> Radius (r)</span>
                <span className="font-mono text-cyan-400 font-bold">{radiusMm.toFixed(2)} mm</span>
              </div>
              <input
                id="slider-wire-radius"
                type="range"
                min="0.3"
                max="3.0"
                step="0.1"
                value={radiusMm}
                onChange={(e) => setRadiusMm(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-amber-400" /> Temperature (T)</span>
                <span className="font-mono text-amber-400 font-bold">{tempK} K ({tempK - 273}°C)</span>
              </div>
              <input
                id="slider-wire-temp"
                type="range"
                min="100"
                max="800"
                step="25"
                value={tempK}
                onChange={(e) => setTempK(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Physics Specs Table */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Conductivity (σ)</div>
            <div className="text-xs font-mono font-bold text-cyan-400">
              {(conductivity / 1e6).toFixed(2)} MS/m
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Temp Coeff (α)</div>
            <div className="text-xs font-mono font-bold text-amber-400">
              {(currentMat.tempCoeff * 100).toFixed(2)} %/°C
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
