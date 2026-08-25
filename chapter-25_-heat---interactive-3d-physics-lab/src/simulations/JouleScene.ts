import * as THREE from 'three';
import { JouleState, CONSTANTS } from '../types';

export class JouleSimulation {
  public group: THREE.Group;
  private shaft: THREE.Mesh;
  private paddles: THREE.Group;
  private weightLeft: THREE.Group;
  private weightRight: THREE.Group;
  private stringLeft: THREE.Line;
  private stringRight: THREE.Line;
  private pulleyLeft: THREE.Mesh;
  private pulleyRight: THREE.Mesh;
  private thermometerMercury: THREE.Mesh;
  private waterParticles: THREE.Points;
  private waterParticlePositions: Float32Array;
  private waterParticleVelocities: Float32Array;
  private waterParticleColors: Float32Array;
  private waterMesh: THREE.Mesh;
  private particleCount = 180;
  private rotationAngle = 0;
  
  // Dimensions
  private cylinderRadius = 2.2;
  private cylinderHeight = 3.6;
  private maxDropHeight = 4.0;
  
  constructor() {
    this.group = new THREE.Group();

    // 1. Base platform & support stand
    const standMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.3,
    });
    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 3.8, 0.4, 32),
      standMat
    );
    standBase.position.y = -2.2;
    this.group.add(standBase);

    // Support pillars
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.9,
      roughness: 0.2,
    });
    const pillarLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6.5, 16), pillarMat);
    pillarLeft.position.set(-4.5, 1.0, 0);
    this.group.add(pillarLeft);

    const pillarRight = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6.5, 16), pillarMat);
    pillarRight.position.set(4.5, 1.0, 0);
    this.group.add(pillarRight);

    // Overhead crossbar
    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.2, 0.4), pillarMat);
    crossbar.position.set(0, 4.25, 0);
    this.group.add(crossbar);

    // 2. Calorimeter Outer Vessel (Insulated double wall with cutaway)
    const vesselMat = new THREE.MeshPhysicalMaterial({
      color: 0x64748b,
      metalness: 0.7,
      roughness: 0.2,
      transmission: 0.7,
      opacity: 0.85,
      transparent: true,
      ior: 1.5,
      side: THREE.DoubleSide,
    });
    const vessel = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cylinderRadius, this.cylinderRadius, this.cylinderHeight, 32, 1, true, 0, Math.PI * 1.5),
      vesselMat
    );
    vessel.position.y = -0.2;
    this.group.add(vessel);

    // Base of calorimeter
    const vesselBottom = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cylinderRadius, this.cylinderRadius, 0.2, 32),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 })
    );
    vesselBottom.position.y = -2.0;
    this.group.add(vesselBottom);

    // Internal stationary baffles (to prevent fluid solid rotation, per Joule's design)
    const baffleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 0.06), baffleMat);
      baffle.position.set(
        Math.cos(angle) * (this.cylinderRadius - 0.4),
        -0.3,
        Math.sin(angle) * (this.cylinderRadius - 0.4)
      );
      baffle.rotation.y = angle;
      this.group.add(baffle);
    }

    // 3. Water Volume (translucent cyan fluid)
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transmission: 0.85,
      opacity: 0.8,
      transparent: true,
      roughness: 0.1,
      ior: 1.33,
    });
    this.waterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(this.cylinderRadius - 0.05, this.cylinderRadius - 0.05, this.cylinderHeight - 0.6, 32),
      waterMat
    );
    this.waterMesh.position.y = -0.4;
    this.group.add(this.waterMesh);

    // 4. Central Vertical Shaft & Rotating Paddle Blades
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2,
    });
    this.shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 5.8, 24),
      shaftMat
    );
    this.shaft.position.y = 0.8;
    this.group.add(this.shaft);

    // String winding drum on top of shaft
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.6, 24),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.3 })
    );
    drum.position.y = 2.8;
    this.shaft.add(drum);

    // Paddle assembly attached to shaft
    this.paddles = new THREE.Group();
    const paddleMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.8,
      roughness: 0.25,
      side: THREE.DoubleSide,
    });

    const bladeLevels = [-1.4, -0.9, -0.4, 0.1];
    bladeLevels.forEach((yPos, idx) => {
      const rot = (idx * Math.PI) / 4;
      for (let arm = 0; arm < 4; arm++) {
        const angle = rot + (arm * Math.PI) / 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.05), paddleMat);
        blade.position.set(Math.cos(angle) * 0.75, yPos, Math.sin(angle) * 0.75);
        blade.rotation.y = angle + Math.PI / 2;
        this.paddles.add(blade);

        // Connecting arm rod
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), shaftMat);
        rod.position.set(Math.cos(angle) * 0.35, yPos, Math.sin(angle) * 0.35);
        rod.rotation.z = Math.PI / 2;
        rod.rotation.y = angle;
        this.paddles.add(rod);
      }
    });
    this.shaft.add(this.paddles);

    // 5. Overhead Pulleys
    const pulleyMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.2,
    });
    this.pulleyLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 24), pulleyMat);
    this.pulleyLeft.rotation.x = Math.PI / 2;
    this.pulleyLeft.position.set(-4.5, 4.25, 0);
    this.group.add(this.pulleyLeft);

    this.pulleyRight = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 24), pulleyMat);
    this.pulleyRight.rotation.x = Math.PI / 2;
    this.pulleyRight.position.set(4.5, 4.25, 0);
    this.group.add(this.pulleyRight);

    // 6. Suspended Falling Twin Weights
    const weightMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.85,
      roughness: 0.3,
    });

    this.weightLeft = new THREE.Group();
    const weightLeftBody = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.2, 24), weightMat);
    const weightLeftHook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 12, 24), shaftMat);
    weightLeftHook.position.y = 0.68;
    this.weightLeft.add(weightLeftBody, weightLeftHook);
    this.weightLeft.position.set(-4.5, 3.5, 0);
    this.group.add(this.weightLeft);

    this.weightRight = new THREE.Group();
    const weightRightBody = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.2, 24), weightMat);
    const weightRightHook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 12, 24), shaftMat);
    weightRightHook.position.y = 0.68;
    this.weightRight.add(weightRightBody, weightRightHook);
    this.weightRight.position.set(4.5, 3.5, 0);
    this.group.add(this.weightRight);

    // 7. Rigging Strings
    const stringMat = new THREE.LineBasicMaterial({ color: 0xf8fafc, linewidth: 2 });
    const stringGeoLeft = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 2.8, 0),
      new THREE.Vector3(-4.5, 4.25, 0),
      new THREE.Vector3(-4.5, 3.5, 0),
    ]);
    this.stringLeft = new THREE.Line(stringGeoLeft, stringMat);
    this.group.add(this.stringLeft);

    const stringGeoRight = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 2.8, 0),
      new THREE.Vector3(4.5, 4.25, 0),
      new THREE.Vector3(4.5, 3.5, 0),
    ]);
    this.stringRight = new THREE.Line(stringGeoRight, stringMat);
    this.group.add(this.stringRight);

    // 8. Precision Thermometer
    const thermoGroup = new THREE.Group();
    const glassStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 3.4, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.9,
        opacity: 0.9,
        transparent: true,
        roughness: 0.1,
      })
    );
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.3, roughness: 0.2 })
    );
    bulb.position.y = -1.6;
    this.thermometerMercury = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.0, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4, roughness: 0.2 })
    );
    this.thermometerMercury.position.y = -1.1;

    thermoGroup.add(glassStem, bulb, this.thermometerMercury);
    thermoGroup.position.set(1.4, 0.4, 1.2);
    this.group.add(thermoGroup);

    // 9. Water Molecules / Thermal Agitation Particles
    const pGeo = new THREE.BufferGeometry();
    this.waterParticlePositions = new Float32Array(this.particleCount * 3);
    this.waterParticleVelocities = new Float32Array(this.particleCount * 3);
    this.waterParticleColors = new Float32Array(this.particleCount * 3);

    for (let i = 0; i < this.particleCount; i++) {
      const r = Math.random() * (this.cylinderRadius - 0.35);
      const theta = Math.random() * Math.PI * 2;
      const y = -1.8 + Math.random() * (this.cylinderHeight - 0.9);

      this.waterParticlePositions[i * 3] = Math.cos(theta) * r;
      this.waterParticlePositions[i * 3 + 1] = y;
      this.waterParticlePositions[i * 3 + 2] = Math.sin(theta) * r;

      this.waterParticleVelocities[i * 3] = (Math.random() - 0.5) * 0.02;
      this.waterParticleVelocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      this.waterParticleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      this.waterParticleColors[i * 3] = 0.22;
      this.waterParticleColors[i * 3 + 1] = 0.74;
      this.waterParticleColors[i * 3 + 2] = 0.97;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(this.waterParticlePositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(this.waterParticleColors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    this.waterParticles = new THREE.Points(pGeo, pMat);
    this.group.add(this.waterParticles);
  }

  public update(state: JouleState, dt: number) {
    // 1. Rotation and falling animation
    if (state.isFalling && !state.weightsGrounded) {
      this.rotationAngle += state.paddleSpeed * dt;
      this.shaft.rotation.y = this.rotationAngle;
      this.pulleyLeft.rotation.z = -this.rotationAngle * 0.5;
      this.pulleyRight.rotation.z = this.rotationAngle * 0.5;
    }

    // Weight positions based on fallProgress (0 = top, 1 = bottom)
    const topY = 3.6;
    const bottomY = topY - (state.heightM / 5.0) * this.maxDropHeight;
    const currentY = topY - state.fallProgress * (topY - bottomY);

    this.weightLeft.position.y = currentY;
    this.weightRight.position.y = currentY;

    // Weight scale according to mass slider
    const scaleFactor = 0.7 + (state.massKg / 50) * 0.6;
    this.weightLeft.scale.set(scaleFactor, scaleFactor, scaleFactor);
    this.weightRight.scale.set(scaleFactor, scaleFactor, scaleFactor);

    // Update Rigging Strings
    const leftPoints = [
      new THREE.Vector3(0, 2.8, 0),
      new THREE.Vector3(-4.5, 4.25, 0),
      new THREE.Vector3(-4.5, currentY + 0.6 * scaleFactor, 0),
    ];
    this.stringLeft.geometry.setFromPoints(leftPoints);

    const rightPoints = [
      new THREE.Vector3(0, 2.8, 0),
      new THREE.Vector3(4.5, 4.25, 0),
      new THREE.Vector3(4.5, currentY + 0.6 * scaleFactor, 0),
    ];
    this.stringRight.geometry.setFromPoints(rightPoints);

    // 2. Thermometer Mercury Column height
    const tempDelta = Math.max(0, state.currentTempC - state.initialTempC);
    const mercuryScale = Math.min(2.8, 0.4 + tempDelta * 0.35);
    this.thermometerMercury.scale.y = mercuryScale;
    this.thermometerMercury.position.y = -1.6 + (mercuryScale * 1.0) / 2;

    // 3. Fluid Thermo-chromic color shift and molecular vibration
    // Normal water color (Cyan) -> Warm Amber -> Hot Red as T increases
    const tempNorm = Math.min(1.0, tempDelta / 6.0); // 0 (cold) to 1 (hot)
    const colorCold = new THREE.Color(0x0284c7);
    const colorWarm = new THREE.Color(0xf59e0b);
    const colorHot = new THREE.Color(0xef4444);

    let fluidColor: THREE.Color;
    if (tempNorm < 0.5) {
      fluidColor = colorCold.clone().lerp(colorWarm, tempNorm * 2.0);
    } else {
      fluidColor = colorWarm.clone().lerp(colorHot, (tempNorm - 0.5) * 2.0);
    }
    (this.waterMesh.material as THREE.MeshPhysicalMaterial).color = fluidColor;

    // Molecular agitation particles
    const agitationSpeed = 1.0 + tempNorm * 5.0 + (state.isFalling ? 8.0 : 0);
    const posAttr = this.waterParticles.geometry.attributes.position as THREE.BufferAttribute;
    const colAttr = this.waterParticles.geometry.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < this.particleCount; i++) {
      let px = this.waterParticlePositions[i * 3];
      let py = this.waterParticlePositions[i * 3 + 1];
      let pz = this.waterParticlePositions[i * 3 + 2];

      // Swirl vortex around paddles if rotating
      if (state.isFalling) {
        const angle = Math.atan2(pz, px) + (state.paddleSpeed * 0.04 * dt) / (Math.hypot(px, pz) + 0.2);
        const radius = Math.hypot(px, pz);
        px = Math.cos(angle) * radius;
        pz = Math.sin(angle) * radius;
      }

      // Random thermal jitter
      px += (Math.random() - 0.5) * 0.03 * agitationSpeed * dt * 60;
      py += (Math.random() - 0.5) * 0.03 * agitationSpeed * dt * 60;
      pz += (Math.random() - 0.5) * 0.03 * agitationSpeed * dt * 60;

      // Keep within cylinder boundary
      const r = Math.hypot(px, pz);
      if (r > this.cylinderRadius - 0.3) {
        px *= (this.cylinderRadius - 0.3) / r;
        pz *= (this.cylinderRadius - 0.3) / r;
      }
      if (py < -1.8) py = -1.8;
      if (py > 1.2) py = 1.2;

      this.waterParticlePositions[i * 3] = px;
      this.waterParticlePositions[i * 3 + 1] = py;
      this.waterParticlePositions[i * 3 + 2] = pz;

      // Particle colors
      this.waterParticleColors[i * 3] = fluidColor.r;
      this.waterParticleColors[i * 3 + 1] = fluidColor.g;
      this.waterParticleColors[i * 3 + 2] = fluidColor.b;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }
}
