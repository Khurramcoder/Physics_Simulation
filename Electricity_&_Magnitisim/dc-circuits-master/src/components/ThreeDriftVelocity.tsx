import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { Activity, Play, Pause, RotateCcw, Crosshair, Sparkles } from "lucide-react";

export const ThreeDriftVelocity: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [electricField, setElectricField] = useState<number>(15.0); // V/m
  const [electronDensityExp, setElectronDensityExp] = useState<number>(8.5); // x 10^28 m^-3
  const [wireRadius, setWireRadius] = useState<number>(1.0); // mm
  const [showElectricFieldLines, setShowElectricFieldLines] = useState<boolean>(true);

  // Physics constants & calculation
  const e = 1.602e-19; // C
  const me = 9.109e-31; // kg
  const tau = 2.5e-14; // Relaxation time in seconds (for Copper at 300K)
  const n = electronDensityExp * 1e28; // free electron density
  const area = Math.PI * Math.pow(wireRadius * 1e-3, 2); // m²
  const vd = (e * electricField * tau) / me; // Drift velocity in m/s
  const current = n * area * vd * e; // Current I = n A v_d e

  const animRef = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    trackerTrail: THREE.Line | null;
    trailPoints: THREE.Vector3[];
    trackerSphere: THREE.Mesh | null;
    backgroundElectrons: THREE.Mesh[];
    fieldLines: THREE.LineSegments | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    trackerTrail: null,
    trailPoints: [],
    trackerSphere: null,
    backgroundElectrons: [],
    fieldLines: null,
    reqId: null,
  });

  const stateRef = useRef({
    electricField,
    isPlaying,
    showElectricFieldLines,
    vd,
  });

  useEffect(() => {
    stateRef.current = {
      electricField,
      isPlaying,
      showElectricFieldLines,
      vd,
    };
  }, [electricField, isPlaying, showElectricFieldLines, vd]);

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

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Lattice Ions (stationary scattering centers)
    const latticeGroup = new THREE.Group();
    const ionGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const ionMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.4,
      metalness: 0.8,
    });

    const numX = 11;
    const numY = 5;
    const numZ = 5;
    const spacing = 1.0;

    for (let x = 0; x < numX; x++) {
      for (let y = 0; y < numY; y++) {
        for (let z = 0; z < numZ; z++) {
          const ion = new THREE.Mesh(ionGeo, ionMat);
          ion.position.set(
            (x - (numX - 1) / 2) * spacing,
            (y - (numY - 1) / 2) * spacing,
            (z - (numZ - 1) / 2) * spacing
          );
          latticeGroup.add(ion);
        }
      }
    }
    scene.add(latticeGroup);

    // Electric Field Arrows / Lines
    const fieldLinesGeo = new THREE.BufferGeometry();
    const fieldPositions: number[] = [];
    for (let y = -2; y <= 2; y += 1) {
      for (let z = -2; z <= 2; z += 1) {
        fieldPositions.push(-5, y, z, 5, y, z);
      }
    }
    fieldLinesGeo.setAttribute("position", new THREE.Float32BufferAttribute(fieldPositions, 3));
    const fieldLinesMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.25,
    });
    const fieldLines = new THREE.LineSegments(fieldLinesGeo, fieldLinesMat);
    scene.add(fieldLines);

    // Highlighted Tracker Electron
    const trackerGeo = new THREE.SphereGeometry(0.2, 24, 24);
    const trackerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.0,
    });
    const trackerSphere = new THREE.Mesh(trackerGeo, trackerMat);
    scene.add(trackerSphere);

    // Tracker Trail Ribbon (Glowing line path)
    const maxTrailPoints = 300;
    const trailPositions = new Float32Array(maxTrailPoints * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.85,
    });
    const trackerTrail = new THREE.Line(trailGeo, trailMat);
    scene.add(trackerTrail);

    const trailPoints: THREE.Vector3[] = [new THREE.Vector3(-4.5, 0, 0)];
    trackerSphere.position.copy(trailPoints[0]);

    // Secondary background electrons
    const bgElectrons: THREE.Mesh[] = [];
    const bgVelocities: THREE.Vector3[] = [];
    const bgGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const bgMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    for (let i = 0; i < 40; i++) {
      const el = new THREE.Mesh(bgGeo, bgMat);
      el.position.set(
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.5) * 3.5
      );
      scene.add(el);
      bgElectrons.push(el);
      bgVelocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05
        )
      );
    }

    animRef.current = {
      renderer,
      scene,
      camera,
      trackerTrail,
      trailPoints,
      trackerSphere,
      backgroundElectrons: bgElectrons,
      fieldLines,
      reqId: null,
    };

    let trackerPos = new THREE.Vector3(-4.5, 0, 0);
    let trackerVelocity = new THREE.Vector3(0.06, 0.04, 0.02);

    let time = 0;
    const animate = () => {
      time += 0.016;
      const cur = stateRef.current;

      if (cur.isPlaying) {
        // Field line visibility
        fieldLines.visible = cur.showElectricFieldLines;

        // Electron drift physics
        // Random scattering collision every few frames
        if (Math.random() < 0.08) {
          // Elastic collision scatter with lattice ion
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);
          const thermalSpeed = 0.065;
          trackerVelocity.set(
            thermalSpeed * Math.sin(phi) * Math.cos(theta),
            thermalSpeed * Math.sin(phi) * Math.sin(theta),
            thermalSpeed * Math.cos(phi)
          );
        }

        // Apply constant electrostatic drift force (+X direction toward positive pole)
        const visualDriftAcc = (cur.electricField / 20) * 0.003;
        trackerVelocity.x += visualDriftAcc;

        trackerPos.add(trackerVelocity);

        // Boundary constraint with rebound
        if (trackerPos.y > 2.0 || trackerPos.y < -2.0) trackerVelocity.y = -trackerVelocity.y;
        if (trackerPos.z > 2.0 || trackerPos.z < -2.0) trackerVelocity.z = -trackerVelocity.z;

        // Loop tracker back to left when exiting right
        if (trackerPos.x > 4.8) {
          trackerPos.x = -4.8;
          trailPoints.length = 0;
        }

        trackerSphere.position.copy(trackerPos);

        // Update trail
        trailPoints.push(trackerPos.clone());
        if (trailPoints.length > maxTrailPoints) {
          trailPoints.shift();
        }

        const positions = trackerTrail.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < maxTrailPoints; i++) {
          const pt = trailPoints[Math.min(i, trailPoints.length - 1)] || trackerPos;
          positions[i * 3] = pt.x;
          positions[i * 3 + 1] = pt.y;
          positions[i * 3 + 2] = pt.z;
        }
        trackerTrail.geometry.attributes.position.needsUpdate = true;

        // Background electrons
        for (let i = 0; i < bgElectrons.length; i++) {
          const el = bgElectrons[i];
          const v = bgVelocities[i];
          if (Math.random() < 0.07) {
            v.set(
              (Math.random() - 0.5) * 0.04,
              (Math.random() - 0.5) * 0.04,
              (Math.random() - 0.5) * 0.04
            );
          }
          v.x += visualDriftAcc;
          el.position.add(v);
          if (el.position.x > 4.8) el.position.x = -4.8;
        }
      }

      // Camera orbital sway
      camera.position.x = Math.sin(time * 0.15) * 1.0;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      animRef.current.reqId = requestAnimationFrame(animate);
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
      if (animRef.current.reqId) cancelAnimationFrame(animRef.current.reqId);
      renderer.dispose();
    };
  }, []);

  // Real-time Chart Canvas: Current vs Drift Velocity
  useEffect(() => {
    if (!chartCanvasRef.current) return;
    const canvas = chartCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const padding = 45;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // Grid lines
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();

      const x = padding + (graphWidth / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Labels
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("Drift Velocity v_d (mm/s)", width / 2, height - 12);

    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Current I (Amperes)", 0, 0);
    ctx.restore();

    // Theoretical Line: I = (n·A·e) * v_d
    const maxVd = 0.5; // mm/s
    const slope = n * area * e * 1e-3; // I per (mm/s of v_d)
    const maxI = slope * maxVd;

    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, padding);
    ctx.stroke();

    // Current Operating Point marker
    const currentVdMm = vd * 1000;
    const px = padding + (currentVdMm / maxVd) * graphWidth;
    const py = height - padding - (current / maxI) * graphHeight;

    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Marker tooltip on canvas
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px monospace";
    ctx.fillText(`(${currentVdMm.toFixed(3)} mm/s, ${current.toFixed(1)} A)`, px + 8, py - 8);
  }, [vd, current, n, area, e]);

  return (
    <div id="module-drift-velocity" className="relative w-full rounded-2xl bg-slate-900/90 border border-amber-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Viewport */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-amber-950/80 border border-amber-500/50 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="text-amber-300 font-semibold">Active Tracker Electron (Random Walk + Drift)</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="flex items-center gap-2">
            <button
              id="btn-toggle-drift-play"
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 transition flex items-center gap-1 text-xs font-medium"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              id="btn-toggle-field-lines"
              onClick={() => setShowElectricFieldLines(!showElectricFieldLines)}
              className={`p-2 rounded-lg text-xs font-medium border transition ${
                showElectricFieldLines
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}
            >
              Field Lines: {showElectricFieldLines ? "ON" : "OFF"}
            </button>
          </div>

          <div className="text-xs font-mono text-slate-400">
            Relaxation Time <span className="text-cyan-400 font-bold">τ = 2.5 × 10⁻¹⁴ s</span>
          </div>
        </div>
      </div>

      {/* Analytics & Derivation Controls */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Crosshair className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Drift Velocity & Scattering Engine</h3>
              <p className="text-xs text-amber-400/80">Microscopic Charge Transport Model</p>
            </div>
          </div>

          {/* Derivation Formula */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/20 mb-4">
            <div className="text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1">Fundamental Relationship</div>
            <MathFormula formula="I = n A v_d e = n A \left(\frac{e E \tau}{m_e}\right) e" block className="text-amber-200 text-sm font-serif" />
            <div className="grid grid-cols-2 gap-2 mt-3 text-[11px] text-slate-300">
              <div><strong className="text-amber-300">n:</strong> Free electron density</div>
              <div><strong className="text-amber-300">v_d:</strong> Net drift speed</div>
              <div><strong className="text-amber-300">A:</strong> Cross-section area</div>
              <div><strong className="text-amber-300">e:</strong> Elementary charge</div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Applied Electric Field (E)</span>
                <span className="font-mono text-cyan-400 font-bold">{electricField.toFixed(1)} V/m</span>
              </div>
              <input
                id="slider-electric-field"
                type="range"
                min="1"
                max="40"
                step="1"
                value={electricField}
                onChange={(e) => setElectricField(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Wire Radius (r)</span>
                <span className="font-mono text-cyan-400 font-bold">{wireRadius.toFixed(1)} mm</span>
              </div>
              <input
                id="slider-drift-radius"
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={wireRadius}
                onChange={(e) => setWireRadius(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          </div>

          {/* Live V_d vs I Graph */}
          <div className="mt-5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
              <span>Live Graph: Current (I) vs Drift Velocity (v_d)</span>
              <span className="text-[10px] text-cyan-400 font-mono">Linear Ohmic Slope</span>
            </div>
            <canvas ref={chartCanvasRef} width={380} height={160} className="w-full h-36 rounded-lg bg-slate-900/50" />
          </div>
        </div>

        {/* Real-time Metric Readout */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Drift Velocity (v_d)</div>
            <div className="text-sm font-mono font-bold text-amber-400">{(vd * 1000).toFixed(4)} mm/s</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Current Output (I)</div>
            <div className="text-sm font-mono font-bold text-emerald-400">{current.toFixed(2)} A</div>
          </div>
        </div>
      </div>
    </div>
  );
};
