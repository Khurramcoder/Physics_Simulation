import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CircuitState, TransistorCalculations, ModuleTab, ViewMode3D } from '../types';
import { 
  Play, Pause, RotateCcw, Eye, Layers, Zap, Compass, 
  Sparkles, Gauge, Activity, ShieldAlert
} from 'lucide-react';

interface Props {
  state: CircuitState;
  calculations: TransistorCalculations;
  currentModule: ModuleTab;
}

interface Particle {
  mesh: THREE.Mesh;
  type: 'electron' | 'hole';
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  stage: 'emitter' | 'base' | 'collector' | 'base_recomb';
  lifetime: number;
  maxLifetime: number;
}

export const ThreeTransistorStage: React.FC<Props> = ({ state, calculations, currentModule }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const reqIdRef = useRef<number | null>(null);

  // Simulation play state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1.0);
  const [showIons, setShowIons] = useState<boolean>(true);
  const [showEField, setShowEField] = useState<boolean>(true);
  const [showBandDiagram, setShowBandDiagram] = useState<boolean>(false);
  const [cameraView, setCameraView] = useState<ViewMode3D>('3d_perspective');

  const { transistorType, material } = state;
  const { 
    I_E_mA, I_B_uA, I_C_mA, V_BE, V_CE, V_CB, 
    region, depletion_EB, depletion_BC, 
    baseRecombinationPct, collectorSweepPct 
  } = calculations;

  // References to dynamic 3D objects
  const particlesRef = useRef<Particle[]>([]);
  const dynamicMeshesRef = useRef<{
    depletionEB?: THREE.Mesh;
    depletionBC?: THREE.Mesh;
    eFieldArrows?: THREE.Group;
    ionsGroup?: THREE.Group;
    circuitBoardGroup?: THREE.Group;
    bandDiagramGroup?: THREE.Group;
    semiconductorGroup?: THREE.Group;
    meterNeedleIB?: THREE.Mesh;
    meterNeedleIC?: THREE.Mesh;
    meterNeedleIE?: THREE.Mesh;
  }>({});

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B1120');
    sceneRef.current = scene;

    // CAMERA
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 18, 28);
    cameraRef.current = camera;

    // RENDERER
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ORBIT CONTROLS
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 + 0.1;
    controls.minDistance = 6;
    controls.maxDistance = 80;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(15, 25, 20);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x06b6d4, 0.6); // Cyan rim light
    dirLight2.position.set(-20, 10, -15);
    scene.add(dirLight2);

    const dirLight3 = new THREE.DirectionalLight(0xec4899, 0.5); // Magenta fill light
    dirLight3.position.set(0, -15, 10);
    scene.add(dirLight3);

    // GRID & PEDESTAL
    const grid = new THREE.GridHelper(40, 40, 0x334155, 0x1e293b);
    grid.position.y = -4;
    scene.add(grid);

    // BUILD 3D SEMICONDUCTOR CRYSTAL DIE
    const semiconductorGroup = new THREE.Group();
    dynamicMeshesRef.current.semiconductorGroup = semiconductorGroup;
    scene.add(semiconductorGroup);

    // Geometry Dimensions:
    // Emitter (left): width 7, height 5, depth 6
    // Base (middle): width 1.5, height 5, depth 6 (ultra-thin!)
    // Collector (right): width 11, height 5, depth 6 (large volume!)
    const emitW = 7;
    const baseW = 1.8;
    const collW = 11;
    const totalW = emitW + baseW + collW;
    const blockH = 4.5;
    const blockD = 5.5;

    const emitX = -totalW / 2 + emitW / 2; // -6.4
    const baseX = -totalW / 2 + emitW + baseW / 2; // -2.0
    const collX = -totalW / 2 + emitW + baseW + collW / 2; // 4.4

    // Emitter Material & Mesh
    const emitMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      transmission: 0.3,
      thickness: 1.2,
      clearcoat: 0.6,
    });
    const emitMesh = new THREE.Mesh(new THREE.BoxGeometry(emitW, blockH, blockD), emitMat);
    emitMesh.position.set(emitX, 0, 0);
    semiconductorGroup.add(emitMesh);

    // Base Material & Mesh (Thin slice)
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0xec4899,
      roughness: 0.2,
      metalness: 0.15,
      transparent: true,
      opacity: 0.45,
      transmission: 0.4,
      thickness: 0.8,
      clearcoat: 0.8,
    });
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(baseW, blockH, blockD), baseMat);
    baseMesh.position.set(baseX, 0, 0);
    semiconductorGroup.add(baseMesh);

    // Collector Material & Mesh (Large volume for power dissipation)
    const collMat = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      transmission: 0.3,
      thickness: 1.5,
      clearcoat: 0.6,
    });
    const collMesh = new THREE.Mesh(new THREE.BoxGeometry(collW, blockH, blockD), collMat);
    collMesh.position.set(collX, 0, 0);
    semiconductorGroup.add(collMesh);

    // Wireframe Outlines for clean laboratory blueprint look
    const wireframeMat = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.4 });
    const emitEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(emitW, blockH, blockD)), wireframeMat);
    emitEdges.position.copy(emitMesh.position);
    semiconductorGroup.add(emitEdges);

    const baseEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(baseW, blockH, blockD)), new THREE.LineBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.7 }));
    baseEdges.position.copy(baseMesh.position);
    semiconductorGroup.add(baseEdges);

    const collEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(collW, blockH, blockD)), wireframeMat);
    collEdges.position.copy(collMesh.position);
    semiconductorGroup.add(collEdges);

    // DEPLETION REGIONS (Dynamic meshes)
    // Emitter-Base Depletion Layer
    const ebDepletionMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ebDepMesh = new THREE.Mesh(new THREE.BoxGeometry(1.0, blockH * 0.98, blockD * 0.98), ebDepletionMat);
    ebDepMesh.position.set(emitX + emitW / 2, 0, 0);
    semiconductorGroup.add(ebDepMesh);
    dynamicMeshesRef.current.depletionEB = ebDepMesh;

    // Base-Collector Depletion Layer
    const bcDepletionMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bcDepMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, blockH * 0.98, blockD * 0.98), bcDepletionMat);
    bcDepMesh.position.set(collX - collW / 2 + 1.0, 0, 0);
    semiconductorGroup.add(bcDepMesh);
    dynamicMeshesRef.current.depletionBC = bcDepMesh;

    // METALLIC CONTACT ELECTRODES & TERMINALS
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.25 });

    // Emitter Contact (Left face)
    const emitContact = new THREE.Mesh(new THREE.BoxGeometry(0.3, blockH * 0.7, blockD * 0.7), metalMat);
    emitContact.position.set(-totalW / 2 - 0.15, 0, 0);
    semiconductorGroup.add(emitContact);

    // Emitter Terminal Lead
    const emitLead = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.5), goldMat);
    emitLead.rotation.z = Math.PI / 2;
    emitLead.position.set(-totalW / 2 - 1.8, 0, 0);
    semiconductorGroup.add(emitLead);

    // Base Contact (Top face of Base)
    const baseContact = new THREE.Mesh(new THREE.BoxGeometry(baseW * 0.9, 0.25, blockD * 0.7), metalMat);
    baseContact.position.set(baseX, blockH / 2 + 0.12, 0);
    semiconductorGroup.add(baseContact);

    // Base Terminal Lead (Points upward)
    const baseLead = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.5), goldMat);
    baseLead.position.set(baseX, blockH / 2 + 1.8, 0);
    semiconductorGroup.add(baseLead);

    // Collector Contact (Right face)
    const collContact = new THREE.Mesh(new THREE.BoxGeometry(0.3, blockH * 0.7, blockD * 0.7), metalMat);
    collContact.position.set(totalW / 2 + 0.15, 0, 0);
    semiconductorGroup.add(collContact);

    // Collector Terminal Lead
    const collLead = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.5), goldMat);
    collLead.rotation.z = Math.PI / 2;
    collLead.position.set(totalW / 2 + 1.8, 0, 0);
    semiconductorGroup.add(collLead);

    // ION LATTICE CORES
    const ionsGroup = new THREE.Group();
    dynamicMeshesRef.current.ionsGroup = ionsGroup;
    semiconductorGroup.add(ionsGroup);

    // Populate static dopant ions
    const donorGeo = new THREE.SphereGeometry(0.16, 12, 12);
    const donorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
    const acceptorMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.4 });

    // Heavily doped Emitter ions
    for (let x = emitX - emitW / 2 + 0.8; x < emitX + emitW / 2 - 0.8; x += 1.3) {
      for (let y = -blockH / 2 + 0.9; y < blockH / 2; y += 1.4) {
        for (let z = -blockD / 2 + 0.9; z < blockD / 2; z += 1.4) {
          const ion = new THREE.Mesh(donorGeo, donorMat);
          ion.position.set(x + (Math.random() - 0.5) * 0.3, y + (Math.random() - 0.5) * 0.3, z + (Math.random() - 0.5) * 0.3);
          ionsGroup.add(ion);
        }
      }
    }

    // Lightly doped Base ions (sparse)
    for (let y = -blockH / 2 + 1.2; y < blockH / 2; y += 1.8) {
      for (let z = -blockD / 2 + 1.2; z < blockD / 2; z += 1.8) {
        const ion = new THREE.Mesh(donorGeo, acceptorMat);
        ion.position.set(baseX, y, z);
        ionsGroup.add(ion);
      }
    }

    // Moderately doped Collector ions
    for (let x = collX - collW / 2 + 1.2; x < collX + collW / 2 - 1.0; x += 2.0) {
      for (let y = -blockH / 2 + 1.0; y < blockH / 2; y += 1.6) {
        for (let z = -blockD / 2 + 1.0; z < blockD / 2; z += 1.6) {
          const ion = new THREE.Mesh(donorGeo, donorMat);
          ion.position.set(x + (Math.random() - 0.5) * 0.4, y + (Math.random() - 0.5) * 0.4, z + (Math.random() - 0.5) * 0.4);
          ionsGroup.add(ion);
        }
      }
    }

    // ELECTRIC FIELD VECTORS in Depletion Region
    const eFieldGroup = new THREE.Group();
    dynamicMeshesRef.current.eFieldArrows = eFieldGroup;
    semiconductorGroup.add(eFieldGroup);

    // 3D CIRCUIT RIG SETUP (for Module 2 / Circuit View)
    const circuitGroup = new THREE.Group();
    circuitGroup.visible = false;
    dynamicMeshesRef.current.circuitBoardGroup = circuitGroup;
    scene.add(circuitGroup);

    // Circuit Breadboard base
    const boardGeo = new THREE.BoxGeometry(26, 0.8, 18);
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.2 });
    const boardMesh = new THREE.Mesh(boardGeo, boardMat);
    boardMesh.position.set(0, -3.8, 0);
    circuitGroup.add(boardMesh);

    // 3D Analog Meter Factory
    const createMeter = (name: string, posX: number, posZ: number, unit: string) => {
      const meterGroup = new THREE.Group();
      meterGroup.position.set(posX, -3.0, posZ);

      // Casing
      const casing = new THREE.Mesh(
        new THREE.CylinderGeometry(2.0, 2.2, 1.2, 32),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
      );
      casing.rotation.x = Math.PI / 6;
      meterGroup.add(casing);

      // Dial Face
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 1.8, 0.1, 32),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      dial.position.set(0, 0.6, 0.2);
      dial.rotation.x = Math.PI / 6;
      meterGroup.add(dial);

      // Needle
      const needleGeo = new THREE.BoxGeometry(0.08, 1.4, 0.05);
      needleGeo.translate(0, 0.7, 0);
      const needleMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const needle = new THREE.Mesh(needleGeo, needleMat);
      needle.position.set(0, 0.65, 0.22);
      needle.rotation.x = Math.PI / 6;
      meterGroup.add(needle);

      circuitGroup.add(meterGroup);
      return needle;
    };

    dynamicMeshesRef.current.meterNeedleIB = createMeter('IB_Meter', -8, 5, 'µA');
    dynamicMeshesRef.current.meterNeedleIC = createMeter('IC_Meter', 8, 5, 'mA');
    dynamicMeshesRef.current.meterNeedleIE = createMeter('IE_Meter', 0, 6, 'mA');

    // 3D ENERGY BAND DIAGRAM OVERLAY
    const bandGroup = new THREE.Group();
    bandGroup.position.set(0, 7, 0);
    bandGroup.visible = false;
    dynamicMeshesRef.current.bandDiagramGroup = bandGroup;
    scene.add(bandGroup);

    // Lines for Ec, Ev, Ef
    const bandMatEc = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 });
    const bandMatEv = new THREE.LineBasicMaterial({ color: 0xf472b6, linewidth: 2 });
    const bandMatEf = new THREE.LineDashedMaterial({ color: 0xfacc15, dashSize: 0.5, gapSize: 0.3, linewidth: 2 });

    const ecPoints = [
      new THREE.Vector3(-10, 2.5, 0),
      new THREE.Vector3(-3.5, 2.5, 0),
      new THREE.Vector3(-2.0, 3.8, 0),
      new THREE.Vector3(-1.0, 3.8, 0),
      new THREE.Vector3(1.5, 1.2, 0),
      new THREE.Vector3(10, 1.2, 0),
    ];
    const ecLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ecPoints), bandMatEc);
    bandGroup.add(ecLine);

    const evPoints = [
      new THREE.Vector3(-10, 0.5, 0),
      new THREE.Vector3(-3.5, 0.5, 0),
      new THREE.Vector3(-2.0, 1.8, 0),
      new THREE.Vector3(-1.0, 1.8, 0),
      new THREE.Vector3(1.5, -0.8, 0),
      new THREE.Vector3(10, -0.8, 0),
    ];
    const evLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(evPoints), bandMatEv);
    bandGroup.add(evLine);

    const efPoints = [new THREE.Vector3(-10, 1.8, 0), new THREE.Vector3(10, 1.8, 0)];
    const efGeom = new THREE.BufferGeometry().setFromPoints(efPoints);
    const efLine = new THREE.Line(efGeom, bandMatEf);
    efLine.computeLineDistances();
    bandGroup.add(efLine);

    // Particle carrier geometry & material
    const particleGeo = new THREE.SphereGeometry(0.18, 14, 14);
    const electronMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b }); // Emitter Amber glowing
    const holeMat = new THREE.MeshBasicMaterial({ color: 0xec4899 }); // Magenta

    // ANIMATION LOOP
    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const animate = (currentTime: number) => {
      reqIdRef.current = requestAnimationFrame(animate);

      const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      controls.update();

      if (isPlaying) {
        // SPAWN PARTICLES BASED ON EMITTER CURRENT I_E
        const isNPN = transistorType === 'NPN';
        const currentDensity = Math.max(0.2, Math.min(25, I_E_mA * 1.8));
        spawnAccumulator += delta * currentDensity * simSpeed * 15;

        while (spawnAccumulator >= 1 && particlesRef.current.length < 350) {
          spawnAccumulator -= 1;

          const pMesh = new THREE.Mesh(particleGeo, isNPN ? electronMat : holeMat);
          // Spawn in Emitter near contact
          const startX = emitX - emitW / 2 + 0.5;
          const startY = (Math.random() - 0.5) * (blockH * 0.7);
          const startZ = (Math.random() - 0.5) * (blockD * 0.7);

          pMesh.position.set(startX, startY, startZ);
          scene.add(pMesh);

          // Decide whether this carrier will recombine in base (~2-5%) or sweep to collector (~95-98%)
          const willRecombine = Math.random() * 100 < baseRecombinationPct;

          particlesRef.current.push({
            mesh: pMesh,
            type: isNPN ? 'electron' : 'hole',
            x: startX,
            y: startY,
            z: startZ,
            vx: (2.5 + Math.random() * 1.5) * (isNPN ? 1 : 1),
            vy: (Math.random() - 0.5) * 0.6,
            vz: (Math.random() - 0.5) * 0.6,
            stage: 'emitter',
            lifetime: 0,
            maxLifetime: willRecombine ? 4.5 : 8.0,
          });
        }

        // UPDATE PARTICLES
        const activeParticles: Particle[] = [];
        const baseLeftX = baseX - baseW / 2;
        const baseRightX = baseX + baseW / 2;
        const collRightX = collX + collW / 2;

        for (let i = 0; i < particlesRef.current.length; i++) {
          const p = particlesRef.current[i];
          p.lifetime += delta * simSpeed;

          if (p.lifetime > p.maxLifetime) {
            scene.remove(p.mesh);
            continue;
          }

          // State Machine for Carrier Transport
          if (p.x < baseLeftX) {
            // In Emitter: diffusion towards base
            p.stage = 'emitter';
            p.x += p.vx * delta * simSpeed * 1.5;
            p.y += p.vy * delta * simSpeed;
            p.z += p.vz * delta * simSpeed;
          } else if (p.x >= baseLeftX && p.x < baseRightX) {
            // In Base: random walk / scattering
            p.stage = 'base';

            if (p.maxLifetime < 5.0) {
              // This is a recombining carrier -> Drifts upwards into Base terminal lead (I_B)
              p.vy = 3.5;
              p.vx *= 0.3;
              p.x += (Math.random() - 0.5) * delta * 2;
              p.y += p.vy * delta * simSpeed;
              p.z += (Math.random() - 0.5) * delta * 2;

              if (p.y > blockH / 2 + 2.5) {
                scene.remove(p.mesh);
                continue;
              }
            } else {
              // Sweeping carrier -> diffuses across thin base to collector junction
              p.x += (p.vx * 1.2) * delta * simSpeed;
              p.y += (Math.random() - 0.5) * delta * 2;
              p.z += (Math.random() - 0.5) * delta * 2;
            }
          } else {
            // In Collector: High-field sweep acceleration across BC depletion into collector (I_C)
            p.stage = 'collector';
            // Accelerated by reverse bias electric field
            const sweepAccel = Math.min(8.0, 3.5 + Math.sqrt(Math.max(0, V_CB)) * 1.5);
            p.x += sweepAccel * delta * simSpeed * 2.0;
            p.y += p.vy * delta * 0.4;
            p.z += p.vz * delta * 0.4;

            if (p.x > collRightX + 1.5) {
              scene.remove(p.mesh);
              continue;
            }
          }

          p.mesh.position.set(p.x, p.y, p.z);
          activeParticles.push(p);
        }

        particlesRef.current = activeParticles;

        // ANIMATE ANALOG METERS IN CIRCUIT RIG
        if (dynamicMeshesRef.current.meterNeedleIB) {
          const angleIB = Math.min(Math.PI / 3, (I_B_uA / 100) * (Math.PI / 3));
          dynamicMeshesRef.current.meterNeedleIB.rotation.z = -angleIB;
        }
        if (dynamicMeshesRef.current.meterNeedleIC) {
          const angleIC = Math.min(Math.PI / 3, (I_C_mA / 20) * (Math.PI / 3));
          dynamicMeshesRef.current.meterNeedleIC.rotation.z = -angleIC;
        }
        if (dynamicMeshesRef.current.meterNeedleIE) {
          const angleIE = Math.min(Math.PI / 3, (I_E_mA / 25) * (Math.PI / 3));
          dynamicMeshesRef.current.meterNeedleIE.rotation.z = -angleIE;
        }
      }

      renderer.render(scene, camera);
    };

    reqIdRef.current = requestAnimationFrame(animate);

    // Resize Handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      if (reqIdRef.current) cancelAnimationFrame(reqIdRef.current);
      resizeObserver.disconnect();
      // Clean particles
      particlesRef.current.forEach((p) => scene.remove(p.mesh));
      particlesRef.current = [];
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  // Update dynamic depletion mesh scales based on physics calculations
  useEffect(() => {
    if (dynamicMeshesRef.current.depletionEB) {
      // Forward bias narrows EB depletion
      const widthEB = Math.max(0.2, depletion_EB * 1.8);
      dynamicMeshesRef.current.depletionEB.scale.set(widthEB, 1, 1);
    }

    if (dynamicMeshesRef.current.depletionBC) {
      // Reverse bias widens BC depletion
      const widthBC = Math.max(0.6, depletion_BC * 3.2);
      dynamicMeshesRef.current.depletionBC.scale.set(widthBC, 1, 1);
    }

    if (dynamicMeshesRef.current.ionsGroup) {
      dynamicMeshesRef.current.ionsGroup.visible = showIons;
    }

    if (dynamicMeshesRef.current.bandDiagramGroup) {
      dynamicMeshesRef.current.bandDiagramGroup.visible = showBandDiagram;
    }

    // Switch view mode if module changed
    if (dynamicMeshesRef.current.circuitBoardGroup && dynamicMeshesRef.current.semiconductorGroup) {
      if (currentModule === 'common_emitter') {
        dynamicMeshesRef.current.circuitBoardGroup.visible = true;
      } else {
        dynamicMeshesRef.current.circuitBoardGroup.visible = false;
      }
    }
  }, [calculations, showIons, showBandDiagram, currentModule]);

  // Camera presets
  const applyCameraPreset = (view: ViewMode3D) => {
    setCameraView(view);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    switch (view) {
      case '3d_perspective':
        camera.position.set(0, 16, 26);
        controls.target.set(0, 0, 0);
        setShowBandDiagram(false);
        break;
      case 'top_down':
        camera.position.set(0, 32, 0.1);
        controls.target.set(0, 0, 0);
        setShowBandDiagram(false);
        break;
      case 'cross_section':
        camera.position.set(0, 0, 24);
        controls.target.set(0, 0, 0);
        setShowBandDiagram(false);
        break;
      case 'energy_band':
        camera.position.set(0, 6, 24);
        controls.target.set(0, 5, 0);
        setShowBandDiagram(true);
        break;
      case 'circuit_board':
        camera.position.set(0, 22, 22);
        controls.target.set(0, -2, 0);
        setShowBandDiagram(false);
        break;
    }
    controls.update();
  };

  const resetCamera = () => {
    applyCameraPreset('3d_perspective');
  };

  return (
    <div id="three-transistor-container" className="relative w-full h-full min-h-[380px] bg-[#0B1120] rounded border border-[#1E293B] flex flex-col overflow-hidden select-none">
      {/* 3D WebGL Canvas Viewport */}
      <div ref={containerRef} className="w-full flex-1 relative cursor-grab active:cursor-grabbing"></div>

      {/* Floating 3D HUD & Legend Overlay */}
      <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none z-10">
        <div className="bg-[#0F172A]/95 backdrop-blur border border-[#1E293B] px-3 py-2 rounded shadow-2xl text-xs space-y-2 pointer-events-auto max-w-xs">
          <div className="flex items-center justify-between gap-3 font-semibold text-gray-200">
            <span className="flex items-center gap-1.5 text-white font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              3D {transistorType} Crystal Die
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#1E293B] text-gray-300 font-mono">
              {material === 'Si' ? 'Si (0.7V)' : 'Ge (0.3V)'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-0.5 text-[10px]">
            <div className="bg-[#0B1120] border border-[#1E293B] p-1.5 rounded text-center">
              <div className="text-[#10B981] font-bold uppercase text-[9px]">Emitter (E)</div>
              <div className="text-[9px] text-gray-500 font-mono">N⁺ Heavy</div>
              <div className="text-[#F59E0B] font-mono font-bold">{I_E_mA.toFixed(2)} mA</div>
            </div>
            <div className="bg-[#0B1120] border border-[#1E293B] p-1.5 rounded text-center">
              <div className="text-[#EC4899] font-bold uppercase text-[9px]">Base (B)</div>
              <div className="text-[9px] text-gray-500 font-mono">P⁻ Thin</div>
              <div className="text-[#EC4899] font-mono font-bold">{I_B_uA.toFixed(1)} µA</div>
            </div>
            <div className="bg-[#0B1120] border border-[#1E293B] p-1.5 rounded text-center">
              <div className="text-[#06B6D4] font-bold uppercase text-[9px]">Collector (C)</div>
              <div className="text-[9px] text-gray-500 font-mono">N Large</div>
              <div className="text-[#06B6D4] font-mono font-bold">{I_C_mA.toFixed(2)} mA</div>
            </div>
          </div>

          {/* Carrier Distribution Stats */}
          <div className="pt-1.5 border-t border-[#1E293B] text-[10px] space-y-1">
            <div className="flex justify-between text-gray-400">
              <span>Base Recombination ({transistorType === 'NPN' ? 'e⁻ + h⁺' : 'h⁺ + e⁻'}):</span>
              <span className="text-[#EC4899] font-mono font-bold">{baseRecombinationPct.toFixed(1)}% (≈ I<sub>B</sub>)</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Collector Swept ({transistorType === 'NPN' ? 'e⁻' : 'h⁺'}):</span>
              <span className="text-[#06B6D4] font-mono font-bold">{collectorSweepPct.toFixed(1)}% (≈ I<sub>C</sub>)</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>EB Depletion (Fwd Bias):</span>
              <span className="text-[#F59E0B] font-mono font-semibold">Narrow ({V_BE.toFixed(2)}V)</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>BC Depletion (Rev Bias):</span>
              <span className="text-[#06B6D4] font-mono font-semibold">Wide ({V_CB.toFixed(2)}V)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Camera View Buttons (Top-Right) */}
      <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#0F172A]/95 backdrop-blur border border-[#1E293B] p-1 rounded shadow-xl text-xs z-10">
        <button
          id="btn-cam-3d"
          onClick={() => applyCameraPreset('3d_perspective')}
          className={`px-2 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1 ${
            cameraView === '3d_perspective' ? 'bg-[#F59E0B] text-black' : 'text-gray-400 hover:text-white'
          }`}
          title="3D Free Orbit Perspective"
        >
          <Compass className="w-3.5 h-3.5" />
          3D
        </button>
        <button
          id="btn-cam-top"
          onClick={() => applyCameraPreset('top_down')}
          className={`px-2 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
            cameraView === 'top_down' ? 'bg-[#06B6D4] text-black' : 'text-gray-400 hover:text-white'
          }`}
          title="Top-Down Plan View"
        >
          Top
        </button>
        <button
          id="btn-cam-section"
          onClick={() => applyCameraPreset('cross_section')}
          className={`px-2 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
            cameraView === 'cross_section' ? 'bg-[#06B6D4] text-black' : 'text-gray-400 hover:text-white'
          }`}
          title="Front Cross-Section"
        >
          Cross
        </button>
        <button
          id="btn-cam-energy"
          onClick={() => applyCameraPreset('energy_band')}
          className={`px-2 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1 ${
            cameraView === 'energy_band' ? 'bg-[#F59E0B] text-black' : 'text-gray-400 hover:text-white'
          }`}
          title="Energy Band Diagram (Ec, Ev, Ef)"
        >
          <Activity className="w-3.5 h-3.5" />
          Bands
        </button>
        <button
          id="btn-reset-cam"
          onClick={resetCamera}
          className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#1E293B] transition"
          title="Reset Camera View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Control Bar on 3D Viewport */}
      <div className="bg-[#0F172A] border-t border-[#1E293B] px-3 py-2 flex flex-wrap items-center justify-between gap-3 text-xs z-10">
        {/* Play / Pause & Speed */}
        <div className="flex items-center gap-2">
          <button
            id="btn-play-pause"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-2.5 py-1 rounded border transition-all flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] ${
              isPlaying
                ? 'bg-[#06B6D4]/20 border-[#06B6D4]/50 text-[#06B6D4] hover:bg-[#06B6D4]/30'
                : 'bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B] hover:bg-[#F59E0B]/30'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Carriers' : 'Resume Flow'}
          </button>

          <div className="flex items-center gap-1 bg-[#0B1120] px-2 py-0.5 rounded border border-[#1E293B]">
            <span className="text-gray-500 text-[10px] uppercase font-bold">Speed:</span>
            {[0.5, 1.0, 2.0].map((spd) => (
              <button
                key={spd}
                onClick={() => setSimSpeed(spd)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition ${
                  simSpeed === spd ? 'bg-[#F59E0B] text-black font-bold' : 'text-gray-400 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-4 text-[11px]">
          <label className="flex items-center gap-1.5 cursor-pointer text-gray-300 hover:text-white select-none">
            <input
              type="checkbox"
              checked={showIons}
              onChange={(e) => setShowIons(e.target.checked)}
              className="rounded border-[#1E293B] bg-[#0B1120] text-[#06B6D4] focus:ring-[#06B6D4]/40"
            />
            <span>Dopant Ions (N⁺/P⁻)</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-gray-300 hover:text-white select-none">
            <input
              type="checkbox"
              checked={showBandDiagram}
              onChange={(e) => setShowBandDiagram(e.target.checked)}
              className="rounded border-[#1E293B] bg-[#0B1120] text-[#F59E0B] focus:ring-[#F59E0B]/40"
            />
            <span>Energy Bands (E<sub>c</sub>, E<sub>v</sub>, E<sub>F</sub>)</span>
          </label>
        </div>
      </div>
    </div>
  );
};
