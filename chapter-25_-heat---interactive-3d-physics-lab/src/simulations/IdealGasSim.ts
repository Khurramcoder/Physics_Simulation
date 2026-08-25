import * as THREE from 'three';
import { IdealGasState } from '../types';

interface Molecule {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  mesh: THREE.Mesh;
}

export class IdealGasSimulation {
  public group: THREE.Group;
  private pistonGroup: THREE.Group;
  private cylinderMesh: THREE.Mesh;
  private insulationJacket: THREE.Mesh;
  private burnerFlame: THREE.Group;
  private iceBath: THREE.Group;
  private partitionWall: THREE.Mesh;
  private isobaricWeights: THREE.Group;
  private heatFluxArrows: THREE.Group;
  private molecules: Molecule[] = [];
  private moleculeCount = 110;
  
  // Dimensions
  private cylinderRadius = 2.4;
  private cylinderHeight = 6.0;
  private minY = -2.2; // base of cylinder
  private maxY = 3.2; // max piston height (corresponds to 30 L)
  private currentPistonY = 0.5;
  private flameParticles: THREE.Points;
  private flamePositions: Float32Array;

  constructor() {
    this.group = new THREE.Group();

    // 1. Heavy Base Stand
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.25,
    });
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.4, 32), baseMat);
    basePlate.position.y = this.minY - 0.2;
    this.group.add(basePlate);

    // 2. Pyrex Glass Cylinder
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.1,
      roughness: 0.1,
      transmission: 0.88,
      opacity: 0.8,
      transparent: true,
      ior: 1.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.cylinderMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cylinderRadius, this.cylinderRadius, this.cylinderHeight, 32, 1, true),
      glassMat
    );
    this.cylinderMesh.position.y = (this.minY + this.maxY) / 2;
    this.group.add(this.cylinderMesh);

    // Graduation rings & ticks on the cylinder
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 });
    for (let v = 5; v <= 30; v += 5) {
      const normY = (v - 5) / (30 - 5);
      const ringY = this.minY + 0.4 + normY * (this.maxY - this.minY - 0.6);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(this.cylinderRadius + 0.02, 0.02, 8, 32), tickMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ringY;
      this.group.add(ring);
    }

    // Base heat-conducting bottom plate
    const bottomPlateMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2,
    });
    const bottomPlate = new THREE.Mesh(new THREE.CylinderGeometry(this.cylinderRadius, this.cylinderRadius, 0.2, 32), bottomPlateMat);
    bottomPlate.position.y = this.minY;
    this.group.add(bottomPlate);

    // 3. Insulating Outer Jacket (for Adiabatic Process Q = 0)
    const jacketMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.95,
      roughness: 0.15,
      side: THREE.DoubleSide,
    });
    this.insulationJacket = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cylinderRadius + 0.2, this.cylinderRadius + 0.2, this.cylinderHeight + 0.1, 32, 1, true),
      jacketMat
    );
    this.insulationJacket.position.y = (this.minY + this.maxY) / 2;
    this.insulationJacket.visible = false;
    this.group.add(this.insulationJacket);

    // 4. Moveable Piston Assembly
    this.pistonGroup = new THREE.Group();
    const pistonDiscMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.85,
      roughness: 0.25,
    });
    const pistonDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cylinderRadius - 0.04, this.cylinderRadius - 0.04, 0.4, 32),
      pistonDiscMat
    );
    // Rubber sealing O-ring
    const oRing = new THREE.Mesh(
      new THREE.TorusGeometry(this.cylinderRadius - 0.02, 0.05, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
    );
    oRing.rotation.x = Math.PI / 2;

    // Piston Connecting Rod
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.9, roughness: 0.2 });
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.0, 24), rodMat);
    pistonRod.position.y = 2.0;

    // Top Handle / Weight Tray
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.15, 32), pistonDiscMat);
    tray.position.y = 4.0;

    this.pistonGroup.add(pistonDisc, oRing, pistonRod, tray);
    this.pistonGroup.position.y = this.currentPistonY;
    this.group.add(this.pistonGroup);

    // 5. Isobaric External Weights
    this.isobaricWeights = new THREE.Group();
    const weightBlockMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.3 });
    for (let i = 0; i < 3; i++) {
      const wBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 24), weightBlockMat);
      const angle = (i * Math.PI * 2) / 3;
      wBlock.position.set(Math.cos(angle) * 0.9, 4.25, Math.sin(angle) * 0.9);
      this.isobaricWeights.add(wBlock);
    }
    this.isobaricWeights.visible = false;
    this.pistonGroup.add(this.isobaricWeights);

    // 6. Partition Wall (for Free Expansion into Vacuum)
    const partitionMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.6,
      roughness: 0.3,
    });
    this.partitionWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 4.5, this.cylinderRadius * 2),
      partitionMat
    );
    this.partitionWall.position.set(0, 0.4, 0);
    this.partitionWall.visible = false;
    this.group.add(this.partitionWall);

    // 7. Heat Flux Flow Indicators
    this.heatFluxArrows = new THREE.Group();
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    for (let i = 0; i < 5; i++) {
      const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 16), arrowMat);
      arrowCone.position.set(-1.4 + i * 0.7, this.minY - 0.5, 0);
      arrowCone.rotation.z = Math.PI; // pointing up
      this.heatFluxArrows.add(arrowCone);
    }
    this.heatFluxArrows.visible = false;
    this.group.add(this.heatFluxArrows);

    // 8. Bunsen Burner & Fire Effect
    this.burnerFlame = new THREE.Group();
    const burnerNozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.6, 1.2, 24),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.3 })
    );
    burnerNozzle.position.y = this.minY - 1.2;
    this.burnerFlame.add(burnerNozzle);

    // Flame particles
    const flameCount = 50;
    this.flamePositions = new Float32Array(flameCount * 3);
    for (let i = 0; i < flameCount; i++) {
      this.flamePositions[i * 3] = (Math.random() - 0.5) * 0.8;
      this.flamePositions[i * 3 + 1] = this.minY - 0.5 + Math.random() * 0.7;
      this.flamePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
    }
    const flameGeo = new THREE.BufferGeometry();
    flameGeo.setAttribute('position', new THREE.BufferAttribute(this.flamePositions, 3));
    const flameParticleMat = new THREE.PointsMaterial({
      size: 0.3,
      color: 0xf97316,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    this.flameParticles = new THREE.Points(flameGeo, flameParticleMat);
    this.burnerFlame.add(this.flameParticles);
    this.burnerFlame.visible = false;
    this.group.add(this.burnerFlame);

    // 9. Ice Bath Cooler
    this.iceBath = new THREE.Group();
    const iceBucket = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.5, 1.0, 32, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transmission: 0.6, roughness: 0.2, transparent: true, opacity: 0.7 })
    );
    iceBucket.position.y = this.minY - 0.6;
    this.iceBath.add(iceBucket);
    this.iceBath.visible = false;
    this.group.add(this.iceBath);

    // 10. Gas Molecules Simulation
    const molGeo = new THREE.SphereGeometry(0.12, 16, 16);
    for (let i = 0; i < this.moleculeCount; i++) {
      const molMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.2,
        roughness: 0.3,
        emissive: 0x0284c7,
        emissiveIntensity: 0.3,
      });
      const mesh = new THREE.Mesh(molGeo, molMat);

      // Random starting positions inside cylinder
      const r = Math.random() * (this.cylinderRadius - 0.3);
      const angle = Math.random() * Math.PI * 2;
      const y = this.minY + 0.3 + Math.random() * 2.0;

      const pos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 2.5
      );

      mesh.position.copy(pos);
      this.group.add(mesh);

      this.molecules.push({ pos, vel, mesh });
    }
  }

  public update(state: IdealGasState, dt: number) {
    // 1. Calculate Piston Target Y from Volume (5L -> minY + 0.4, 30L -> maxY)
    const normVol = (state.volumeL - 5) / (30 - 5);
    const targetY = this.minY + 0.4 + normVol * (this.maxY - this.minY - 0.6);
    
    // Smooth piston movement
    this.currentPistonY += (targetY - this.currentPistonY) * Math.min(1.0, dt * 8.0);
    this.pistonGroup.position.y = this.currentPistonY;

    // 2. Visual States for Modes
    this.insulationJacket.visible = state.process === 'ADIABATIC' || state.isInsulated;
    this.isobaricWeights.visible = state.process === 'ISOBARIC';
    this.partitionWall.visible = state.process === 'FREE_EXPANSION' && !state.isBarrierRemoved;

    // Heat Source & Cooler visual states
    this.burnerFlame.visible = state.heatSourceState === 'HEATING' || state.flameIntensity > 0.05;
    this.iceBath.visible = state.heatSourceState === 'COOLING' || state.iceIntensity > 0.05;

    // Flame flicker animation
    if (this.burnerFlame.visible) {
      const posAttr = this.flameParticles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < 50; i++) {
        this.flamePositions[i * 3 + 1] += dt * 3.0;
        if (this.flamePositions[i * 3 + 1] > this.minY + 0.2) {
          this.flamePositions[i * 3 + 1] = this.minY - 0.6;
          this.flamePositions[i * 3] = (Math.random() - 0.5) * 1.0;
          this.flamePositions[i * 3 + 2] = (Math.random() - 0.5) * 1.0;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Heat flux animation
    if (state.heatSourceState !== 'OFF' && state.process !== 'ADIABATIC') {
      this.heatFluxArrows.visible = true;
      const isHeating = state.heatSourceState === 'HEATING';
      this.heatFluxArrows.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const arrowMat = mesh.material as THREE.MeshBasicMaterial;
        arrowMat.color.setHex(isHeating ? 0xf97316 : 0x38bdf8);
        mesh.rotation.z = isHeating ? Math.PI : 0; // pointing up or down
        mesh.position.y = this.minY - 0.6 + Math.sin(Date.now() * 0.005 + idx) * 0.15;
      });
    } else {
      this.heatFluxArrows.visible = false;
    }

    // 3. Maxwell-Boltzmann Speed & Temperature Color
    // Temperature range ~ 150K to 600K
    const speedFactor = Math.sqrt(state.temperatureK / 300);
    const tempNorm = Math.max(0, Math.min(1, (state.temperatureK - 150) / 450));

    const coldColor = new THREE.Color(0x0284c7);
    const midColor = new THREE.Color(0xf59e0b);
    const hotColor = new THREE.Color(0xef4444);
    let gasColor: THREE.Color;
    if (tempNorm < 0.5) {
      gasColor = coldColor.clone().lerp(midColor, tempNorm * 2.0);
    } else {
      gasColor = midColor.clone().lerp(hotColor, (tempNorm - 0.5) * 2.0);
    }

    // 4. Update Molecular Kinematics & Elastic Collisions
    const effectiveMaxY = this.currentPistonY - 0.2;
    const effectiveMinY = this.minY + 0.15;
    const effectiveRadius = this.cylinderRadius - 0.2;
    const isFreeExpPartitionActive = state.process === 'FREE_EXPANSION' && !state.isBarrierRemoved;

    for (let i = 0; i < this.molecules.length; i++) {
      const mol = this.molecules[i];

      // Update position
      mol.pos.x += mol.vel.x * speedFactor * dt * 2.2;
      mol.pos.y += mol.vel.y * speedFactor * dt * 2.2;
      mol.pos.z += mol.vel.z * speedFactor * dt * 2.2;

      // Elastic reflection from cylinder wall
      const r = Math.hypot(mol.pos.x, mol.pos.z);
      if (r > effectiveRadius) {
        const nx = mol.pos.x / r;
        const nz = mol.pos.z / r;
        const dot = mol.vel.x * nx + mol.vel.z * nz;
        mol.vel.x -= 2 * dot * nx;
        mol.vel.z -= 2 * dot * nz;
        mol.pos.x = nx * effectiveRadius;
        mol.pos.z = nz * effectiveRadius;
      }

      // Elastic reflection from floor
      if (mol.pos.y < effectiveMinY) {
        mol.pos.y = effectiveMinY;
        mol.vel.y = Math.abs(mol.vel.y);
      }

      // Elastic reflection from moving piston
      if (mol.pos.y > effectiveMaxY) {
        mol.pos.y = effectiveMaxY;
        mol.vel.y = -Math.abs(mol.vel.y);
      }

      // Free expansion barrier constraint
      if (isFreeExpPartitionActive) {
        if (mol.pos.x > -0.1) {
          mol.pos.x = -0.1;
          mol.vel.x = -Math.abs(mol.vel.x);
        }
      }

      // Update 3D mesh
      mol.mesh.position.copy(mol.pos);
      const molMat = mol.mesh.material as THREE.MeshStandardMaterial;
      molMat.color = gasColor;
      molMat.emissive = gasColor;
      molMat.emissiveIntensity = 0.25 + tempNorm * 0.4;
    }
  }
}
