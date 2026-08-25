import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AcGeneratorParams } from '../../types';
import { MathView } from '../MathView';
import { Play, Pause, RotateCw, Activity, Volume2, VolumeX, Lightbulb } from 'lucide-react';
import { sound } from '../../utils/audio';

export const AcGeneratorLab3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  const [params, setParams] = useState<AcGeneratorParams>({
    rpm: 120, // 2 Hz
    turns: 50,
    area: 0.04, // 20cm x 20cm
    magneticField: 1.5,
    loadResistance: 10.0,
    showSplitRings: false, // false = AC Slip Rings, true = DC Split Rings Commutator
    isRunning: true,
  });

  const [telemetry, setTelemetry] = useState({
    thetaDeg: 0,
    instantFlux: 0,
    instantEmf: 0,
    peakEmf: 0,
    rmsEmf: 0,
    instantCurrent: 0,
    frequencyHz: 2,
  });

  const stateRef = useRef({
    theta: 0,
    lastTime: performance.now(),
    coilGroup: null as THREE.Group | null,
    vectorN: null as THREE.ArrowHelper | null,
    bulbLight: null as THREE.PointLight | null,
    bulbMesh: null as THREE.Mesh | null,
    history: [] as { time: number; flux: number; emf: number }[],
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b13);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 5, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Floor
    const grid = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
    grid.position.y = -2.8;
    scene.add(grid);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.6);
    keyLight.position.set(6, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf59e0b, 0.8);
    fillLight.position.set(-6, -2, -4);
    scene.add(fillLight);

    // --- STATOR POLE SHOES (North & South Curved Magnets) ---
    const poleGeo = new THREE.BoxGeometry(2.0, 3.2, 4.0);

    // North Pole (Red, on Left)
    const northMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4, roughness: 0.3 });
    const northPole = new THREE.Mesh(poleGeo, northMat);
    northPole.position.set(-3.5, 0, 0);
    scene.add(northPole);

    // South Pole (Blue, on Right)
    const southMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.4, roughness: 0.3 });
    const southPole = new THREE.Mesh(poleGeo, southMat);
    southPole.position.set(3.5, 0, 0);
    scene.add(southPole);

    // Magnetic Field B-vector arrows across the gap
    const bLinesGroup = new THREE.Group();
    for (let y = -1.0; y <= 1.0; y += 0.6) {
      for (let z = -1.2; z <= 1.2; z += 0.8) {
        const bArrow = new THREE.ArrowHelper(
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(-2.4, y, z),
          4.8,
          0x0284c7,
          0.3,
          0.15
        );
        bLinesGroup.add(bArrow);
      }
    }
    scene.add(bLinesGroup);

    // --- ROTATING ARMATURE ASSEMBLY ---
    const rotorAssembly = new THREE.Group();
    scene.add(rotorAssembly);

    // Central Shaft along Z axis
    const shaftGeo = new THREE.CylinderGeometry(0.12, 0.12, 8.5, 24);
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    shaft.rotation.x = Math.PI / 2;
    rotorAssembly.add(shaft);

    // Rectangular Coil
    const coilW = 2.4;
    const coilH = 2.4;
    const coilGroup = new THREE.Group();

    const wireMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
    const wireRadius = 0.08;

    // 4 wire sides
    const topSideGeo = new THREE.CylinderGeometry(wireRadius, wireRadius, coilW, 16);
    const topWire = new THREE.Mesh(topSideGeo, wireMat);
    topWire.rotation.z = Math.PI / 2;
    topWire.position.set(0, coilH / 2, 0);
    coilGroup.add(topWire);

    const bottomWire = new THREE.Mesh(topSideGeo, wireMat);
    bottomWire.rotation.z = Math.PI / 2;
    bottomWire.position.set(0, -coilH / 2, 0);
    coilGroup.add(bottomWire);

    const leftSideGeo = new THREE.CylinderGeometry(wireRadius, wireRadius, coilH, 16);
    const leftWire = new THREE.Mesh(leftSideGeo, wireMat);
    leftWire.position.set(-coilW / 2, 0, 0);
    coilGroup.add(leftWire);

    const rightWire = new THREE.Mesh(leftSideGeo, wireMat);
    rightWire.position.set(coilW / 2, 0, 0);
    coilGroup.add(rightWire);

    // Area Normal Vector (Green Arrow)
    const normArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, 0),
      1.8,
      0x10b981,
      0.35,
      0.2
    );
    coilGroup.add(normArrow);
    stateRef.current.vectorN = normArrow;

    rotorAssembly.add(coilGroup);
    stateRef.current.coilGroup = rotorAssembly;

    // --- SLIP RINGS & COMMUTATOR ---
    const ring1Geo = new THREE.TorusGeometry(0.3, 0.06, 12, 32);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.2 });
    
    const ring1 = new THREE.Mesh(ring1Geo, ringMat);
    ring1.position.set(0, 0, 2.6);
    rotorAssembly.add(ring1);

    const ring2 = new THREE.Mesh(ring1Geo, ringMat);
    ring2.position.set(0, 0, 3.2);
    rotorAssembly.add(ring2);

    // Stationary Carbon Brushes
    const brushGeo = new THREE.BoxGeometry(0.2, 0.2, 0.15);
    const brushMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });

    const brush1 = new THREE.Mesh(brushGeo, brushMat);
    brush1.position.set(0.32, 0, 2.6);
    scene.add(brush1);

    const brush2 = new THREE.Mesh(brushGeo, brushMat);
    brush2.position.set(0.32, 0, 3.2);
    scene.add(brush2);

    // Output Load Lamp
    const bulbGeo = new THREE.SphereGeometry(0.4, 24, 24);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0.9,
    });
    const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
    bulbMesh.position.set(2.5, -1.8, 3.0);
    scene.add(bulbMesh);
    stateRef.current.bulbMesh = bulbMesh;

    const bulbLight = new THREE.PointLight(0xfef08a, 0, 8);
    bulbLight.position.set(2.5, -1.8, 3.0);
    scene.add(bulbLight);
    stateRef.current.bulbLight = bulbLight;

    // --- ANIMATION LOOP ---
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min(0.033, (now - stateRef.current.lastTime) / 1000);
      stateRef.current.lastTime = now;

      const f = params.rpm / 60; // Frequency in Hz
      const omega = 2 * Math.PI * f; // Angular velocity in rad/s

      if (params.isRunning) {
        stateRef.current.theta += omega * dt;
        sound.updateAcHum(f * 30, true);
      } else {
        sound.updateAcHum(0, false);
      }

      const theta = stateRef.current.theta;

      // Update 3D Rotor rotation
      if (stateRef.current.coilGroup) {
        stateRef.current.coilGroup.rotation.z = theta;
      }

      // Physics Equations:
      // Area A, B field, N turns
      // Flux Phi(t) = B * A * cos(theta)
      const N = params.turns;
      const B = params.magneticField;
      const A = params.area;
      const R = params.loadResistance;

      const flux = B * A * Math.cos(theta);
      
      // EMF(t) = N * B * A * omega * sin(theta)
      let emf = N * B * A * omega * Math.sin(theta);
      if (params.showSplitRings) {
        // DC Dynamo Rectification (Split rings)
        emf = Math.abs(emf);
      }

      const peakEmf = N * B * A * omega;
      const rmsEmf = peakEmf / Math.SQRT2;
      const current = emf / R;

      setTelemetry({
        thetaDeg: ((theta * (180 / Math.PI)) % 360),
        instantFlux: flux,
        instantEmf: emf,
        peakEmf,
        rmsEmf,
        instantCurrent: current,
        frequencyHz: f,
      });

      // Lamp glow intensity
      const power = (emf * emf) / R;
      const intensity = Math.min(3.0, (power / Math.max(1, peakEmf * peakEmf / R)) * 2.5);
      if (stateRef.current.bulbLight) stateRef.current.bulbLight.intensity = intensity;
      if (stateRef.current.bulbMesh) {
        (stateRef.current.bulbMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity * 1.8;
      }

      // Record history
      stateRef.current.history.push({ time: theta, flux, emf });
      if (stateRef.current.history.length > 250) {
        stateRef.current.history.shift();
      }

      drawOscilloscope(peakEmf, B * A);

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
      sound.stopAcHum();
      renderer.dispose();
    };
  }, [params.rpm, params.turns, params.area, params.magneticField, params.loadResistance, params.showSplitRings, params.isRunning]);

  const drawOscilloscope = (peakEmf: number, maxFlux: number) => {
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

    // Zero baseline
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const history = stateRef.current.history;
    if (history.length < 2) return;

    // Magnetic Flux (Cyan Cosine)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const fluxScale = (h * 0.35) / Math.max(0.001, maxFlux);
    history.forEach((pt, i) => {
      const px = (i / 250) * w;
      const py = h / 2 - pt.flux * fluxScale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Induced Voltage EMF (Amber Sine)
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const emfScale = (h * 0.4) / Math.max(0.1, peakEmf);
    history.forEach((pt, i) => {
      const px = (i / 250) * w;
      const py = h / 2 - pt.emf * emfScale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };

  return (
    <div className="space-y-6">
      {/* Concept Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-violet-950 text-violet-400 border border-violet-800">
                Alternating Current Generation
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                AC Alternator & Commutator Generator
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              A rectangular armature of <MathView math="N" /> turns rotates with angular velocity <MathView math="\omega" /> in a uniform field <MathView math="\mathbf{B}" />, producing pure sinusoidal alternating electromotive force.
            </p>
          </div>

          <div className="bg-slate-950/80 px-4 py-3 rounded-xl border border-slate-800 flex items-center gap-4 text-xs font-mono">
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Instantaneous EMF</span>
              <MathView math="\mathcal{E}(t) = NBA\omega \sin(\omega t)" className="text-amber-300 font-bold text-xs" />
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-slate-400 block text-[10px] uppercase">Peak Value</span>
              <MathView math="\mathcal{E}_0 = 2\pi f NBA" className="text-cyan-300 font-bold text-xs" />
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
                <span className="text-slate-400">Angular Phase <MathView math="\theta = \omega t" />:</span>
                <span className="text-violet-300 font-bold">{telemetry.thetaDeg.toFixed(1)}°</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Instantaneous Flux <MathView math="\Phi_B" />:</span>
                <span className="text-cyan-300 font-bold">{telemetry.instantFlux.toFixed(4)} Wb</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-slate-400">Instantaneous Output <MathView math="\mathcal{E}(t)" />:</span>
                <span className="text-amber-300 font-bold">{telemetry.instantEmf.toFixed(2)} Volts</span>
              </div>
              <div className="flex items-center justify-between gap-6 pt-1 border-t border-slate-800">
                <span className="text-emerald-400 font-medium">RMS Voltage (<MathView math="\mathcal{E}_{\text{rms}}" />):</span>
                <span className="text-emerald-300 font-bold">{telemetry.rmsEmf.toFixed(2)} V @ {telemetry.frequencyHz.toFixed(1)} Hz</span>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    sound.playClick();
                    setParams((p) => ({ ...p, isRunning: !p.isRunning }));
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold transition cursor-pointer shadow-md shadow-violet-600/20"
                >
                  {params.isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{params.isRunning ? 'Stop Rotor' : 'Run Rotor'}</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setParams((p) => ({ ...p, showSplitRings: !p.showSplitRings }));
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer border border-slate-700 font-semibold"
                >
                  <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Mode: {params.showSplitRings ? 'DC Commutator (Pulsating DC)' : 'AC Slip Rings (Pure Sine AC)'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Oscilloscope */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Harmonic Oscilloscope Waveforms
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" /> Flux <MathView math="\Phi = BA\cos(\omega t)" />
                </span>
                <span className="flex items-center gap-1.5 text-amber-300">
                  <span className="w-2.5 h-0.5 bg-amber-400 inline-block" /> EMF <MathView math="\mathcal{E} = NBA\omega\sin(\omega t)" />
                </span>
              </div>
            </div>
            <canvas ref={chartCanvasRef} width={700} height={120} className="w-full h-[120px] rounded-lg border border-slate-800/80" />
          </div>
        </div>

        {/* Controls Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <RotateCw className="w-4 h-4 text-violet-400" />
              <span>Generator Parameters</span>
            </h3>

            {/* Rotational Speed (RPM) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Rotor Speed (RPM):</span>
                <span className="font-mono text-violet-300 font-bold">{params.rpm} RPM ({(params.rpm / 60).toFixed(1)} Hz)</span>
              </div>
              <input
                type="range"
                min={30}
                max={300}
                step={10}
                value={params.rpm}
                onChange={(e) => setParams((p) => ({ ...p, rpm: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-400"
              />
            </div>

            {/* Armature Turns N */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Armature Turns (<MathView math="N" />):</span>
                <span className="font-mono text-cyan-300 font-bold">{params.turns} turns</span>
              </div>
              <input
                type="range"
                min={10}
                max={200}
                step={10}
                value={params.turns}
                onChange={(e) => setParams((p) => ({ ...p, turns: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Field Strength B */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Magnetic Field (<MathView math="B" />):</span>
                <span className="font-mono text-amber-300 font-bold">{params.magneticField.toFixed(1)} Tesla</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={params.magneticField}
                onChange={(e) => setParams((p) => ({ ...p, magneticField: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Resistance R */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Load Resistance (<MathView math="R" />):</span>
                <span className="font-mono text-rose-300 font-bold">{params.loadResistance.toFixed(1)} Ω</span>
              </div>
              <input
                type="range"
                min={2.0}
                max={50.0}
                step={2.0}
                value={params.loadResistance}
                onChange={(e) => setParams((p) => ({ ...p, loadResistance: Number(e.target.value) }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
            </div>

            {/* Mathematical Phase Relationship */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-2">
              <span className="font-bold text-amber-400 block">The 90° Phase Shift Rule:</span>
              <p className="text-slate-400 leading-relaxed">
                When the coil plane is perpendicular to <MathView math="\mathbf{B}" /> (<MathView math="\theta = 0^\circ" />), flux is at its <strong>maximum</strong> (<MathView math="\Phi = BA" />), but rate of change is <strong>zero</strong> (<MathView math="\mathcal{E} = 0" />). Maximum EMF occurs when the coil is parallel to field lines (<MathView math="\theta = 90^\circ" />)!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
