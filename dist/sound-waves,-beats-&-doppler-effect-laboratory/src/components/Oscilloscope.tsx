import React, { useRef, useEffect, useState } from 'react';
import { SuperpositionState, DopplerState, SimulationMode, OscilloscopeConfig } from '../types';
import { calculateBeats, calculateInstantDoppler } from '../utils/mathUtils';
import { audioEngine } from '../audio/AudioEngine';
import { Activity, Radio, BarChart3, Clock, Layers, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { MathFormula } from './MathFormula';

interface OscilloscopeProps {
  mode: SimulationMode;
  superposition: SuperpositionState;
  doppler: DopplerState;
  simTime: number;
}

export const Oscilloscope: React.FC<OscilloscopeProps> = ({
  mode,
  superposition,
  doppler,
  simTime,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [config, setConfig] = useState<OscilloscopeConfig>({
    showWave1: true,
    showWave2: true,
    showResultant: true,
    showEnvelope: true,
    timeWindow: 50, // ms
    domain: 'time',
    viewMode: 'waveform',
  });

  const [hoverData, setHoverData] = useState<{ t: string; p: string } | null>(null);

  // Oscilloscope drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // Dynamic High-DPI canvas sizing
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const width = rect.width;
      const height = rect.height;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Clear with dark laboratory grid background
      ctx.fillStyle = '#090D16';
      ctx.fillRect(0, 0, width, height);

      // Draw Grid
      drawOscilloscopeGrid(ctx, width, height, config.timeWindow);

      if (config.viewMode === 'spectrum') {
        drawSpectrum(ctx, width, height);
      } else if (mode === 'superposition' || mode === 'workbench') {
        drawSuperpositionWaves(ctx, width, height, superposition, simTime, config);
      } else {
        drawDopplerWaveforms(ctx, width, height, doppler, simTime, config);
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [mode, superposition, doppler, simTime, config]);

  const drawOscilloscopeGrid = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    timeWindowMs: number
  ) => {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;

    // Sub-grid divisions
    const cols = 10;
    const rows = 8;
    const dx = w / cols;
    const dy = h / rows;

    ctx.beginPath();
    for (let i = 0; i <= cols; i++) {
      ctx.moveTo(i * dx, 0);
      ctx.lineTo(i * dx, h);
    }
    for (let j = 0; j <= rows; j++) {
      ctx.moveTo(0, j * dy);
      ctx.lineTo(w, j * dy);
    }
    ctx.stroke();

    // Center Axes with subtle glow
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Minor division ticks
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const tickLen = 4;
    for (let i = 0; i <= cols * 5; i++) {
      const x = (i * dx) / 5;
      ctx.moveTo(x, h / 2 - tickLen);
      ctx.lineTo(x, h / 2 + tickLen);
    }
    for (let j = 0; j <= rows * 5; j++) {
      const y = (j * dy) / 5;
      ctx.moveTo(w / 2 - tickLen, y);
      ctx.lineTo(w / 2 + tickLen, y);
    }
    ctx.stroke();

    // Scale markers
    ctx.fillStyle = '#64748B';
    ctx.font = '10px "Fira Code", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`+ΔPm`, 8, 16);
    ctx.fillText(`0`, 8, h / 2 - 4);
    ctx.fillText(`-ΔPm`, 8, h - 8);

    ctx.textAlign = 'right';
    ctx.fillText(`${timeWindowMs} ms`, w - 8, h - 8);
    ctx.fillText(`0 ms`, 40, h - 8);
  };

  const drawSuperpositionWaves = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: SuperpositionState,
    tGlobal: number,
    cfg: OscilloscopeConfig
  ) => {
    const centerY = h / 2;
    const maxPixels = h * 0.38; // Max peak pixel amplitude
    const dtSeconds = (cfg.timeWindow / 1000);
    const steps = Math.min(600, Math.floor(w * 1.2));

    const w1 = 2 * Math.PI * state.f1;
    const w2 = 2 * Math.PI * state.f2;

    // Helper: evaluate pressures
    const getP1 = (t: number) => state.amp1 * Math.sin(w1 * t + state.phase1);
    const getP2 = (t: number) => state.amp2 * Math.sin(w2 * t + state.phase2);
    const getPRes = (t: number) => getP1(t) + getP2(t);
    const getEnvelope = (t: number) => {
      // Beat envelope formula: 2 * A * |cos((w1 - w2)/2 * t)|
      const wAvg = (w1 - w2) / 2;
      return (state.amp1 + state.amp2) * Math.abs(Math.cos(wAvg * t + (state.phase1 - state.phase2) / 2));
    };

    // 1. Draw Wave 1 (Cyan #06B6D4)
    if (cfg.showWave1) {
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#06B6D4';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const t = tGlobal + (i / steps) * dtSeconds;
        const y = centerY - getP1(t) * maxPixels * 0.45;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // 2. Draw Wave 2 (Magenta #EC4899)
    if (cfg.showWave2) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#EC4899';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const t = tGlobal + (i / steps) * dtSeconds;
        const y = centerY - getP2(t) * maxPixels * 0.45;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // 3. Draw Modulated Beat Envelope (Gold #F59E0B dashed)
    if (cfg.showEnvelope) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);

      // Upper envelope
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const t = tGlobal + (i / steps) * dtSeconds;
        const env = getEnvelope(t);
        const y = centerY - env * maxPixels * 0.45;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Lower envelope
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const t = tGlobal + (i / steps) * dtSeconds;
        const env = getEnvelope(t);
        const y = centerY + env * maxPixels * 0.45;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4. Draw Resultant Wave (Gold #F59E0B solid with bold glow)
    if (cfg.showResultant) {
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w;
        const t = tGlobal + (i / steps) * dtSeconds;
        const y = centerY - getPRes(t) * maxPixels * 0.45;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  };

  const drawDopplerWaveforms = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    dop: DopplerState,
    tGlobal: number,
    cfg: OscilloscopeConfig
  ) => {
    const centerY = h / 2;
    const maxPixels = h * 0.35;
    const dtSeconds = (cfg.timeWindow / 1000);
    const steps = Math.min(600, Math.floor(w * 1.2));

    const sourceVelSigned = dop.sourceVelocity * dop.sourceDirection;
    const obsVelSigned = dop.observerVelocity * dop.observerDirection;

    const instant = calculateInstantDoppler(
      dop.sourcePos,
      dop.observerPos,
      sourceVelSigned,
      obsVelSigned,
      dop.soundSpeed,
      dop.sourceFreq
    );

    const fSource = dop.sourceFreq;
    const fObs = instant.fObserved;

    // Emitted Source Wave (Crimson #EF4444)
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * w;
      const t = tGlobal + (i / steps) * dtSeconds;
      const y = centerY - Math.sin(2 * Math.PI * fSource * t) * maxPixels * 0.4;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Perceived Doppler Wave at Listener (Cyan/Gold Glowing)
    ctx.strokeStyle = instant.isApproaching ? '#06B6D4' : '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = instant.isApproaching ? '#06B6D4' : '#F59E0B';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * w;
      const t = tGlobal + (i / steps) * dtSeconds;
      const y = centerY - Math.sin(2 * Math.PI * fObs * t) * maxPixels * 0.7;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  const drawSpectrum = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const analyser = audioEngine.getAnalyser();
    if (analyser) {
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(dataArray);

      const barWidth = (w / (bufferLength * 0.35)) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength * 0.35; i++) {
        const barHeight = (dataArray[i] / 255) * (h * 0.85);
        const hue = 180 + (i / (bufferLength * 0.35)) * 60; // Cyan to Gold spectrum
        ctx.fillStyle = `hsl(${hue}, 90%, 55%)`;
        ctx.fillRect(x, h - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    } else {
      // Procedural synthetic peaks for Superposition
      ctx.fillStyle = '#06B6D4';
      const p1X = (superposition.f1 / 1000) * w;
      ctx.fillRect(p1X - 2, h * 0.2, 4, h * 0.8);

      ctx.fillStyle = '#EC4899';
      const p2X = (superposition.f2 / 1000) * w;
      ctx.fillRect(p2X - 2, h * 0.2, 4, h * 0.8);
    }
  };

  const beatsInfo = calculateBeats(superposition.f1, superposition.f2, superposition.amp1, superposition.amp2);
  const instantDop = calculateInstantDoppler(
    doppler.sourcePos,
    doppler.observerPos,
    doppler.sourceVelocity * doppler.sourceDirection,
    doppler.observerVelocity * doppler.observerDirection,
    doppler.soundSpeed,
    doppler.sourceFreq
  );

  return (
    <div id="laboratory-oscilloscope-panel" className="bg-slate-900/95 backdrop-blur border border-slate-800 rounded-xl p-4 flex flex-col gap-3 shadow-2xl h-full">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              Precision Acoustic Oscilloscope
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                60 FPS Real-Time
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Pressure variations <MathFormula latex="\Delta P(t)" /> vs Time
            </p>
          </div>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            id="oscilloscope-waveform-view-btn"
            onClick={() => setConfig(prev => ({ ...prev, viewMode: 'waveform' }))}
            className={`px-2.5 py-1 rounded flex items-center gap-1 transition-all ${
              config.viewMode === 'waveform'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Waveform
          </button>
          <button
            id="oscilloscope-spectrum-view-btn"
            onClick={() => setConfig(prev => ({ ...prev, viewMode: 'spectrum' }))}
            className={`px-2.5 py-1 rounded flex items-center gap-1 transition-all ${
              config.viewMode === 'spectrum'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            FFT Spectrum
          </button>
        </div>
      </div>

      {/* Screen Container */}
      <div className="relative w-full aspect-[16/10] min-h-[220px] rounded-lg overflow-hidden border border-slate-700/80 bg-[#090D16] group">
        <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />

        {/* Floating time sweep indicator & Legend */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 pointer-events-none text-[11px] font-mono">
          {mode === 'superposition' || mode === 'workbench' ? (
            <>
              {config.showWave1 && (
                <div className="flex items-center gap-1.5 bg-slate-950/85 px-2 py-0.5 rounded border border-cyan-500/30 text-cyan-400">
                  <span className="w-2.5 h-1 bg-cyan-400 rounded-full inline-block"></span>
                  <span>f₁ = {superposition.f1} Hz</span>
                </div>
              )}
              {config.showWave2 && (
                <div className="flex items-center gap-1.5 bg-slate-950/85 px-2 py-0.5 rounded border border-pink-500/30 text-pink-400">
                  <span className="w-2.5 h-1 bg-pink-400 rounded-full inline-block"></span>
                  <span>f₂ = {superposition.f2} Hz</span>
                </div>
              )}
              {config.showResultant && (
                <div className="flex items-center gap-1.5 bg-slate-950/85 px-2 py-0.5 rounded border border-amber-500/40 text-amber-400 font-bold">
                  <span className="w-2.5 h-1.5 bg-amber-400 rounded-full inline-block shadow-[0_0_8px_#F59E0B]"></span>
                  <span>Beat ν = {beatsInfo.beatFreq.toFixed(1)} Hz</span>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 bg-slate-950/85 px-2 py-0.5 rounded border border-red-500/30 text-red-400">
                <span className="w-2.5 h-1 bg-red-400 rounded-full inline-block"></span>
                <span>Source f = {doppler.sourceFreq} Hz</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/85 px-2 py-0.5 rounded border border-cyan-500/40 text-cyan-300 font-bold">
                <span className="w-2.5 h-1.5 bg-cyan-400 rounded-full inline-block shadow-[0_0_8px_#06B6D4]"></span>
                <span>Observed f' = {instantDop.fObserved.toFixed(1)} Hz</span>
              </div>
            </>
          )}
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-slate-950/90 p-1 rounded-md border border-slate-800 text-xs">
          <button
            id="oscilloscope-zoom-out-btn"
            onClick={() => setConfig(c => ({ ...c, timeWindow: Math.min(200, c.timeWindow + 15) }))}
            className="p-1 hover:bg-slate-800 text-slate-300 rounded"
            title="Expand time window (Zoom Out)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono px-1 text-slate-400">{config.timeWindow}ms</span>
          <button
            id="oscilloscope-zoom-in-btn"
            onClick={() => setConfig(c => ({ ...c, timeWindow: Math.max(10, c.timeWindow - 15) }))}
            className="p-1 hover:bg-slate-800 text-slate-300 rounded"
            title="Narrow time window (Zoom In)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Layer Visibility Toggles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <button
          id="toggle-wave1-btn"
          onClick={() => setConfig(c => ({ ...c, showWave1: !c.showWave1 }))}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border ${
            config.showWave1
              ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40'
              : 'bg-slate-950 text-slate-500 border-slate-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          Wave 1 (Cyan)
        </button>

        <button
          id="toggle-wave2-btn"
          onClick={() => setConfig(c => ({ ...c, showWave2: !c.showWave2 }))}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border ${
            config.showWave2
              ? 'bg-pink-950/60 text-pink-300 border-pink-500/40'
              : 'bg-slate-950 text-slate-500 border-slate-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-pink-400"></span>
          Wave 2 (Magenta)
        </button>

        <button
          id="toggle-resultant-btn"
          onClick={() => setConfig(c => ({ ...c, showResultant: !c.showResultant }))}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border ${
            config.showResultant
              ? 'bg-amber-950/60 text-amber-300 border-amber-500/40 font-bold'
              : 'bg-slate-950 text-slate-500 border-slate-800'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          Resultant (Gold)
        </button>

        <button
          id="toggle-envelope-btn"
          onClick={() => setConfig(c => ({ ...c, showEnvelope: !c.showEnvelope }))}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border ${
            config.showEnvelope
              ? 'bg-amber-950/30 text-amber-200/90 border-amber-500/30'
              : 'bg-slate-950 text-slate-500 border-slate-800'
          }`}
        >
          <Sparkles className="w-3 h-3 text-amber-400" />
          Beat Envelope
        </button>
      </div>

      {/* Acoustic Metrics Readout Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-1">
        {mode === 'superposition' || mode === 'workbench' ? (
          <>
            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Beat Frequency</span>
              <span className="text-base font-bold font-mono text-amber-400 mt-0.5">
                {beatsInfo.beatFreq.toFixed(1)} Hz
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                T_beat = {(beatsInfo.envelopePeriod * 1000).toFixed(1)} ms
              </span>
            </div>

            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Carrier Pitch</span>
              <span className="text-base font-bold font-mono text-cyan-300 mt-0.5">
                {beatsInfo.avgCarrierFreq.toFixed(1)} Hz
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                ω_avg = {beatsInfo.omegaAvg.toFixed(0)} rad/s
              </span>
            </div>

            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 flex flex-col col-span-2 sm:col-span-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Peak Modulation</span>
              <span className="text-base font-bold font-mono text-pink-300 mt-0.5">
                {(beatsInfo.maxAmp).toFixed(2)} ΔPm
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                Min: {beatsInfo.minAmp.toFixed(2)} ΔPm
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Doppler Pitch</span>
              <span className="text-base font-bold font-mono text-cyan-300 mt-0.5">
                {instantDop.fObserved.toFixed(1)} Hz
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                Δf = {(instantDop.fObserved - doppler.sourceFreq > 0 ? '+' : '') + (instantDop.fObserved - doppler.sourceFreq).toFixed(1)} Hz
              </span>
            </div>

            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Mach Number</span>
              <span className={`text-base font-bold font-mono mt-0.5 ${doppler.sourceVelocity / doppler.soundSpeed >= 1 ? 'text-red-400' : 'text-slate-200'}`}>
                M = {(doppler.sourceVelocity / doppler.soundSpeed).toFixed(3)}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {doppler.sourceVelocity / doppler.soundSpeed >= 1 ? 'Supersonic' : 'Subsonic'}
              </span>
            </div>

            <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 flex flex-col col-span-2 sm:col-span-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Distance</span>
              <span className="text-base font-bold font-mono text-slate-200 mt-0.5">
                {instantDop.distance.toFixed(1)} m
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {instantDop.isApproaching ? 'Approaching' : 'Receding'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
