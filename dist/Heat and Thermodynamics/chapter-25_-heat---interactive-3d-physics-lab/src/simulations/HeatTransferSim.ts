import * as THREE from 'three';
import { HeatTransferState, MATERIAL_DATA } from '../types';

export class HeatTransferSimulation {
  public group: THREE.Group;
  private conductionGroup: THREE.Group;
  private convectionGroup: THREE.Group;
  private radiationGroup: THREE.Group;

  // Conduction objects
  private latticeAtoms: Array<{
    mesh: THREE.Mesh;
    basePos: THREE.Vector3;
    xNorm: number; // 0 (hot) to 1 (cold)
  }> = [];
  private hotBlock: THREE.Mesh;
  private coldBlock: THREE.Mesh;
  private phononParticles: THREE.Points;
  private phononPositions: Float32Array;

  // Convection objects
  private fluidParticles: Array<{
    pos: THREE.Vector3;
    angle: number;
    radius: number;
    loopSide: -1 | 1;
    speed: number;
  }> = [];
  private convectionPoints: THREE.Points;
  private convectionPositions: Float32Array;
  private convectionColors: Float32Array;
  private convectionVessel: THREE.Mesh;

  // Radiation objects
  private emitterSphere: THREE.Mesh;
  private emitterGlow: THREE.Mesh;
  private targetPlate: THREE.Mesh;
  private waveRings: THREE.Mesh[] = [];
  private photonParticles: THREE.Points;
  private photonPositions: Float32Array;

  private time = 0;

  constructor() {
    this.group = new THREE.Group();

    this.conductionGroup = new THREE.Group();
    this.convectionGroup = new THREE.Group();
    this.radiationGroup = new THREE.Group();

    this.group.add(this.conductionGroup);
    this.group.add(this.convectionGroup);
    this.group.add(this.radiationGroup);

    this.initConduction();
    this.initConvection();
    this.initRadiation();
  }

