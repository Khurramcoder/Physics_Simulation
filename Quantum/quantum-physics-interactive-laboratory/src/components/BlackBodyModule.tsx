import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  CONSTANTS,
  planckSpectralRadiancy,
  rayleighJeansSpectralRadiancy,
  wienSpectralRadiancy,
  getWienPeakWavelengthNm,
  getStefanBoltzmannTotalPower,
  kelvinToRGB,
} from '../utils/physics';
import { MathView } from './MathView';
import {
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
  Info,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Sliders,
  BookOpen,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export const BlackBodyModule: React.FC = () => {
  // States
  const [temperatureK, setTemperatureK] = useState<number>(5800);
  const [isRayTracingActive, setIsRayTracingActive] = useState<boolean>(true);
  const [showRayleighJeans, setShowRayleighJeans] = useState<boolean>(true);
  const [showWien, setShowWien] = useState<boolean>(true);
  const [showPlanck, setShowPlanck] = useState<boolean>(true);
  const [isLogScale, setIsLogScale] = useState<boolean>(false);
  const [maxDisplayWavelengthNm, setMaxDisplayWavelengthNm] = useState<number>(2500);
  const [probeWavelengthNm, setProbeWavelengthNm] = useState<number>(500);
  const [expandedProof, setExpandedProof] = useState<string>('planck-to-rj');
  const [is3DFullscreen, setIs3DFullscreen] = useState<boolean>(false);

  // Canvas Refs
  const threeContainerRef = useRef<HTMLDivElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js instances ref
  const threeSceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    sphereMesh: THREE.Mesh;
    innerGlowLight: THREE.PointLight;
    apertureGlow: THREE.Mesh;
    rayLines: THREE.Line[];
    animationFrameId: number;
    rayProgress: number;
  } | null>(null);

  // Derived values
  const peakWavelengthNm = getWienPeakWavelengthNm(temperatureK);
  const totalPower = getStefanBoltzmannTotalPower(temperatureK);
  const colorInfo = kelvinToRGB(temperatureK);

  // Probe values
  const probePlanck = planckSpectralRadiancy(probeWavelengthNm * 1e-9, temperatureK);
  const probeRJ = rayleighJeansSpectralRadiancy(probeWavelengthNm * 1e-9, temperatureK);
  const probeWien = wienSpectralRadiancy(probeWavelengthNm * 1e-9, temperatureK);

  // --- THREE.JS 3D Cavity Sphere Initialization ---
  useEffect(() => {
    if (!threeContainerRef.current) return;
    const container = threeContainerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 360;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(5, 3, 6);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(6, 10, 8);
    scene.add(dirLight);

    const innerGlowLight = new THREE.PointLight(
      new THREE.Color(colorInfo.hex),
      3.0,
      12
    );
    innerGlowLight.position.set(0, 0, 0);
    scene.add(innerGlowLight);

    // 3D Cavity Sphere with Cutaway
    // Ferry's Black Body Cavity representation
    const radius = 2.2;
    // Outer shell geometry
    const sphereGeo = new THREE.SphereGeometry(
      radius,
      48,
      32,
      0,
      Math.PI * 1.65, // Cutaway to see interior
      0,
      Math.PI
    );
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(sphereMesh);

    // Interior Lamp-black / Carbon Coated Surface
    const innerSphereGeo = new THREE.SphereGeometry(
      radius - 0.05,
      48,
      32,
      0,
      Math.PI * 1.65,
      0,
      Math.PI
    );
    const innerSphereMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorInfo.hex),
      emissive: new THREE.Color(colorInfo.hex),
      emissiveIntensity: 0.45,
      roughness: 0.9,
      metalness: 0.1,
      side: THREE.BackSide,
    });
    const innerSphereMesh = new THREE.Mesh(innerSphereGeo, innerSphereMat);
    sphereMesh.add(innerSphereMesh);

    // Aperture Ring (Entry hole)
    const apertureGeo = new THREE.TorusGeometry(0.35, 0.06, 16, 32);
    const apertureMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.2,
    });
    const apertureMesh = new THREE.Mesh(apertureGeo, apertureMat);
    apertureMesh.position.set(0, 0, radius);
    scene.add(apertureMesh);

    // Glow at the aperture opening
    const apertureGlowGeo = new THREE.CircleGeometry(0.32, 24);
    const apertureGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorInfo.hex),
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const apertureGlow = new THREE.Mesh(apertureGlowGeo, apertureGlowMat);
    apertureGlow.position.set(0, 0, radius + 0.01);
    scene.add(apertureGlow);

    // Pointed projection opposite aperture (Ferry's cavity conical projection to prevent direct reflection back)
    const coneGeo = new THREE.ConeGeometry(0.4, 0.8, 24);
    const coneMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9,
    });
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.set(0, 0, -radius + 0.35);
    coneMesh.rotation.x = Math.PI / 2;
    sphereMesh.add(coneMesh);

    // Internal Bouncing Ray Path (Multiple internal reflections & absorption)
    // Ray points defining bounce trajectory inside cavity
    const bouncePoints = [
      new THREE.Vector3(0, 0, radius + 2.5), // Outside laser source
      new THREE.Vector3(0, 0, radius),       // Aperture entry
      new THREE.Vector3(0.3, 0.4, -radius + 0.6), // 1st bounce (off conical tip)
      new THREE.Vector3(-1.4, 1.2, 0.2),    // 2nd bounce
      new THREE.Vector3(1.1, -1.3, -0.6),   // 3rd bounce
      new THREE.Vector3(-0.9, -1.0, 1.1),   // 4th bounce
      new THREE.Vector3(1.3, 0.8, 0.7),     // 5th bounce
      new THREE.Vector3(0.2, -1.5, -0.2),   // 6th bounce (absorbed)
    ];

    const rayLines: THREE.Line[] = [];
    const rayGroup = new THREE.Group();

    // Create line segments with decreasing opacity to represent energy absorption at each wall bounce
    for (let i = 0; i < bouncePoints.length - 1; i++) {
      const p1 = bouncePoints[i];
      const p2 = bouncePoints[i + 1];
      const lineGeo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      const initialOpacity = Math.max(0.08, Math.pow(0.68, i));
      const lineMat = new THREE.LineBasicMaterial({
        color: i === 0 ? 0x38bdf8 : new THREE.Color(colorInfo.hex),
        transparent: true,
        opacity: initialOpacity,
        linewidth: 2,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      rayLines.push(line);
      rayGroup.add(line);
    }
    scene.add(rayGroup);

    // Interactive Orbit / Drag rotation
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      sphereMesh.rotation.y += deltaX * 0.006;
      sphereMesh.rotation.x += deltaY * 0.006;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(3.5, Math.min(12, camera.position.z + e.deltaY * 0.005));
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Photon particle pulsing along the ray
    const photonGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const photonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const photonMesh = new THREE.Mesh(photonGeo, photonMat);
    scene.add(photonMesh);

    let rayProgress = 0;
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Gentle continuous rotation
      if (!isDragging) {
        sphereMesh.rotation.y += 0.002;
      }

      // Animate photon moving along bounces
      if (isRayTracingActive) {
        rayProgress = (rayProgress + 0.015) % (bouncePoints.length - 1);
        const segmentIndex = Math.floor(rayProgress);
        const t = rayProgress - segmentIndex;
        if (segmentIndex < bouncePoints.length - 1) {
          const pStart = bouncePoints[segmentIndex];
          const pEnd = bouncePoints[segmentIndex + 1];
          photonMesh.position.lerpVectors(pStart, pEnd, t);
          photonMesh.visible = true;
          // Scale down photon size as it gets absorbed
          const scale = Math.max(0.2, 1 - segmentIndex * 0.13);
          photonMesh.scale.set(scale, scale, scale);
        }
      } else {
        photonMesh.visible = false;
      }

      renderer.render(scene, camera);
    };

    animate();

    threeSceneRef.current = {
      scene,
      camera,
      renderer,
      sphereMesh,
      innerGlowLight,
      apertureGlow,
      rayLines,
      animationFrameId,
      rayProgress: 0,
    };

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 360;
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
      container.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, []);

  // Update 3D colors when temperature changes
  useEffect(() => {
    if (!threeSceneRef.current) return;
    const { innerGlowLight, apertureGlow, sphereMesh } = threeSceneRef.current;
    const color = new THREE.Color(colorInfo.hex);

    innerGlowLight.color = color;
    innerGlowLight.intensity = 1.5 + (temperatureK / 10000) * 3.5;

    (apertureGlow.material as THREE.MeshBasicMaterial).color = color;

    // Update inner sphere emissive color
    if (sphereMesh.children[0] instanceof THREE.Mesh) {
      const innerMat = sphereMesh.children[0].material as THREE.MeshStandardMaterial;
      innerMat.emissive = color;
      innerMat.color = color;
      innerMat.emissiveIntensity = 0.2 + (temperatureK / 10000) * 0.6;
    }
  }, [temperatureK, colorInfo]);

  // --- Dynamic 2D Spectral Curve Canvas Drawing ---
  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas sizing with DPR
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Margins
    const ml = 65;
    const mr = 25;
    const mt = 30;
    const mb = 45;
    const plotW = width - ml - mr;
    const plotH = height - mt - mb;

    // Clear background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Compute maximum Planck value for scaling
    const peakLambdaM = (CONSTANTS.b_wien / temperatureK);
    const maxPlanckVal = planckSpectralRadiancy(peakLambdaM, temperatureK);
    const yMax = maxPlanckVal * 1.35;

    // 1. Draw Visible Spectrum overlay band (380nm - 750nm)
    const xMinNm = 10;
    const xMaxNm = maxDisplayWavelengthNm;

    const getXCoord = (wlNm: number) => ml + ((wlNm - xMinNm) / (xMaxNm - xMinNm)) * plotW;
    const getYCoord = (val: number) => {
      if (isLogScale) {
        if (val <= 0) return mt + plotH;
        const minLog = Math.log10(maxPlanckVal * 1e-4);
        const maxLog = Math.log10(yMax * 2);
        const logVal = Math.log10(Math.max(val, maxPlanckVal * 1e-4));
        const norm = (logVal - minLog) / (maxLog - minLog);
        return mt + plotH - Math.max(0, Math.min(1, norm)) * plotH;
      } else {
        const norm = Math.min(val / yMax, 1.1);
        return mt + plotH - (val / yMax) * plotH;
      }
    };

    // Visible band rectangle
    const x380 = Math.max(ml, getXCoord(380));
    const x750 = Math.min(ml + plotW, getXCoord(750));
    if (x750 > ml && x380 < ml + plotW) {
      const visGrad = ctx.createLinearGradient(x380, 0, x750, 0);
      visGrad.addColorStop(0, 'rgba(139, 92, 246, 0.18)'); // Violet
      visGrad.addColorStop(0.2, 'rgba(59, 130, 246, 0.18)'); // Blue
      visGrad.addColorStop(0.4, 'rgba(34, 197, 94, 0.18)'); // Green
      visGrad.addColorStop(0.7, 'rgba(234, 179, 8, 0.18)'); // Yellow
      visGrad.addColorStop(1, 'rgba(239, 68, 68, 0.18)'); // Red

      ctx.fillStyle = visGrad;
      ctx.fillRect(x380, mt, x750 - x380, plotH);

      // Label "Visible Spectrum"
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Visible Spectrum (380 - 750 nm)', (x380 + x750) / 2, mt + 14);
    }

    // Grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    const numYGrid = 5;
    for (let i = 0; i <= numYGrid; i++) {
      const y = mt + (plotH / numYGrid) * i;
      ctx.beginPath();
      ctx.moveTo(ml, y);
      ctx.lineTo(ml + plotW, y);
      ctx.stroke();

      const val = yMax * (1 - i / numYGrid);
      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(val.toExponential(1), ml - 8, y + 3);
    }

    // Vertical grid lines
    const numXGrid = 6;
    for (let i = 0; i <= numXGrid; i++) {
      const wl = xMinNm + ((xMaxNm - xMinNm) / numXGrid) * i;
      const x = getXCoord(wl);
      ctx.beginPath();
      ctx.moveTo(x, mt);
      ctx.lineTo(x, mt + plotH);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(wl)} nm`, x, mt + plotH + 15);
    }

    // 2. Draw Rayleigh-Jeans Curve (Classical Law: UV Catastrophe!)
    if (showRayleighJeans) {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#ef4444'; // Red for classical catastrophe
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);

      let firstPoint = true;
      const stepNm = (xMaxNm - xMinNm) / 200;
      for (let wlNm = xMinNm + stepNm; wlNm <= xMaxNm; wlNm += stepNm) {
        const val = rayleighJeansSpectralRadiancy(wlNm * 1e-9, temperatureK);
        const x = getXCoord(wlNm);
        const y = getYCoord(val);

        if (firstPoint) {
          ctx.moveTo(x, Math.max(mt - 10, y));
          firstPoint = false;
        } else {
          ctx.lineTo(x, Math.max(mt - 10, Math.min(mt + plotH + 10, y)));
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Draw Wien's Law Curve (Matches at UV, fails at IR)
    if (showWien) {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#a855f7'; // Purple
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 2]);

      let firstPoint = true;
      const stepNm = (xMaxNm - xMinNm) / 200;
      for (let wlNm = xMinNm; wlNm <= xMaxNm; wlNm += stepNm) {
        const val = wienSpectralRadiancy(wlNm * 1e-9, temperatureK);
        const x = getXCoord(wlNm);
        const y = getYCoord(val);

        if (firstPoint) {
          ctx.moveTo(x, Math.max(mt - 10, y));
          firstPoint = false;
        } else {
          ctx.lineTo(x, Math.max(mt - 10, Math.min(mt + plotH + 10, y)));
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Draw Planck's Radiation Law Curve (Quantum Theory - exact fit)
    if (showPlanck) {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#38bdf8'; // Sky Blue
      ctx.lineWidth = 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 8;

      let firstPoint = true;
      const stepNm = (xMaxNm - xMinNm) / 250;
      for (let wlNm = xMinNm; wlNm <= xMaxNm; wlNm += stepNm) {
        const val = planckSpectralRadiancy(wlNm * 1e-9, temperatureK);
        const x = getXCoord(wlNm);
        const y = getYCoord(val);

        if (firstPoint) {
          ctx.moveTo(x, y);
          firstPoint = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 5. Draw Peak Indicator Line (Wien's Law Peak)
    const peakX = getXCoord(peakWavelengthNm);
    if (peakX >= ml && peakX <= ml + plotW) {
      const peakY = getYCoord(maxPlanckVal);

      ctx.save();
      ctx.strokeStyle = '#f59e0b'; // Amber
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(peakX, mt);
      ctx.lineTo(peakX, mt + plotH);
      ctx.stroke();

      // Peak dot
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(peakX, peakY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Peak annotation tag
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = peakX > ml + plotW - 80 ? 'right' : 'left';
      ctx.fillText(
        `λ_max = ${Math.round(peakWavelengthNm)} nm`,
        peakX > ml + plotW - 80 ? peakX - 8 : peakX + 8,
        peakY - 8
      );
      ctx.restore();
    }

    // 6. Draw Probe line if within range
    const probeX = getXCoord(probeWavelengthNm);
    if (probeX >= ml && probeX <= ml + plotW) {
      ctx.save();
      ctx.strokeStyle = '#10b981'; // Emerald
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(probeX, mt);
      ctx.lineTo(probeX, mt + plotH);
      ctx.stroke();

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(probeX, getYCoord(probePlanck), 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Axis Labels
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Wavelength λ (nm)', ml + plotW / 2, height - 8);

    ctx.save();
    ctx.translate(14, mt + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Spectral Radiancy R(λ) [W/(m²·m)]', 0, 0);
    ctx.restore();
  }, [
    temperatureK,
    showPlanck,
    showRayleighJeans,
    showWien,
    isLogScale,
    maxDisplayWavelengthNm,
    probeWavelengthNm,
    peakWavelengthNm,
  ]);

  return (
    <div id="blackbody-module-container" className="space-y-4">
      {/* Top Simulation & Chart Split Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Col: 3D Cavity Simulation */}
        <div
          className={`lg:col-span-6 bg-[#0D1117] rounded-xl border border-[#30363D] p-4 flex flex-col justify-between shadow-xl relative overflow-hidden ${
            is3DFullscreen ? 'fixed inset-4 z-50 bg-[#0A0C10]' : ''
          }`}
        >
          {/* Header & Controls */}
          <div className="flex items-center justify-between border-b border-[#2D333B] pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
                <Flame className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold uppercase text-blue-400 flex items-center gap-2 tracking-wide">
                  3D Ferry's Cavity Sphere
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full ring-2 ring-[#30363D]"
                    style={{ backgroundColor: colorInfo.hex }}
                    title={`Cavity glow color at ${temperatureK} K`}
                  />
                </h3>
                <p className="text-[11px] text-[#8B949E]">
                  Internal reflections simulate ideal black body absorption
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <button
                id="toggle-raytracing-btn"
                onClick={() => setIsRayTracingActive(!isRayTracingActive)}
                className={`text-[11px] px-2.5 py-1 rounded-md font-medium transition-colors border ${
                  isRayTracingActive
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                    : 'bg-[#21262D] text-[#8B949E] border-[#30363D]'
                }`}
              >
                {isRayTracingActive ? 'RAY_TRACE: ON' : 'RAY_TRACE: PAUSED'}
              </button>
              <button
                id="fullscreen-3d-btn"
                onClick={() => setIs3DFullscreen(!is3DFullscreen)}
                className="p-1.5 rounded-md bg-[#21262D] hover:bg-[#30363D] text-[#E0E0E0] border border-[#30363D] transition-colors"
                title={is3DFullscreen ? 'Exit Fullscreen' : 'Fullscreen 3D'}
              >
                {is3DFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Three.js Canvas Container */}
          <div
            ref={threeContainerRef}
            className="w-full h-80 rounded-lg overflow-hidden relative cursor-grab active:cursor-grabbing bg-[#010409] border border-[#30363D]"
          >
            {/* Top-Left Telemetry Tag */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
              <span className="px-2 py-1 bg-black/70 border border-white/10 rounded text-[10px] font-mono text-blue-300">
                3D_VIEWPORT::PLANCK_CAVITY
              </span>
              <div className="px-2 py-0.5 bg-black/60 border border-white/10 rounded text-[10px] font-mono text-orange-400">
                TEMP: {temperatureK} K | PEAK: {Math.round(peakWavelengthNm)} nm
              </div>
            </div>

            {/* Bottom-Right WebGL telemetry overlay */}
            <div className="absolute bottom-3 right-3 text-[10px] font-mono text-[#8B949E] bg-black/60 px-2 py-1 rounded border border-white/10 z-10">
              RENDER: WebGL_2.0 · FPS: 60.0
            </div>
          </div>

          {/* Preset Temperature Buttons */}
          <div className="mt-3 pt-2 border-t border-[#2D333B] flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <span className="text-[#8B949E] text-[10px] uppercase font-bold tracking-wider">Presets:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '1500K (MOLTEN)', val: 1500 },
                { label: '2800K (BULB)', val: 2800 },
                { label: '5778K (SUN)', val: 5778 },
                { label: '10000K (STAR)', val: 10000 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  onClick={() => setTemperatureK(preset.val)}
                  className={`px-2 py-1 rounded text-[10px] transition-colors border ${
                    temperatureK === preset.val
                      ? 'bg-orange-500/20 text-orange-300 border-orange-500/50 font-bold'
                      : 'bg-[#161B22] text-[#8B949E] border-[#30363D] hover:bg-[#21262D] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: 2D Spectral Radiancy Chart */}
        <div className="lg:col-span-6 bg-[#0D1117] rounded-xl border border-[#30363D] p-4 flex flex-col justify-between shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-center mb-2 border-b border-[#2D333B] pb-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 font-mono block">
                Spectral Radiancy R(&lambda;) vs &lambda;
              </span>
              <span className="text-[10px] text-[#8B949E]">
                Planck (Quantum) vs Rayleigh-Jeans (UV Catastrophe) vs Wien
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono">
              <button
                onClick={() => setIsLogScale(!isLogScale)}
                className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                  isLogScale
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 font-bold'
                    : 'bg-[#161B22] text-[#8B949E] border-[#30363D] hover:text-white'
                }`}
              >
                {isLogScale ? 'SCALE: LOG' : 'SCALE: LINEAR'}
              </button>
            </div>
          </div>

          {/* Chart Canvas */}
          <div className="w-full h-80 bg-[#010409] rounded-lg p-1 border border-[#30363D] relative">
            <canvas ref={chartCanvasRef} className="w-full h-full block" />
          </div>

          {/* Curve Toggle Checkboxes */}
          <div className="mt-3 pt-2 border-t border-[#2D333B] flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-1.5 cursor-pointer text-blue-400 text-[11px]">
                <input
                  type="checkbox"
                  checked={showPlanck}
                  onChange={(e) => setShowPlanck(e.target.checked)}
                  className="rounded bg-[#161B22] border-[#30363D] text-blue-500 focus:ring-0"
                />
                <span className="font-semibold">Planck (Exact)</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-red-400 text-[11px]">
                <input
                  type="checkbox"
                  checked={showRayleighJeans}
                  onChange={(e) => setShowRayleighJeans(e.target.checked)}
                  className="rounded bg-[#161B22] border-[#30363D] text-red-500 focus:ring-0"
                />
                <span className="font-semibold">Rayleigh-Jeans (UV Divergence)</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-yellow-400 text-[11px]">
                <input
                  type="checkbox"
                  checked={showWien}
                  onChange={(e) => setShowWien(e.target.checked)}
                  className="rounded bg-[#161B22] border-[#30363D] text-yellow-500 focus:ring-0"
                />
                <span className="font-semibold">Wien (Short λ)</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Real-Time Physics Probe Card */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-4 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-[#2D333B] pb-2.5">
          <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wide flex items-center gap-2 font-mono">
            <Sliders className="w-3.5 h-3.5" />
            Physics Parameters & Calculation Probe
          </h4>
          <span className="text-[11px] text-[#8B949E] font-mono">
            Stefan-Boltzmann Total Power:{' '}
            <span className="text-orange-400 font-bold">
              {(totalPower / 1e6).toFixed(2)} MW/m²
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Temperature Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Temperature (T)</span>
              <span className="text-orange-400 font-bold">{temperatureK} K</span>
            </div>
            <input
              type="range"
              min={1000}
              max={10000}
              step={50}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-orange-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-500"
                style={{ width: `${((temperatureK - 1000) / 9000) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>1000 K (IR)</span>
              <span>5800 K (Sun)</span>
              <span>10000 K (Rigel)</span>
            </div>
          </div>

          {/* Display Range Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Wavelength Window (λ_max)</span>
              <span className="text-blue-400 font-bold">{maxDisplayWavelengthNm} nm</span>
            </div>
            <input
              type="range"
              min={800}
              max={5000}
              step={100}
              value={maxDisplayWavelengthNm}
              onChange={(e) => setMaxDisplayWavelengthNm(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-blue-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${((maxDisplayWavelengthNm - 800) / 4200) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>800 nm (NIR)</span>
              <span>2500 nm (IR)</span>
              <span>5000 nm (Far IR)</span>
            </div>
          </div>

          {/* Wavelength Probe Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Wavelength Probe (λ)</span>
              <span className="text-green-400 font-bold">{probeWavelengthNm} nm</span>
            </div>
            <input
              type="range"
              min={50}
              max={maxDisplayWavelengthNm}
              step={25}
              value={probeWavelengthNm}
              onChange={(e) => setProbeWavelengthNm(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-green-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500"
                style={{ width: `${(probeWavelengthNm / maxDisplayWavelengthNm) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>50 nm (UV)</span>
              <span>500 nm (Visible)</span>
              <span>{maxDisplayWavelengthNm} nm</span>
            </div>
          </div>
        </div>

        {/* Live Comparison Data Grid at Probed Wavelength */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[10px] font-mono text-blue-400 uppercase font-bold mb-1 flex items-center justify-between">
              <span>Planck Quantum Law</span>
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[9px]">EXACT</span>
            </div>
            <div className="font-mono text-sm font-bold text-[#E0E0E0]">
              {probePlanck.toExponential(3)}
              <span className="text-[10px] text-[#8B949E] font-normal ml-1">W/(m²·m)</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[10px] font-mono text-red-400 uppercase font-bold mb-1 flex items-center justify-between">
              <span>Rayleigh-Jeans Law</span>
              <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 text-[9px]">CLASSICAL</span>
            </div>
            <div className="font-mono text-sm font-bold text-[#E0E0E0]">
              {probeRJ.toExponential(3)}
              <span className="text-[10px] text-[#8B949E] font-normal ml-1">W/(m²·m)</span>
            </div>
            <div className="text-[10px] font-mono text-red-400/80 mt-1">
              {probeWavelengthNm < 300
                ? '⚠️ Severe UV Catastrophe Divergence!'
                : 'Converges to Planck at long λ'}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[10px] font-mono text-yellow-400 uppercase font-bold mb-1 flex items-center justify-between">
              <span>Wien's Empirical Law</span>
              <span className="px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-300 text-[9px]">EMPIRICAL</span>
            </div>
            <div className="font-mono text-sm font-bold text-[#E0E0E0]">
              {probeWien.toExponential(3)}
              <span className="text-[10px] text-[#8B949E] font-normal ml-1">W/(m²·m)</span>
            </div>
            <div className="text-[10px] font-mono text-yellow-400/80 mt-1">
              {probeWavelengthNm > 1500 ? 'Fails at long wavelengths' : 'Matches Planck at short UV λ'}
            </div>
          </div>
        </div>

        {/* Calculated Constants Footer Box */}
        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-bold text-blue-400 uppercase font-mono">
              Calculated Constants & Empirical Values
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-[10px] text-[#8B949E]">
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-[8px] opacity-60 uppercase">h (Planck)</span>
              <span className="text-[#E0E0E0] font-bold">6.626 × 10⁻³⁴ J·s</span>
            </div>
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-[8px] opacity-60 uppercase">k_B (Boltzmann)</span>
              <span className="text-[#E0E0E0] font-bold">1.380 × 10⁻²³ J/K</span>
            </div>
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-[8px] opacity-60 uppercase">b (Wien Constant)</span>
              <span className="text-[#E0E0E0] font-bold">2.898 × 10⁻³ m·K</span>
            </div>
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-[8px] opacity-60 uppercase">σ (Stefan-Boltzmann)</span>
              <span className="text-[#E0E0E0] font-bold">5.670 × 10⁻⁸ W/m²K⁴</span>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Mathematical Derivations & Theoretical Proofs Panel */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#2D333B] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wide font-mono">
                Theory & Mathematical Proofs
              </h3>
              <p className="text-[11px] text-[#8B949E]">
                Analytical reduction of Planck Quantum Law to Classical Rayleigh-Jeans & Wien limits
              </p>
            </div>
          </div>
        </div>

        {/* Proof Accordions */}
        <div className="space-y-3">
          {/* Section 1: Complete Derivation of Planck to Rayleigh-Jeans */}
          <div className="border border-[#30363D] rounded-lg overflow-hidden bg-[#161B22]">
            <button
              onClick={() =>
                setExpandedProof(expandedProof === 'planck-to-rj' ? '' : 'planck-to-rj')
              }
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#21262D] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="font-mono text-xs font-bold text-[#E0E0E0] uppercase">
                  Proof 1: Reduction of Planck's Law to Rayleigh-Jeans Law at Long Wavelengths (λ → ∞)
                </span>
              </div>
              {expandedProof === 'planck-to-rj' ? (
                <ChevronUp className="w-4 h-4 text-[#8B949E]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#8B949E]" />
              )}
            </button>

            {expandedProof === 'planck-to-rj' && (
              <div className="p-4 border-t border-[#30363D] space-y-3 text-xs text-[#8B949E]">
                <p className="leading-relaxed">
                  According to <strong className="text-white">Max Planck's Quantum Theory</strong> (1900), the energy of atomic resonators in the cavity walls is quantized in discrete packets <MathView math="E = n h \nu" />. The spectral radiancy is:
                </p>

                <div className="p-3 bg-black/40 rounded border border-white/5">
                  <MathView
                    block
                    math="R(\lambda) = \frac{2\pi c^2 h}{\lambda^5} \frac{1}{e^{\frac{hc}{\lambda k_B T}} - 1}"
                  />
                </div>

                <div className="p-3 rounded bg-black/30 border-l-2 border-blue-500 space-y-1.5">
                  <h5 className="font-bold text-[10px] font-mono text-blue-400 uppercase tracking-wider">
                    Step 1: Long-Wavelength Limit Condition
                  </h5>
                  <p className="text-xs text-[#8B949E]">
                    For long wavelengths (<MathView math="\lambda \gg \frac{hc}{k_B T}" />) or high temperatures (<MathView math="T \to \infty" />), the exponent variable <MathView math="x = \frac{hc}{\lambda k_B T}" /> becomes very small (<MathView math="x \ll 1" />).
                  </p>
                </div>

                <div className="p-3 rounded bg-black/30 border-l-2 border-blue-500 space-y-1.5">
                  <h5 className="font-bold text-[10px] font-mono text-blue-400 uppercase tracking-wider">
                    Step 2: Taylor Series Expansion of the Exponential Term
                  </h5>
                  <p className="text-xs text-[#8B949E]">
                    Expanding <MathView math="e^x" /> in a Maclaurin/Taylor series:
                  </p>
                  <MathView
                    block
                    math="e^x = 1 + x + \frac{x^2}{2!} + \dots \approx 1 + x \quad (\text{for } x \ll 1)"
                  />
                  <p className="text-xs text-[#8B949E]">
                    Substituting <MathView math="x = \frac{hc}{\lambda k_B T}" />:
                  </p>
                  <MathView
                    block
                    math="e^{\frac{hc}{\lambda k_B T}} - 1 \approx \left(1 + \frac{hc}{\lambda k_B T}\right) - 1 = \frac{hc}{\lambda k_B T}"
                  />
                </div>

                <div className="p-3 rounded bg-black/30 border-l-2 border-green-500 space-y-1.5">
                  <h5 className="font-bold text-[10px] font-mono text-green-400 uppercase tracking-wider">
                    Step 3: Algebraic Substitution & Cancellation
                  </h5>
                  <MathView
                    block
                    math="R(\lambda) = \frac{2\pi c^2 h}{\lambda^5} \cdot \frac{1}{\left(\frac{hc}{\lambda k_B T}\right)} = \frac{2\pi c k_B T}{\lambda^4} \equiv R_{\text{RJ}}(\lambda) \quad \blacksquare"
                  />
                  <p className="text-xs text-green-400 font-medium">
                    ✓ Conclusion: Planck's formula reduces identically to Rayleigh-Jeans formula at long λ, demonstrating correspondence principle compliance while resolving the UV Catastrophe at short λ.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Derivation of Wien's Displacement Law */}
          <div className="border border-[#30363D] rounded-lg overflow-hidden bg-[#161B22]">
            <button
              onClick={() =>
                setExpandedProof(expandedProof === 'wien-disp' ? '' : 'wien-disp')
              }
              className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#21262D] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-orange-400" />
                <span className="font-mono text-xs font-bold text-[#E0E0E0] uppercase">
                  Proof 2: Derivation of Wien's Displacement Law (λ_max · T = b)
                </span>
              </div>
              {expandedProof === 'wien-disp' ? (
                <ChevronUp className="w-4 h-4 text-[#8B949E]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#8B949E]" />
              )}
            </button>

            {expandedProof === 'wien-disp' && (
              <div className="p-4 border-t border-[#30363D] space-y-3 text-xs text-[#8B949E]">
                <p className="leading-relaxed">
                  To find the peak wavelength <MathView math="\lambda_{\max}" /> at which spectral radiancy is maximized, differentiate <MathView math="R(\lambda)" /> with respect to <MathView math="\lambda" /> and equate to zero:
                </p>

                <div className="p-3 bg-black/40 rounded border border-white/5">
                  <MathView
                    block
                    math="\left.\frac{dR(\lambda)}{d\lambda}\right|_{\lambda = \lambda_{\max}} = 0 \implies \frac{x e^x}{e^x - 1} = 5 \quad \text{where } x = \frac{hc}{\lambda k_B T}"
                  />
                </div>

                <div className="p-3 rounded bg-black/30 border-l-2 border-orange-500 space-y-1.5">
                  <h5 className="font-bold text-[10px] font-mono text-orange-400 uppercase tracking-wider">
                    Numerical Root & Formulation
                  </h5>
                  <p className="text-xs text-[#8B949E]">
                    The transcendental equation yields numerical root <MathView math="x \approx 4.9651" />, giving:
                  </p>
                  <MathView
                    block
                    math="\lambda_{\max} T = \frac{hc}{4.9651 k_B} \approx 2.898 \times 10^{-3} \text{ m}\cdot\text{K} = b \quad \blacksquare"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
