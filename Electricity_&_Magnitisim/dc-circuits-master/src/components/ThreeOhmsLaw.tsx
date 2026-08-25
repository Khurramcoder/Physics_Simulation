import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MathFormula } from "./MathFormula";
import { Zap, Flame, RotateCcw, TrendingUp, Sliders } from "lucide-react";

export const ThreeOhmsLaw: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphCanvasRef = useRef<HTMLCanvasElement>(null);
  const [voltage, setVoltage] = useState<number>(12.0); // Volts
  const [resistance, setResistance] = useState<number>(50.0); // Ohms
  const [isThermalView, setIsThermalView] = useState<boolean>(false);

  // Physics calculations
  const current = voltage / Math.max(0.1, resistance); // Amperes
  const power = voltage * current; // Watts (Joule heating)

  // Color code helper for 4-band resistor
  // Band colors: Black(0), Brown(1), Red(2), Orange(3), Yellow(4), Green(5), Blue(6), Violet(7), Gray(8), White(9), Gold(0.1), Silver(0.01)
  const COLOR_HEX: { [key: number]: string } = {
    0: "#000000",
    1: "#8B4513",
    2: "#FF0000",
    3: "#FF8C00",
    4: "#FFD700",
    5: "#22C55E",
    6: "#3B82F6",
    7: "#A855F7",
    8: "#6B7280",
    9: "#FFFFFF",
  };

  const getResistorBands = (val: number) => {
    let rounded = Math.round(val);
    if (rounded < 1) rounded = 1;
    const str = rounded.toString();
    const digit1 = parseInt(str[0]) || 1;
    const digit2 = str.length > 1 ? parseInt(str[1]) : 0;
    const multiplierExp = Math.max(0, str.length - 2);

    return {
      band1: COLOR_HEX[digit1] || "#8B4513",
      band2: COLOR_HEX[digit2] || "#000000",
      multiplier: COLOR_HEX[multiplierExp] || "#8B4513",
      tolerance: "#D4AF37", // Gold = 5%
    };
  };

  const bands = getResistorBands(resistance);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    resistorBody: THREE.Mesh | null;
    heatParticles: THREE.Points | null;
    band1Mesh: THREE.Mesh | null;
    band2Mesh: THREE.Mesh | null;
    band3Mesh: THREE.Mesh | null;
    band4Mesh: THREE.Mesh | null;
    wireElectrons: THREE.Points | null;
    reqId: number | null;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    resistorBody: null,
    heatParticles: null,
    band1Mesh: null,
    band2Mesh: null,
    band3Mesh: null,
    band4Mesh: null,
    wireElectrons: null,
    reqId: null,
  });

  const stateRef = useRef({
    voltage,
    resistance,
    current,
    power,
    isThermalView,
    bands,
  });

  useEffect(() => {
    stateRef.current = {
      voltage,
      resistance,
      current,
      power,
      isThermalView,
      bands,
    };
  }, [voltage, resistance, current, power, isThermalView, bands]);

  // 3D Scene Initialization
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.5, 9);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.replaceChildren(renderer.domElement);

    // Ambient & Directional Lights
    const ambLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    dirLight.position.set(4, 8, 6);
    scene.add(dirLight);

    // Resistor Body (Realistic Ceramic / Carbon Film profile)
    const resistorGeo = new THREE.CylinderGeometry(0.85, 0.85, 3.2, 32);
    resistorGeo.rotateZ(Math.PI / 2);
    const resistorMat = new THREE.MeshStandardMaterial({
      color: 0xd6c2a5, // Beige ceramic base
      roughness: 0.5,
      metalness: 0.1,
    });
    const resistorBody = new THREE.Mesh(resistorGeo, resistorMat);
    resistorBody.position.set(0, 0, 0);
    scene.add(resistorBody);

    // Resistor End Metal Caps
    const endCapGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.35, 32);
    endCapGeo.rotateZ(Math.PI / 2);
    const endCapMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.2,
    });

    const leftCap = new THREE.Mesh(endCapGeo, endCapMat);
    leftCap.position.set(-1.6, 0, 0);
    scene.add(leftCap);

    const rightCap = new THREE.Mesh(endCapGeo, endCapMat);
    rightCap.position.set(1.6, 0, 0);
    scene.add(rightCap);

    // Axial Lead Wires
    const leadGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.0, 16);
    leadGeo.rotateZ(Math.PI / 2);
    const leadMat = new THREE.MeshStandardMaterial({
      color: 0xc0c0c0,
      metalness: 0.95,
      roughness: 0.1,
    });

    const leftLead = new THREE.Mesh(leadGeo, leadMat);
    leftLead.position.set(-3.2, 0, 0);
    scene.add(leftLead);

    const rightLead = new THREE.Mesh(leadGeo, leadMat);
    rightLead.position.set(3.2, 0, 0);
    scene.add(rightLead);

    // Color Bands
    const bandRingGeo = new THREE.CylinderGeometry(0.86, 0.86, 0.22, 32);
    bandRingGeo.rotateZ(Math.PI / 2);

    const band1Mesh = new THREE.Mesh(bandRingGeo, new THREE.MeshBasicMaterial({ color: bands.band1 }));
    band1Mesh.position.set(-0.9, 0, 0);
    scene.add(band1Mesh);

    const band2Mesh = new THREE.Mesh(bandRingGeo, new THREE.MeshBasicMaterial({ color: bands.band2 }));
    band2Mesh.position.set(-0.3, 0, 0);
    scene.add(band2Mesh);

    const band3Mesh = new THREE.Mesh(bandRingGeo, new THREE.MeshBasicMaterial({ color: bands.multiplier }));
    band3Mesh.position.set(0.3, 0, 0);
    scene.add(band3Mesh);

    const band4Mesh = new THREE.Mesh(bandRingGeo, new THREE.MeshBasicMaterial({ color: bands.tolerance }));
    band4Mesh.position.set(0.9, 0, 0);
    scene.add(band4Mesh);

    // Heat particles (Thermal convection visualization)
    const particleCount = 100;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 3;
      pPos[i * 3 + 1] = Math.random() * 2.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf97316,
      size: 0.09,
      transparent: true,
      opacity: 0.6,
    });
    const heatParticles = new THREE.Points(pGeo, pMat);
    scene.add(heatParticles);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      resistorBody,
      heatParticles,
      band1Mesh,
      band2Mesh,
      band3Mesh,
      band4Mesh,
      wireElectrons: null,
      reqId: null,
    };

    let clock = 0;
    const animate = () => {
      clock += 0.02;
      const cur = stateRef.current;

      // Update color bands
      if (band1Mesh && band2Mesh && band3Mesh) {
        (band1Mesh.material as THREE.MeshBasicMaterial).color.set(cur.bands.band1);
        (band2Mesh.material as THREE.MeshBasicMaterial).color.set(cur.bands.band2);
        (band3Mesh.material as THREE.MeshBasicMaterial).color.set(cur.bands.multiplier);
      }

      // Thermal Infrared View / Heat Glow
      if (resistorBody) {
        const mat = resistorBody.material as THREE.MeshStandardMaterial;
        if (cur.isThermalView) {
          // Heat intensity proportional to power P = I^2 R
          const heatRatio = Math.min(1.0, cur.power / 10.0);
          mat.color.setHSL(0.08 - heatRatio * 0.08, 0.9, 0.4 + heatRatio * 0.3);
          mat.emissive.setHex(heatRatio > 0.3 ? 0xef4444 : 0x7c2d12);
          mat.emissiveIntensity = heatRatio * 1.5;
        } else {
          mat.color.set(0xd6c2a5);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      }

      // Animate heat particles rising
      if (heatParticles) {
        const pos = heatParticles.geometry.attributes.position.array as Float32Array;
        const heatIntensity = Math.min(2.0, cur.power / 5.0);
        heatParticles.visible = cur.isThermalView || cur.power > 1.0;

        for (let i = 0; i < particleCount; i++) {
          pos[i * 3 + 1] += 0.015 * heatIntensity;
          pos[i * 3] += Math.sin(clock * 5 + i) * 0.005;
          if (pos[i * 3 + 1] > 2.8) {
            pos[i * 3 + 1] = 0.2;
            pos[i * 3] = (Math.random() - 0.5) * 2.8;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
          }
        }
        heatParticles.geometry.attributes.position.needsUpdate = true;
      }

      // Subtle scene orbit
      camera.position.x = Math.sin(clock * 0.2) * 0.6;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      sceneRefs.current.reqId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (sceneRefs.current.reqId) cancelAnimationFrame(sceneRefs.current.reqId);
      renderer.dispose();
    };
  }, []);

  // Live 2D V-I Graph Canvas
  useEffect(() => {
    if (!graphCanvasRef.current) return;
    const canvas = graphCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const pad = 42;
    const gw = width - pad * 2;
    const gh = height - pad * 2;

    // Grid lines
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad + (gh / 5) * i;
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(width - pad, y);
      ctx.stroke();

      const x = pad + (gw / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, height - pad);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, pad);
    ctx.lineTo(pad, height - pad);
    ctx.lineTo(width - pad, height - pad);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("Current I (Amperes)", width / 2, height - 10);

    ctx.save();
    ctx.translate(14, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Voltage V (Volts)", 0, 0);
    ctx.restore();

    // Max scale bounds
    const maxI = 1.0; // 1.0 A full scale
    const maxV = 30.0; // 30 V full scale

    // V-I Characteristic Line (V = I * R)
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pad, height - pad);

    const endI = maxI;
    const endV = endI * resistance;
    const lineX = pad + (endI / maxI) * gw;
    const lineY = height - pad - (Math.min(maxV, endV) / maxV) * gh;
    ctx.lineTo(lineX, lineY);
    ctx.stroke();

    // Operating point
    const opX = pad + (Math.min(maxI, current) / maxI) * gw;
    const opY = height - pad - (Math.min(maxV, voltage) / maxV) * gh;

    // Dotted projection lines
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(opX, height - pad);
    ctx.lineTo(opX, opY);
    ctx.lineTo(pad, opY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Operating Q-Point Circle
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(opX, opY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Text Badge
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px monospace";
    ctx.fillText(`Q(${current.toFixed(2)}A, ${voltage.toFixed(1)}V)`, opX + 10, opY - 8);
  }, [voltage, resistance, current]);

  return (
    <div id="module-ohms-law" className="relative w-full rounded-2xl bg-slate-900/90 border border-emerald-500/30 overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col xl:flex-row">
      {/* 3D Viewport */}
      <div className="relative w-full xl:w-7/12 h-[420px] sm:h-[500px] bg-slate-950 flex items-center justify-center">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* 3D Resistor Color Code Ribbon */}
        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-emerald-500/40 text-xs font-mono flex items-center gap-2 backdrop-blur">
            <span className="text-emerald-400 font-semibold">Resistor Color Code:</span>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full border border-slate-700 shadow" style={{ backgroundColor: bands.band1 }} />
              <span className="w-3 h-3 rounded-full border border-slate-700 shadow" style={{ backgroundColor: bands.band2 }} />
              <span className="w-3 h-3 rounded-full border border-slate-700 shadow" style={{ backgroundColor: bands.multiplier }} />
              <span className="w-3 h-3 rounded-full border border-slate-700 shadow" style={{ backgroundColor: bands.tolerance }} />
            </div>
            <span className="text-slate-300 font-bold">{resistance.toFixed(0)} Ω ± 5%</span>
          </div>
        </div>

        {/* Action HUD */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 backdrop-blur">
          <div className="flex items-center gap-2">
            <button
              id="btn-thermal-ir-toggle"
              onClick={() => setIsThermalView(!isThermalView)}
              className={`p-2 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                isThermalView
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/50"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              <Flame className="w-4 h-4 text-rose-400" />
              Thermal IR Mode: {isThermalView ? "ACTIVE" : "OFF"}
            </button>
            <button
              id="btn-reset-ohms-law"
              onClick={() => {
                setVoltage(12.0);
                setResistance(50.0);
              }}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition text-xs flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="text-xs font-mono text-slate-400">
            Joule Power: <span className="text-rose-400 font-bold">{power.toFixed(2)} Watts</span>
          </div>
        </div>
      </div>

      {/* Controls & V-I Graph Panel */}
      <div className="w-full xl:w-5/12 p-6 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 flex flex-col justify-between overflow-y-auto max-h-[600px] xl:max-h-none">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Ohm's Law Studio</h3>
              <p className="text-xs text-emerald-400/80">Linear V-I Characteristic & Joule Dissipation</p>
            </div>
          </div>

          {/* Mathematical Card */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/20 mb-4">
            <div className="text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1">Fundamental Relationship</div>
            <MathFormula formula="V = I \cdot R \iff I = \frac{V}{R} \iff R = \frac{V}{I}" block className="text-emerald-200 text-sm font-serif" />
            <div className="text-xs text-slate-400 mt-2">
              For an ideal ohmic conductor at constant temperature, the slope of the <span className="text-emerald-400">V vs I</span> curve is exactly equal to resistance <span className="text-emerald-400">R</span>.
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Supply Voltage (V)</span>
                <span className="font-mono text-cyan-400 font-bold">{voltage.toFixed(1)} V</span>
              </div>
              <input
                id="slider-ohm-voltage"
                type="range"
                min="0.5"
                max="30"
                step="0.5"
                value={voltage}
                onChange={(e) => setVoltage(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Resistance (R)</span>
                <span className="font-mono text-emerald-400 font-bold">{resistance.toFixed(0)} Ω</span>
              </div>
              <input
                id="slider-ohm-resistance"
                type="range"
                min="5"
                max="250"
                step="5"
                value={resistance}
                onChange={(e) => setResistance(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>

          {/* Real-time V-I Chart */}
          <div className="mt-5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
              <span>Real-Time V vs I Characteristic</span>
              <span className="text-[10px] text-emerald-400 font-mono">Slope = {resistance.toFixed(0)} Ω</span>
            </div>
            <canvas ref={graphCanvasRef} width={380} height={160} className="w-full h-36 rounded-lg bg-slate-900/50" />
          </div>
        </div>

        {/* Readout stats */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Current (I)</div>
            <div className="text-xs font-mono font-bold text-emerald-400">{current.toFixed(3)} A</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Power (P)</div>
            <div className="text-xs font-mono font-bold text-rose-400">{power.toFixed(2)} W</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[10px] text-slate-400">Conductance (G)</div>
            <div className="text-xs font-mono font-bold text-cyan-400">{(1 / resistance).toFixed(3)} S</div>
          </div>
        </div>
      </div>
    </div>
  );
};
