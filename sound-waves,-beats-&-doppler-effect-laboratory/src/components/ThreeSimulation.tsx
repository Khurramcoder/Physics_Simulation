import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { SuperpositionState, DopplerState, SimulationMode } from '../types';
import { calculateInstantDoppler } from '../utils/mathUtils';
import {
  Maximize2,
  Camera,
  RotateCcw,
  Eye,
  Layers,
  Sparkles,
  Volume2,
  Navigation,
  Compass
} from 'lucide-react';

interface ThreeSimulationProps {
  mode: SimulationMode;
  superposition: SuperpositionState;
  doppler: DopplerState;
  setDoppler: React.Dispatch<React.SetStateAction<DopplerState>>;
  isPaused: boolean;
  timeScale: number;
  simTime: number;
  onInstantFreqChange?: (f: number, dist: number, pan: number) => void;
}

interface WavefrontRecord {
  mesh: THREE.Mesh;
  originX: number;
  originY: number;
  originZ: number;
  birthTime: number;
}

export const ThreeSimulation: React.FC<ThreeSimulationProps> = ({
  mode,
  superposition,
  doppler,
  setDoppler,
  isPaused,
  timeScale,
  simTime,
  onInstantFreqChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js instances ref
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Group references
  const superpositionGroupRef = useRef<THREE.Group | null>(null);
  const dopplerGroupRef = useRef<THREE.Group | null>(null);

  // Superposition objects
  const particlesGeometryRef = useRef<THREE.BufferGeometry | null>(null);
  const particlesMeshRef = useRef<THREE.Points | null>(null);
  const initialParticlePositionsRef = useRef<Float32Array | null>(null);
  const ribbonMeshRef = useRef<THREE.Mesh | null>(null);

  // Doppler objects
  const sourceVehicleRef = useRef<THREE.Group | null>(null);
  const observerVehicleRef = useRef<THREE.Group | null>(null);
  const sirenLightRef = useRef<THREE.PointLight | null>(null);
  const wavefrontsListRef = useRef<WavefrontRecord[]>([]);
  const lastWavefrontTimeRef = useRef<number>(0);
  const machConeLinesRef = useRef<THREE.LineSegments | null>(null);

  // Interaction controls state
  const [cameraMode, setCameraMode] = useState<'perspective' | 'top' | 'source' | 'observer'>('perspective');
  const [showDensityGrid, setShowDensityGrid] = useState<boolean>(true);
  const [showPressureRibbon, setShowPressureRibbon] = useState<boolean>(true);
  const [showVectors, setShowVectors] = useState<boolean>(true);

  // Mouse interaction state for camera dragging
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const cameraSphericalRef = useRef<{ radius: number; theta: number; phi: number }>({
    radius: 45,
    theta: Math.PI / 4,
    phi: Math.PI / 3,
  });

  // Initialize Three.js scene
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090D16');
    scene.fog = new THREE.FogExp2(0x090D16, 0.012);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 22, 38);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Grid Floor
    const gridHelper = new THREE.GridHelper(160, 80, 0x06B6D4, 0x1E293B);
    gridHelper.position.y = -2.5;
    scene.add(gridHelper);

    // Build Superposition and Doppler scene groups
    const supGroup = buildSuperpositionGroup();
    superpositionGroupRef.current = supGroup;
    scene.add(supGroup);

    const dopGroup = buildDopplerGroup();
    dopplerGroupRef.current = dopGroup;
    scene.add(dopGroup);

    // Resize Observer
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = width / height;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(width, height);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // Build Superposition 3D Group
  const buildSuperpositionGroup = (): THREE.Group => {
    const group = new THREE.Group();

    // 1. Air particle lattice (Acoustic medium with density fluctuations)
    const particleCount = 2400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const initialPositions = new Float32Array(particleCount * 3);

    const length = 50; // x-axis
    const width = 12;  // z-axis
    const height = 6;  // y-axis

    let idx = 0;
    const nx = 60;
    const ny = 5;
    const nz = 8;

    for (let ix = 0; ix < nx; ix++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let iz = 0; iz < nz; iz++) {
          const x = (ix / (nx - 1) - 0.5) * length;
          const y = (iy / (ny - 1) - 0.5) * height;
          const z = (iz / (nz - 1) - 0.5) * width;

          positions[idx] = x;
          positions[idx + 1] = y;
          positions[idx + 2] = z;

          initialPositions[idx] = x;
          initialPositions[idx + 1] = y;
          initialPositions[idx + 2] = z;

          // Initial cyan/magenta coloration
          colors[idx] = 0.02;     // R
          colors[idx + 1] = 0.71; // G
          colors[idx + 2] = 0.83; // B

          idx += 3;
        }
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(6, 182, 212, 0.8)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);

    const particleTexture = new THREE.CanvasTexture(canvas);
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.7,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particlesMesh = new THREE.Points(geometry, particleMaterial);
    group.add(particlesMesh);

    particlesGeometryRef.current = geometry;
    particlesMeshRef.current = particlesMesh;
    initialParticlePositionsRef.current = initialPositions;

    // 2. 3D Wave Ribbon / Surface representing continuous acoustic pressure
    const ribbonGeo = new THREE.PlaneGeometry(50, 10, 100, 20);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xF59E0B,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      emissive: 0xB45309,
      emissiveIntensity: 0.3,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.rotation.x = -Math.PI / 2;
    ribbonMesh.position.y = -2.0;
    group.add(ribbonMesh);
    ribbonMeshRef.current = ribbonMesh;

    // 3. Acoustic Chamber Enclosure Glass Frame
    const tubeGeo = new THREE.BoxGeometry(52, 8, 14);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    const chamber = new THREE.Mesh(tubeGeo, tubeMat);
    group.add(chamber);

    // Emitters / Speakers on left and right
    const speakerGeo = new THREE.CylinderGeometry(2, 3, 2, 16);
    const spkMat1 = new THREE.MeshStandardMaterial({ color: 0x06B6D4, metalness: 0.8, roughness: 0.2 });
    const spk1 = new THREE.Mesh(speakerGeo, spkMat1);
    spk1.rotation.z = Math.PI / 2;
    spk1.position.set(-27, 0, 0);
    group.add(spk1);

    const spkMat2 = new THREE.MeshStandardMaterial({ color: 0xEC4899, metalness: 0.8, roughness: 0.2 });
    const spk2 = new THREE.Mesh(speakerGeo, spkMat2);
    spk2.rotation.z = -Math.PI / 2;
    spk2.position.set(27, 0, 0);
    group.add(spk2);

    return group;
  };

  // Build Doppler 3D Group
  const buildDopplerGroup = (): THREE.Group => {
    const group = new THREE.Group();

    // 1. Asphalt Highway Road
    const roadGeo = new THREE.PlaneGeometry(160, 14);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.9 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.y = -2.48;
    group.add(road);

    // Center road dash lines
    const lineGeo = new THREE.PlaneGeometry(3, 0.3);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xFACC15 });
    for (let x = -75; x <= 75; x += 6) {
      const dash = new THREE.Mesh(lineGeo, lineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, -2.46, 0);
      group.add(dash);
    }

    // Distance milestone markers
    for (let x = -70; x <= 70; x += 20) {
      const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(x, -1.5, 6.5);
      group.add(pole);

      const signGeo = new THREE.BoxGeometry(2, 1, 0.2);
      const signMat = new THREE.MeshStandardMaterial({ color: 0x1E293B });
      const sign = new THREE.Mesh(signGeo, signMat);
      sign.position.set(x, -0.6, 6.5);
      group.add(sign);
    }

    // 2. Source Vehicle (Police Cruiser with Siren)
    const sourceCar = new THREE.Group();

    // Chassis
    const bodyGeo = new THREE.BoxGeometry(4.5, 1.4, 2.2);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.3, metalness: 0.7 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.7;
    sourceCar.add(body);

    // Cabin
    const cabinGeo = new THREE.BoxGeometry(2.4, 1.0, 1.8);
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, transparent: true, opacity: 0.7 });
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.set(-0.3, 1.8, 0);
    sourceCar.add(cabin);

    // Siren Lightbar on roof
    const sirenGeo = new THREE.BoxGeometry(0.8, 0.3, 1.2);
    const sirenMat = new THREE.MeshStandardMaterial({ color: 0xEF4444, emissive: 0xEF4444, emissiveIntensity: 1.5 });
    const siren = new THREE.Mesh(sirenGeo, sirenMat);
    siren.position.set(-0.3, 2.45, 0);
    sourceCar.add(siren);

    // Siren Dynamic PointLight
    const sirenLight = new THREE.PointLight(0xEF4444, 2.5, 15);
    sirenLight.position.set(-0.3, 2.6, 0);
    sourceCar.add(sirenLight);
    sirenLightRef.current = sirenLight;

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.9 });
    const w1 = new THREE.Mesh(wheelGeo, wheelMat);
    w1.rotation.x = Math.PI / 2;
    w1.position.set(1.4, 0.3, 1.2);
    sourceCar.add(w1);

    const w2 = new THREE.Mesh(wheelGeo, wheelMat);
    w2.rotation.x = Math.PI / 2;
    w2.position.set(-1.4, 0.3, 1.2);
    sourceCar.add(w2);

    const w3 = new THREE.Mesh(wheelGeo, wheelMat);
    w3.rotation.x = Math.PI / 2;
    w3.position.set(1.4, 0.3, -1.2);
    sourceCar.add(w3);

    const w4 = new THREE.Mesh(wheelGeo, wheelMat);
    w4.rotation.x = Math.PI / 2;
    w4.position.set(-1.4, 0.3, -1.2);
    sourceCar.add(w4);

    sourceCar.position.set(-25, -2.5, 2.2);
    group.add(sourceCar);
    sourceVehicleRef.current = sourceCar;

    // 3. Observer / Listener Avatar (Observation Post / Car)
    const obsGroup = new THREE.Group();

    const obsBodyGeo = new THREE.BoxGeometry(3.8, 1.3, 2.0);
    const obsBodyMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, roughness: 0.4 });
    const obsBody = new THREE.Mesh(obsBodyGeo, obsBodyMat);
    obsBody.position.y = 0.65;
    obsGroup.add(obsBody);

    const sensorGeo = new THREE.SphereGeometry(0.5, 16, 16);
    const sensorMat = new THREE.MeshStandardMaterial({ color: 0x10B981, emissive: 0x10B981, emissiveIntensity: 1.0 });
    const sensor = new THREE.Mesh(sensorGeo, sensorMat);
    sensor.position.set(0, 1.8, 0);
    obsGroup.add(sensor);

    obsGroup.position.set(20, -2.5, -2.2);
    group.add(obsGroup);
    observerVehicleRef.current = obsGroup;

    return group;
  };

  // Main 3D Animation Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      animId = requestAnimationFrame(animate);

      const dt = Math.min(0.1, (currentTime - lastTime) / 1000) * (isPaused ? 0 : timeScale);
      lastTime = currentTime;

      const isDopplerMode = mode === 'doppler';

      // Toggle group visibility
      if (superpositionGroupRef.current) {
        superpositionGroupRef.current.visible = !isDopplerMode;
      }
      if (dopplerGroupRef.current) {
        dopplerGroupRef.current.visible = isDopplerMode;
      }

      if (!isDopplerMode) {
        // ==========================================
        // UPDATE SUPERPOSITION & BEATS 3D MEDIUM
        // ==========================================
        const geom = particlesGeometryRef.current;
        const initialPos = initialParticlePositionsRef.current;
        if (geom && initialPos) {
          const posAttr = geom.getAttribute('position') as THREE.BufferAttribute;
          const colAttr = geom.getAttribute('color') as THREE.BufferAttribute;
          const posArray = posAttr.array as Float32Array;
          const colArray = colAttr.array as Float32Array;

          const w1 = 2 * Math.PI * (superposition.f1 / 100); // Scaled for visual speed
          const w2 = 2 * Math.PI * (superposition.f2 / 100);
          const k1 = 0.4;
          const k2 = 0.4 * (superposition.f2 / superposition.f1);

          const count = posArray.length / 3;
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            const x0 = initialPos[idx];
            const y0 = initialPos[idx + 1];
            const z0 = initialPos[idx + 2];

            // Longitudinal displacement of air particles: s = s1 + s2
            const s1 = superposition.amp1 * 1.8 * Math.sin(k1 * x0 - w1 * simTime + superposition.phase1);
            const s2 = superposition.amp2 * 1.8 * Math.sin(k2 * x0 - w2 * simTime + superposition.phase2);
            const totalDisplacement = s1 + s2;

            posArray[idx] = x0 + totalDisplacement;
            posArray[idx + 1] = y0;
            posArray[idx + 2] = z0;

            // Pressure variation ΔP = -B (ds/dx)
            // Pressure is high when adjacent particles compress
            const pressure1 = -superposition.amp1 * Math.cos(k1 * x0 - w1 * simTime);
            const pressure2 = -superposition.amp2 * Math.cos(k2 * x0 - w2 * simTime);
            const totalPressure = (pressure1 + pressure2) / 2; // -1 to +1

            // Color Map: High pressure = Cyan / Gold, Low = Deep Blue
            if (totalPressure > 0) {
              // Compression (Gold/Cyan)
              colArray[idx] = 0.02 + totalPressure * 0.94; // R
              colArray[idx + 1] = 0.71 + totalPressure * 0.28; // G
              colArray[idx + 2] = 0.83 - totalPressure * 0.79; // B
            } else {
              // Rarefaction (Indigo/Deep Slate)
              const t = Math.abs(totalPressure);
              colArray[idx] = 0.02 + t * 0.15;
              colArray[idx + 1] = 0.71 - t * 0.50;
              colArray[idx + 2] = 0.83;
            }
          }

          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
        }

        // Update Ribbon Mesh
        if (ribbonMeshRef.current && showPressureRibbon) {
          const posAttr = ribbonMeshRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
          const posArray = posAttr.array as Float32Array;
          const w1 = 2 * Math.PI * (superposition.f1 / 100);
          const w2 = 2 * Math.PI * (superposition.f2 / 100);
          const k1 = 0.4;
          const k2 = 0.4 * (superposition.f2 / superposition.f1);

          for (let i = 0; i < posArray.length / 3; i++) {
            const idx = i * 3;
            const x = posArray[idx];
            // Pressure elevation along z
            const p1 = superposition.amp1 * Math.sin(k1 * x - w1 * simTime);
            const p2 = superposition.amp2 * Math.sin(k2 * x - w2 * simTime);
            posArray[idx + 2] = (p1 + p2) * 2.2;
          }
          posAttr.needsUpdate = true;
        }
      } else {
        // ==========================================
        // UPDATE DOPPLER 3D MOVING VEHICLES & WAVEFRONTS
        // ==========================================
        if (!isPaused) {
          setDoppler(prev => {
            // Update source position along x-axis
            const vSource = prev.sourceVelocity * prev.sourceDirection;
            const vObs = prev.observerVelocity * prev.observerDirection;

            let newSourcePos = prev.sourcePos + (vSource / 10) * dt * 4.0;
            let newObsPos = prev.observerPos + (vObs / 10) * dt * 4.0;

            // Loop smoothly across boundaries (-75m to +75m)
            if (newSourcePos > 75) newSourcePos = -75;
            if (newSourcePos < -75) newSourcePos = 75;

            if (newObsPos > 75) newObsPos = -75;
            if (newObsPos < -75) newObsPos = 75;

            return {
              ...prev,
              sourcePos: newSourcePos,
              observerPos: newObsPos,
            };
          });
        }

        // Update 3D meshes position
        if (sourceVehicleRef.current) {
          sourceVehicleRef.current.position.x = doppler.sourcePos;
          // Rotate vehicle to face direction of travel
          sourceVehicleRef.current.rotation.y = doppler.sourceDirection === 1 ? 0 : Math.PI;

          // Flash siren beacon
          if (sirenLightRef.current) {
            const flash = Math.sin(simTime * 14) > 0;
            sirenLightRef.current.color.setHex(flash ? 0xEF4444 : 0x3B82F6);
            sirenLightRef.current.intensity = flash ? 3.0 : 1.5;
          }
        }

        if (observerVehicleRef.current) {
          observerVehicleRef.current.position.x = doppler.observerPos;
          observerVehicleRef.current.rotation.y = doppler.observerDirection === 1 ? 0 : Math.PI;
        }

        // Emit new expanding wavefronts from current source position
        // Wavefront period T = 1 / visualFreq (e.g. emitted every 0.25s)
        const scene = sceneRef.current;
        const dopGroup = dopplerGroupRef.current;

        if (scene && dopGroup) {
          const wavefrontInterval = 0.28; // Emission interval in seconds
          if (currentTime / 1000 - lastWavefrontTimeRef.current > wavefrontInterval && !isPaused) {
            lastWavefrontTimeRef.current = currentTime / 1000;

            // Create expanding ring mesh
            const ringGeo = new THREE.RingGeometry(0.1, 0.4, 48);
            const ringMat = new THREE.MeshBasicMaterial({
              color: 0xEF4444,
              transparent: true,
              opacity: 0.9,
              side: THREE.DoubleSide,
            });
            const ringMesh = new THREE.Mesh(ringGeo, ringMat);
            ringMesh.rotation.x = -Math.PI / 2;
            ringMesh.position.set(doppler.sourcePos, -2.44, 2.2);

            dopGroup.add(ringMesh);
            wavefrontsListRef.current.push({
              mesh: ringMesh,
              originX: doppler.sourcePos,
              originY: -2.44,
              originZ: 2.2,
              birthTime: currentTime / 1000,
            });
          }

          // Expand all existing wavefronts at speed of sound v
          const visualSoundSpeed = 16.0; // Scaled sound propagation speed
          const maxAge = 5.0; // seconds before fade out

          const activeWavefronts: WavefrontRecord[] = [];
          for (const wf of wavefrontsListRef.current) {
            const age = (currentTime / 1000) - wf.birthTime;
            if (age < maxAge) {
              const radius = age * visualSoundSpeed;
              const scale = radius * 2;
              wf.mesh.scale.set(scale, scale, 1);

              // Fade opacity with distance
              const mat = wf.mesh.material as THREE.MeshBasicMaterial;
              mat.opacity = Math.max(0, 0.9 * (1 - age / maxAge));

              // Shift color from Crimson (emission) to Gold/Cyan
              if (age > 0.5) {
                mat.color.setHex(0xF59E0B);
              }

              activeWavefronts.push(wf);
            } else {
              dopGroup.remove(wf.mesh);
              wf.mesh.geometry.dispose();
              (wf.mesh.material as THREE.Material).dispose();
            }
          }
          wavefrontsListRef.current = activeWavefronts;
        }

        // Instantaneous Doppler frequency notification for Web Audio
        if (onInstantFreqChange) {
          const instant = calculateInstantDoppler(
            doppler.sourcePos,
            doppler.observerPos,
            doppler.sourceVelocity * doppler.sourceDirection,
            doppler.observerVelocity * doppler.observerDirection,
            doppler.soundSpeed,
            doppler.sourceFreq
          );
          const pan = (doppler.sourcePos - doppler.observerPos) / 50;
          onInstantFreqChange(instant.fObserved, instant.distance, pan);
        }
      }

      // Update camera positioning based on mode
      const camera = cameraRef.current;
      if (camera) {
        if (cameraMode === 'top') {
          camera.position.set(0, 55, 0.01);
          camera.lookAt(0, 0, 0);
        } else if (cameraMode === 'source' && isDopplerMode) {
          camera.position.set(doppler.sourcePos - 12 * doppler.sourceDirection, 6, 8);
          camera.lookAt(doppler.sourcePos + 10 * doppler.sourceDirection, 0, 2.2);
        } else if (cameraMode === 'observer' && isDopplerMode) {
          camera.position.set(doppler.observerPos, 2, -2.2);
          camera.lookAt(doppler.sourcePos, 0, 2.2);
        } else {
          // Perspective Orbit
          const r = cameraSphericalRef.current.radius;
          const th = cameraSphericalRef.current.theta;
          const ph = cameraSphericalRef.current.phi;

          camera.position.x = r * Math.sin(ph) * Math.sin(th);
          camera.position.y = r * Math.cos(ph);
          camera.position.z = r * Math.sin(ph) * Math.cos(th);
          camera.lookAt(0, 0, 0);
        }
      }

      // Render
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [mode, superposition, doppler, isPaused, timeScale, simTime, cameraMode, showPressureRibbon, onInstantFreqChange, setDoppler]);

  // Pointer drag controls for Orbiting
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    previousMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || cameraMode !== 'perspective') return;
    const dx = e.clientX - previousMousePosRef.current.x;
    const dy = e.clientY - previousMousePosRef.current.y;
    previousMousePosRef.current = { x: e.clientX, y: e.clientY };

    cameraSphericalRef.current.theta -= dx * 0.008;
    cameraSphericalRef.current.phi = Math.max(
      0.1,
      Math.min(Math.PI / 2 - 0.05, cameraSphericalRef.current.phi - dy * 0.008)
    );
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (cameraMode !== 'perspective') return;
    cameraSphericalRef.current.radius = Math.max(
      15,
      Math.min(100, cameraSphericalRef.current.radius + e.deltaY * 0.05)
    );
  };

  return (
    <div
      ref={containerRef}
      id="laboratory-3d-viewport-container"
      className="relative w-full h-full min-h-[380px] bg-[#090D16] rounded-xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    >
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Floating 3D HUD Controls */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-auto">
        <div className="flex items-center gap-1 bg-slate-950/85 backdrop-blur px-2 py-1 rounded-lg border border-slate-800 text-xs">
          <Camera className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400 text-[11px] font-medium mr-1">Camera:</span>
          <button
            id="camera-perspective-btn"
            onClick={() => setCameraMode('perspective')}
            className={`px-2 py-0.5 rounded transition-all ${
              cameraMode === 'perspective' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3D Orbit
          </button>
          <button
            id="camera-top-btn"
            onClick={() => setCameraMode('top')}
            className={`px-2 py-0.5 rounded transition-all ${
              cameraMode === 'top' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Top 2D
          </button>
          {mode === 'doppler' && (
            <>
              <button
                id="camera-source-track-btn"
                onClick={() => setCameraMode('source')}
                className={`px-2 py-0.5 rounded transition-all ${
                  cameraMode === 'source' ? 'bg-red-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Track Siren
              </button>
              <button
                id="camera-observer-track-btn"
                onClick={() => setCameraMode('observer')}
                className={`px-2 py-0.5 rounded transition-all ${
                  cameraMode === 'observer' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Observer View
              </button>
            </>
          )}
        </div>

        <button
          id="reset-camera-btn"
          onClick={() => {
            setCameraMode('perspective');
            cameraSphericalRef.current = { radius: 45, theta: Math.PI / 4, phi: Math.PI / 3 };
          }}
          className="bg-slate-950/85 backdrop-blur hover:bg-slate-800 p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-100 transition-all"
          title="Reset Camera View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Layer Visibility Overlays */}
      <div className="absolute top-3 right-3 flex items-center gap-2 pointer-events-auto">
        {mode === 'superposition' ? (
          <button
            id="toggle-pressure-ribbon-btn"
            onClick={() => setShowPressureRibbon(!showPressureRibbon)}
            className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1.5 backdrop-blur border transition-all ${
              showPressureRibbon
                ? 'bg-amber-950/70 text-amber-300 border-amber-500/50'
                : 'bg-slate-950/80 text-slate-500 border-slate-800'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            3D Pressure Mesh
          </button>
        ) : (
          <div className="bg-slate-950/85 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-800 text-[11px] font-mono flex items-center gap-2 text-slate-300">
            <span className="flex items-center gap-1 text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Siren vs={doppler.sourceVelocity} m/s
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-cyan-400">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              Observer vo={doppler.observerVelocity} m/s
            </span>
          </div>
        )}
      </div>

      {/* 3D Stage Legend Banner */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <div className="bg-slate-950/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-800 text-xs flex items-center gap-3">
          {mode === 'superposition' ? (
            <>
              <div className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                <span>Left Speaker (f₁)</span>
              </div>
              <div className="flex items-center gap-1.5 text-pink-400">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-400"></span>
                <span>Right Speaker (f₂)</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span>Density Fluctuations (Compressions & Rarefactions)</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 text-red-400">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                <span>Police Siren Source (λ' compressed in front)</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span>Listener Sensor</span>
              </div>
            </>
          )}
        </div>

        <div className="bg-slate-950/90 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400">
          Left Drag: Orbit • Scroll: Zoom
        </div>
      </div>
    </div>
  );
};
