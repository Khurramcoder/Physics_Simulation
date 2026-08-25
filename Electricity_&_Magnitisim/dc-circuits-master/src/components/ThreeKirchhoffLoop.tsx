import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { RotateCw, CheckCircle, ArrowUpRight, ArrowDownRight, RotateCcw } from "lucide-react";

export const ThreeKirchhoffLoop: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [batteryV, setBatteryV] = useState<number>(24.0); // Volts
  const [r1, setR1] = useState<number>(4.0); // Ohms
  const [r2, setR2] = useState<number>(6.0); // Ohms
  const [r3, setR3] = useState<number>(2.0); // Ohms

  const totalR = r1 + r2 + r3;
  const loopCurrent = batteryV / Math.max(0.1, totalR);
  const v1 = loopCurrent * r1;
  const v2 = loopCurrent * r2;
  const v3 = loopCurrent * r3;
  const totalDrop = v1 + v2 + v3;
  const kvlSum = batteryV - totalDrop;

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    loopParticles: THREE.Points | null;
    heightNodes: THREE.Mesh[];
    elevationMesh: THREE.Line | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    loopParticles: null,
    heightNodes: [],
    elevationMesh: null,
    reqId: null,
  });

  const stateRef = useRef({ batteryV, v1, v2, v3, loopCurrent });
  useEffect(() => {
    stateRef.current = { batteryV, v1, v2, v3, loopCurrent };
  }, [batteryV, v1, v2, v3, loopCurrent]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 8, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.replaceChildren(renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    dirLight.position.set(4, 10, 6);
    scene.add(dirLight);

    // Circuit Loop Path: 4 Key Corners in 3D Space
    // Top-Left: Battery Step-up; Top-Right: Resistor 1 Drop; Bottom-Right: Resistor 2 Drop; Bottom-Left: Resistor 3 Drop
    // We elevate Y coordinate proportional to Electric Potential V!
    const corners = [
      new THREE.Vector3(-4, 0, -3), // Corner A (Ground / 0V)
      new THREE.Vector3(-4, 3, -3), // Corner B (Post-Battery / +E Volts)
      new THREE.Vector3(4, 2, -3),  // Corner C (After R1)
      new THREE.Vector3(4, 0.8, 3),  // Corner D (After R2)
      new THREE.Vector3(-4, 0, 3),   // Corner E (After R3, back to 0V)
    ];

    // Build 3D Potential Gradient Line
    const lineGeo = new THREE.BufferGeometry().setFromPoints(corners);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 3 });
    const elevationMesh = new THREE.Line(lineGeo, lineMat);
    scene.add(elevationMesh);

    // Base ground grid
    const grid = new THREE.GridHelper(12, 12, 0x1e293b, 0x0f172a);
    grid.position.y = -0.5;
    scene.add(grid);

    // Component Markers (Battery box and Resistor cylinders)
    const battGeo = new THREE.BoxGeometry(0.8, 1.2, 0.6);
    const battMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0284c7, emissiveIntensity: 0.5 });
    const battMesh = new THREE.Mesh(battGeo, battMat);
    battMesh.position.set(-4, 1.5, -3);
    scene.add(battMesh);

    const resGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 16);
    resGeo.rotateZ(Math.PI / 2);
    const resMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4 });

    const r1Mesh = new THREE.Mesh(resGeo, resMat);
    r1Mesh.position.set(0, 2.5, -3);
    scene.add(r1Mesh);

    const r2Mesh = new THREE.Mesh(resGeo, resMat);
    r2Mesh.position.set(4, 1.4, 0);
    r2Mesh.rotateY(Math.PI / 2);
    scene.add(r2Mesh);

    const r3Mesh = new THREE.Mesh(resGeo, resMat);
    r3Mesh.position.set(0, 0.4, 3);
    scene.add(r3Mesh);

    // Moving Charge Particles
    const pCount = 60;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.15 });
    const loopParticles = new THREE.Points(pGeo, pMat);
    scene.add(loopParticles);

    const particleProgress = new Float32Array(pCount).map((_, i) => i / pCount);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      loopParticles,
      heightNodes: [battMesh, r1Mesh, r2Mesh, r3Mesh],
      elevationMesh,
      reqId: null,
    };

    let clock = 0;
    const animate = () => {
      clock += 0.016;
      const cur = stateRef.current;

      // Update potential height positions in corners
      // Max height = 3.5 for battery
      const scaleH = 3.5 / Math.max(1, cur.batteryV);
      const postBattY = cur.batteryV * scaleH;
      const postR1Y = (cur.batteryV - cur.v1) * scaleH;
      const postR2Y = (cur.batteryV - cur.v1 - cur.v2) * scaleH;
      const postR3Y = 0; // Ground

      const loopPoints = [
        new THREE.Vector3(-4, 0, -3),
        new THREE.Vector3(-4, postBattY, -3),
        new THREE.Vector3(4, postR1Y, -3),
        new THREE.Vector3(4, postR2Y, 3),
        new THREE.Vector3(-4, postR3Y, 3),
      ];

      // Update circuit line
      elevationMesh.geometry.setFromPoints([...loopPoints, loopPoints[0]]);

      // Update particles along the piecewise 4-segment loop
      if (loopParticles) {
        const pos = loopParticles.geometry.attributes.position.array as Float32Array;
        const speed = (cur.loopCurrent / 5.0) * 0.008;

        for (let i = 0; i < pCount; i++) {
          particleProgress[i] = (particleProgress[i] + speed) % 1.0;
          const u = particleProgress[i] * 4; // 4 segments
          const segIndex = Math.floor(u);
          const segFrac = u - segIndex;

          const pStart = loopPoints[segIndex % 4];
          const pEnd = loopPoints[(segIndex + 1) % 4];
          const pt = pStart.clone().lerp(pEnd, segFrac);

          pos[i * 3] = pt.x;
          pos[i * 3 + 1] = pt.y;
          pos[i * 3 + 2] = pt.z;
        }
        loopParticles.geometry.attributes.position.needsUpdate = true;
      }

      camera.position.x = Math.sin(clock * 0.15) * 1.5;
      camera.lookAt(0, 1.2, 0);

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
    <div id="module-kvl" className="relative w-full rounded-2xl bg-slate-900/90 border border-indigo-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Canvas Viewport */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-indigo-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="text-indigo-300 font-bold">3D Electric Potential Elevation Map</span>
            <span className="text-emerald-400 font-mono">Loop Current = {loopCurrent.toFixed(2)} A</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono">
              <CheckCircle className="w-4 h-4" /> Loop Voltage Sum: Σ ΔV = {kvlSum.toFixed(4)} V (Conserved)
            </div>
          </div>
          <button
            id="btn-reset-kvl"
            onClick={() => {
              setBatteryV(24.0);
              setR1(4.0);
              setR2(6.0);
              setR3(2.0);
            }}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Controls & Energy Drops Panel */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <RotateCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Kirchhoff's Voltage Law (KVL)</h3>
              <p className="text-xs text-indigo-400/80">Loop Energy Conservation: Σ ΔV = 0</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-indigo-500/20 mb-4">
            <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-1">Conservation Law Statement</div>
            <MathFormula formula="\sum_{\text{closed loop}} \Delta V = \mathcal{E} - I R_1 - I R_2 - I R_3 = 0" block className="text-indigo-200 text-sm font-serif" />
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1 text-cyan-400 font-semibold"><ArrowUpRight className="w-3.5 h-3.5" /> Source EMF (+E)</span>
                <span className="font-mono text-cyan-400 font-bold">{batteryV.toFixed(1)} V</span>
              </div>
              <input
                id="slider-kvl-emf"
                type="range"
                min="6.0"
                max="36.0"
                step="1.0"
                value={batteryV}
                onChange={(e) => setBatteryV(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1 text-amber-400"><ArrowDownRight className="w-3.5 h-3.5" /> Resistor R1 Drop (-V1)</span>
                <span className="font-mono text-amber-400 font-bold">{r1.toFixed(1)} Ω → {v1.toFixed(1)} V</span>
              </div>
              <input
                id="slider-kvl-r1"
                type="range"
                min="1.0"
                max="15.0"
                step="0.5"
                value={r1}
                onChange={(e) => setR1(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1 text-amber-400"><ArrowDownRight className="w-3.5 h-3.5" /> Resistor R2 Drop (-V2)</span>
                <span className="font-mono text-amber-400 font-bold">{r2.toFixed(1)} Ω → {v2.toFixed(1)} V</span>
              </div>
              <input
                id="slider-kvl-r2"
                type="range"
                min="1.0"
                max="15.0"
                step="0.5"
                value={r2}
                onChange={(e) => setR2(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span className="flex items-center gap-1 text-amber-400"><ArrowDownRight className="w-3.5 h-3.5" /> Resistor R3 Drop (-V3)</span>
                <span className="font-mono text-amber-400 font-bold">{r3.toFixed(1)} Ω → {v3.toFixed(1)} V</span>
              </div>
              <input
                id="slider-kvl-r3"
                type="range"
                min="1.0"
                max="15.0"
                step="0.5"
                value={r3}
                onChange={(e) => setR3(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Step-Down Energy Accounting */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-4 gap-1.5 text-center">
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-cyan-400">+Battery</div>
            <div className="text-xs font-mono font-bold text-white">+{batteryV.toFixed(1)}V</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-amber-400">-Drop R1</div>
            <div className="text-xs font-mono font-bold text-white">-{v1.toFixed(1)}V</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-amber-400">-Drop R2</div>
            <div className="text-xs font-mono font-bold text-white">-{v2.toFixed(1)}V</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[9px] text-amber-400">-Drop R3</div>
            <div className="text-xs font-mono font-bold text-white">-{v3.toFixed(1)}V</div>
          </div>
        </div>
      </div>
    </div>
  );
};