  // -------------------------------------------------------------
  // 1. CONDUCTION SUB-SCENE
  // -------------------------------------------------------------
  private initConduction() {
    // Hot Reservoir (Left)
    const hotMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xd97706,
      emissiveIntensity: 0.5,
      metalness: 0.6,
      roughness: 0.3,
    });
    this.hotBlock = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 3.2), hotMat);
    this.hotBlock.position.set(-4.0, 0, 0);
    this.conductionGroup.add(this.hotBlock);

    // Cold Reservoir (Right)
    const coldMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.4,
      metalness: 0.6,
      roughness: 0.3,
    });
    this.coldBlock = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 3.2), coldMat);
    this.coldBlock.position.set(4.0, 0, 0);
    this.conductionGroup.add(this.coldBlock);

    // Crystal Lattice Matrix (11 columns along X, 3 rows along Y, 3 layers along Z)
    const atomGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const cols = 11;
    const rows = 3;
    const layers = 3;

    for (let ix = 0; ix < cols; ix++) {
      const xNorm = ix / (cols - 1);
      const x = -3.0 + xNorm * 6.0;

      for (let iy = 0; iy < rows; iy++) {
        const y = -0.8 + (iy / (rows - 1)) * 1.6;
        for (let iz = 0; iz < layers; iz++) {
          const z = -0.8 + (iz / (layers - 1)) * 1.6;

          const atomMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 0.4,
            roughness: 0.2,
          });
          const mesh = new THREE.Mesh(atomGeo, atomMat);
          const basePos = new THREE.Vector3(x, y, z);
          mesh.position.copy(basePos);

          this.conductionGroup.add(mesh);
          this.latticeAtoms.push({ mesh, basePos, xNorm });
        }
      }
    }

    // Lattice Phonon Energy Packets (flowing from hot to cold)
    const phononCount = 40;
    this.phononPositions = new Float32Array(phononCount * 3);
    for (let i = 0; i < phononCount; i++) {
      this.phononPositions[i * 3] = -3.0 + Math.random() * 6.0;
      this.phononPositions[i * 3 + 1] = -0.8 + Math.random() * 1.6;
      this.phononPositions[i * 3 + 2] = -0.8 + Math.random() * 1.6;
    }
    const phononGeo = new THREE.BufferGeometry();
    phononGeo.setAttribute('position', new THREE.BufferAttribute(this.phononPositions, 3));
    const phononMat = new THREE.PointsMaterial({
      color: 0xfacc15,
      size: 0.22,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    this.phononParticles = new THREE.Points(phononGeo, phononMat);
    this.conductionGroup.add(this.phononParticles);
  }

  // -------------------------------------------------------------
  // 2. CONVECTION SUB-SCENE (Rayleigh-Bénard Fluid Cell)
  // -------------------------------------------------------------
  private initConvection() {
    // Fluid Vessel Tank (Glass)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transmission: 0.9,
      opacity: 0.8,
      transparent: true,
      roughness: 0.1,
      side: THREE.DoubleSide,
    });
    this.convectionVessel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.8, 2.2), glassMat);
    this.convectionGroup.add(this.convectionVessel);

    // Heated Bottom Plate (Red/Amber)
    const bottomPlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.3, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xd97706, emissiveIntensity: 0.6 })
    );
    bottomPlate.position.y = -2.45;
    this.convectionGroup.add(bottomPlate);

    // Cooled Top Plate (Cyan/Blue)
    const topPlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.3, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.4 })
    );
    topPlate.position.y = 2.45;
    this.convectionGroup.add(topPlate);

    // Fluid circulation particles (200 particles)
    const count = 220;
    this.convectionPositions = new Float32Array(count * 3);
    this.convectionColors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const loopSide: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.6 + Math.random() * 0.9;
      const speed = 0.8 + Math.random() * 0.4;

      this.fluidParticles.push({
        pos: new THREE.Vector3(),
        angle,
        radius,
        loopSide,
        speed,
      });
    }

    const convGeo = new THREE.BufferGeometry();
    convGeo.setAttribute('position', new THREE.BufferAttribute(this.convectionPositions, 3));
    convGeo.setAttribute('color', new THREE.BufferAttribute(this.convectionColors, 3));
    const convMat = new THREE.PointsMaterial({
      size: 0.26,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    this.convectionPoints = new THREE.Points(convGeo, convMat);
    this.convectionGroup.add(this.convectionPoints);
  }

  // -------------------------------------------------------------
  // 3. RADIATION SUB-SCENE (Wien's Law & Stefan-Boltzmann)
  // -------------------------------------------------------------
  private initRadiation() {
    // Thermal Emitter Sphere (Sun / Blackbody)
    const emitterGeo = new THREE.SphereGeometry(1.6, 32, 32);
    const emitterMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });
    this.emitterSphere = new THREE.Mesh(emitterGeo, emitterMat);
    this.emitterSphere.position.set(-3.6, 0, 0);
    this.radiationGroup.add(this.emitterSphere);

    // Glowing Halo
    const glowGeo = new THREE.SphereGeometry(1.85, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.35,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
    this.emitterGlow = new THREE.Mesh(glowGeo, glowMat);
    this.emitterSphere.add(this.emitterGlow);

    // Absorber Target Plate
    const targetMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.8,
      roughness: 0.3,
    });
    this.targetPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.3, 32), targetMat);
    this.targetPlate.rotation.z = Math.PI / 2;
    this.targetPlate.position.set(4.0, 0, 0);
    this.radiationGroup.add(this.targetPlate);

    // Expanding Radiation Wavefront Rings
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.5, 0.58, 32),
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide,
        })
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(-3.6, 0, 0);
      this.waveRings.push(ring);
      this.radiationGroup.add(ring);
    }

    // Stream of Photons
    const photonCount = 60;
    this.photonPositions = new Float32Array(photonCount * 3);
    for (let i = 0; i < photonCount; i++) {
      this.photonPositions[i * 3] = -3.6 + Math.random() * 7.6;
      this.photonPositions[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
      this.photonPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const photonGeo = new THREE.BufferGeometry();
    photonGeo.setAttribute('position', new THREE.BufferAttribute(this.photonPositions, 3));
    const photonMat = new THREE.PointsMaterial({
      size: 0.2,
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    this.photonParticles = new THREE.Points(photonGeo, photonMat);
    this.radiationGroup.add(this.photonParticles);
  }

  // -------------------------------------------------------------
  // UPDATE LOOP
  // -------------------------------------------------------------
  public update(state: HeatTransferState, dt: number) {
    this.time += dt;

    // Toggle sub-scene visibility
    this.conductionGroup.visible = state.mode === 'CONDUCTION';
    this.convectionGroup.visible = state.mode === 'CONVECTION';
    this.radiationGroup.visible = state.mode === 'RADIATION';

    if (state.mode === 'CONDUCTION') {
      this.updateConduction(state, dt);
    } else if (state.mode === 'CONVECTION') {
      this.updateConvection(state, dt);
    } else if (state.mode === 'RADIATION') {
      this.updateRadiation(state, dt);
    }
  }

  private updateConduction(state: HeatTransferState, dt: number) {
    const kNorm = Math.min(1.0, state.thermalConductivityK / 401);
    const tempDelta = state.tempHotC - state.tempColdC;
    const hotColor = new THREE.Color(0xef4444);
    const coldColor = new THREE.Color(0x0284c7);

    // Adjust rod length & area scale in 3D
    const lengthScale = state.lengthM / 1.0; // 0.5 to 2.0
    const areaScale = Math.sqrt(state.areaM2 / 0.01); // e.g. 0.7 to 1.5

    this.hotBlock.position.x = -3.2 * lengthScale - 0.8;
    this.coldBlock.position.x = 3.2 * lengthScale + 0.8;

    // Update Lattice Atoms (Vibration Amplitude based on local temperature)
    for (let i = 0; i < this.latticeAtoms.length; i++) {
      const item = this.latticeAtoms[i];
      // Local temperature: T(x) = Th - xNorm * (Th - Tc)
      const localTempC = state.tempHotC - item.xNorm * tempDelta;
      const tNorm = Math.max(0, Math.min(1, (localTempC - state.tempColdC) / Math.max(1, tempDelta)));

      // Vibration amplitude higher at hot end
      const amp = (0.02 + tNorm * 0.12) * (0.8 + kNorm * 0.4);
      const freq = 12.0 + tNorm * 18.0;

      const jitterX = Math.sin(this.time * freq + i * 1.5) * amp;
      const jitterY = Math.cos(this.time * freq * 1.2 + i * 2.1) * amp;
      const jitterZ = Math.sin(this.time * freq * 0.8 + i * 0.7) * amp;

      item.mesh.position.set(
        (item.basePos.x * lengthScale) + jitterX,
        (item.basePos.y * areaScale) + jitterY,
        (item.basePos.z * areaScale) + jitterZ
      );

      // Color gradient along rod
      const atomMat = item.mesh.material as THREE.MeshStandardMaterial;
      atomMat.color.copy(coldColor).lerp(hotColor, tNorm);
      atomMat.emissive.copy(coldColor).lerp(hotColor, tNorm);
      atomMat.emissiveIntensity = 0.2 + tNorm * 0.5;
    }

    // Phonon energy packets flow
    const posAttr = this.phononParticles.geometry.attributes.position as THREE.BufferAttribute;
    const flowSpeed = (1.5 + kNorm * 4.5) * (tempDelta / 100);
    const leftX = -3.0 * lengthScale;
    const rightX = 3.0 * lengthScale;

    for (let i = 0; i < 40; i++) {
      this.phononPositions[i * 3] += flowSpeed * dt;
      if (this.phononPositions[i * 3] > rightX) {
        this.phononPositions[i * 3] = leftX;
        this.phononPositions[i * 3 + 1] = (-0.8 + Math.random() * 1.6) * areaScale;
        this.phononPositions[i * 3 + 2] = (-0.8 + Math.random() * 1.6) * areaScale;
      }
    }
    posAttr.needsUpdate = true;
  }

  private updateConvection(state: HeatTransferState, dt: number) {
    const deltaT = state.convectionDeltaT; // e.g. 10 to 100 °C
    const viscosityFactor = state.fluidViscosity === 'LOW' ? 1.4 : state.fluidViscosity === 'HIGH' ? 0.6 : 1.0;
    const speedMultiplier = (0.5 + (deltaT / 60) * 1.5) * viscosityFactor;

    const hotColor = new THREE.Color(0xf97316);
    const coldColor = new THREE.Color(0x38bdf8);

    const posAttr = this.convectionPoints.geometry.attributes.position as THREE.BufferAttribute;
    const colAttr = this.convectionPoints.geometry.attributes.color as THREE.BufferAttribute;

    const centerX = 1.6; // Center offset for left/right convection loops
    const centerY = 0;

    for (let i = 0; i < this.fluidParticles.length; i++) {
      const p = this.fluidParticles[i];

      // Counter-rotating convection cells:
      // Left cell rotates clockwise, Right cell rotates counter-clockwise
      // -> Center fluid goes UP, outer fluid goes DOWN
      p.angle += (p.loopSide === -1 ? 1 : -1) * p.speed * speedMultiplier * dt;

      const loopCenterX = p.loopSide * centerX;
      const rx = p.radius * 1.35;
      const ry = p.radius * 1.7;

      const x = loopCenterX + Math.sin(p.angle) * rx;
      const y = centerY + Math.cos(p.angle) * ry;
      const z = (Math.sin(i * 3.7) * 0.7);

      this.convectionPositions[i * 3] = x;
      this.convectionPositions[i * 3 + 1] = y;
      this.convectionPositions[i * 3 + 2] = z;

      // Color particle based on vertical position (bottom = hot orange, top = cool cyan)
      const tNorm = Math.max(0, Math.min(1, (-y + 1.8) / 3.6)); // 1 at bottom, 0 at top
      const c = coldColor.clone().lerp(hotColor, tNorm);

      this.convectionColors[i * 3] = c.r;
      this.convectionColors[i * 3 + 1] = c.g;
      this.convectionColors[i * 3 + 2] = c.b;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  private updateRadiation(state: HeatTransferState, dt: number) {
    const T = state.sourceTempK; // e.g. 500 to 3000 K

    // Wien's Displacement Law color mapping
    let emissiveHex = 0xef4444;
    let sphereColor = new THREE.Color(0xf97316);

    if (T < 800) {
      emissiveHex = 0x991b1b; // Dull deep red
      sphereColor.setHex(0x7f1d1d);
    } else if (T < 1600) {
      emissiveHex = 0xf97316; // Orange
      sphereColor.setHex(0xf97316);
    } else if (T < 2800) {
      emissiveHex = 0xfacc15; // Yellow-amber
      sphereColor.setHex(0xfef08a);
    } else {
      emissiveHex = 0x67e8f9; // Hot bluish white
      sphereColor.setHex(0xe0f2fe);
    }

    const emitterMat = this.emitterSphere.material as THREE.MeshStandardMaterial;
    emitterMat.color = sphereColor;
    emitterMat.emissive.setHex(emissiveHex);
    emitterMat.emissiveIntensity = Math.min(2.0, 0.4 + (T / 2000) * 1.2);

    const glowMat = this.emitterGlow.material as THREE.MeshBasicMaterial;
    glowMat.color.setHex(emissiveHex);
    glowMat.opacity = Math.min(0.6, 0.2 + (T / 3000) * 0.4);

    // Expand wave rings
    const waveSpeed = 2.4;
    this.waveRings.forEach((ring, idx) => {
      const ringMat = ring.material as THREE.MeshBasicMaterial;
      ringMat.color.setHex(emissiveHex);

      const progress = ((this.time * waveSpeed + idx * 0.8) % 4.0) / 4.0;
      const x = -3.6 + progress * 7.6;
      ring.position.x = x;
      const scale = 0.6 + progress * 2.8;
      ring.scale.set(scale, scale, scale);
      ringMat.opacity = (1.0 - progress) * 0.7;
    });

    // Stream photon particles
    const posAttr = this.photonParticles.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < 60; i++) {
      this.photonPositions[i * 3] += dt * (3.5 + (T / 1500) * 2.0);
      if (this.photonPositions[i * 3] > 4.0) {
        this.photonPositions[i * 3] = -3.6;
        this.photonPositions[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
        this.photonPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
      }
    }
    posAttr.needsUpdate = true;

    // Target plate warming effect
    const targetMat = this.targetPlate.material as THREE.MeshStandardMaterial;
    const absorbedNorm = Math.min(1.0, state.radiationPowerW / 800);
    targetMat.emissive.setHex(0xf97316);
    targetMat.emissiveIntensity = absorbedNorm * 0.6;
  }
}
