import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CONSTANTS, calculateComptonEffect } from '../utils/physics';
import { MathView } from './MathView';
import {
  Orbit,
  Play,
  RotateCcw,
  Sliders,
  BookOpen,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Compass,
  ArrowRight,
} from 'lucide-react';

export const ComptonModule: React.FC = () => {
  // States
  const [incidentWavelengthAngstrom, setIncidentWavelengthAngstrom] = useState<number>(0.10); // 0.10 Å (10 pm X-ray)
  const [scatteringAngleDeg, setScatteringAngleDeg] = useState<number>(60); // 60 degrees
  const [is3DFullscreen, setIs3DFullscreen] = useState<boolean>(false);
  const [expandedProof, setExpandedProof] = useState<string>('compton-derivation');
  const [showVectors, setShowVectors] = useState<boolean>(true);

  // Physics calculation
  const result = calculateComptonEffect(incidentWavelengthAngstrom, scatteringAngleDeg);

  // Canvas Refs
  const threeContainerRef = useRef<HTMLDivElement>(null);
  const polarCanvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js instances ref
  const threeSceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    electronTarget: THREE.Mesh;
    incidentPhotonMesh: THREE.Mesh;
    scatteredPhotonMesh: THREE.Mesh;
    recoilElectronMesh: THREE.Mesh;
    momentumArrows: THREE.ArrowHelper[];
    waveTrailPoints: THREE.Vector3[];
    animationFrameId: number;
    animTime: number;
  } | null>(null);

  // --- THREE.JS 3D Collision Scene Initialization ---
  useEffect(() => {
    if (!threeContainerRef.current) return;
    const container = threeContainerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 5, 8.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Coordinate Grid / Floor plane
    const gridHelper = new THREE.GridHelper(8, 16, 0x334155, 0x1e293b);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // Axes lines
    const axisMatX = new THREE.LineBasicMaterial({ color: 0x475569 });
    const lineXGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4, 0, 0),
      new THREE.Vector3(4, 0, 0),
    ]);
    scene.add(new THREE.Line(lineXGeo, axisMatX));

    // 1. Stationary Target Electron at Origin (m_0)
    const electronGeo = new THREE.SphereGeometry(0.22, 24, 24);
    const electronMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      metalness: 0.3,
      roughness: 0.2,
    });
    const electronTarget = new THREE.Mesh(electronGeo, electronMat);
    electronTarget.position.set(0, 0, 0);
    scene.add(electronTarget);

    // Target ring halo
    const ringGeo = new THREE.RingGeometry(0.35, 0.4, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    scene.add(ringMesh);

    // 2. Incident Photon (High energy X-Ray wave-packet)
    const photonGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const incPhotonMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    const incidentPhotonMesh = new THREE.Mesh(photonGeo, incPhotonMat);
    scene.add(incidentPhotonMesh);

    // 3. Scattered Photon (Lower energy, shifted wavelength)
    const scatPhotonMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const scatteredPhotonMesh = new THREE.Mesh(photonGeo, scatPhotonMat);
    scatteredPhotonMesh.visible = false;
    scene.add(scatteredPhotonMesh);

    // 4. Recoiling Electron
    const recoilMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.4,
    });
    const recoilElectronMesh = new THREE.Mesh(electronGeo, recoilMat);
    recoilElectronMesh.visible = false;
    scene.add(recoilElectronMesh);

    // 5. Momentum Vectors (Arrow Helpers)
    const momentumArrows: THREE.ArrowHelper[] = [];

    // Incident photon vector p_i
    const arrowInc = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(-3.5, 0, 0),
      2.5,
      0xa855f7,
      0.3,
      0.15
    );
    scene.add(arrowInc);
    momentumArrows.push(arrowInc);

    // Scattered photon vector p_gamma'
    const arrowScat = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      2.2,
      0xf59e0b,
      0.3,
      0.15
    );
    scene.add(arrowScat);
    momentumArrows.push(arrowScat);

    // Recoil electron vector p_e
    const arrowRecoil = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      2.0,
      0x10b981,
      0.3,
      0.15
    );
    scene.add(arrowRecoil);
    momentumArrows.push(arrowRecoil);

    // Drag Orbit
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      scene.rotation.y += dx * 0.006;
      scene.rotation.x = Math.max(-0.6, Math.min(0.8, scene.rotation.x + dy * 0.006));
      prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    let animTime = 0;
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      animTime += 0.025;
      const cycle = animTime % 4.0; // 4 second repeating collision cycle

      const phiRad = (scatteringAngleDeg * Math.PI) / 180;
      const thetaRad = (result.electronRecoilAngleDeg * Math.PI) / 180;

      // Update Arrow directions & visibility
      arrowInc.visible = showVectors;
      arrowScat.visible = showVectors && cycle >= 1.5;
      arrowRecoil.visible = showVectors && cycle >= 1.5;

      const scatDir = new THREE.Vector3(Math.cos(phiRad), 0, Math.sin(phiRad)).normalize();
      arrowScat.setDirection(scatDir);

      // Recoil electron direction is in opposite hemisphere (negative Z)
      const recoilDir = new THREE.Vector3(Math.cos(thetaRad), 0, -Math.sin(thetaRad)).normalize();
      arrowRecoil.setDirection(recoilDir);

      if (cycle < 1.5) {
        // Phase 1: Incoming photon traveling from x = -3.5 to 0
        const t = cycle / 1.5;
        const x = -3.5 * (1 - t);
        // Add sine wave oscillation to simulate electromagnetic wave packet
        const waveY = Math.sin(t * Math.PI * 8) * 0.15;
        incidentPhotonMesh.position.set(x, waveY, 0);
        incidentPhotonMesh.visible = true;

        scatteredPhotonMesh.visible = false;
        recoilElectronMesh.visible = false;
        electronTarget.position.set(0, 0, 0);
        electronTarget.visible = true;
      } else {
        // Phase 2: Post-collision scattering
        const tAfter = (cycle - 1.5) / 2.5; // 0 to 1
        incidentPhotonMesh.visible = false;
        electronTarget.visible = false;

        // Scattered photon traveling outward along angle phi
        const scatDist = tAfter * 4.2;
        const scatWaveY = Math.sin(tAfter * Math.PI * 6) * 0.12;
        scatteredPhotonMesh.position.set(
          Math.cos(phiRad) * scatDist,
          scatWaveY,
          Math.sin(phiRad) * scatDist
        );
        scatteredPhotonMesh.visible = true;

        // Recoil electron traveling outward along angle -theta
        const recoilDist = tAfter * 3.2;
        recoilElectronMesh.position.set(
          Math.cos(thetaRad) * recoilDist,
          0,
          -Math.sin(thetaRad) * recoilDist
        );
        recoilElectronMesh.visible = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    threeSceneRef.current = {
      scene,
      camera,
      renderer,
      electronTarget,
      incidentPhotonMesh,
      scatteredPhotonMesh,
      recoilElectronMesh,
      momentumArrows,
      waveTrailPoints: [],
      animationFrameId,
      animTime: 0,
    };

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      renderer.dispose();
    };
  }, [scatteringAngleDeg, result.electronRecoilAngleDeg, showVectors]);

  // --- Dynamic Polar Scattering Diagram Drawing ---
  useEffect(() => {
    const canvas = polarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.min(width, height) * 0.38;

    // Clear
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Concentric polar grid circles
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let rFrac = 0.25; rFrac <= 1.0; rFrac += 0.25) {
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadius * rFrac, 0, Math.PI * 2);
      ctx.stroke();

      // Label circle radius in shift (pm)
      const shiftPm = (2 * CONSTANTS.lambda_c * 1e12 * rFrac).toFixed(1);
      ctx.fillStyle = '#475569';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${shiftPm} pm`, cx, cy - maxRadius * rFrac - 2);
    }

    // Radial angle lines (0, 45, 90, 135, 180)
    const angles = [0, 45, 90, 135, 180, 225, 270, 315];
    angles.forEach((ang) => {
      const rad = (ang * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(rad) * maxRadius, cy + Math.sin(rad) * maxRadius);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      const labelDist = maxRadius + 12;
      ctx.fillText(`${ang}°`, cx + Math.cos(rad) * labelDist, cy + Math.sin(rad) * labelDist + 3);
    });

    // Draw theoretical Compton Shift curve: Delta lambda = lambda_c * (1 - cos(phi))
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    const maxShiftM = 2 * CONSTANTS.lambda_c;

    for (let phi = 0; phi <= 360; phi += 2) {
      const phiRad = (phi * Math.PI) / 180;
      const shift = CONSTANTS.lambda_c * (1 - Math.cos(phiRad));
      const r = (shift / maxShiftM) * maxRadius;
      const x = cx + Math.cos(phiRad) * r;
      const y = cy + Math.sin(phiRad) * r;

      if (phi === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Draw active scattering angle vector & point
    const activePhiRad = (scatteringAngleDeg * Math.PI) / 180;
    const activeShift = CONSTANTS.lambda_c * (1 - Math.cos(activePhiRad));
    const activeR = (activeShift / maxShiftM) * maxRadius;
    const px = cx + Math.cos(activePhiRad) * activeR;
    const py = cy + Math.sin(activePhiRad) * activeR;

    // Vector line from origin to point
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Active marker dot
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Annotation
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = px > cx ? 'left' : 'right';
    ctx.fillText(
      `Δλ = ${(result.comptonShiftM * 1e12).toFixed(2)} pm`,
      px > cx ? px + 8 : px - 8,
      py - 8
    );
    ctx.restore();

    // Title / Axis annotation
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Polar Compton Shift: Δλ(ϕ) = λ_c(1 - cos ϕ)', cx, 16);
  }, [scatteringAngleDeg, result]);

  return (
    <div id="compton-module-container" className="space-y-4">
      {/* Top Split Deck: 3D Collision Scene & Polar Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Col: 3D Collision Simulator */}
        <div
          className={`lg:col-span-6 bg-[#0D1117] rounded-xl border border-[#30363D] p-4 flex flex-col justify-between shadow-xl relative overflow-hidden ${
            is3DFullscreen ? 'fixed inset-4 z-50 bg-[#0A0C10]' : ''
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#2D333B] pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Orbit className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wide font-mono flex items-center gap-2">
                  3D Relativistic Collision
                </h3>
                <p className="text-[11px] text-[#8B949E]">
                  Incident X-Ray Photon collides elastically with stationary electron
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono">
              <button
                onClick={() => setShowVectors(!showVectors)}
                className={`text-[10px] px-2.5 py-1 rounded font-medium border transition-colors ${
                  showVectors
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 font-bold'
                    : 'bg-[#161B22] text-[#8B949E] border-[#30363D] hover:bg-[#21262D]'
                }`}
              >
                {showVectors ? 'VECTORS: ON' : 'VECTORS: OFF'}
              </button>
              <button
                onClick={() => setIs3DFullscreen(!is3DFullscreen)}
                className="p-1.5 rounded-md bg-[#21262D] hover:bg-[#30363D] text-[#E0E0E0] border border-[#30363D] transition-colors"
              >
                {is3DFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Three.js Container */}
          <div
            ref={threeContainerRef}
            className="w-full h-80 rounded-lg overflow-hidden relative cursor-grab active:cursor-grabbing bg-[#010409] border border-[#30363D]"
          >
            {/* Live Angle & Shift Overlay Badge */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
              <span className="px-2 py-0.5 bg-black/70 border border-white/10 rounded text-[9px] font-mono text-purple-300">
                3D_SIMULATION::ELASTIC_COLLISION
              </span>
              <div className="px-2.5 py-1 rounded bg-black/60 border border-white/10 text-[10px] font-mono flex items-center gap-2 text-[#E0E0E0]">
                <span>ϕ: <strong className="text-orange-400">{scatteringAngleDeg}°</strong></span>
                <span className="text-[#484F58]">|</span>
                <span>θ: <strong className="text-green-400">{result.electronRecoilAngleDeg.toFixed(1)}°</strong></span>
                <span className="text-[#484F58]">|</span>
                <span>Δλ: <strong className="text-blue-400">{result.comptonShiftAngstrom.toFixed(4)} Å</strong></span>
              </div>
            </div>

            {/* Legend Vector Guide */}
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-black/70 border border-white/10 text-[10px] font-mono text-[#8B949E] flex items-center gap-3 z-10">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block" />
                γ (p₁)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />
                γ' (p₂)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                e⁻ (p_e)
              </span>
            </div>
          </div>

          {/* Quick Scattering Angle Presets */}
          <div className="mt-3 pt-2 border-t border-[#2D333B] flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <span className="text-[#8B949E] text-[10px] uppercase font-bold tracking-wider">Presets:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '0° (No shift)', val: 0 },
                { label: '45°', val: 45 },
                { label: '90° (Δλ = λ_c)', val: 90 },
                { label: '135°', val: 135 },
                { label: '180° (Max 2λ_c)', val: 180 },
              ].map((p) => (
                <button
                  key={p.val}
                  onClick={() => setScatteringAngleDeg(p.val)}
                  className={`px-2 py-1 rounded text-[10px] transition-colors border ${
                    scatteringAngleDeg === p.val
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 font-bold'
                      : 'bg-[#161B22] text-[#8B949E] border-[#30363D] hover:bg-[#21262D] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Polar Scattering Diagram */}
        <div className="lg:col-span-6 bg-[#0D1117] rounded-xl border border-[#30363D] p-4 flex flex-col justify-between shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#2D333B] pb-2.5 mb-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 font-mono block">
                Polar Compton Shift Distribution: Δλ(ϕ)
              </span>
              <span className="text-[10px] text-[#8B949E]">
                Shift magnitude vs scattering angle in polar coordinates
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-[10px] font-mono text-blue-400">
              POLAR_COORD
            </span>
          </div>

          {/* Polar Canvas */}
          <div className="w-full h-80 bg-[#010409] rounded-lg p-1 border border-[#30363D] relative">
            <canvas ref={polarCanvasRef} className="w-full h-full block" />
          </div>

          {/* Quick info */}
          <div className="mt-3 pt-2 border-t border-[#2D333B] flex items-center justify-between text-[11px] font-mono text-[#8B949E]">
            <span>λ_c = 0.02426 Å (2.426 pm)</span>
            <span className="text-blue-300 font-bold">
              FRACTIONAL LOSS: {result.fractionalEnergyLossPercent.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Sliders & Full Kinematic Calculator */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-4 shadow-lg space-y-4">
        <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wide flex items-center gap-2 border-b border-[#2D333B] pb-2.5 font-mono">
          <Sliders className="w-3.5 h-3.5" />
          Compton Scattering Experimental Parameters
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Incident Wavelength Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Incident X-Ray (λ₁)</span>
              <span className="font-bold text-purple-400">
                {incidentWavelengthAngstrom.toFixed(3)} Å ({(incidentWavelengthAngstrom * 100).toFixed(1)} pm)
              </span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.50}
              step={0.005}
              value={incidentWavelengthAngstrom}
              onChange={(e) => setIncidentWavelengthAngstrom(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-purple-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500"
                style={{ width: `${((incidentWavelengthAngstrom - 0.01) / 0.49) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>0.01 Å (Hard X-Ray / Gamma)</span>
              <span>0.25 Å</span>
              <span>0.50 Å (Soft X-Ray)</span>
            </div>
          </div>

          {/* Scattering Angle Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Photon Scattering Angle (ϕ)</span>
              <span className="font-bold text-orange-400">{scatteringAngleDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={1}
              value={scatteringAngleDeg}
              onChange={(e) => setScatteringAngleDeg(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-orange-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-500"
                style={{ width: `${(scatteringAngleDeg / 180) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>0° (Forward)</span>
              <span>90° (Right Angle)</span>
              <span>180° (Backscatter)</span>
            </div>
          </div>
        </div>

        {/* Calculated Relativistic Results 6-Card Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Shift (Δλ)</div>
            <div className="font-mono text-sm font-bold text-blue-300">
              {result.comptonShiftAngstrom.toFixed(4)} Å
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              {(result.comptonShiftM * 1e12).toFixed(3)} pm
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Scattered λ'</div>
            <div className="font-mono text-sm font-bold text-orange-300">
              {result.scatteredWavelengthAngstrom.toFixed(4)} Å
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              Shifted λ' &gt; λ₁
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Incident E₁</div>
            <div className="font-mono text-sm font-bold text-purple-300">
              {result.incidentEnergyKeV.toFixed(2)} keV
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              {(result.incidentFreqHz / 1e18).toFixed(2)}×10¹⁸ Hz
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Scattered E₂</div>
            <div className="font-mono text-sm font-bold text-yellow-300">
              {result.scatteredEnergyKeV.toFixed(2)} keV
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              E₂ &lt; E₁
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Recoil K_e</div>
            <div className="font-mono text-sm font-bold text-green-300">
              {result.electronKineticEnergyKeV.toFixed(2)} keV
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              {(result.electronVelocityFracC * 100).toFixed(1)}% c
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Recoil Angle (θ)</div>
            <div className="font-mono text-sm font-bold text-green-400">
              {result.electronRecoilAngleDeg.toFixed(1)}°
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              Rel. to +X axis
            </div>
          </div>
        </div>
      </div>

      {/* Complete Step-by-Step Relativistic Derivation Panel */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#2D333B] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wide font-mono">
                Relativistic Derivation of the Compton Shift Formula
              </h3>
              <p className="text-[11px] text-[#8B949E]">
                4-momentum conservation and eliminating the recoil electron angle θ
              </p>
            </div>
          </div>
        </div>

        {/* Complete Step Breakdown */}
        <div className="space-y-3 font-mono text-xs">
          {/* Step 1: Relativistic Energy Conservation */}
          <div className="p-3.5 rounded-lg bg-[#161B22] border border-[#30363D] space-y-2">
            <h5 className="font-bold text-[11px] text-blue-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center text-[10px]">
                1
              </span>
              Conservation of Relativistic Energy
            </h5>
            <p className="text-[11px] text-[#8B949E] font-sans">
              Total energy before collision equals total energy after collision. Let <MathView math="m_0" /> be rest mass and <MathView math="m" /> be relativistic mass:
            </p>
            <MathView
              block
              math="E_{\text{initial}} = E_{\text{final}} \implies h\nu + m_0 c^2 = h\nu' + mc^2"
            />
            <MathView
              block
              math="mc^2 = h(\nu - \nu') + m_0 c^2 \quad \text{--- [Eq. 1]}"
            />
          </div>

          {/* Step 2: Conservation of Momentum along X and Y axes */}
          <div className="p-3.5 rounded-lg bg-[#161B22] border border-[#30363D] space-y-2">
            <h5 className="font-bold text-[11px] text-blue-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center text-[10px]">
                2
              </span>
              Conservation of Momentum along X and Y Axes
            </h5>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="p-2.5 rounded bg-black/30 border border-white/5">
                <span className="text-[10px] font-bold text-[#E0E0E0] block mb-1">
                  X-Axis (Incident Direction):
                </span>
                <MathView
                  block
                  math="mvc\cos\theta = h(\nu - \nu'\cos\phi) \quad \text{--- [Eq. 2]}"
                />
              </div>

              <div className="p-2.5 rounded bg-black/30 border border-white/5">
                <span className="text-[10px] font-bold text-[#E0E0E0] block mb-1">
                  Y-Axis (Transverse Direction):
                </span>
                <MathView
                  block
                  math="mvc\sin\theta = h\nu'\sin\phi \quad \text{--- [Eq. 3]}"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Eliminating Electron Recoil Angle theta */}
          <div className="p-3.5 rounded-lg bg-[#161B22] border border-[#30363D] space-y-2">
            <h5 className="font-bold text-[11px] text-blue-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center text-[10px]">
                3
              </span>
              Squaring & Adding Momentum Equations to Eliminate θ
            </h5>
            <MathView
              block
              math="m^2 v^2 c^2 = h^2(\nu^2 + \nu'^2 - 2\nu\nu'\cos\phi) \quad \text{--- [Eq. 4]}"
            />
          </div>

          {/* Step 4 & 5: Invariance & Final Result */}
          <div className="p-3.5 rounded-lg bg-[#161B22] border-l-2 border-green-500 space-y-2">
            <h5 className="font-bold text-[11px] text-green-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-green-500/20 text-green-300 flex items-center justify-center text-[10px]">
                4
              </span>
              Relativistic Invariance: <MathView math="m^2 c^4 - m^2 v^2 c^2 = m_0^2 c^4" />
            </h5>
            <MathView
              block
              math="\Delta\lambda = \lambda' - \lambda = \frac{h}{m_0 c}(1 - \cos\phi) = \lambda_c(1 - \cos\phi) \quad \blacksquare"
            />
            <p className="text-[11px] text-green-300 font-sans">
              ✓ <strong>Proof Complete:</strong> The wavelength shift <MathView math="\Delta\lambda" /> depends solely on scattering angle <MathView math="\phi" /> and the Compton wavelength <MathView math="\lambda_c = \frac{h}{m_0 c} \approx 0.02426\text{ \AA}" />.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
