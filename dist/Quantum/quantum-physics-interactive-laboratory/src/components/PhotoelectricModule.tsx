import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  CONSTANTS,
  METALS,
  calculatePhotoelectric,
  wavelengthToRGB,
} from '../utils/physics';
import { MathView } from './MathView';
import {
  Zap,
  Activity,
  Sliders,
  BookOpen,
  Info,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Gauge,
} from 'lucide-react';

export const PhotoelectricModule: React.FC = () => {
  // States
  const [selectedMetalId, setSelectedMetalId] = useState<string>('na'); // Sodium
  const [wavelengthNm, setWavelengthNm] = useState<number>(380); // 380 nm
  const [intensityPercent, setIntensityPercent] = useState<number>(75); // 75%
  const [appliedVoltageV, setAppliedVoltageV] = useState<number>(2.0); // +2V
  const [activeGraphTab, setActiveGraphTab] = useState<'iv' | 'v0freq'>('iv');
  const [is3DFullscreen, setIs3DFullscreen] = useState<boolean>(false);
  const [expandedProof, setExpandedProof] = useState<string>('einstein-eq');

  // Find selected metal
  const currentMetal = METALS.find((m) => m.id === selectedMetalId) || METALS[2];

  // Physics calculation
  const result = calculatePhotoelectric(
    wavelengthNm,
    intensityPercent,
    appliedVoltageV,
    currentMetal
  );

  // Canvas Refs
  const threeContainerRef = useRef<HTMLDivElement>(null);
  const graphCanvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js instances ref
  const threeSceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    lightBeam: THREE.Mesh;
    cathodeMesh: THREE.Mesh;
    anodeMesh: THREE.Mesh;
    needleMesh: THREE.Mesh;
    electrons: {
      mesh: THREE.Mesh;
      pos: THREE.Vector3;
      vel: THREE.Vector3;
      active: boolean;
      life: number;
    }[];
    animationFrameId: number;
  } | null>(null);

  // --- THREE.JS 3D Vacuum Tube & Galvanometer Initialization ---
  useEffect(() => {
    if (!threeContainerRef.current) return;
    const container = threeContainerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3.5, 7.5);
    camera.lookAt(0, 0.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 0.9);
    mainLight.position.set(4, 8, 6);
    scene.add(mainLight);

    // 1. Glass Vacuum Tube (Envelope)
    const tubeRadius = 1.3;
    const tubeLength = 4.2;
    const glassGeo = new THREE.CylinderGeometry(tubeRadius, tubeRadius, tubeLength, 32, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transmission: 0.88,
      opacity: 0.35,
      transparent: true,
      roughness: 0.05,
      ior: 1.5,
      side: THREE.DoubleSide,
    });
    const tubeMesh = new THREE.Mesh(glassGeo, glassMat);
    tubeMesh.rotation.z = Math.PI / 2;
    scene.add(tubeMesh);

    // Tube End Caps
    const capGeo = new THREE.SphereGeometry(tubeRadius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const capMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transmission: 0.85,
      opacity: 0.4,
      transparent: true,
      roughness: 0.1,
    });
    const capLeft = new THREE.Mesh(capGeo, capMat);
    capLeft.rotation.z = -Math.PI / 2;
    capLeft.position.set(-tubeLength / 2, 0, 0);
    scene.add(capLeft);

    const capRight = new THREE.Mesh(capGeo, capMat);
    capRight.rotation.z = Math.PI / 2;
    capRight.position.set(tubeLength / 2, 0, 0);
    scene.add(capRight);

    // 2. Cathode Plate (Emitter, C) on the Left
    const plateRadius = 0.85;
    const plateThickness = 0.08;
    const cathodeGeo = new THREE.CylinderGeometry(plateRadius, plateRadius, plateThickness, 32);
    const cathodeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(currentMetal.color),
      metalness: 0.85,
      roughness: 0.25,
    });
    const cathodeMesh = new THREE.Mesh(cathodeGeo, cathodeMat);
    cathodeMesh.rotation.z = Math.PI / 2;
    cathodeMesh.position.set(-1.4, 0, 0);
    scene.add(cathodeMesh);

    // 3. Anode Plate (Collector, A) on the Right (with aperture/mesh)
    const anodeGeo = new THREE.CylinderGeometry(plateRadius, plateRadius, plateThickness, 32);
    const anodeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.2,
      wireframe: false,
    });
    const anodeMesh = new THREE.Mesh(anodeGeo, anodeMat);
    anodeMesh.rotation.z = Math.PI / 2;
    anodeMesh.position.set(1.4, 0, 0);
    scene.add(anodeMesh);

    // Plate labels (3D small indicators)
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 });
    const wireLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2), wireMat);
    wireLeft.position.set(-1.4, -0.9, 0);
    scene.add(wireLeft);

    const wireRight = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2), wireMat);
    wireRight.position.set(1.4, -0.9, 0);
    scene.add(wireRight);

    // 4. Incident Photon Light Beam (Cone from angled flashlight)
    const beamColorStr = wavelengthToRGB(wavelengthNm);
    const beamGeo = new THREE.ConeGeometry(0.7, 3.2, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(beamColorStr),
      transparent: true,
      opacity: (intensityPercent / 100) * 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lightBeam = new THREE.Mesh(beamGeo, beamMat);
    lightBeam.position.set(-2.5, 2.2, 1.2);
    lightBeam.lookAt(cathodeMesh.position);
    lightBeam.rotateX(Math.PI / 2);
    scene.add(lightBeam);

    // Light source emitter cylinder (Flashlight head)
    const lampGeo = new THREE.CylinderGeometry(0.25, 0.35, 0.6, 24);
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });
    const lampMesh = new THREE.Mesh(lampGeo, lampMat);
    lampMesh.position.set(-2.8, 2.5, 1.4);
    lampMesh.lookAt(cathodeMesh.position);
    lampMesh.rotateX(Math.PI / 2);
    scene.add(lampMesh);

    // 5. Galvanometer Meter Base & Needle (Bottom Center)
    const meterBaseGeo = new THREE.BoxGeometry(1.6, 0.9, 0.3);
    const meterBaseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const meterBase = new THREE.Mesh(meterBaseGeo, meterBaseMat);
    meterBase.position.set(0, -1.8, 0);
    scene.add(meterBase);

    // Meter Dial Face
    const dialFaceGeo = new THREE.PlaneGeometry(1.4, 0.7);
    const dialFaceMat = new THREE.MeshBasicMaterial({ color: 0x020617 });
    const dialFace = new THREE.Mesh(dialFaceGeo, dialFaceMat);
    dialFace.position.set(0, -1.8, 0.16);
    scene.add(dialFace);

    // Galvanometer Needle
    const needleGeo = new THREE.BoxGeometry(0.04, 0.55, 0.02);
    const needleMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const needleMesh = new THREE.Mesh(needleGeo, needleMat);
    needleMesh.position.set(0, -1.9, 0.18);
    needleMesh.geometry.translate(0, 0.25, 0); // Pivot at bottom
    scene.add(needleMesh);

    // Connecting Circuit Wires
    const circuitPoints = [
      new THREE.Vector3(-1.4, -1.5, 0),
      new THREE.Vector3(-1.0, -1.8, 0),
      new THREE.Vector3(-0.8, -1.8, 0),
    ];
    const circuitLineGeo1 = new THREE.BufferGeometry().setFromPoints(circuitPoints);
    const circuitLine1 = new THREE.Line(circuitLineGeo1, new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 }));
    scene.add(circuitLine1);

    const circuitPoints2 = [
      new THREE.Vector3(0.8, -1.8, 0),
      new THREE.Vector3(1.0, -1.8, 0),
      new THREE.Vector3(1.4, -1.5, 0),
    ];
    const circuitLineGeo2 = new THREE.BufferGeometry().setFromPoints(circuitPoints2);
    const circuitLine2 = new THREE.Line(circuitLineGeo2, new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 }));
    scene.add(circuitLine2);

    // 6. Photoelectron Particle Pool
    const electronGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const electronMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
    });

    const maxElectrons = 60;
    const electrons: {
      mesh: THREE.Mesh;
      pos: THREE.Vector3;
      vel: THREE.Vector3;
      active: boolean;
      life: number;
    }[] = [];

    for (let i = 0; i < maxElectrons; i++) {
      const mesh = new THREE.Mesh(electronGeo, electronMat.clone());
      mesh.visible = false;
      scene.add(mesh);
      electrons.push({
        mesh,
        pos: new THREE.Vector3(-1.38, 0, 0),
        vel: new THREE.Vector3(0, 0, 0),
        active: false,
        life: 0,
      });
    }

    // Interactive Drag Controls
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
      scene.rotation.y += dx * 0.005;
      scene.rotation.x = Math.max(-0.4, Math.min(0.6, scene.rotation.x + dy * 0.005));
      prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation Loop
    let spawnTimer = 0;
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Current calculations from ref
      const isEmitted = result.isEmitted;
      const intensity = intensityPercent;
      const voltage = appliedVoltageV;
      const v0 = result.stoppingPotentialV;
      const maxV = result.maxVelocityMPerS;

      // Galvanometer needle deflection based on current
      const currentRatio = Math.min(1, result.currentUA / 50);
      needleMesh.rotation.z = -currentRatio * (Math.PI / 3);

      // Electron Spawn Rate based on intensity and emission status
      spawnTimer++;
      const spawnInterval = Math.max(2, Math.floor(120 / Math.max(1, intensity)));
      if (isEmitted && intensity > 5 && spawnTimer % spawnInterval === 0) {
        // Find inactive electron
        const e = electrons.find((el) => !el.active);
        if (e) {
          e.active = true;
          e.life = 0;
          // Random point on cathode surface
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * (plateRadius - 0.15);
          e.pos.set(-1.38, Math.sin(angle) * r, Math.cos(angle) * r);
          e.mesh.position.copy(e.pos);
          e.mesh.visible = true;

          // Initial velocity along +X with realistic spread
          const speedFactor = 0.035 * Math.sqrt(Math.max(0.1, result.maxKineticEnergyEV / 3));
          const vx = speedFactor * (0.6 + Math.random() * 0.4);
          const vy = (Math.random() - 0.5) * 0.01;
          const vz = (Math.random() - 0.5) * 0.01;
          e.vel.set(vx, vy, vz);
        }
      }

      // Update active electrons physics motion
      // Electric field acceleration: a = (q * V) / (d * m) along X axis
      const electricAccX = (voltage / 2.8) * 0.0015;

      electrons.forEach((e) => {
        if (!e.active) return;
        e.life++;

        // Apply field acceleration
        e.vel.x += electricAccX;
        e.pos.add(e.vel);
        e.mesh.position.copy(e.pos);

        // Check if electron reached Anode (+1.4) or got repelled back to Cathode (<= -1.4) or out of bounds
        if (e.pos.x >= 1.4) {
          // Collected at Anode!
          e.active = false;
          e.mesh.visible = false;
        } else if (e.pos.x <= -1.45 && e.vel.x < 0) {
          // Turned back and struck Cathode
          e.active = false;
          e.mesh.visible = false;
        } else if (e.life > 300 || Math.abs(e.pos.y) > 1.2 || Math.abs(e.pos.z) > 1.2) {
          // Escaped / hit wall
          e.active = false;
          e.mesh.visible = false;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    threeSceneRef.current = {
      scene,
      camera,
      renderer,
      lightBeam,
      cathodeMesh,
      anodeMesh,
      needleMesh,
      electrons,
      animationFrameId,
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
      renderer.dispose();
    };
  }, []);

  // Update dynamic 3D materials on prop changes
  useEffect(() => {
    if (!threeSceneRef.current) return;
    const { lightBeam, cathodeMesh } = threeSceneRef.current;

    // Update light beam color & intensity
    const beamColorStr = wavelengthToRGB(wavelengthNm);
    (lightBeam.material as THREE.MeshBasicMaterial).color = new THREE.Color(beamColorStr);
    (lightBeam.material as THREE.MeshBasicMaterial).opacity = (intensityPercent / 100) * 0.45;

    // Update cathode metal material color
    (cathodeMesh.material as THREE.MeshStandardMaterial).color = new THREE.Color(currentMetal.color);
  }, [wavelengthNm, intensityPercent, currentMetal]);

  // --- Dynamic 2D Graphs (Chart Canvas Drawing) ---
  useEffect(() => {
    const canvas = graphCanvasRef.current;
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

    const ml = 60;
    const mr = 25;
    const mt = 30;
    const mb = 45;
    const plotW = width - ml - mr;
    const plotH = height - mt - mb;

    // Clear background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    if (activeGraphTab === 'iv') {
      // --- GRAPH 1: Photoelectric Current I vs Potential V ---
      const vMin = -5.0;
      const vMax = 8.0;
      const iMax = 60; // microamps

      const getX = (v: number) => ml + ((v - vMin) / (vMax - vMin)) * plotW;
      const getY = (i: number) => mt + plotH - (i / iMax) * plotH;

      // Draw Grid & Axes
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;

      // Vertical grid & zero axis
      for (let v = -4; v <= 8; v += 2) {
        const x = getX(v);
        ctx.beginPath();
        ctx.moveTo(x, mt);
        ctx.lineTo(x, mt + plotH);
        ctx.stroke();

        ctx.fillStyle = v === 0 ? '#94a3b8' : '#64748b';
        ctx.font = v === 0 ? 'bold 10px monospace' : '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${v} V`, x, mt + plotH + 15);
      }

      // Horizontal grid
      for (let i = 0; i <= 60; i += 15) {
        const y = getY(i);
        ctx.beginPath();
        ctx.moveTo(ml, y);
        ctx.lineTo(ml + plotW, y);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '9px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${i} µA`, ml - 8, y + 3);
      }

      // Draw V=0 line
      const x0 = getX(0);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0, mt);
      ctx.lineTo(x0, mt + plotH);
      ctx.stroke();

      const v0 = result.stoppingPotentialV;

      // Plot curves for 3 different intensities (I1 < I2 < I3)
      const intensities = [
        { label: 'Low (30%)', pct: 30, color: '#38bdf8', dash: [3, 3] },
        { label: 'Medium (60%)', pct: 60, color: '#818cf8', dash: [5, 4] },
        { label: `Current (${intensityPercent}%)`, pct: intensityPercent, color: '#10b981', dash: [] },
      ];

      intensities.forEach((it) => {
        ctx.save();
        ctx.strokeStyle = it.color;
        ctx.lineWidth = it.pct === intensityPercent ? 2.5 : 1.5;
        if (it.dash.length > 0) ctx.setLineDash(it.dash);
        ctx.beginPath();

        let first = true;
        for (let v = vMin; v <= vMax; v += 0.1) {
          const x = getX(v);
          let curr = 0;
          if (result.isEmitted) {
            const satI = (it.pct / 100) * 45;
            if (v >= 0) {
              curr = satI * (1 + 0.05 * Math.min(v, 4));
            } else if (v > -v0) {
              const ratio = (v + v0) / v0;
              curr = satI * Math.pow(Math.max(0, ratio), 1.5);
            }
          }
          const y = getY(curr);

          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();
      });

      // Highlight Stopping Potential -V0 on X-axis
      if (result.isEmitted && v0 > 0) {
        const xV0 = getX(-v0);
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(xV0, mt);
        ctx.lineTo(xV0, mt + plotH);
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(xV0, getY(0), 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`-V₀ = -${v0.toFixed(2)}V`, xV0, mt + 18);
        ctx.restore();
      }

      // Current Operating Point Marker
      const curX = getX(appliedVoltageV);
      const curY = getY(result.currentUA);
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(curX, curY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Axis Labels
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Applied Potential Difference V (Volts)', ml + plotW / 2, height - 8);

      ctx.save();
      ctx.translate(14, mt + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Photoelectric Current I (µA)', 0, 0);
      ctx.restore();
    } else {
      // --- GRAPH 2: Stopping Potential V0 vs Frequency ν ---
      const nuMin = 3e14; // 300 THz
      const nuMax = 20e14; // 2000 THz (UV)
      const v0Max = 5.0; // 5 Volts

      const getX = (nu: number) => ml + ((nu - nuMin) / (nuMax - nuMin)) * plotW;
      const getY = (v: number) => mt + plotH - (v / v0Max) * plotH;

      // Draw Grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;

      for (let nu = 4e14; nu <= 20e14; nu += 4e14) {
        const x = getX(nu);
        ctx.beginPath();
        ctx.moveTo(x, mt);
        ctx.lineTo(x, mt + plotH);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${(nu / 1e14).toFixed(0)}×10¹⁴`, x, mt + plotH + 15);
      }

      for (let v = 0; v <= 5; v += 1) {
        const y = getY(v);
        ctx.beginPath();
        ctx.moveTo(ml, y);
        ctx.lineTo(ml + plotW, y);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '9px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${v} V`, ml - 8, y + 3);
      }

      // Draw Linear Line: V0 = (h/e) * nu - (Phi/e)
      const nu0 = currentMetal.thresholdFreqHz;
      const xNu0 = getX(nu0);
      const xMax = getX(nuMax);
      const v0AtMax = Math.max(0, (CONSTANTS.h / CONSTANTS.e) * nuMax - currentMetal.workFunctionEV);
      const yMax = getY(v0AtMax);

      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xNu0, getY(0));
      ctx.lineTo(xMax, yMax);
      ctx.stroke();

      // Threshold frequency intercept point (nu0)
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(xNu0, getY(0), 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`ν₀ = ${(nu0 / 1e14).toFixed(2)}×10¹⁴ Hz`, xNu0, getY(0) - 12);

      // Current operating frequency marker
      const currentNu = CONSTANTS.c / (wavelengthNm * 1e-9);
      if (currentNu >= nuMin && currentNu <= nuMax) {
        const curX = getX(currentNu);
        const curY = getY(result.stoppingPotentialV);

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(curX, curY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `V₀ = ${result.stoppingPotentialV.toFixed(2)} V`,
          curX + 8,
          curY - 6
        );
      }

      // Slope annotation: Slope = h/e
      ctx.fillStyle = '#38bdf8';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Slope = h/e = 4.136×10⁻¹⁵ V·s', ml + 20, mt + 20);

      ctx.restore();

      // Axis Labels
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Photon Frequency ν (Hz)', ml + plotW / 2, height - 8);

      ctx.save();
      ctx.translate(14, mt + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Stopping Potential V₀ (Volts)', 0, 0);
      ctx.restore();
    }
  }, [
    activeGraphTab,
    wavelengthNm,
    intensityPercent,
    appliedVoltageV,
    currentMetal,
    result,
  ]);

  return (
    <div id="photoelectric-module-container" className="space-y-4">
      {/* Top Split Deck: 3D Tube & 2D Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Col: 3D Vacuum Tube Simulation */}
        <div
          className={`lg:col-span-6 bg-[#0D1117] rounded-xl border border-[#30363D] p-4 flex flex-col justify-between shadow-xl relative overflow-hidden ${
            is3DFullscreen ? 'fixed inset-4 z-50 bg-[#0A0C10]' : ''
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#2D333B] pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Zap className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wide flex items-center gap-2 font-mono">
                  3D Vacuum Phototube
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${
                      result.isEmitted
                        ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                        : 'bg-red-500/20 text-red-300 border border-red-500/30'
                    }`}
                  >
                    {result.isEmitted ? 'EMISSION: ACTIVE' : 'EMISSION: BLOCKED'}
                  </span>
                </h3>
                <p className="text-[11px] text-[#8B949E]">
                  Cathode target, anode collector, voltage gradient & galvanometer
                </p>
              </div>
            </div>
            <button
              onClick={() => setIs3DFullscreen(!is3DFullscreen)}
              className="p-1.5 rounded-md bg-[#21262D] hover:bg-[#30363D] text-[#E0E0E0] border border-[#30363D] transition-colors"
            >
              {is3DFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Three.js Canvas */}
          <div
            ref={threeContainerRef}
            className="w-full h-80 rounded-lg overflow-hidden relative cursor-grab active:cursor-grabbing bg-[#010409] border border-[#30363D]"
          >
            {/* Top-Left Telemetry Tag */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
              <span className="px-2 py-1 bg-black/70 border border-white/10 rounded text-[10px] font-mono text-blue-300">
                3D_VIEWPORT::VACUUM_TUBE
              </span>
              <div className="px-2 py-0.5 bg-black/60 border border-white/10 rounded text-[10px] font-mono text-[#E0E0E0] flex items-center gap-2">
                <span>E_photon: <strong className="text-blue-400">{result.photonEnergyEV.toFixed(2)} eV</strong></span>
                <span className="text-[#484F58]">|</span>
                <span>Φ: <strong className="text-orange-400">{result.workFunctionEV.toFixed(2)} eV</strong></span>
                <span className="text-[#484F58]">|</span>
                <span>K_max: <strong className="text-green-400">{result.maxKineticEnergyEV.toFixed(2)} eV</strong></span>
              </div>
            </div>

            {/* Current & Galvanometer overlay */}
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/70 border border-white/10 text-[10px] font-mono flex items-center gap-2 z-10">
              <Gauge className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[#8B949E]">Current (I):</span>
              <span className="font-bold text-green-300">{result.currentUA.toFixed(1)} µA</span>
            </div>

            <div className="absolute bottom-3 right-3 text-[10px] font-mono text-[#8B949E] bg-black/60 px-2 py-1 rounded border border-white/10 z-10">
              RENDER: WebGL_2.0 · FPS: 60.0
            </div>
          </div>

          {/* Metal Selector Chips */}
          <div className="mt-3 pt-2 border-t border-[#2D333B] flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <span className="text-[#8B949E] text-[10px] uppercase font-bold tracking-wider">Target Metal:</span>
            <div className="flex flex-wrap gap-1.5">
              {METALS.map((metal) => (
                <button
                  key={metal.id}
                  onClick={() => setSelectedMetalId(metal.id)}
                  className={`px-2 py-1 rounded text-[10px] font-medium transition-colors border ${
                    selectedMetalId === metal.id
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/50 font-bold'
                      : 'bg-[#161B22] text-[#8B949E] border-[#30363D] hover:bg-[#21262D] hover:text-white'
                  }`}
                >
                  {metal.name} ({metal.workFunctionEV} eV)
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Interactive Graphs */}
        <div className="lg:col-span-6 bg-[#0D1117] rounded-xl border border-[#30363D] p-4 flex flex-col justify-between shadow-xl">
          {/* Header & Graph Tabs */}
          <div className="flex items-center justify-between border-b border-[#2D333B] pb-2.5 mb-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 font-mono block">
                {activeGraphTab === 'iv'
                  ? 'Photocurrent I vs Potential V'
                  : 'Stopping Potential V₀ vs Frequency ν'}
              </span>
              <span className="text-[10px] text-[#8B949E]">
                {activeGraphTab === 'iv'
                  ? 'Saturation current & stopping potential V₀ invariance'
                  : 'Linear slope h/e yields Planck constant & ν₀'}
              </span>
            </div>

            <div className="flex items-center gap-1 bg-[#010409] p-1 rounded-lg border border-[#30363D] font-mono">
              <button
                onClick={() => setActiveGraphTab('iv')}
                className={`text-[10px] px-2.5 py-1 rounded transition-colors ${
                  activeGraphTab === 'iv'
                    ? 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30'
                    : 'text-[#8B949E] hover:text-[#E0E0E0]'
                }`}
              >
                I vs V Curves
              </button>
              <button
                onClick={() => setActiveGraphTab('v0freq')}
                className={`text-[10px] px-2.5 py-1 rounded transition-colors ${
                  activeGraphTab === 'v0freq'
                    ? 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30'
                    : 'text-[#8B949E] hover:text-[#E0E0E0]'
                }`}
              >
                V₀ vs Frequency
              </button>
            </div>
          </div>

          {/* Graph Canvas */}
          <div className="w-full h-80 bg-[#010409] rounded-lg p-1 border border-[#30363D] relative">
            <canvas ref={graphCanvasRef} className="w-full h-full block" />
          </div>

          {/* Info bar below graph */}
          <div className="mt-3 pt-2 border-t border-[#2D333B] flex items-center justify-between text-[11px] font-mono text-[#8B949E]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
              OPERATING POINT: <span className="text-[#E0E0E0] font-bold">{appliedVoltageV.toFixed(1)} V</span>
            </span>
            <span className="flex items-center gap-1.5">
              THRESHOLD λ₀: <span className="text-orange-400 font-bold">{result.thresholdWavelengthNm.toFixed(0)} nm</span>
            </span>
          </div>
        </div>
      </div>

      {/* Control Sliders & Real-Time Kinematics Card */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-4 shadow-lg space-y-4">
        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wide flex items-center gap-2 border-b border-[#2D333B] pb-2.5 font-mono">
          <Sliders className="w-3.5 h-3.5" />
          Experimental Parameter Controls
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Light Wavelength / Frequency Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Wavelength (λ)</span>
              <span className="text-blue-400 font-bold">{wavelengthNm} nm</span>
            </div>
            <input
              type="range"
              min={150}
              max={750}
              step={5}
              value={wavelengthNm}
              onChange={(e) => setWavelengthNm(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-blue-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${((wavelengthNm - 150) / 600) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>150 nm (UV)</span>
              <span>450 nm (Blue)</span>
              <span>750 nm (Red)</span>
            </div>
          </div>

          {/* Light Intensity Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Photon Flux Intensity</span>
              <span className="text-orange-400 font-bold">{intensityPercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={intensityPercent}
              onChange={(e) => setIntensityPercent(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-orange-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-500"
                style={{ width: `${intensityPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>0% (Dark)</span>
              <span>50% (Moderate)</span>
              <span>100% (High Flux)</span>
            </div>
          </div>

          {/* Applied Potential Voltage Slider */}
          <div className="p-3 bg-[#161B22] rounded-xl border border-[#30363D] space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#8B949E]">Applied Potential (V)</span>
              <span
                className={`font-bold ${
                  appliedVoltageV < 0 ? 'text-red-400' : 'text-green-400'
                }`}
              >
                {appliedVoltageV > 0 ? `+${appliedVoltageV.toFixed(1)}` : appliedVoltageV.toFixed(1)} V
              </span>
            </div>
            <input
              type="range"
              min={-5.0}
              max={8.0}
              step={0.1}
              value={appliedVoltageV}
              onChange={(e) => setAppliedVoltageV(Number(e.target.value))}
              className="w-full h-1.5 bg-[#30363D] rounded-full appearance-none cursor-pointer accent-green-500"
            />
            <div className="h-1 bg-[#30363D] rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500"
                style={{ width: `${((appliedVoltageV + 5) / 13) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[9px] text-[#8B949E] font-mono">
              <span>-5 V (Retarding)</span>
              <span>0 V</span>
              <span>+8 V (Accelerating)</span>
            </div>
          </div>
        </div>

        {/* Calculated Kinematics Readout Data Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">K_max (Kinetic Energy)</div>
            <div className="font-mono text-sm font-bold text-blue-300">
              {result.maxKineticEnergyEV.toFixed(3)} eV
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              {(result.maxKineticEnergyJoules * 1e19).toFixed(2)} × 10⁻¹⁹ J
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">v_max (Velocity)</div>
            <div className="font-mono text-sm font-bold text-green-300">
              {(result.maxVelocityMPerS / 1e5).toFixed(2)} × 10⁵ m/s
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              {((result.maxVelocityMPerS / CONSTANTS.c) * 100).toFixed(3)}% of c
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Stopping Potential (V₀)</div>
            <div className="font-mono text-sm font-bold text-red-300">
              {result.stoppingPotentialV.toFixed(3)} V
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              {appliedVoltageV <= -result.stoppingPotentialV ? '✓ Current blocked' : 'Current flowing'}
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161B22] border border-[#30363D]">
            <div className="text-[9px] font-mono text-[#8B949E] uppercase mb-0.5">Threshold Freq (ν₀)</div>
            <div className="font-mono text-sm font-bold text-orange-300">
              {(result.thresholdFreqHz / 1e14).toFixed(3)} × 10¹⁴ Hz
            </div>
            <div className="text-[9px] text-[#8B949E] font-mono">
              λ₀ = {result.thresholdWavelengthNm.toFixed(1)} nm
            </div>
          </div>
        </div>
      </div>

      {/* Theoretical Derivation & Classical Failure Analysis Table */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#2D333B] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wide font-mono">
                Einstein's Photoelectric Equation & Wave Theory Paradoxes
              </h3>
              <p className="text-[11px] text-[#8B949E]">
                Resolution of Intensity, Frequency, and Time-Delay Paradoxes via Quantum Photon Theory
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: Einstein's Equation Derivation */}
        <div className="border border-[#30363D] rounded-lg overflow-hidden bg-[#161B22]">
          <button
            onClick={() =>
              setExpandedProof(expandedProof === 'einstein-eq' ? '' : 'einstein-eq')
            }
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#21262D] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="font-mono text-xs font-bold text-[#E0E0E0] uppercase">
                Mathematical Proof: Einstein's Photoelectric Equation & Stopping Potential
              </span>
            </div>
            {expandedProof === 'einstein-eq' ? (
              <ChevronUp className="w-4 h-4 text-[#8B949E]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#8B949E]" />
            )}
          </button>

          {expandedProof === 'einstein-eq' && (
            <div className="p-4 border-t border-[#30363D] space-y-3 text-xs text-[#8B949E]">
              <p className="leading-relaxed">
                In 1905, Albert Einstein proposed that light consists of localized bundles of energy called <strong className="text-white">photons</strong>, each carrying discrete energy <MathView math="E = h\nu" />. When an incident photon collides with an electron in the metal, its entire energy is transferred to a single electron in a 1-to-1 interaction.
              </p>

              <div className="p-3 bg-black/40 rounded border border-white/5 space-y-2">
                <h5 className="font-bold text-[10px] font-mono text-blue-400 uppercase tracking-wider">
                  Conservation of Energy in Photon-Electron Collision
                </h5>
                <MathView
                  block
                  math="E_{\text{photon}} = \Phi + K_{\max} \implies h\nu = \Phi + \frac{1}{2}m_e v_{\max}^2"
                />
              </div>

              <div className="p-3 rounded bg-black/30 border-l-2 border-green-500 space-y-1.5">
                <h5 className="font-bold text-[10px] font-mono text-green-400 uppercase tracking-wider">
                  Stopping Potential Formulation
                </h5>
                <MathView
                  block
                  math="V_0 = \left(\frac{h}{e}\right)\nu - \frac{\Phi}{e} = \left(\frac{h}{e}\right)(\nu - \nu_0) \quad \blacksquare"
                />
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Classical Wave Theory vs Photon Theory Table */}
        <div className="border border-[#30363D] rounded-lg overflow-hidden bg-[#161B22]">
          <div className="p-3 bg-[#161B22] font-mono font-bold text-xs uppercase text-blue-400 border-b border-[#30363D]">
            Classical Wave Theory Failures vs. Einstein's Quantum Resolution
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-black/40 text-[#8B949E] border-b border-[#30363D] font-mono text-[10px]">
                  <th className="p-2.5 uppercase w-1/4">Phenomenon</th>
                  <th className="p-2.5 uppercase w-3/8 text-red-400">
                    Wave Theory Prediction (Failed)
                  </th>
                  <th className="p-2.5 uppercase w-3/8 text-green-400">
                    Quantum Photon Theory (Verified)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#30363D] text-[#8B949E]">
                <tr className="hover:bg-white/[0.02]">
                  <td className="p-2.5 font-bold text-[#E0E0E0] font-mono text-[11px]">
                    1. Intensity Problem
                  </td>
                  <td className="p-2.5 text-red-300">
                    Higher intensity wave has larger E-field, so it should impart <strong>greater kinetic energy</strong> <MathView math="K_{\max}" />.
                  </td>
                  <td className="p-2.5 text-green-300">
                    <MathView math="K_{\max}" /> depends <strong>strictly on frequency <MathView math="\nu" /></strong>. Intensity only increases photon flux and current <MathView math="I" />.
                  </td>
                </tr>

                <tr className="hover:bg-white/[0.02]">
                  <td className="p-2.5 font-bold text-[#E0E0E0] font-mono text-[11px]">
                    2. Threshold Frequency
                  </td>
                  <td className="p-2.5 text-red-300">
                    Light of <em>any</em> frequency should eventually eject electrons given sufficient intensity or time.
                  </td>
                  <td className="p-2.5 text-green-300">
                    Emission requires <MathView math="h\nu \ge \Phi" />. Below <MathView math="\nu_0" />, <strong>zero electrons</strong> are emitted.
                  </td>
                </tr>

                <tr className="hover:bg-white/[0.02]">
                  <td className="p-2.5 font-bold text-[#E0E0E0] font-mono text-[11px]">
                    3. Time-Delay
                  </td>
                  <td className="p-2.5 text-red-300">
                    Wave energy is spread over the wavefront. Target atoms would need minutes or hours to accumulate liberation energy.
                  </td>
                  <td className="p-2.5 text-green-300">
                    Emission is instantaneous (<MathView math="< 10^{-9} \text{ s}" />) because photon delivers localized quantum packet in single collision.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
