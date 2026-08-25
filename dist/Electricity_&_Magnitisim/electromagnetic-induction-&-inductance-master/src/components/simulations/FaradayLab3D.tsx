import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FaradayParams } from '../../types';
import { MathView } from '../MathView';
import { Play, Pause, RotateCcw, ArrowLeftRight, Eye, Zap, Activity } from 'lucide-react';
import { sound } from '../../utils/audio';

export const FaradayLab3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  const [params, setParams] = useState<FaradayParams>({
    magnetSpeed: 2.0,
    magnetStrength: 1.5,
    turns: 20,
    coilRadius: 2.5,
    poleReversed: false,
    isOscillating: true,
    oscillationFreq: 0.8,
    circuitResistance: 5.0,
    showFieldLines: true,
    showVectors: true,
    showGalvanometer: true,
  });

  const [magnetPos, setMagnetPos] = useState<number>(-6);
  const [currentEmf, setCurrentEmf] = useState<number>(0);
  const [currentFlux, setCurrentFlux] = useState<number>(0);
  const [galvoAngle, setGalvoAngle] = useState<number>(0);

  // References for Three.js state
  const stateRef = useRef({
    magnetX: -6,
    lastX: -6,
    lastTime: performance.now(),
    isDragging: false,
    dragStartX: 0,
    magnetMesh: null as THREE.Group | null,
    coilGroup: null as THREE.Group | null,
    fieldLinesGroup: null as THREE.Group | null,
    vectorsGroup: null as THREE.Group | null,
    galvoNeedle: null as THREE.Mesh | null,
    bulbLight: null as THREE.PointLight | null,
    bulbMesh: null as THREE.Mesh | null,
    history: [] as { time: number; x: number; flux: number; emf: number }[],
  });

  // Calculate magnetic field and flux through solenoid at position x
  // Solenoid is centered at x = 0 with length L_c = 4
  const computePhysics = (x: number, vx: number) => {
    const B0 = params.magnetStrength * (params.poleReversed ? -1 : 1);
    const R = params.coilRadius * 0.4;
    const N = params.turns;
    const Area = Math.PI * R * R;

    // Approximate dipole on-axis field B(x) = (mu0/(4pi)) * 2m / (x^2 + d^2)^(3/2)
    // Flux Phi(x) approx B(x) * Area
    const d0 = 1.2; // effective scale
    const distSq = x * x + d0 * d0;
    const B = (B0 * 3.0) / Math.pow(distSq, 1.5);
    const flux = B * Area;

    // dPhi/dx = d/dx [(B0*3*Area) * (x^2 + d0^2)^(-1.5)] = -3 * x * (B0*3*Area) / (x^2 + d0^2)^(2.5)
    const dPhi_dx = -3 * x * (B0 * 3.0 * Area) / Math.pow(distSq, 2.5);
    
    // EMF = -N * dPhi/dt = -N * (dPhi/dx) * (dx/dt)
    const emf = -N * dPhi_dx * vx;

    return { B, flux, emf };
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b13);
    scene.fog = new THREE.FogExp2(0x060b13, 0.035);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 5, 13);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Grid Floor
    const gridHelper = new THREE.GridHelper(24, 24, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -2.5;
    scene.add(gridHelper);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0xf59e0b, 0.8);
    backLight.position.set(-5, -2, -5);
    scene.add(backLight);

    // --- 3D BAR MAGNET ---
    const magnetGroup = new THREE.Group();
    
    // North pole (Red)
    const northGeo = new THREE.BoxGeometry(1.8, 1.0, 1.0);
    const northMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.3,
      roughness: 0.2,
    });
    const northMesh = new THREE.Mesh(northGeo, northMat);
    northMesh.position.x = 0.9;
    northMesh.castShadow = true;
    magnetGroup.add(northMesh);

    // South pole (Blue)
    const southGeo = new THREE.BoxGeometry(1.8, 1.0, 1.0);
    const southMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.3,
      roughness: 0.2,
    });
    const southMesh = new THREE.Mesh(southGeo, southMat);
    southMesh.position.x = -0.9;
    southMesh.castShadow = true;
    magnetGroup.add(southMesh);

    magnetGroup.position.set(stateRef.current.magnetX, 0, 0);
    scene.add(magnetGroup);
    stateRef.current.magnetMesh = magnetGroup;

    // --- SOLENOID COIL ---
    const coilGroup = new THREE.Group();
    scene.add(coilGroup);
    stateRef.current.coilGroup = coilGroup;

    // Function to build coil wire turns
    const buildCoil = (turns: number, radius: number) => {
      while (coilGroup.children.length > 0) {
        coilGroup.remove(coilGroup.children[0]);
      }

      const coilLength = 4.0;
      const points: THREE.Vector3[] = [];
      const steps = turns * 36;
      const r = radius * 0.4;

      for (let i = 0; i <= steps; i++) {
        const theta = (i / 36) * Math.PI * 2;
        const x = (i / steps - 0.5) * coilLength;
        const y = Math.cos(theta) * r;
        const z = Math.sin(theta) * r;
        points.push(new THREE.Vector3(x, y, z));
      }

      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, steps, 0.07, 8, false);
      const copperMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.85,
        roughness: 0.25,
      });
      const coilMesh = new THREE.Mesh(tubeGeo, copperMat);
      coilMesh.castShadow = true;
      coilGroup.add(coilMesh);

      // Solenoid Core Tube (glass / acrylic support)
      const coreGeo = new THREE.CylinderGeometry(r * 0.92, r * 0.92, coilLength * 1.1, 32, 1, true);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.15,
        roughness: 0.1,
        transmission: 0.8,
        side: THREE.DoubleSide,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.rotation.z = Math.PI / 2;
      coilGroup.add(coreMesh);
    };

    buildCoil(params.turns, params.coilRadius);

    // --- GALVANOMETER & CIRCUIT STAND ---
    const galvoGroup = new THREE.Group();
    galvoGroup.position.set(0, -2.2, 2.5);

    // Meter Housing
    const meterBodyGeo = new THREE.BoxGeometry(2.6, 1.8, 0.6);
    const meterBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const meterBody = new THREE.Mesh(meterBodyGeo, meterBodyMat);
    galvoGroup.add(meterBody);

    // Dial face
    const dialGeo = new THREE.PlaneGeometry(2.2, 1.2);
    const dialMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const dial = new THREE.Mesh(dialGeo, dialMat);
    dial.position.z = 0.31;
    galvoGroup.add(dial);

    // Needle pivot
    const needleGeo = new THREE.ConeGeometry(0.04, 0.9, 8);
    needleGeo.translate(0, 0.45, 0);
    const needleMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const needleMesh = new THREE.Mesh(needleGeo, needleMat);
    needleMesh.position.set(0, -0.4, 0.33);
    galvoGroup.add(needleMesh);
    stateRef.current.galvoNeedle = needleMesh;

    // Lightbulb load on the circuit
    const bulbBaseGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.4, 16);
    const bulbBaseMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9 });
    const bulbBase = new THREE.Mesh(bulbBaseGeo, bulbBaseMat);
    bulbBase.position.set(2.2, -1.8, 1.5);
    scene.add(bulbBase);

    const bulbGlassGeo = new THREE.SphereGeometry(0.35, 24, 24);
    const bulbGlassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    const bulbMesh = new THREE.Mesh(bulbGlassGeo, bulbGlassMat);
    bulbMesh.position.set(2.2, -1.5, 1.5);
    scene.add(bulbMesh);
    stateRef.current.bulbMesh = bulbMesh;

    const bulbLight = new THREE.PointLight(0xfef08a, 0, 5);
    bulbLight.position.set(2.2, -1.5, 1.5);
    scene.add(bulbLight);
    stateRef.current.bulbLight = bulbLight;

    scene.add(galvoGroup);

    // --- MAGNETIC FIELD LINES ---
    const fieldLinesGroup = new THREE.Group();
    scene.add(fieldLinesGroup);
    stateRef.current.fieldLinesGroup = fieldLinesGroup;

    const buildFieldLines = () => {
      while (fieldLinesGroup.children.length > 0) {
        fieldLinesGroup.remove(fieldLinesGroup.children[0]);
      }

      const numLines = 14;
      for (let i = 0; i < numLines; i++) {
        const phi = (i / numLines) * Math.PI * 2;
        const linePoints: THREE.Vector3[] = [];
        const steps = 40;

        for (let j = 0; j <= steps; j++) {
          const t = (j / steps) * Math.PI - Math.PI / 2;
          const a = 3.5;
          const b = 1.8;
          const lx = Math.sin(t) * a;
          const r = Math.cos(t) * b;
          const ly = Math.cos(phi) * r;
          const lz = Math.sin(phi) * r;
          linePoints.push(new THREE.Vector3(lx, ly, lz));
        }

        const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.4,
        });
        const lineMesh = new THREE.Line(lineGeo, lineMat);
        fieldLinesGroup.add(lineMesh);
      }
    };
    buildFieldLines();

    // --- ANIMATION LOOP ---
    let animId: number;
    let localTime = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = (now - stateRef.current.lastTime) / 1000;
      stateRef.current.lastTime = now;
      localTime += dt;

      let x = stateRef.current.magnetX;
      let vx = 0;

      if (params.isOscillating && !stateRef.current.isDragging) {
        const freq = params.oscillationFreq;
        const amp = 4.5;
        x = Math.sin(localTime * freq * Math.PI * 2) * amp;
        vx = Math.cos(localTime * freq * Math.PI * 2) * amp * (freq * Math.PI * 2);
        stateRef.current.magnetX = x;
      } else {
        vx = (x - stateRef.current.lastX) / Math.max(dt, 0.001);
      }
      stateRef.current.lastX = x;

      // Update magnet position & orientation in 3D
      if (stateRef.current.magnetMesh) {
        stateRef.current.magnetMesh.position.x = x;
        stateRef.current.magnetMesh.rotation.y = params.poleReversed ? Math.PI : 0;
      }
      if (stateRef.current.fieldLinesGroup) {
        stateRef.current.fieldLinesGroup.position.x = x;
        stateRef.current.fieldLinesGroup.visible = params.showFieldLines;
      }

      // Physics calculation
      const { flux, emf } = computePhysics(x, vx);
      setCurrentFlux(flux);
      setCurrentEmf(emf);
      setMagnetPos(x);

      // Galvanometer needle inertia & deflection
      const targetAngle = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, -emf * 0.45));
      const smoothedAngle = THREE.MathUtils.lerp(galvoAngle, targetAngle, 0.2);
      setGalvoAngle(smoothedAngle);

      if (stateRef.current.galvoNeedle) {
        stateRef.current.galvoNeedle.rotation.z = smoothedAngle;
      }

      // Bulb brightness
      const power = (emf * emf) / Math.max(params.circuitResistance, 0.1);
      const intensity = Math.min(2.5, power * 0.5);
      if (stateRef.current.bulbLight) {
        stateRef.current.bulbLight.intensity = intensity;
      }
      if (stateRef.current.bulbMesh) {
        (stateRef.current.bulbMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity * 1.5;
      }

      // Record history for graph
      stateRef.current.history.push({ time: localTime, x, flux, emf });
      if (stateRef.current.history.length > 250) {
        stateRef.current.history.shift();
      }

      // Render chart
      drawChart();

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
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
  }, [params.turns, params.coilRadius, params.isOscillating, params.oscillationFreq, params.poleReversed, params.magnetStrength]);

  // Strip chart drawing routine
  const drawChart = () => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const history = stateRef.current.history;
    if (history.length < 2) return;

    // Draw Magnetic Flux (Orange #F27D26)
    ctx.strokeStyle = '#F27D26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    history.forEach((pt, i) => {
      const px = (i / 250) * w;
      const py = h / 2 - pt.flux * 35;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Draw Induced EMF (Blue #38bdf8)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    history.forEach((pt, i) => {
      const px = (i / 250) * w;
      const py = h / 2 - pt.emf * 25;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Formula Reference */}
      <div className="bg-[#0a0a0a] border border-[#222] p-5 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <span className="text-[#F27D26] font-mono text-xs tracking-widest uppercase font-bold">
                MODULE 01 // CORE LAW
              </span>
              <div className="h-3 w-[1px] bg-[#333]" />
              <span className="text-[10px] font-mono text-[#666] uppercase">FLUX DYNAMICS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase leading-none text-white">
              Faraday's Law of Induction
            </h2>
            <p className="text-xs text-[#999] mt-2 max-w-2xl leading-relaxed">
              Whenever the magnetic flux linked with a closed circuit changes, an electromotive force (EMF) is induced directly proportional to the time rate of change of magnetic flux.
            </p>
          </div>

          <div className="bg-[#050505] p-3.5 border border-[#222] flex items-center gap-4 text-xs font-mono">
            <div className="text-center">
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">Induced EMF</span>
              <MathView math="\mathcal{E} = -N \frac{d\Phi_B}{dt}" className="text-[#F27D26] font-bold text-sm" />
            </div>
            <div className="h-8 w-px bg-[#222]" />
            <div className="text-center">
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">Magnetic Flux</span>
              <MathView math="\Phi_B = \mathbf{B} \cdot \mathbf{A}" className="text-white font-bold text-sm" />
            </div>
          </div>
        </div>
      </div>

      {/* Main 3D Simulation & Control Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D Viewport */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative border border-[#222] bg-[#050505] shadow-2xl h-[480px]">
            <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

            {/* In-viewport Heads-Up Display (HUD) */}
            <div className="absolute top-4 left-4 bg-[#0a0a0a]/90 backdrop-blur-md px-4 py-3 border border-[#222] space-y-1.5 shadow-xl">
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-[#F27D26] animate-pulse" />
                <span className="text-[#888] uppercase text-[10px]">Position (x):</span>
                <span className="text-white font-bold">{magnetPos.toFixed(2)} cm</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="text-[#888] uppercase text-[10px]">Flux (Φ):</span>
                <span className="text-[#F27D26] font-bold">{currentFlux.toFixed(3)} Wb</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
                <span className="text-[#888] uppercase text-[10px]">EMF (ε):</span>
                <span className={`font-black ${Math.abs(currentEmf) > 0.05 ? 'text-white' : 'text-[#666]'}`}>
                  {currentEmf.toFixed(3)} V
                </span>
              </div>
            </div>

            {/* Quick Action Overlay Buttons */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a]/90 backdrop-blur-md px-4 py-3 border border-[#222] text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    sound.playClick();
                    setParams((p) => ({ ...p, isOscillating: !p.isOscillating }));
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 font-bold uppercase text-xs tracking-wider transition-all cursor-pointer ${
                    params.isOscillating
                      ? 'bg-[#F27D26] text-black font-black'
                      : 'border border-[#333] hover:border-[#F27D26] text-white bg-transparent'
                  }`}
                >
                  {params.isOscillating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{params.isOscillating ? 'Pause Motion' : 'Auto Oscillate'}</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setParams((p) => ({ ...p, poleReversed: !p.poleReversed }));
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-[#333] hover:border-[#F27D26] text-white font-bold uppercase text-xs tracking-wider transition-all cursor-pointer bg-transparent"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#F27D26]" />
                  <span>Flip Poles ({params.poleReversed ? 'S ➔ N' : 'N ➔ S'})</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-[#aaa] text-xs font-mono uppercase cursor-pointer">
                  <input
                    type="checkbox"
                    checked={params.showFieldLines}
                    onChange={(e) => setParams((p) => ({ ...p, showFieldLines: e.target.checked }))}
                    className="accent-[#F27D26] cursor-pointer"
                  />
                  <span>B-Field Streamlines</span>
                </label>
              </div>
            </div>
          </div>

          {/* Real-time Oscilloscope Strip Chart */}
          <div className="bg-[#0a0a0a] border border-[#222] p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#F27D26]" />
                <span className="text-xs font-black text-white uppercase tracking-wider">
                  Real-time Oscilloscope Waveforms
                </span>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono uppercase">
                <span className="flex items-center gap-1.5 text-[#F27D26]">
                  <span className="w-2.5 h-0.5 bg-[#F27D26] inline-block" /> Flux Φ(t)
                </span>
                <span className="flex items-center gap-1.5 text-[#38bdf8]">
                  <span className="w-2.5 h-0.5 bg-[#38bdf8] inline-block" /> Induced EMF ε(t)
                </span>
              </div>
            </div>
            <canvas ref={chartCanvasRef} width={700} height={120} className="w-full h-[120px] border border-[#222]" />
          </div>
        </div>

        {/* Laboratory Parameters & Inspector Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0a0a0a] border border-[#222] p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#222]">
              <h2 className="text-[10px] font-bold tracking-[0.2em] text-[#777] uppercase">
                Primary Controls
              </h2>
              <span className="text-[9px] font-mono text-[#F27D26] uppercase">SYS_RDY</span>
            </div>

            {/* Coil Turns N */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono uppercase">
                <span className="text-[#888]">Coil Turns (N)</span>
                <span className="text-[#F27D26] font-bold">{params.turns}</span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={params.turns}
                onChange={(e) => setParams((p) => ({ ...p, turns: Number(e.target.value) }))}
                className="w-full h-[2px] bg-[#222] appearance-none cursor-pointer"
              />
            </div>

            {/* Magnet Strength B0 */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono uppercase">
                <span className="text-[#888]">B-Field Intensity</span>
                <span className="text-[#F27D26] font-bold">{params.magnetStrength.toFixed(1)} T</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={params.magnetStrength}
                onChange={(e) => setParams((p) => ({ ...p, magnetStrength: Number(e.target.value) }))}
                className="w-full h-[2px] bg-[#222] appearance-none cursor-pointer"
              />
            </div>

            {/* Oscillation Speed / Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono uppercase">
                <span className="text-[#888]">Oscillation Freq (f)</span>
                <span className="text-[#F27D26] font-bold">{params.oscillationFreq.toFixed(2)} Hz</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2.5}
                step={0.1}
                value={params.oscillationFreq}
                onChange={(e) => setParams((p) => ({ ...p, oscillationFreq: Number(e.target.value) }))}
                className="w-full h-[2px] bg-[#222] appearance-none cursor-pointer"
              />
            </div>

            {/* Coil Radius */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono uppercase">
                <span className="text-[#888]">Coil Diameter (2r)</span>
                <span className="text-[#F27D26] font-bold">{(params.coilRadius * 2).toFixed(1)} cm</span>
              </div>
              <input
                type="range"
                min={1.5}
                max={4.0}
                step={0.5}
                value={params.coilRadius}
                onChange={(e) => setParams((p) => ({ ...p, coilRadius: Number(e.target.value) }))}
                className="w-full h-[2px] bg-[#222] appearance-none cursor-pointer"
              />
            </div>

            {/* Resistance R */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono uppercase">
                <span className="text-[#888]">Load Resistance (R)</span>
                <span className="text-[#F27D26] font-bold">{params.circuitResistance.toFixed(1)} Ω</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={20.0}
                step={1.0}
                value={params.circuitResistance}
                onChange={(e) => setParams((p) => ({ ...p, circuitResistance: Number(e.target.value) }))}
                className="w-full h-[2px] bg-[#222] appearance-none cursor-pointer"
              />
            </div>

            {/* Live Calculation Display */}
            <div className="p-4 border border-[#F27D26]/30 bg-[#F27D26]/5">
              <span className="block text-[10px] font-bold text-[#F27D26] uppercase mb-1">
                Live Calculation Output
              </span>
              <span className="text-2xl font-black text-white italic font-mono">
                ε = {currentEmf >= 0 ? '+' : ''}{currentEmf.toFixed(3)} V
              </span>
            </div>

            {/* Physical Observations Card */}
            <div className="p-4 bg-[#111] border border-[#222] space-y-2 text-xs">
              <span className="font-bold text-white uppercase text-[10px] tracking-wider block">
                Crucial Physics Insights
              </span>
              <ul className="text-[#999] space-y-1.5 leading-relaxed text-[11px]">
                <li>
                  <strong className="text-white">Zero Stationary Induction:</strong> When velocity <MathView math="v = 0" />, induced EMF drops to 0 V regardless of field strength.
                </li>
                <li>
                  <strong className="text-white">Velocity Proportionality:</strong> Peak EMF scales directly with speed (<MathView math="\mathcal{E} \propto \frac{dx}{dt}" />).
                </li>
                <li>
                  <strong className="text-white">Lenz's Law Direction:</strong> Reversing entry direction reverses the sign of galvanometer deflection.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
