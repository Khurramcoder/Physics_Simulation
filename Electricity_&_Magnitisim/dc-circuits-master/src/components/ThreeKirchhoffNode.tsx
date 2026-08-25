import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { GitFork, CheckCircle, RotateCcw } from "lucide-react";

export const ThreeKirchhoffNode: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [i1, setI1] = useState<number>(3.0); // Branch 1 IN
  const [i2, setI2] = useState<number>(4.5); // Branch 2 IN
  const [i3, setI3] = useState<number>(2.5); // Branch 3 IN
  const [splitRatio, setSplitRatio] = useState<number>(0.6); // Split between OUT branches 4 & 5

  const totalIn = i1 + i2 + i3;
  const i4 = totalIn * splitRatio;
  const i5 = totalIn * (1 - splitRatio);
  const totalOut = i4 + i5;
  const conservationDiff = Math.abs(totalIn - totalOut);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    particles1: THREE.Points | null;
    particles2: THREE.Points | null;
    particles3: THREE.Points | null;
    particles4: THREE.Points | null;
    particles5: THREE.Points | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    particles1: null,
    particles2: null,
    particles3: null,
    particles4: null,
    particles5: null,
    reqId: null,
  });

  const stateRef = useRef({ i1, i2, i3, i4, i5 });
  useEffect(() => {
    stateRef.current = { i1, i2, i3, i4, i5 };
  }, [i1, i2, i3, i4, i5]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 7, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.replaceChildren(renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Central 3D Junction Node Sphere
    const nodeGeo = new THREE.SphereGeometry(0.8, 32, 32);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.8,
      metalness: 0.9,
      roughness: 0.2,
    });
    const centralNode = new THREE.Mesh(nodeGeo, nodeMat);
    scene.add(centralNode);

    // Helper to create pipe
    const createPipe = (p1: THREE.Vector3, p2: THREE.Vector3, color: number) => {
      const distance = p1.distanceTo(p2);
      const pipeGeo = new THREE.CylinderGeometry(0.3, 0.3, distance, 24, 1, true);
      const pipeMat = new THREE.MeshPhysicalMaterial({
        color,
        transparent: true,
        opacity: 0.25,
        roughness: 0.2,
        side: THREE.DoubleSide,
      });
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
      pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      scene.add(pipe);
      return pipe;
    };

    // 3 Incoming branches (From Left & Top/Bottom)
    const in1Start = new THREE.Vector3(-6, 2.5, 0);
    const in2Start = new THREE.Vector3(-6, 0, 2.5);
    const in3Start = new THREE.Vector3(-6, -2.5, -2.5);
    const nodeCenter = new THREE.Vector3(0, 0, 0);

    createPipe(in1Start, nodeCenter, 0x06b6d4);
    createPipe(in2Start, nodeCenter, 0x06b6d4);
    createPipe(in3Start, nodeCenter, 0x06b6d4);

    // 2 Outgoing branches (To Right Top & Bottom)
    const out4End = new THREE.Vector3(6, 2.5, 1.5);
    const out5End = new THREE.Vector3(6, -2.5, -1.5);

    createPipe(nodeCenter, out4End, 0x10b981);
    createPipe(nodeCenter, out5End, 0x10b981);

    // Helper to create particle stream
    const createParticleStream = (count: number, color: number) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 6;
        pos[i * 3 + 1] = 0;
        pos[i * 3 + 2] = 0;
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color,
        size: 0.12,
        transparent: true,
        opacity: 0.9,
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);
      return points;
    };

    const pCount = 50;
    const p1 = createParticleStream(pCount, 0x38bdf8);
    const p2 = createParticleStream(pCount, 0x38bdf8);
    const p3 = createParticleStream(pCount, 0x38bdf8);
    const p4 = createParticleStream(pCount, 0x34d399);
    const p5 = createParticleStream(pCount, 0x34d399);

    const progress1 = new Float32Array(pCount).map(() => Math.random());
    const progress2 = new Float32Array(pCount).map(() => Math.random());
    const progress3 = new Float32Array(pCount).map(() => Math.random());
    const progress4 = new Float32Array(pCount).map(() => Math.random());
    const progress5 = new Float32Array(pCount).map(() => Math.random());

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      particles1: p1,
      particles2: p2,
      particles3: p3,
      particles4: p4,
      particles5: p5,
      reqId: null,
    };

    let clock = 0;
    const animate = () => {
      clock += 0.016;
      const cur = stateRef.current;

      const updateStream = (
        points: THREE.Points | null,
        progress: Float32Array,
        start: THREE.Vector3,
        end: THREE.Vector3,
        currentVal: number
      ) => {
        if (!points) return;
        const pos = points.geometry.attributes.position.array as Float32Array;
        const speed = (currentVal / 5.0) * 0.015;

        for (let i = 0; i < pCount; i++) {
          progress[i] = (progress[i] + speed) % 1.0;
          const currentPos = start.clone().lerp(end, progress[i]);
          pos[i * 3] = currentPos.x;
          pos[i * 3 + 1] = currentPos.y;
          pos[i * 3 + 2] = currentPos.z;
        }
        points.geometry.attributes.position.needsUpdate = true;
      };

      updateStream(p1, progress1, in1Start, nodeCenter, cur.i1);
      updateStream(p2, progress2, in2Start, nodeCenter, cur.i2);
      updateStream(p3, progress3, in3Start, nodeCenter, cur.i3);
      updateStream(p4, progress4, nodeCenter, out4End, cur.i4);
      updateStream(p5, progress5, nodeCenter, out5End, cur.i5);

      camera.position.x = Math.sin(clock * 0.15) * 1.5;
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
    <div id="module-kcl" className="relative w-full rounded-2xl bg-slate-900/90 border border-teal-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Canvas */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="text-cyan-400 font-bold">3 Incoming Streams (Left)</span>
            <span className="text-slate-400 font-mono">Σ I_in = {totalIn.toFixed(2)} A</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-emerald-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="text-emerald-400 font-bold">2 Outgoing Streams (Right)</span>
            <span className="text-slate-400 font-mono">Σ I_out = {totalOut.toFixed(2)} A</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono">
              <CheckCircle className="w-4 h-4" /> Charge Conservation Verified: ΔI = {conservationDiff.toFixed(5)} A
            </div>
          </div>
          <button
            id="btn-reset-kcl"
            onClick={() => {
              setI1(3.0);
              setI2(4.5);
              setI3(2.5);
              setSplitRatio(0.6);
            }}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Physics Controls */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400">
              <GitFork className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Kirchhoff's Current Law (KCL)</h3>
              <p className="text-xs text-teal-400/80">Junction Rule & Conservation of Charge</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-teal-500/20 mb-4">
            <div className="text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1">Conservation Law Statement</div>
            <MathFormula formula="\sum I_{\text{in}} = \sum I_{\text{out}} \iff \sum_{k=1}^N I_k = 0" block className="text-teal-200 text-sm font-serif" />
            <div className="text-xs text-slate-400 mt-2">
              Because electric charge cannot accumulate indefinitely at a geometric point node, the total rate of incoming charge must exactly equal the total rate of outgoing charge.
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Branch 1 (I1 IN)</span>
                <span className="font-mono text-cyan-400 font-bold">{i1.toFixed(1)} A</span>
              </div>
              <input
                id="slider-kcl-i1"
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={i1}
                onChange={(e) => setI1(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Branch 2 (I2 IN)</span>
                <span className="font-mono text-cyan-400 font-bold">{i2.toFixed(1)} A</span>
              </div>
              <input
                id="slider-kcl-i2"
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={i2}
                onChange={(e) => setI2(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Branch 3 (I3 IN)</span>
                <span className="font-mono text-cyan-400 font-bold">{i3.toFixed(1)} A</span>
              </div>
              <input
                id="slider-kcl-i3"
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={i3}
                onChange={(e) => setI3(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Outgoing Split Ratio (Branch 4 vs 5)</span>
                <span className="font-mono text-emerald-400 font-bold">{(splitRatio * 100).toFixed(0)}% / {((1 - splitRatio) * 100).toFixed(0)}%</span>
              </div>
              <input
                id="slider-kcl-split"
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={splitRatio}
                onChange={(e) => setSplitRatio(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Nodal balance summary */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-cyan-400 font-semibold">Total Entering (Σ I_in)</div>
            <div className="text-sm font-mono font-bold text-white">{totalIn.toFixed(2)} A</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-emerald-400 font-semibold">Total Leaving (Σ I_out)</div>
            <div className="text-sm font-mono font-bold text-white">{totalOut.toFixed(2)} A</div>
          </div>
        </div>
      </div>
    </div>
  );
};
