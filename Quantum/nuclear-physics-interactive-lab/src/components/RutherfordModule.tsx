import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Target, 
  Sliders, 
  BookOpen, 
  Layers, 
  Sparkles, 
  Compass,
  CheckCircle2,
  Info,
  Atom
} from 'lucide-react';
import { PHYSICAL_CONSTANTS } from '../data/constants';
import { CHAPTER_54_DERIVATIONS } from '../data/derivations';
import { MathView } from './MathView';
import { playDeflectionTone } from '../utils/audio';

interface TargetNucleusOption {
  symbol: string;
  name: string;
  Z: number;
  A: number;
  color: string;
}

const TARGET_PRESETS: TargetNucleusOption[] = [
  { symbol: 'Au', name: 'Gold-197', Z: 79, A: 197, color: '#f59e0b' },
  { symbol: 'Ag', name: 'Silver-107', Z: 47, A: 107, color: '#94a3b8' },
  { symbol: 'Cu', name: 'Copper-64', Z: 29, A: 64, color: '#f97316' },
  { symbol: 'Al', name: 'Aluminum-27', Z: 13, A: 27, color: '#38bdf8' },
];

export const RutherfordModule: React.FC = () => {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const particlesGroupRef = useRef<THREE.Group | null>(null);
  const nucleusGroupRef = useRef<THREE.Group | null>(null);
  const trailsGroupRef = useRef<THREE.Group | null>(null);

  // Simulation Parameters State
  const [selectedTarget, setSelectedTarget] = useState<TargetNucleusOption>(TARGET_PRESETS[0]);
  const [impactParameter, setImpactParameter] = useState<number>(8.0); // in fm
  const [kineticEnergy, setKineticEnergy] = useState<number>(5.5); // in MeV (typical polonium/radium alpha)
  const [beamMode, setBeamMode] = useState<'single' | 'beam'>('single');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showPotentialField, setShowPotentialField] = useState<boolean>(true);
  const [cameraView, setCameraView] = useState<'top' | 'perspective' | 'side'>('perspective');

  // Custom Nucleus Calculator State for Density & Radius
  const [calcA, setCalcA] = useState<number>(197);
  const [calcZ, setCalcZ] = useState<number>(79);

  // Derivations reference
  const derivation = CHAPTER_54_DERIVATIONS.find((d) => d.id === 'rutherford_radius_density')!;

  // Analytical Rutherford calculations for current single particle
  const scatteringStats = useMemo(() => {
    const Z = selectedTarget.Z;
    const z = 2; // alpha particle
    const E = kineticEnergy; // in MeV
    const b = impactParameter; // in fm
    const ke_e2 = PHYSICAL_CONSTANTS.ke_e2_MeV_fm; // 1.44 MeV*fm

    // Distance of closest approach for head-on (b = 0)
    const d_head_on = (ke_e2 * z * Z) / E; // in fm

    // Rutherford scattering angle: tan(theta / 2) = (z * Z * e^2) / (4*pi*eps0 * 2 * E * b)
    let thetaRad = 0;
    let thetaDeg = 0;
    let d_closest = 0;

    if (b === 0) {
      thetaRad = Math.PI;
      thetaDeg = 180.0;
      d_closest = d_head_on;
    } else {
      const tanHalfTheta = (ke_e2 * z * Z) / (2 * E * b);
      thetaRad = 2 * Math.atan(tanHalfTheta);
      thetaDeg = (thetaRad * 180) / Math.PI;
      // Distance of closest approach for general impact parameter b
      d_closest = (d_head_on / 2) * (1 + 1 / Math.sin(thetaRad / 2));
    }

    // Target nuclear radius
    const R_nuc = PHYSICAL_CONSTANTS.R0 * Math.pow(selectedTarget.A, 1 / 3);

    // Is it a direct nuclear contact (enters nuclear potential well)?
    const isNuclearContact = d_closest <= R_nuc;

    // Differential cross section: dsigma/dOmega proportional to 1 / sin^4(theta/2)
    const sinHalf = Math.sin(Math.max(thetaRad / 2, 0.05));
    const relCrossSection = 1 / Math.pow(sinHalf, 4);

    return {
      d_head_on: d_head_on.toFixed(2),
      thetaDeg: thetaDeg.toFixed(1),
      thetaRad,
      d_closest: d_closest.toFixed(2),
      R_nuc: R_nuc.toFixed(2),
      isNuclearContact,
      relCrossSection: relCrossSection > 10000 ? '> 10⁴' : relCrossSection.toFixed(1),
    };
  }, [selectedTarget, impactParameter, kineticEnergy]);

  // Radius & Density for Custom Calculator
  const customRadius = (PHYSICAL_CONSTANTS.R0 * Math.pow(calcA, 1 / 3)).toFixed(2);
  const customVolume = ((4 / 3) * Math.PI * Math.pow(parseFloat(customRadius), 3)).toFixed(1);

  // Setup Three.js WebGL Scene
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x050814);

    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    camera.position.set(0, 35, 75);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight.position.set(20, 40, 30);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xf59e0b, 2.5, 80);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // Coordinate Grid & Distance Ring Scale
    const gridHelper = new THREE.GridHelper(100, 20, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -10;
    scene.add(gridHelper);

    // Distance Rings representing fm scale
    const ringRadii = [10, 20, 30, 40];
    ringRadii.forEach((r) => {
      const ringGeo = new THREE.RingGeometry(r - 0.1, r + 0.1, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x1e3a5f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = -9.9;
      scene.add(ringMesh);
    });

    // Particle Group & Trails Group & Nucleus Group
    const particlesGroup = new THREE.Group();
    const trailsGroup = new THREE.Group();
    const nucleusGroup = new THREE.Group();
    scene.add(particlesGroup);
    scene.add(trailsGroup);
    scene.add(nucleusGroup);
    particlesGroupRef.current = particlesGroup;
    trailsGroupRef.current = trailsGroup;
    nucleusGroupRef.current = nucleusGroup;

    // Build 3D Nucleus Model (Protons and Neutrons clustered)
    const Z = selectedTarget.Z;
    const A = selectedTarget.A;
    const N = A - Z;
    const nucRadius = PHYSICAL_CONSTANTS.R0 * Math.pow(A, 1 / 3) * 0.45; // visual scale

    // Coulomb Glowing Halo
    const haloGeo = new THREE.SphereGeometry(nucRadius * 2.2, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.12,
      wireframe: false,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    nucleusGroup.add(haloMesh);

    // Populate tightly packed nucleons
    const protonGeo = new THREE.SphereGeometry(0.7, 16, 16);
    const protonMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      roughness: 0.3,
      metalness: 0.2,
    });

    const neutronGeo = new THREE.SphereGeometry(0.7, 16, 16);
    const neutronMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x075985,
      roughness: 0.3,
      metalness: 0.2,
    });

    const totalVisualNucleons = Math.min(A, 70); // cap visual spheres for performance
    const protonCount = Math.round((Z / A) * totalVisualNucleons);

    for (let i = 0; i < totalVisualNucleons; i++) {
      const isProton = i < protonCount;
      const mesh = new THREE.Mesh(isProton ? protonGeo : neutronGeo, isProton ? protonMat : neutronMat);

      // Fibonacci sphere packing
      const phi = Math.acos(1 - (2 * (i + 0.5)) / totalVisualNucleons);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = (nucRadius * 0.85) * Math.cbrt((i + 1) / totalVisualNucleons);

      mesh.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      nucleusGroup.add(mesh);
    }

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [selectedTarget]);

  // Handle Camera View changes
  useEffect(() => {
    if (!cameraRef.current) return;
    const camera = cameraRef.current;
    if (cameraView === 'top') {
      camera.position.set(0, 85, 0);
      camera.lookAt(0, 0, 0);
    } else if (cameraView === 'side') {
      camera.position.set(0, 0, 80);
      camera.lookAt(0, 0, 0);
    } else {
      camera.position.set(0, 35, 75);
      camera.lookAt(0, 0, 0);
    }
  }, [cameraView]);

  // Particle Physics Simulation Loop
  useEffect(() => {
    if (!sceneRef.current || !rendererRef.current || !cameraRef.current) return;

    // Local simulation particles array
    type SimParticle = {
      mesh: THREE.Mesh;
      trailLine: THREE.Line;
      trailPoints: THREE.Vector3[];
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      impactB: number;
      active: boolean;
      scattered: boolean;
      minDist: number;
    };

    const simParticles: SimParticle[] = [];
    const particlesGroup = particlesGroupRef.current!;
    const trailsGroup = trailsGroupRef.current!;

    // Alpha particle geometry & material
    const alphaGeo = new THREE.SphereGeometry(0.55, 16, 16);
    const alphaMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.8,
    });

    const createParticle = (bVal: number, initialX = -50): SimParticle => {
      const mesh = new THREE.Mesh(alphaGeo, alphaMat);
      particlesGroup.add(mesh);

      // Trajectory Line
      const maxTrailPoints = 120;
      const trailPositions = new Float32Array(maxTrailPoints * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
      
      const trailMat = new THREE.LineBasicMaterial({
        color: bVal < 2 ? 0xf43f5e : bVal < 8 ? 0xf59e0b : 0x06b6d4,
        transparent: true,
        opacity: 0.75,
        linewidth: 2,
      });

      const trailLine = new THREE.Line(trailGeo, trailMat);
      trailsGroup.add(trailLine);

      // Initial velocity derived from kinetic energy E (MeV)
      // v = sqrt(2 * E / m_alpha) scaled for smooth 60fps WebGL
      const speedScale = 0.55 * Math.sqrt(kineticEnergy / 5.0);

      return {
        mesh,
        trailLine,
        trailPoints: [new THREE.Vector3(initialX, 0, bVal)],
        x: initialX,
        y: 0,
        z: bVal,
        vx: speedScale,
        vy: 0,
        vz: 0,
        impactB: bVal,
        active: true,
        scattered: false,
        minDist: 999,
      };
    };

    // Reset particles on param change
    particlesGroup.clear();
    trailsGroup.clear();

    if (beamMode === 'single') {
      simParticles.push(createParticle(impactParameter));
    } else {
      // Beam of 16 particles with staggered impact parameters
      for (let i = -7; i <= 8; i++) {
        const b = i * 2.2;
        simParticles.push(createParticle(b, -50 - Math.abs(i) * 3));
      }
    }

    let lastSpawnTime = Date.now();

    const animate = () => {
      if (isPlaying) {
        const Z = selectedTarget.Z;
        const z = 2; // alpha
        const E = kineticEnergy;
        // Physical Coulomb force strength constant (scaled for screen visual)
        const coulombConst = (PHYSICAL_CONSTANTS.ke_e2_MeV_fm * z * Z * 0.12) / (kineticEnergy * 0.2 + 1);

        simParticles.forEach((p) => {
          if (!p.active) return;

          // Coulomb repulsive force: F = k * (q1 * q2) / r^2 along unit vector pointing away from origin (0,0,0)
          const rSq = p.x * p.x + p.y * p.y + p.z * p.z;
          const r = Math.sqrt(Math.max(rSq, 0.5));

          if (r < p.minDist) {
            p.minDist = r;
          }

          const forceMag = coulombConst / (rSq + 0.1);
          const ax = (forceMag * (p.x / r));
          const ay = (forceMag * (p.y / r));
          const az = (forceMag * (p.z / r));

          // Numerical Velocity Verlet / Euler step
          p.vx += ax;
          p.vy += ay;
          p.vz += az;

          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;

          p.mesh.position.set(p.x, p.y, p.z);

          // Update trail
          if (p.trailPoints.length < 120) {
            p.trailPoints.push(new THREE.Vector3(p.x, p.y, p.z));
            const positions = p.trailLine.geometry.attributes.position.array as Float32Array;
            for (let j = 0; j < p.trailPoints.length; j++) {
              positions[j * 3] = p.trailPoints[j].x;
              positions[j * 3 + 1] = p.trailPoints[j].y;
              positions[j * 3 + 2] = p.trailPoints[j].z;
            }
            p.trailLine.geometry.setDrawRange(0, p.trailPoints.length);
            p.trailLine.geometry.attributes.position.needsUpdate = true;
          }

          // Sound effect on large deflection passing closest approach
          if (!p.scattered && p.x > 0 && Math.abs(p.vx) > 0.1) {
            p.scattered = true;
            if (beamMode === 'single') {
              playDeflectionTone(440 + (1 / (p.minDist + 0.1)) * 300);
            }
          }

          // Reset particle if it leaves the viewing box
          if (Math.abs(p.x) > 60 || Math.abs(p.z) > 60 || Math.abs(p.y) > 60) {
            p.x = -50;
            p.y = 0;
            p.z = p.impactB;
            p.vx = 0.55 * Math.sqrt(kineticEnergy / 5.0);
            p.vy = 0;
            p.vz = 0;
            p.scattered = false;
            p.trailPoints = [new THREE.Vector3(p.x, p.y, p.z)];
            p.minDist = 999;
          }
        });

        // Rotate nucleus slowly for 3D depth
        if (nucleusGroupRef.current) {
          nucleusGroupRef.current.rotation.y += 0.005;
          nucleusGroupRef.current.rotation.x += 0.002;
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      animFrameIdRef.current = requestAnimationFrame(animate);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      particlesGroup.clear();
      trailsGroup.clear();
    };
  }, [selectedTarget, impactParameter, kineticEnergy, beamMode, isPlaying]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Module Title Banner & High-Level Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-cyan-900/40 shadow-[0_0_20px_rgba(0,255,255,0.03)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400">
            <span className="w-1.5 h-3.5 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></span>
            MODULE 01 // HALLIDAY & RESNICK §54-2
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight mt-1">
            Rutherford Scattering &amp; The Atomic Nucleus
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Real-time Coulomb hyperbola trajectory simulation, differential cross-section <span className="font-mono text-cyan-300">dσ/dΩ ∝ 1/sin⁴(θ/2)</span>, distance of closest approach <span className="font-mono text-amber-300">d_min</span>, and invariant nuclear density.
          </p>
        </div>

        {/* Quick Target Selector Pills */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#05070a] border border-slate-800">
          {TARGET_PRESETS.map((t) => (
            <button
              key={t.symbol}
              onClick={() => {
                setSelectedTarget(t);
                setCalcA(t.A);
                setCalcZ(t.Z);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                selectedTarget.symbol === t.symbol
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/60 shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                  : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-900 border border-transparent'
              }`}
            >
              {t.name} (Z={t.Z})
            </button>
          ))}
        </div>
      </div>

      {/* Split Viewport Layout: Primary 3D WebGL + Secondary Derivations & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left/Main Column: 3D Simulation Viewport & Live Physics HUD (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-2xl bg-[#05070a] border border-cyan-900/40 overflow-hidden shadow-2xl">
            {/* 3D WebGL Canvas Container */}
            <div 
              ref={canvasContainerRef} 
              className="w-full h-[380px] sm:h-[440px] cursor-grab active:cursor-grabbing"
              title="Drag with mouse to rotate perspective (Three.js WebGL)"
            />

            {/* Floating On-Canvas Controls & Camera View Angle */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-1.5 pointer-events-auto bg-[#0a0f18]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-cyan-900/50 text-xs font-mono">
                <button
                  id="btn-play-pause"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
                </button>
                <div className="w-px h-3 bg-slate-700 mx-1" />
                <button
                  onClick={() => setBeamMode(beamMode === 'single' ? 'beam' : 'single')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                    beamMode === 'beam'
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 glow-cyan'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {beamMode === 'beam' ? 'Beam Mode' : 'Single Alpha'}
                </button>
              </div>

              {/* Camera Angle Switcher */}
              <div className="flex items-center gap-1 pointer-events-auto bg-[#0a0f18]/90 backdrop-blur-md p-1 rounded-xl border border-cyan-900/50 text-xs font-mono">
                <button
                  onClick={() => setCameraView('perspective')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    cameraView === 'perspective' ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-500/40' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  3D Orbit
                </button>
                <button
                  onClick={() => setCameraView('top')}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    cameraView === 'top' ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-500/40' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  2D Plane
                </button>
              </div>
            </div>

            {/* Real-Time Scattering Output HUD Overlay */}
            <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pointer-events-auto">
                <div className="p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-cyan-900/50 shadow-lg">
                  <div className="text-[10px] text-slate-400 font-mono">Scattering Angle (θ)</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-cyan-300">
                    {scatteringStats.thetaDeg}°
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {parseFloat(scatteringStats.thetaDeg) > 90 ? 'Backscattered!' : 'Forward Deflection'}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-cyan-900/50 shadow-lg">
                  <div className="text-[10px] text-slate-400 font-mono">Closest Approach (d)</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-amber-300">
                    {scatteringStats.d_closest} fm
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Head-on: {scatteringStats.d_head_on} fm</div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-cyan-900/50 shadow-lg">
                  <div className="text-[10px] text-slate-400 font-mono">Nuclear Radius (R)</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-emerald-300">
                    {scatteringStats.R_nuc} fm
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">R = 1.20 × A^(1/3)</div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-cyan-900/50 shadow-lg">
                  <div className="text-[10px] text-slate-400 font-mono">Cross Section dσ/dΩ</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-rose-300">
                    ∝ {scatteringStats.relCrossSection}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">1 / sin⁴(θ/2)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Parameter Controls Panel */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-slate-800 shadow-inner space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-mono font-bold text-white">
                <span className="w-1.5 h-3.5 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></span>
                KINEMATIC CONTROLS & BEAM PARAMETERS
              </div>
              <button
                onClick={() => {
                  setImpactParameter(8.0);
                  setKineticEnergy(5.5);
                }}
                className="text-xs font-mono text-slate-400 hover:text-cyan-300 flex items-center gap-1.5 px-2 py-1 rounded bg-[#05070a] border border-slate-800 transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> RESET
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Impact Parameter b slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-mono font-medium flex items-center gap-1.5">
                    Impact Parameter <span className="text-cyan-400 font-bold">b</span>:
                  </label>
                  <span className="font-mono text-cyan-300 font-bold bg-black/40 px-2 py-0.5 rounded border border-slate-800">
                    {impactParameter.toFixed(1)} fm
                  </span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="30.0"
                  step="0.5"
                  value={impactParameter}
                  onChange={(e) => setImpactParameter(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>0.0 fm (θ=180°)</span>
                  <span>15.0 fm</span>
                  <span>30.0 fm (Glancing)</span>
                </div>
              </div>

              {/* Alpha Kinetic Energy Ek slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-mono font-medium flex items-center gap-1.5">
                    Kinetic Energy <span className="text-amber-400 font-bold">E_k</span>:
                  </label>
                  <span className="font-mono text-amber-300 font-bold bg-black/40 px-2 py-0.5 rounded border border-slate-800">
                    {kineticEnergy.toFixed(1)} MeV
                  </span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="15.0"
                  step="0.25"
                  value={kineticEnergy}
                  onChange={(e) => setKineticEnergy(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>1.0 MeV</span>
                  <span>5.5 MeV (Rad-source)</span>
                  <span>15.0 MeV (Cyclotron)</span>
                </div>
              </div>
            </div>

            {/* Rutherford Hyperbola Equation Banner */}
            <div className="p-3 rounded-xl bg-black/40 border border-slate-800/80 text-xs text-slate-300">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-cyan-400" /> Coulomb Deflection Formula:
                </span>
                <MathView math="\tan\left(\frac{\theta}{2}\right) = \frac{1}{4\pi\varepsilon_0} \frac{z Z e^2}{2 E_k b} = \frac{1.44 \cdot (2)(Z)}{2 E_k b}" />
              </div>
            </div>
          </div>

          {/* Nuclear Radius & Density Interactive Visualizer */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-slate-800 shadow-inner space-y-3">
            <div className="flex items-center gap-2 text-sm font-mono font-bold text-white">
              <span className="w-1.5 h-3.5 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
              NUCLEAR RADIUS SCALING & CONSTANT CORE DENSITY
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                <div className="text-slate-400 font-mono">Mass Number A:</div>
                <input
                  type="number"
                  min="1"
                  max="250"
                  value={calcA}
                  onChange={(e) => setCalcA(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-2.5 py-1 rounded bg-[#05070a] border border-slate-700 text-white font-mono text-sm"
                />
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                <div className="text-slate-400 font-mono">Computed Radius (R):</div>
                <div className="text-base font-mono font-bold text-emerald-300">
                  {customRadius} fm
                </div>
                <div className="text-[10px] font-mono text-slate-500">R = 1.20 × ({calcA})^(1/3)</div>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                <div className="text-slate-400 font-mono">Core Mass Density (ρ):</div>
                <div className="text-base font-mono font-bold text-cyan-300">
                  2.3 × 10¹⁷ kg/m³
                </div>
                <div className="text-[10px] font-mono text-slate-500">Invariant across all nuclei!</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Complete Step-by-Step Mathematical Derivation Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-cyan-900/40 shadow-2xl space-y-4 max-h-[840px] overflow-y-auto">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 glow-cyan">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Mathematical Proof & Derivation</h3>
                <p className="text-[11px] font-mono text-slate-400">{derivation.subtitle}</p>
              </div>
            </div>

            {/* Summary Formula Card */}
            <div className="p-3.5 rounded-xl bg-black/50 border border-cyan-500/30 text-center shadow-inner">
              <div className="text-[11px] text-cyan-300 font-mono uppercase tracking-wider font-semibold mb-1">
                CORE GOVERNING LAW
              </div>
              <MathView math={derivation.summaryFormula} displayMode />
            </div>

            {/* Step-by-Step Mathematical Proofs */}
            <div className="space-y-3.5">
              {derivation.steps.map((step, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                    {step.title}
                  </div>
                  <div className="overflow-x-auto py-1 text-slate-100 bg-[#05070a]/80 rounded-lg px-2 border border-slate-800/80">
                    <MathView math={step.latex} displayMode />
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    {step.explanation}
                  </p>
                  {step.subtext && (
                    <p className="text-[11px] text-slate-500 italic font-sans">
                      {step.subtext}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Physical Insight Note */}
            <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800 text-xs text-slate-300 space-y-1">
              <div className="font-mono font-semibold text-amber-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-400" /> HISTORICAL & PHYSICAL INSIGHT
              </div>
              <p className="text-slate-400 leading-relaxed font-sans">
                {derivation.physicalInsight}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
