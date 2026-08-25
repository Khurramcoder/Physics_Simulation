/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LivePhysicsData, SimulationParams } from '../types';
import { MATERIALS_MAP } from '../physics/semiconductorMath';
import { Camera, Eye, HelpCircle, Layers, Maximize2, RotateCcw, Sparkles } from 'lucide-react';

interface ThreeCanvasProps {
  params: SimulationParams;
  physics: LivePhysicsData;
  onSelectAtom?: (info: string) => void;
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  params,
  physics,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationFrameId = useRef<number | null>(null);

  // Groups for different sub-scenes
  const latticeGroup = useRef<THREE.Group>(new THREE.Group());
  const junctionGroup = useRef<THREE.Group>(new THREE.Group());
  const circuitGroup = useRef<THREE.Group>(new THREE.Group());
  const particlesGroup = useRef<THREE.Group>(new THREE.Group());

  // Dynamic particle data arrays for physics animations
  const mobileElectrons = useRef<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; basePos: THREE.Vector3 }[]>([]);
  const mobileHoles = useRef<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; basePos: THREE.Vector3 }[]>([]);
  const circuitParticles = useRef<{ mesh: THREE.Mesh; pathProgress: number; speed: number }[]>([]);
  const bondMeshes = useRef<THREE.Mesh[]>([]);
  const atomMeshes = useRef<{ mesh: THREE.Mesh; basePos: THREE.Vector3; isDopant?: boolean; type?: string }[]>([]);
  const eFieldArrows = useRef<THREE.ArrowHelper[]>([]);
  const depletionSlab = useRef<THREE.Mesh | null>(null);
  const sparksGroup = useRef<THREE.Group>(new THREE.Group());

  const [tooltip, setTooltip] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'top' | 'front'>('3d');

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.022);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 8, 22);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 50;
    controls.minDistance = 4;
    controlsRef.current = controls;

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0x38bdf8, 0.35);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(10, 20, 15);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.8);
    dirLight2.position.set(-15, -10, -10);
    scene.add(dirLight2);

    const pointLightP = new THREE.PointLight(0xec4899, 1.5, 30);
    pointLightP.position.set(-8, 2, 4);
    scene.add(pointLightP);

    const pointLightN = new THREE.PointLight(0x10b981, 1.5, 30);
    pointLightN.position.set(8, 2, 4);
    scene.add(pointLightN);

    // Subtle grid platform
    const grid = new THREE.GridHelper(40, 40, 0x1e293b, 0x0f172a);
    grid.position.y = -6;
    scene.add(grid);

    // Add module groups to scene
    scene.add(latticeGroup.current);
    scene.add(junctionGroup.current);
    scene.add(circuitGroup.current);
    scene.add(particlesGroup.current);
    scene.add(sparksGroup.current);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      renderer.dispose();
    };
  }, []);

  // Build Scene based on active Module
  useEffect(() => {
    if (!sceneRef.current) return;

    // Clear previous groups
    latticeGroup.current.clear();
    junctionGroup.current.clear();
    circuitGroup.current.clear();
    particlesGroup.current.clear();
    sparksGroup.current.clear();
    mobileElectrons.current = [];
    mobileHoles.current = [];
    circuitParticles.current = [];
    bondMeshes.current = [];
    atomMeshes.current = [];
    eFieldArrows.current = [];
    depletionSlab.current = null;

    const { module, material, dopingType } = params;
    const matProps = MATERIALS_MAP[material];

    if (module === 'lattice') {
      // ----------------------------------------------------
      // MODULE 1: ATOMIC LATTICE & BAND THEORY
      // ----------------------------------------------------
      const atomRadius = 0.55;
      const latticeSpacing = 2.4;
      const hostColor = material === 'Si' ? 0x38bdf8 : material === 'Ge' ? 0xa78bfa : 0x34d399;

      const hostMaterial = new THREE.MeshStandardMaterial({
        color: hostColor,
        roughness: 0.2,
        metalness: 0.8,
        emissive: hostColor,
        emissiveIntensity: 0.15,
      });

      const bondMaterial = new THREE.MeshStandardMaterial({
        color: 0x64748b,
        roughness: 0.4,
        metalness: 0.5,
        transparent: true,
        opacity: 0.7,
      });

      const sphereGeo = new THREE.SphereGeometry(atomRadius, 32, 32);

      // Create a 3x3x3 diamond/cubic-like lattice grid
      const gridDim = 3;
      const offset = ((gridDim - 1) * latticeSpacing) / 2;

      for (let x = 0; x < gridDim; x++) {
        for (let y = 0; y < gridDim; y++) {
          for (let z = 0; z < gridDim; z++) {
            const posX = x * latticeSpacing - offset;
            const posY = y * latticeSpacing - offset;
            const posZ = z * latticeSpacing - offset;

            const isCenterAtom = x === 1 && y === 1 && z === 1;
            let currentMat = hostMaterial;
            let isDopant = false;
            let dopantType = 'host';

            if (isCenterAtom && dopingType === 'n-type') {
              // Pentavalent Dopant (e.g. Phosphorus/Arsenic)
              currentMat = new THREE.MeshStandardMaterial({
                color: 0x10b981, // Emerald green
                roughness: 0.1,
                metalness: 0.9,
                emissive: 0x10b981,
                emissiveIntensity: 0.4,
              });
              isDopant = true;
              dopantType = 'P+5 (Pentavalent Donor)';
            } else if (isCenterAtom && dopingType === 'p-type') {
              // Trivalent Dopant (e.g. Boron)
              currentMat = new THREE.MeshStandardMaterial({
                color: 0xec4899, // Magenta / Pink
                roughness: 0.1,
                metalness: 0.9,
                emissive: 0xec4899,
                emissiveIntensity: 0.4,
              });
              isDopant = true;
              dopantType = 'B+3 (Trivalent Acceptor)';
            }

            const atomMesh = new THREE.Mesh(sphereGeo, currentMat);
            atomMesh.position.set(posX, posY, posZ);
            atomMesh.castShadow = true;
            atomMesh.receiveShadow = true;
            latticeGroup.current.add(atomMesh);

            atomMeshes.current.push({
              mesh: atomMesh,
              basePos: new THREE.Vector3(posX, posY, posZ),
              isDopant,
              type: isDopant ? dopantType : matProps.name,
            });

            // Bonds to neighbors
            const connectTo = [
              [x + 1, y, z],
              [x, y + 1, z],
              [x, y, z + 1],
            ];

            for (const [nx, ny, nz] of connectTo) {
              if (nx < gridDim && ny < gridDim && nz < gridDim) {
                const nPosX = nx * latticeSpacing - offset;
                const nPosY = ny * latticeSpacing - offset;
                const nPosZ = nz * latticeSpacing - offset;

                const p1 = new THREE.Vector3(posX, posY, posZ);
                const p2 = new THREE.Vector3(nPosX, nPosY, nPosZ);
                const dir = new THREE.Vector3().subVectors(p2, p1);
                const len = dir.length();
                const bondGeo = new THREE.CylinderGeometry(0.08, 0.08, len, 16);
                const bondMesh = new THREE.Mesh(bondGeo, bondMaterial);

                const center = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
                bondMesh.position.copy(center);
                bondMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
                latticeGroup.current.add(bondMesh);
                bondMeshes.current.push(bondMesh);

                // Add 2 valence electron pair beads per bond
                for (let e = 0; e < 2; e++) {
                  const eGeo = new THREE.SphereGeometry(0.09, 16, 16);
                  const eMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
                  const eMesh = new THREE.Mesh(eGeo, eMat);
                  const shift = (e === 0 ? -0.3 : 0.3);
                  const ePos = center.clone().add(dir.clone().normalize().multiplyScalar(shift));
                  eMesh.position.copy(ePos);
                  latticeGroup.current.add(eMesh);
                }
              }
            }
          }
        }
      }

      // Add extra donor electron orbit or hole vacancy if doped
      if (dopingType === 'n-type') {
        const extraEGeo = new THREE.SphereGeometry(0.18, 20, 20);
        const extraEMat = new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x10b981,
          emissiveIntensity: 0.9,
        });
        const extraEMesh = new THREE.Mesh(extraEGeo, extraEMat);
        extraEMesh.position.set(1.2, 0.8, 0.5);
        latticeGroup.current.add(extraEMesh);
        mobileElectrons.current.push({
          mesh: extraEMesh,
          vx: 0.04,
          vy: 0.03,
          vz: 0.02,
          basePos: new THREE.Vector3(0, 0, 0),
        });
      } else if (dopingType === 'p-type') {
        // Magenta vacancy ring
        const ringGeo = new THREE.TorusGeometry(0.35, 0.06, 16, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xec4899, wireframe: true });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.set(0.8, 0.6, 0);
        latticeGroup.current.add(ringMesh);
      }

      // Camera view for lattice
      if (controlsRef.current && cameraRef.current) {
        cameraRef.current.position.set(0, 4, 14);
        controlsRef.current.target.set(0, 0, 0);
      }
    } else if (module === 'junction') {
      // ----------------------------------------------------
      // MODULE 2: PN-JUNCTION FORMATION & DEPLETION REGION
      // ----------------------------------------------------
      const crystalWidth = 14;
      const crystalHeight = 6;
      const crystalDepth = 4;

      // P-region crystal slab (Left, magenta tint)
      const pSlabGeo = new THREE.BoxGeometry(crystalWidth / 2, crystalHeight, crystalDepth);
      const pSlabMat = new THREE.MeshStandardMaterial({
        color: 0x831843,
        transparent: true,
        opacity: 0.25,
        roughness: 0.3,
      });
      const pSlab = new THREE.Mesh(pSlabGeo, pSlabMat);
      pSlab.position.set(-crystalWidth / 4, 0, 0);
      junctionGroup.current.add(pSlab);

      // N-region crystal slab (Right, emerald tint)
      const nSlabGeo = new THREE.BoxGeometry(crystalWidth / 2, crystalHeight, crystalDepth);
      const nSlabMat = new THREE.MeshStandardMaterial({
        color: 0x064e3b,
        transparent: true,
        opacity: 0.25,
        roughness: 0.3,
      });
      const nSlab = new THREE.Mesh(nSlabGeo, nSlabMat);
      nSlab.position.set(crystalWidth / 4, 0, 0);
      junctionGroup.current.add(nSlab);

      // Depletion Region dynamic barrier slab (Center Gold)
      const depWidth = Math.max(0.6, Math.min(6, physics.depletionWidth * 1.5));
      const depGeo = new THREE.BoxGeometry(depWidth, crystalHeight + 0.1, crystalDepth + 0.1);
      const depMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.28,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.2,
      });
      const depMesh = new THREE.Mesh(depGeo, depMat);
      depMesh.position.set(0, 0, 0);
      junctionGroup.current.add(depMesh);
      depletionSlab.current = depMesh;

      // Boundary line at x=0
      const lineMat = new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 0.2, gapSize: 0.1 });
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -crystalHeight / 2, crystalDepth / 2 + 0.1),
        new THREE.Vector3(0, crystalHeight / 2, crystalDepth / 2 + 0.1),
      ]);
      const line = new THREE.Line(lineGeo, lineMat);
      junctionGroup.current.add(line);

      // Populate Acceptor negative ions (fixed circled '-') in P-region
      const ionRadius = 0.32;
      const pIonGeo = new THREE.SphereGeometry(ionRadius, 20, 20);
      const pIonMat = new THREE.MeshStandardMaterial({
        color: 0xdb2777,
        roughness: 0.2,
        metalness: 0.7,
      });

      for (let x = -crystalWidth / 2 + 1; x <= -0.5; x += 1.6) {
        for (let y = -crystalHeight / 2 + 1; y <= crystalHeight / 2 - 1; y += 1.6) {
          for (let z = -crystalDepth / 2 + 0.8; z <= crystalDepth / 2 - 0.8; z += 1.6) {
            const ion = new THREE.Mesh(pIonGeo, pIonMat);
            ion.position.set(x + (Math.random() - 0.5) * 0.3, y + (Math.random() - 0.5) * 0.3, z + (Math.random() - 0.5) * 0.3);
            junctionGroup.current.add(ion);
          }
        }
      }

      // Populate Donor positive ions (fixed circled '+') in N-region
      const nIonGeo = new THREE.SphereGeometry(ionRadius, 20, 20);
      const nIonMat = new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.2,
        metalness: 0.7,
      });

      for (let x = 0.5; x <= crystalWidth / 2 - 1; x += 1.6) {
        for (let y = -crystalHeight / 2 + 1; y <= crystalHeight / 2 - 1; y += 1.6) {
          for (let z = -crystalDepth / 2 + 0.8; z <= crystalDepth / 2 - 0.8; z += 1.6) {
            const ion = new THREE.Mesh(nIonGeo, nIonMat);
            ion.position.set(x + (Math.random() - 0.5) * 0.3, y + (Math.random() - 0.5) * 0.3, z + (Math.random() - 0.5) * 0.3);
            junctionGroup.current.add(ion);
          }
        }
      }

      // Create mobile Holes in P-region (outside depletion zone)
      const holeGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const holeMat = new THREE.MeshStandardMaterial({
        color: 0xf472b6,
        emissive: 0xec4899,
        emissiveIntensity: 0.7,
      });

      const numHoles = 45;
      for (let i = 0; i < numHoles; i++) {
        const hMesh = new THREE.Mesh(holeGeo, holeMat);
        const x = -crystalWidth / 2 + 0.6 + Math.random() * (crystalWidth / 2 - depWidth / 2 - 0.8);
        const y = (Math.random() - 0.5) * (crystalHeight - 1);
        const z = (Math.random() - 0.5) * (crystalDepth - 1);
        hMesh.position.set(x, y, z);
        particlesGroup.current.add(hMesh);

        mobileHoles.current.push({
          mesh: hMesh,
          vx: (Math.random() - 0.5) * 0.03,
          vy: (Math.random() - 0.5) * 0.03,
          vz: (Math.random() - 0.5) * 0.03,
          basePos: new THREE.Vector3(x, y, z),
        });
      }

      // Create mobile Electrons in N-region (outside depletion zone)
      const elecGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const elecMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.7,
      });

      const numElectrons = 45;
      for (let i = 0; i < numElectrons; i++) {
        const eMesh = new THREE.Mesh(elecGeo, elecMat);
        const x = depWidth / 2 + 0.4 + Math.random() * (crystalWidth / 2 - depWidth / 2 - 0.8);
        const y = (Math.random() - 0.5) * (crystalHeight - 1);
        const z = (Math.random() - 0.5) * (crystalDepth - 1);
        eMesh.position.set(x, y, z);
        particlesGroup.current.add(eMesh);

        mobileElectrons.current.push({
          mesh: eMesh,
          vx: (Math.random() - 0.5) * 0.03,
          vy: (Math.random() - 0.5) * 0.03,
          vz: (Math.random() - 0.5) * 0.03,
          basePos: new THREE.Vector3(x, y, z),
        });
      }

      // 3D Internal Electric Field Arrows (from + N-side to - P-side)
      if (params.showElectricField) {
        const numArrows = 5;
        for (let i = 0; i < numArrows; i++) {
          const y = ((i - 2) * (crystalHeight - 1.5)) / 2;
          const arrowDir = new THREE.Vector3(-1, 0, 0); // Points right-to-left
          const arrowOrigin = new THREE.Vector3(depWidth / 2, y, crystalDepth / 2 + 0.3);
          const arrow = new THREE.ArrowHelper(arrowDir, arrowOrigin, depWidth, 0xf59e0b, 0.4, 0.25);
          junctionGroup.current.add(arrow);
          eFieldArrows.current.push(arrow);
        }
      }

      if (controlsRef.current && cameraRef.current) {
        cameraRef.current.position.set(0, 6, 18);
        controlsRef.current.target.set(0, 0, 0);
      }
    } else if (module === 'biasing') {
      // ----------------------------------------------------
      // MODULE 3: BIASING & V-I CHARACTERISTICS CIRCUIT
      // ----------------------------------------------------
      // 1. Central 3D Diode Unit
      const diodeGroup = new THREE.Group();

      // Diode transparent glass cylinder body
      const bodyRadius = 1.3;
      const bodyLength = 6.0;
      const bodyGeo = new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyLength, 32);
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        transmission: 0.85,
        opacity: 1,
        transparent: true,
        roughness: 0.1,
        ior: 1.5,
        thickness: 0.5,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.rotation.z = Math.PI / 2;
      diodeGroup.add(bodyMesh);

      // Silver cathode ring band on right (N-side)
      const ringGeo = new THREE.CylinderGeometry(bodyRadius + 0.02, bodyRadius + 0.02, 0.8, 32);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.9,
        roughness: 0.2,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.z = Math.PI / 2;
      ringMesh.position.x = 2.0;
      diodeGroup.add(ringMesh);

      // Internal Silicon crystal die (P-side left, N-side right)
      const dieGeoP = new THREE.BoxGeometry(1.6, 1.2, 1.2);
      const dieMatP = new THREE.MeshStandardMaterial({ color: 0xdb2777, emissive: 0xec4899, emissiveIntensity: 0.3 });
      const dieP = new THREE.Mesh(dieGeoP, dieMatP);
      dieP.position.set(-0.9, 0, 0);
      diodeGroup.add(dieP);

      const dieGeoN = new THREE.BoxGeometry(1.6, 1.2, 1.2);
      const dieMatN = new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x10b981, emissiveIntensity: 0.3 });
      const dieN = new THREE.Mesh(dieGeoN, dieMatN);
      dieN.position.set(0.9, 0, 0);
      diodeGroup.add(dieN);

      // Internal barrier glow
      const depWidth = Math.max(0.2, Math.min(2.0, physics.depletionWidth * 0.8));
      const barrierGlowGeo = new THREE.BoxGeometry(depWidth, 1.3, 1.3);
      const barrierGlowMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.6,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.8,
      });
      const barrierGlow = new THREE.Mesh(barrierGlowGeo, barrierGlowMat);
      barrierGlow.position.set(0, 0, 0);
      diodeGroup.add(barrierGlow);
      depletionSlab.current = barrierGlow;

      // Anode & Cathode Leads
      const leadGeo = new THREE.CylinderGeometry(0.12, 0.12, 3, 16);
      const leadMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.1 });

      const anodeLead = new THREE.Mesh(leadGeo, leadMat);
      anodeLead.rotation.z = Math.PI / 2;
      anodeLead.position.set(-4.5, 0, 0);
      diodeGroup.add(anodeLead);

      const cathodeLead = new THREE.Mesh(leadGeo, leadMat);
      cathodeLead.rotation.z = Math.PI / 2;
      cathodeLead.position.set(4.5, 0, 0);
      diodeGroup.add(cathodeLead);

      diodeGroup.position.set(0, 2.5, 0);
      circuitGroup.current.add(diodeGroup);

      // 2. DC Voltage Source Unit (Bottom Left)
      const psuGeo = new THREE.BoxGeometry(4.5, 3.2, 3);
      const psuMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 });
      const psuMesh = new THREE.Mesh(psuGeo, psuMat);
      psuMesh.position.set(-6, -3, 0);
      circuitGroup.current.add(psuMesh);

      // PSU Display screen
      const psuScreenGeo = new THREE.PlaneGeometry(3.2, 1.2);
      const psuScreenMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
      const psuScreen = new THREE.Mesh(psuScreenGeo, psuScreenMat);
      psuScreen.position.set(-6, -2.4, 1.51);
      circuitGroup.current.add(psuScreen);

      // 3. Digital Multimeter / Ammeter (Bottom Right)
      const meterGeo = new THREE.BoxGeometry(4.5, 3.2, 3);
      const meterMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.3, metalness: 0.8 });
      const meterMesh = new THREE.Mesh(meterGeo, meterMat);
      meterMesh.position.set(6, -3, 0);
      circuitGroup.current.add(meterMesh);

      const meterScreenGeo = new THREE.PlaneGeometry(3.2, 1.2);
      const meterScreenColor = physics.currentMilliamps > 0 ? 0x10b981 : 0xef4444;
      const meterScreenMat = new THREE.MeshBasicMaterial({ color: meterScreenColor });
      const meterScreen = new THREE.Mesh(meterScreenGeo, meterScreenMat);
      meterScreen.position.set(6, -2.4, 1.51);
      circuitGroup.current.add(meterScreen);

      // 4. Limiting Resistor
      const resisGeo = new THREE.CylinderGeometry(0.5, 0.5, 2.6, 24);
      const resisMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 });
      const resisMesh = new THREE.Mesh(resisGeo, resisMat);
      resisMesh.position.set(0, -3.5, 0);
      resisMesh.rotation.z = Math.PI / 2;
      circuitGroup.current.add(resisMesh);

      // 5. Connecting Wires (Closed Loop Pathway)
      const wirePath = [
        new THREE.Vector3(-6, 0, 0), // from diode anode lead
        new THREE.Vector3(-6, -1.4, 0),
        new THREE.Vector3(-6, -3, 0), // into PSU
        new THREE.Vector3(-3.5, -3.5, 0), // out of PSU into Resistor
        new THREE.Vector3(-1.3, -3.5, 0),
        new THREE.Vector3(1.3, -3.5, 0), // out of Resistor into Ammeter
        new THREE.Vector3(3.5, -3.5, 0),
        new THREE.Vector3(6, -3, 0), // into Ammeter
        new THREE.Vector3(6, -1.4, 0),
        new THREE.Vector3(6, 0, 0), // out of Ammeter to diode cathode
        new THREE.Vector3(6, 2.5, 0),
        new THREE.Vector3(4.5, 2.5, 0),
        new THREE.Vector3(-4.5, 2.5, 0),
        new THREE.Vector3(-6, 2.5, 0),
      ];

      const wireCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6, 2.5, 0),
        new THREE.Vector3(-6, -1.4, 0),
        new THREE.Vector3(-3.5, -3.5, 0),
        new THREE.Vector3(-1.3, -3.5, 0),
        new THREE.Vector3(1.3, -3.5, 0),
        new THREE.Vector3(3.8, -3.5, 0),
        new THREE.Vector3(6, -1.4, 0),
        new THREE.Vector3(6, 2.5, 0),
        new THREE.Vector3(4.5, 2.5, 0),
        new THREE.Vector3(-4.5, 2.5, 0),
        new THREE.Vector3(-6, 2.5, 0),
      ], true);

      const wireGeo = new THREE.TubeGeometry(wireCurve, 100, 0.08, 12, true);
      const wireMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.8 });
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      circuitGroup.current.add(wireMesh);

      // Current flow particles traveling along the wire
      const numCircuitElectrons = 35;
      const circElecGeo = new THREE.SphereGeometry(0.14, 16, 16);
      const circElecMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      for (let i = 0; i < numCircuitElectrons; i++) {
        const cMesh = new THREE.Mesh(circElecGeo, circElecMat);
        const progress = i / numCircuitElectrons;
        const pos = wireCurve.getPoint(progress);
        cMesh.position.copy(pos);
        particlesGroup.current.add(cMesh);

        circuitParticles.current.push({
          mesh: cMesh,
          pathProgress: progress,
          speed: 0.002,
        });
      }

      if (controlsRef.current && cameraRef.current) {
        cameraRef.current.position.set(0, 2, 19);
        controlsRef.current.target.set(0, -0.5, 0);
      }
    }
  }, [params.module, params.material, params.dopingType, params.showElectricField]);

  // Main 60FPS physics animation loop
  useEffect(() => {
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (controlsRef.current) {
        controlsRef.current.update();
      }

      const { module, temperature, biasVoltage, isPaused, simulationSpeed } = params;
      const speedMult = isPaused ? 0 : simulationSpeed;

      // 1. Module 1: Thermal Vibration and Carrier Excitation
      if (module === 'lattice') {
        const thermalAmp = Math.min(0.18, Math.sqrt(Math.max(0, temperature)) * 0.008);
        for (const atom of atomMeshes.current) {
          if (temperature > 0) {
            atom.mesh.position.x = atom.basePos.x + Math.sin(elapsed * 15 + atom.basePos.x * 2) * thermalAmp;
            atom.mesh.position.y = atom.basePos.y + Math.cos(elapsed * 18 + atom.basePos.y * 2) * thermalAmp;
            atom.mesh.position.z = atom.basePos.z + Math.sin(elapsed * 14 + atom.basePos.z * 2) * thermalAmp;
          } else {
            atom.mesh.position.copy(atom.basePos);
          }
        }

        // Rotate lattice gently
        if (!isPaused) {
          latticeGroup.current.rotation.y += 0.003 * speedMult;
        }

        // Animate free electron carrier orbital
        for (const e of mobileElectrons.current) {
          const r = 1.4 + Math.sin(elapsed * 4) * 0.2;
          e.mesh.position.x = Math.cos(elapsed * 3 * speedMult) * r;
          e.mesh.position.y = Math.sin(elapsed * 2.5 * speedMult) * (r * 0.7);
          e.mesh.position.z = Math.sin(elapsed * 3 * speedMult) * r;
        }
      }

      // 2. Module 2: PN-Junction Carrier Diffusion & Recombination
      if (module === 'junction') {
        const depW = Math.max(0.5, Math.min(6, physics.depletionWidth * 1.5));
        if (depletionSlab.current) {
          depletionSlab.current.scale.x = depW / 3;
        }

        // Animate holes bouncing in P-region (clamped left of -depW/2)
        for (const hole of mobileHoles.current) {
          if (!isPaused) {
            hole.mesh.position.x += hole.vx * speedMult;
            hole.mesh.position.y += hole.vy * speedMult;
            hole.mesh.position.z += hole.vz * speedMult;

            // Boundaries
            if (hole.mesh.position.x > -depW / 2) {
              hole.vx = -Math.abs(hole.vx);
            }
            if (hole.mesh.position.x < -6.5) {
              hole.vx = Math.abs(hole.vx);
            }
            if (Math.abs(hole.mesh.position.y) > 2.5) hole.vy *= -1;
            if (Math.abs(hole.mesh.position.z) > 1.8) hole.vz *= -1;
          }
        }

        // Animate electrons bouncing in N-region (clamped right of depW/2)
        for (const elec of mobileElectrons.current) {
          if (!isPaused) {
            elec.mesh.position.x += elec.vx * speedMult;
            elec.mesh.position.y += elec.vy * speedMult;
            elec.mesh.position.z += elec.vz * speedMult;

            // Boundaries
            if (elec.mesh.position.x < depW / 2) {
              elec.vx = Math.abs(elec.vx);
            }
            if (elec.mesh.position.x > 6.5) {
              elec.vx = -Math.abs(elec.vx);
            }
            if (Math.abs(elec.mesh.position.y) > 2.5) elec.vy *= -1;
            if (Math.abs(elec.mesh.position.z) > 1.8) elec.vz *= -1;
          }
        }
      }

      // 3. Module 3: Circuit Current Animation along Wires
      if (module === 'biasing') {
        const wireCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-6, 2.5, 0),
          new THREE.Vector3(-6, -1.4, 0),
          new THREE.Vector3(-3.5, -3.5, 0),
          new THREE.Vector3(-1.3, -3.5, 0),
          new THREE.Vector3(1.3, -3.5, 0),
          new THREE.Vector3(3.8, -3.5, 0),
          new THREE.Vector3(6, -1.4, 0),
          new THREE.Vector3(6, 2.5, 0),
          new THREE.Vector3(4.5, 2.5, 0),
          new THREE.Vector3(-4.5, 2.5, 0),
          new THREE.Vector3(-6, 2.5, 0),
        ], true);

        // Particle speed proportional to current
        let currentFlowRate = 0;
        if (physics.conductionState === 'Forward Conduction (Knee Passed)') {
          currentFlowRate = 0.003 + Math.min(0.02, (physics.currentMilliamps / 50) * 0.015);
        } else if (physics.conductionState === 'Forward Sub-Threshold') {
          currentFlowRate = 0.0008;
        } else if (physics.conductionState === 'Avalanche Breakdown') {
          currentFlowRate = -0.018; // Fast reverse flow
        } else if (biasVoltage < 0) {
          currentFlowRate = -0.0002; // Tiny reverse leakage
        }

        for (const p of circuitParticles.current) {
          if (!isPaused) {
            p.pathProgress = (p.pathProgress + currentFlowRate * speedMult + 1) % 1;
            const newPos = wireCurve.getPoint(p.pathProgress);
            p.mesh.position.copy(newPos);
          }
        }

        // Dynamic depletion width scaling in diode wafer
        if (depletionSlab.current) {
          const w = Math.max(0.1, Math.min(2.2, physics.depletionWidth * 0.6));
          depletionSlab.current.scale.x = w;
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [params, physics]);

  const handleResetCamera = () => {
    if (!controlsRef.current || !cameraRef.current) return;
    if (params.module === 'lattice') {
      cameraRef.current.position.set(0, 4, 14);
      controlsRef.current.target.set(0, 0, 0);
    } else if (params.module === 'junction') {
      cameraRef.current.position.set(0, 6, 18);
      controlsRef.current.target.set(0, 0, 0);
    } else {
      cameraRef.current.position.set(0, 2, 19);
      controlsRef.current.target.set(0, -0.5, 0);
    }
    controlsRef.current.update();
  };

  const handleSetView = (mode: '3d' | 'top' | 'front') => {
    setViewMode(mode);
    if (!controlsRef.current || !cameraRef.current) return;
    if (mode === 'top') {
      cameraRef.current.position.set(0, 24, 0.01);
      controlsRef.current.target.set(0, 0, 0);
    } else if (mode === 'front') {
      cameraRef.current.position.set(0, 0, 22);
      controlsRef.current.target.set(0, 0, 0);
    } else {
      handleResetCamera();
    }
    controlsRef.current.update();
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-[#0B1120] rounded-xl border border-slate-800 shadow-2xl flex flex-col">
      {/* 3D WebGL Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Canvas Overlay Badges & Controls */}
      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 pointer-events-auto">
        <div className="px-3 py-1.5 rounded-lg bg-slate-900/80 backdrop-blur-md border border-slate-700/60 flex items-center gap-2 shadow-lg text-xs font-mono">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
          <span className="text-slate-300 font-semibold">
            {params.module === 'lattice' && 'Module 1: Silicon/Germanium 3D Lattice'}
            {params.module === 'junction' && 'Module 2: PN Junction Formation & Barrier'}
            {params.module === 'biasing' && 'Module 3: 3D Diode Biasing & Circuit Testbed'}
          </span>
        </div>

        {params.module === 'junction' && (
          <div className="px-2.5 py-1.5 rounded-lg bg-amber-950/60 backdrop-blur-md border border-amber-500/40 text-amber-300 text-xs font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Barrier Width W = {physics.depletionWidth.toFixed(2)} µm
          </div>
        )}

        {params.module === 'biasing' && (
          <div className={`px-2.5 py-1.5 rounded-lg backdrop-blur-md border text-xs font-mono flex items-center gap-1.5 ${
            physics.currentMilliamps > 0.5
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
              : physics.conductionState === 'Avalanche Breakdown'
              ? 'bg-rose-950/60 border-rose-500/40 text-rose-300 animate-pulse'
              : 'bg-slate-900/70 border-slate-700 text-slate-300'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              physics.currentMilliamps > 0.5 ? 'bg-emerald-400' : 'bg-slate-400'
            }`} />
            Current I = {physics.currentDisplayString}
          </div>
        )}
      </div>

      {/* Floating 3D Navigation Controls Toolbar */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md p-1 rounded-lg border border-slate-700/60 shadow-lg pointer-events-auto">
        <button
          id="btn-view-3d"
          onClick={() => handleSetView('3d')}
          title="Isometric Perspective 3D"
          className={`px-2.5 py-1 rounded text-xs font-medium transition ${
            viewMode === '3d' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          3D
        </button>
        <button
          id="btn-view-front"
          onClick={() => handleSetView('front')}
          title="Front Elevation"
          className={`px-2.5 py-1 rounded text-xs font-medium transition ${
            viewMode === 'front' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Front
        </button>
        <button
          id="btn-view-top"
          onClick={() => handleSetView('top')}
          title="Top Plan View"
          className={`px-2.5 py-1 rounded text-xs font-medium transition ${
            viewMode === 'top' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Top
        </button>
        <div className="w-[1px] h-4 bg-slate-700 mx-1" />
        <button
          id="btn-reset-camera"
          onClick={handleResetCamera}
          title="Reset Orbit Camera"
          className="p-1.5 text-slate-400 hover:text-sky-300 hover:bg-slate-800 rounded transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3D Legend Footer */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-800 pointer-events-auto text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-pink-500 shadow-sm shadow-pink-500/50" />
            <span className="text-slate-300">P-Type / Holes (<span className="text-pink-400 font-mono">h⁺</span>, Boron Acceptors)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            <span className="text-slate-300">N-Type / Free Electrons (<span className="text-emerald-400 font-mono">e⁻</span>, Donor Ions)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
            <span className="text-slate-300">Depletion Barrier Zone (<span className="text-amber-400 font-mono">W</span>, Internal E-Field)</span>
          </div>
        </div>

        <div className="text-slate-400 font-mono text-[11px] flex items-center gap-1">
          <OrbitControlsIcon className="w-3.5 h-3.5 text-sky-400" />
          <span>Left-Drag: Rotate • Right-Drag: Pan • Scroll: Zoom</span>
        </div>
      </div>
    </div>
  );
};

function OrbitControlsIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 9 9" />
      <path d="m19 14 3-2-3-2" />
    </svg>
  );
}
