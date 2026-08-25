import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { LenzEddyParams } from '../../types';
import { MathView } from '../MathView';
import { Play, RotateCcw, Sparkles, Disc, Flame, Snowflake } from 'lucide-react';
import { sound } from '../../utils/audio';

export const LenzEddyLab3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [experiment, setExperiment] = useState<'falling-magnet' | 'jumping-ring' | 'damped-pendulum'>('falling-magnet');
  const [tubeMaterial, setTubeMaterial] = useState<'copper' | 'aluminum' | 'plastic'>('copper');
  const [isCooledLN2, setIsCooledLN2] = useState<boolean>(false);
  const [pendulumType, setPendulumType] = useState<'solid' | 'slotted'>('solid');
  const [magnetStrength, setMagnetStrength] = useState<number>(2.0);

  // Simulation telemetry
  const [telemetry, setTelemetry] = useState({
    velocity: 0,
    position: 0,
    timeElapsed: 0,
    eddyCurrentDensity: 0,
    brakingForce: 0,
  });

  const stateRef = useRef({
    // Falling magnet state
    magnetY: 4.5,
    magnetVy: 0,
    time: 0,
    isFalling: false,
    // Jumping ring state
    ringY: -1.2,
    ringVy: 0,
    ringLaunched: false,
    // Pendulum state
    pendulumAngle: 0.8,
    pendulumOmega: 0,
    // Three.js object references
    magnetMesh: null as THREE.Mesh | null,
    ringMesh: null as THREE.Mesh | null,
    pendulumMesh: null as THREE.Group | null,
    eddyRingsGroup: null as THREE.Group | null,
  });

  const resetExperiment = () => {
    sound.playClick();
    const s = stateRef.current;
    s.magnetY = 4.5;
    s.magnetVy = 0;
    s.time = 0;
    s.isFalling = false;
    s.ringY = -1.2;
    s.ringVy = 0;
    s.ringLaunched = false;
    s.pendulumAngle = 0.8;
    s.pendulumOmega = 0;
  };

  const triggerJumpingRing = () => {
    sound.playJumpingRingWhoosh();
    const s = stateRef.current;
    s.ringLaunched = true;
    // Launch velocity depends on resistance (cooled LN2 = higher velocity)
    const boost = isCooledLN2 ? 14.0 : 8.5;
    s.ringVy = boost * (magnetStrength / 2.0);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b13);
    scene.fog = new THREE.FogExp2(0x060b13, 0.03);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Floor grid
    const grid = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
    grid.position.y = -3;
    scene.add(grid);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.0);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // Dynamic objects based on selected experiment
    let expGroup = new THREE.Group();
    scene.add(expGroup);

    if (experiment === 'falling-magnet') {
      // 1. TUBE
      const tubeHeight = 7.5;
      const tubeGeo = new THREE.CylinderGeometry(0.7, 0.7, tubeHeight, 32, 1, true);
      
      let tubeColor = 0xb45309; // Copper
      let opacity = 0.45;
      if (tubeMaterial === 'aluminum') {
        tubeColor = 0x94a3b8;
        opacity = 0.5;
      } else if (tubeMaterial === 'plastic') {
        tubeColor = 0x38bdf8;
        opacity = 0.25;
      }

      const tubeMat = new THREE.MeshPhysicalMaterial({
        color: tubeColor,
        metalness: tubeMaterial === 'plastic' ? 0.0 : 0.85,
        roughness: 0.2,
        transparent: true,
        opacity: opacity,
        side: THREE.DoubleSide,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.position.y = 0.5;
      expGroup.add(tube);

      // Support stand
      const standGeo = new THREE.CylinderGeometry(0.08, 0.08, 8, 16);
      const standMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 });
      const stand = new THREE.Mesh(standGeo, standMat);
      stand.position.set(-1.4, 0.5, 0);
      expGroup.add(stand);

      // MAGNET
      const magGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.7, 24);
      const magMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        metalness: 0.6,
        roughness: 0.2,
      });
      const magnet = new THREE.Mesh(magGeo, magMat);
      magnet.position.set(0, stateRef.current.magnetY, 0);
      expGroup.add(magnet);
      stateRef.current.magnetMesh = magnet;

      // Eddy current rings visualizer
      const eddyRingsGroup = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const ringGeo = new THREE.TorusGeometry(0.68, 0.04, 8, 24);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.8,
        });
        const rMesh = new THREE.Mesh(ringGeo, ringMat);
        rMesh.rotation.x = Math.PI / 2;
        rMesh.position.y = (i - 1.5) * 0.4;
        eddyRingsGroup.add(rMesh);
      }
      expGroup.add(eddyRingsGroup);
      stateRef.current.eddyRingsGroup = eddyRingsGroup;

    } else if (experiment === 'jumping-ring') {
      // 2. JUMPING RING APPARATUS (Thomson coil)
      const baseGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.6, 32);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = -2.7;
      expGroup.add(base);

      // Solenoid Coil at bottom
      const coilGeo = new THREE.CylinderGeometry(1.2, 1.2, 1.8, 32);
      const coilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 });
      const coil = new THREE.Mesh(coilGeo, coilMat);
      coil.position.y = -1.5;
      expGroup.add(coil);

      // Extended Iron Core (Spike)
      const coreGeo = new THREE.CylinderGeometry(0.35, 0.35, 7.5, 32);
      const coreMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = 1.2;
      expGroup.add(core);

      // Aluminum Ring
      const ringGeo = new THREE.TorusGeometry(0.65, 0.15, 16, 32);
      const ringMat = new THREE.MeshStandardMaterial({
        color: isCooledLN2 ? 0x67e8f9 : 0xe2e8f0,
        metalness: 0.85,
        roughness: 0.15,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = stateRef.current.ringY;
      expGroup.add(ring);
      stateRef.current.ringMesh = ring;

    } else {
      // 3. DAMPED MAGNETIC PENDULUM
      // Electromagnet Pole shoes (North & South)
      const poleGeo = new THREE.BoxGeometry(1.2, 1.8, 1.2);
      const northMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.5 });
      const southMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.5 });

      const nPole = new THREE.Mesh(poleGeo, northMat);
      nPole.position.set(-1.0, -0.6, 0);
      expGroup.add(nPole);

      const sPole = new THREE.Mesh(poleGeo, southMat);
      sPole.position.set(1.0, -0.6, 0);
      expGroup.add(sPole);

      // Pendulum Arm & Sheet
      const pendGroup = new THREE.Group();
      pendGroup.position.set(0, 2.5, 0);

      const rodGeo = new THREE.CylinderGeometry(0.04, 0.04, 3.2, 16);
      const rodMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 });
      const rod = new THREE.Mesh(rodGeo, rodMat);
      rod.position.y = -1.6;
      pendGroup.add(rod);

      // Plate (Solid vs Slotted)
      const plateGeo = new THREE.BoxGeometry(0.9, 1.2, 0.06);
      const plateMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.8,
        roughness: 0.2,
      });
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.position.y = -3.2;
      pendGroup.add(plate);

      expGroup.add(pendGroup);
      stateRef.current.pendulumMesh = pendGroup;
    }

    // --- ANIMATION & PHYSICS LOOP ---
    let animId: number;
    let lastT = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;
      const s = stateRef.current;

      if (experiment === 'falling-magnet') {
        if (s.isFalling) {
          s.time += dt;

          // Physics: m * a = m * g - b * v
          // Damping coefficient b depends on material conductivity sigma
          let b = 0;
          if (tubeMaterial === 'copper') b = 18.0 * (magnetStrength / 2.0);
          else if (tubeMaterial === 'aluminum') b = 10.0 * (magnetStrength / 2.0);
          else b = 0.05; // plastic / air drag

          const g = 9.8;
          const m = 0.15; // kg
          const insideTube = s.magnetY < 3.8 && s.magnetY > -2.8;

          const drag = insideTube ? (b * s.magnetVy) / m : 0.05 * s.magnetVy;
          const a = -g - drag;

          s.magnetVy += a * dt;
          s.magnetY += s.magnetVy * dt;

          if (s.magnetY < -2.7) {
            s.magnetY = -2.7;
            s.magnetVy = 0;
            s.isFalling = false;
          }

          setTelemetry({
            velocity: Math.abs(s.magnetVy),
            position: s.magnetY,
            timeElapsed: s.time,
            eddyCurrentDensity: insideTube ? Math.abs(s.magnetVy) * (b / 5) : 0,
            brakingForce: insideTube ? Math.abs(drag * m) : 0,
          });
        }

        if (s.magnetMesh) {
          s.magnetMesh.position.y = s.magnetY;
        }
        if (s.eddyRingsGroup) {
          s.eddyRingsGroup.position.y = s.magnetY;
          s.eddyRingsGroup.visible = s.isFalling && s.magnetY < 3.8 && s.magnetY > -2.8 && tubeMaterial !== 'plastic';
        }

      } else if (experiment === 'jumping-ring') {
        if (s.ringLaunched) {
          s.time += dt;
          const g = 9.8;
          s.ringVy -= g * dt * 1.5;
          s.ringY += s.ringVy * dt;

          if (s.ringY < -1.2) {
            s.ringY = -1.2;
            s.ringVy = 0;
            s.ringLaunched = false;
          }

          setTelemetry({
            velocity: s.ringVy,
            position: s.ringY,
            timeElapsed: s.time,
            eddyCurrentDensity: s.ringLaunched && s.ringY < 0 ? 8.5 : 0,
            brakingForce: s.ringVy > 0 ? 12.0 : 0,
          });
        }

        if (s.ringMesh) {
          s.ringMesh.position.y = s.ringY;
        }

      } else {
        // Damped Pendulum Physics:
        // theta'' + (b/m) theta' + (g/L) sin(theta) = 0
        const g = 9.8;
        const L = 2.8;
        // In slotted plate, eddy current paths are broken -> damping is 10x smaller!
        const damping = pendulumType === 'solid' ? 3.8 * (magnetStrength / 2.0) : 0.25;

        const inMagneticGap = Math.abs(s.pendulumAngle) < 0.35;
        const effectiveDamping = inMagneticGap ? damping : 0.08;

        const alpha = -(g / L) * Math.sin(s.pendulumAngle) - effectiveDamping * s.pendulumOmega;
        s.pendulumOmega += alpha * dt;
        s.pendulumAngle += s.pendulumOmega * dt;

        if (s.pendulumMesh) {
          s.pendulumMesh.rotation.z = s.pendulumAngle;
        }

        setTelemetry({
          velocity: Math.abs(s.pendulumOmega * L),
          position: s.pendulumAngle,
          timeElapsed: performance.now() / 1000,
          eddyCurrentDensity: inMagneticGap && pendulumType === 'solid' ? Math.abs(s.pendulumOmega) * 5 : 0,
          brakingForce: inMagneticGap && pendulumType === 'solid' ? Math.abs(effectiveDamping * s.pendulumOmega) : 0,
        });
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
  }, [experiment, tubeMaterial, pendulumType, isCooledLN2, magnetStrength]);

  return (
    <div className="space-y-6">
      {/* Concept Header */}
      <div className="bg-[#0a0a0a] border border-[#222] p-5 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <span className="text-[#F27D26] font-mono text-xs tracking-widest uppercase font-bold">
                MODULE 02 // OPPOSITION
              </span>
              <div className="h-3 w-[1px] bg-[#333]" />
              <span className="text-[10px] font-mono text-[#666] uppercase">EDDY DAMPING</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase leading-none text-white">
              Lenz's Law & Eddy Currents
            </h2>
            <p className="text-xs text-[#999] mt-2 max-w-2xl leading-relaxed">
              "The polarity of induced EMF is always such that it produces an electric current whose magnetic field opposes the change in magnetic flux that produced it."
            </p>
          </div>

          <div className="bg-[#050505] p-3.5 border border-[#222] flex items-center gap-4 text-xs font-mono">
            <div className="text-center">
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">Opposition Force</span>
              <MathView math="\mathbf{F}_{\text{brake}} = -\sigma (\mathbf{v} \times \mathbf{B}) \times \mathbf{B}" className="text-[#F27D26] font-bold text-xs" />
            </div>
            <div className="h-8 w-px bg-[#222]" />
            <div className="text-center">
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">Eddy Dissipation</span>
              <MathView math="P = \int \frac{\mathbf{J}^2}{\sigma} dV" className="text-white font-bold text-xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D Viewport */}
        <div className="lg:col-span-8 space-y-4">
          {/* Experiment Switcher Tabs */}
          <div className="flex gap-2 p-1.5 bg-[#0a0a0a] border border-[#222]">
            <button
              onClick={() => {
                sound.playClick();
                setExperiment('falling-magnet');
                resetExperiment();
              }}
              className={`flex-1 py-2 px-3 text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 select-none ${
                experiment === 'falling-magnet'
                  ? 'bg-[#F27D26] text-black shadow-none border-none'
                  : 'text-[#888] hover:text-white border border-[#222] bg-[#050505]'
              }`}
            >
              <span>1. TUBE BRAKING</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setExperiment('jumping-ring');
                resetExperiment();
              }}
              className={`flex-1 py-2 px-3 text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 select-none ${
                experiment === 'jumping-ring'
                  ? 'bg-[#F27D26] text-black shadow-none border-none'
                  : 'text-[#888] hover:text-white border border-[#222] bg-[#050505]'
              }`}
            >
              <span>2. JUMPING RING</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setExperiment('damped-pendulum');
                resetExperiment();
              }}
              className={`flex-1 py-2 px-3 text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 select-none ${
                experiment === 'damped-pendulum'
                  ? 'bg-[#F27D26] text-black shadow-none border-none'
                  : 'text-[#888] hover:text-white border border-[#222] bg-[#050505]'
              }`}
            >
              <span>3. EDDY PENDULUM</span>
            </button>
          </div>

          <div className="relative border border-[#222] bg-[#050505] shadow-2xl h-[480px]">
            <div ref={containerRef} className="w-full h-full" />

            {/* Live HUD Telemetry */}
            <div className="absolute top-4 left-4 bg-[#0a0a0a]/90 backdrop-blur-md px-4 py-3 border border-[#222] space-y-1.5 text-xs shadow-xl font-mono">
              <div className="flex items-center justify-between gap-6">
                <span className="text-[#888] uppercase text-[10px]">Velocity:</span>
                <span className="text-white font-bold">{telemetry.velocity.toFixed(2)} m/s</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-[#888] uppercase text-[10px]">Position Y:</span>
                <span className="text-[#F27D26] font-bold">{telemetry.position.toFixed(2)} m</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-[#888] uppercase text-[10px]">Lorentz Brake:</span>
                <span className="text-white font-bold">{telemetry.brakingForce.toFixed(2)} N</span>
              </div>
            </div>

            {/* Bottom Action Triggers */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 bg-[#0a0a0a]/90 backdrop-blur-md px-4 py-3 border border-[#222]">
              {experiment === 'falling-magnet' && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      sound.playClick();
                      stateRef.current.magnetY = 4.5;
                      stateRef.current.magnetVy = 0;
                      stateRef.current.isFalling = true;
                      stateRef.current.time = 0;
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-[#F27D26] hover:bg-[#ff8e38] text-black font-black uppercase text-xs tracking-wider transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Drop Magnet</span>
                  </button>

                  <button
                    onClick={resetExperiment}
                    className="flex items-center gap-1.5 px-3 py-2 border border-[#333] hover:border-[#F27D26] text-[#aaa] hover:text-white text-xs uppercase font-bold transition cursor-pointer bg-transparent"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              )}

              {experiment === 'jumping-ring' && (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={triggerJumpingRing}
                    className="flex items-center gap-2 px-4 py-2 bg-[#F27D26] hover:bg-[#ff8e38] text-black font-black uppercase text-xs tracking-wider transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 fill-current" />
                    <span>Trigger AC Pulse (Jump!)</span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsCooledLN2(!isCooledLN2);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer border ${
                      isCooledLN2
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                        : 'border-[#333] text-[#888] bg-transparent'
                    }`}
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>{isCooledLN2 ? 'Cryogenic LN2 Cooled (R ≈ 0)' : 'Room Temp (300K)'}</span>
                  </button>
                </div>
              )}

              {experiment === 'damped-pendulum' && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      sound.playClick();
                      stateRef.current.pendulumAngle = 0.8;
                      stateRef.current.pendulumOmega = 0;
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-[#F27D26] hover:bg-[#ff8e38] text-black font-black uppercase text-xs tracking-wider transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Release Pendulum</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Experiment Specific Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0a0a0a] border border-[#222] p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#222]">
              <h2 className="text-[10px] font-bold tracking-[0.2em] text-[#777] uppercase">
                Experiment Setup
              </h2>
              <span className="text-[9px] font-mono text-[#F27D26] uppercase">ACTIVE_CORE</span>
            </div>

            {experiment === 'falling-magnet' && (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#888] block mb-2 font-bold">Tube Conductor Material:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['copper', 'aluminum', 'plastic'] as const).map((mat) => (
                      <button
                        key={mat}
                        onClick={() => {
                          sound.playClick();
                          setTubeMaterial(mat);
                          resetExperiment();
                        }}
                        className={`py-2 px-2 text-xs uppercase font-black tracking-wider transition cursor-pointer border ${
                          tubeMaterial === mat
                            ? 'bg-[#F27D26] text-black border-transparent'
                            : 'border-[#282828] text-[#888] hover:text-white bg-[#050505]'
                        }`}
                      >
                        {mat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-[#111] border border-[#222] text-xs space-y-1.5">
                  <span className="font-bold text-white uppercase text-[10px] tracking-wider block">Physics Mechanism:</span>
                  <p className="text-[#999] leading-relaxed text-[11px]">
                    High conductivity of copper (<MathView math="\sigma \approx 5.96 \times 10^7 \text{ S/m}" />) permits high circulating eddy currents. By Lenz's law, the top ring attracts the falling dipole while the bottom ring repels it, balancing gravity!
                  </p>
                </div>
              </div>
            )}

            {experiment === 'jumping-ring' && (
              <div className="space-y-4">
                <div className="p-4 bg-[#111] border border-[#222] text-xs space-y-2">
                  <span className="font-bold text-white uppercase text-[10px] tracking-wider block">The Elihu Thomson Effect:</span>
                  <p className="text-[#999] leading-relaxed text-[11px]">
                    When AC flows through the primary solenoid, time-varying magnetic flux produces an induced current in the ring. The phase shift between B-field and ring current produces a continuous net upward repulsive magnetic force!
                  </p>
                  <div className="pt-2 text-[#F27D26] font-mono text-[11px]">
                    <MathView math="F_{\text{net}} \propto \frac{\omega M^2 I_0^2 R_r}{R_r^2 + (\omega L_r)^2}" />
                  </div>
                </div>
              </div>
            )}

            {experiment === 'damped-pendulum' && (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#888] block mb-2 font-bold">Plate Geometry:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        sound.playClick();
                        setPendulumType('solid');
                        resetExperiment();
                      }}
                      className={`py-2 px-3 text-xs uppercase font-black tracking-wider transition cursor-pointer border ${
                        pendulumType === 'solid'
                          ? 'bg-[#F27D26] text-black border-transparent'
                          : 'border-[#282828] text-[#888] hover:text-white bg-[#050505]'
                      }`}
                    >
                      Solid Sheet
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setPendulumType('slotted');
                        resetExperiment();
                      }}
                      className={`py-2 px-3 text-xs uppercase font-black tracking-wider transition cursor-pointer border ${
                        pendulumType === 'slotted'
                          ? 'bg-[#F27D26] text-black border-transparent'
                          : 'border-[#282828] text-[#888] hover:text-white bg-[#050505]'
                      }`}
                    >
                      Slotted / Comb
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-[#111] border border-[#222] text-xs space-y-1.5">
                  <span className="font-bold text-white uppercase text-[10px] tracking-wider block">Why Slits Prevent Braking:</span>
                  <p className="text-[#999] leading-relaxed text-[11px]">
                    Cutting vertical slots in the metal plate interrupts continuous conducting loops, preventing large eddy loops from forming. This is why transformer cores are laminated!
                  </p>
                </div>
              </div>
            )}

            {/* Field strength slider */}
            <div className="space-y-2 pt-3 border-t border-[#222]">
              <div className="flex justify-between text-[11px] font-mono uppercase">
                <span className="text-[#888]">Electromagnet Field (B)</span>
                <span className="text-[#F27D26] font-bold">{magnetStrength.toFixed(1)} T</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={magnetStrength}
                onChange={(e) => setMagnetStrength(Number(e.target.value))}
                className="w-full h-[2px] bg-[#222] appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
