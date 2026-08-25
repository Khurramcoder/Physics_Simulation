import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ActiveModule, JouleState, IdealGasState, HeatTransferState } from '../types';
import { JouleSimulation } from '../simulations/JouleScene';
import { IdealGasSimulation } from '../simulations/IdealGasSim';
import { HeatTransferSimulation } from '../simulations/HeatTransferSim';
import { RotateCcw, Eye, ZoomIn } from 'lucide-react';

interface ThreeCanvasProps {
  activeModule: ActiveModule;
  jouleState: JouleState;
  gasState: IdealGasState;
  heatTransferState: HeatTransferState;
  onUpdateJoule?: (updater: (prev: JouleState) => JouleState) => void;
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  activeModule,
  jouleState,
  gasState,
  heatTransferState,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Three.js instances stored in refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Simulation instances
  const jouleSimRef = useRef<JouleSimulation | null>(null);
  const gasSimRef = useRef<IdealGasSimulation | null>(null);
  const heatSimRef = useRef<HeatTransferSimulation | null>(null);

  const reqIdRef = useRef<number>(0);
  const clockRef = useRef<THREE.Clock>(new THREE.Clock());

  // Setup Three.js Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d); // Deep slate charcoal
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2.5, 12.5);
    cameraRef.current = camera;

    // 3. Renderer with high visual fidelity
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    rendererRef.current = renderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 25;
    controls.minDistance = 4;
    controls.maxPolarAngle = Math.PI / 2 + 0.15;
    controlsRef.current = controls;

    // 5. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.8);
    dirLight1.position.set(6, 10, 8);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf97316, 1.2);
    dirLight2.position.set(-6, -4, -6);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 1.5, 15);
    pointLight.position.set(0, 4, 3);
    scene.add(pointLight);

    // 6. Sleek Ground Grid
    const gridHelper = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -2.45;
    scene.add(gridHelper);

    // 7. Instantiate Simulation Modules
    const jouleSim = new JouleSimulation();
    const gasSim = new IdealGasSimulation();
    const heatSim = new HeatTransferSimulation();

    scene.add(jouleSim.group);
    scene.add(gasSim.group);
    scene.add(heatSim.group);

    jouleSimRef.current = jouleSim;
    gasSimRef.current = gasSim;
    heatSimRef.current = heatSim;

    // 8. Animation Loop
    const animate = () => {
      reqIdRef.current = requestAnimationFrame(animate);
      const dt = clockRef.current.getDelta();

      controls.update();

      if (jouleSimRef.current && jouleSimRef.current.group.visible) {
        jouleSimRef.current.update(jouleState, dt);
      }
      if (gasSimRef.current && gasSimRef.current.group.visible) {
        gasSimRef.current.update(gasState, dt);
      }
      if (heatSimRef.current && heatSimRef.current.group.visible) {
        heatSimRef.current.update(heatTransferState, dt);
      }

      renderer.render(scene, camera);
    };
    animate();

    // 9. ResizeObserver for fluid responsiveness
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width === 0 || height === 0) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(reqIdRef.current);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // Synchronize Active Module Visibility & Camera View
  useEffect(() => {
    if (!jouleSimRef.current || !gasSimRef.current || !heatSimRef.current || !cameraRef.current || !controlsRef.current) return;

    jouleSimRef.current.group.visible = activeModule === 'JOULE';
    gasSimRef.current.group.visible = activeModule === 'IDEAL_GAS';
    heatSimRef.current.group.visible = activeModule === 'HEAT_TRANSFER';

    // Camera preset adjustments per module
    if (activeModule === 'JOULE') {
      cameraRef.current.position.set(0, 2.0, 13.5);
      controlsRef.current.target.set(0, 0.8, 0);
    } else if (activeModule === 'IDEAL_GAS') {
      cameraRef.current.position.set(0, 1.5, 11.5);
      controlsRef.current.target.set(0, 0.5, 0);
    } else if (activeModule === 'HEAT_TRANSFER') {
      cameraRef.current.position.set(0, 1.8, 12.0);
      controlsRef.current.target.set(0, 0, 0);
    }
    controlsRef.current.update();
  }, [activeModule]);

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    if (activeModule === 'JOULE') {
      cameraRef.current.position.set(0, 2.0, 13.5);
      controlsRef.current.target.set(0, 0.8, 0);
    } else if (activeModule === 'IDEAL_GAS') {
      cameraRef.current.position.set(0, 1.5, 11.5);
      controlsRef.current.target.set(0, 0.5, 0);
    } else {
      cameraRef.current.position.set(0, 1.8, 12.0);
      controlsRef.current.target.set(0, 0, 0);
    }
    controlsRef.current.update();
  };

  return (
    <div id="three-canvas-container" ref={containerRef} className="relative w-full h-full overflow-hidden bg-slate-950">
      <canvas id="three-webgl-canvas" ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />
      
      {/* 3D Viewport Controls Overlay */}
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <button
          id="btn-reset-camera"
          onClick={handleResetCamera}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-xs text-slate-200 font-medium backdrop-blur-md transition-all shadow-lg hover:border-sky-500/50"
          title="Reset Camera View"
        >
          <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
          <span>Reset Camera</span>
        </button>
      </div>

      {/* Interactive Helper Badge */}
      <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/85 border border-slate-800 backdrop-blur-md text-[11px] text-slate-400 pointer-events-none">
        <Eye className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
        <span>Left Click + Drag to Rotate • Right Click to Pan • Scroll to Zoom</span>
      </div>
    </div>
  );
};
