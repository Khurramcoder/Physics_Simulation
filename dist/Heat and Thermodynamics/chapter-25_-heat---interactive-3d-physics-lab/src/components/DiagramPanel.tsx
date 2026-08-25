import React, { useRef, useEffect, useState } from 'react';
import { ActiveModule, JouleState, IdealGasState, HeatTransferState, MATERIAL_DATA, CONSTANTS } from '../types';
import { MathFormula } from './MathFormula';
import { Activity, Flame, Zap, BarChart3, TrendingUp, Info } from 'lucide-react';

interface DiagramPanelProps {
  activeModule: ActiveModule;
  jouleState: JouleState;
  gasState: IdealGasState;
  heatTransferState: HeatTransferState;
}

export const DiagramPanel: React.FC<DiagramPanelProps> = ({
  activeModule,
  jouleState,
  gasState,
  heatTransferState,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeTab, setActiveTab] = useState<'MAIN' | 'DETAILS'>('MAIN');

  // Draw dynamically on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High-DPI Canvas scaling
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Clear background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    if (activeModule === 'JOULE') {
      drawJoulePlot(ctx, w, h, jouleState);
    } else if (activeModule === 'IDEAL_GAS') {
      drawGasPVPlot(ctx, w, h, gasState);
    } else if (activeModule === 'HEAT_TRANSFER') {
      drawHeatTransferPlot(ctx, w, h, heatTransferState);
    }
  }, [activeModule, jouleState, gasState, heatTransferState, activeTab]);

  // -------------------------------------------------------------
  // 1. JOULE PLOT (W vs Q and T vs Time)
  // -------------------------------------------------------------
  const drawJoulePlot = (ctx: CanvasRenderingContext2D, w: number, h: number, state: JouleState) => {
    const pad = { top: 30, right: 30, bottom: 45, left: 60 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    // Background Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.top + (i / 5) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + pw, y);
      ctx.stroke();

      const x = pad.left + (i / 5) * pw;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + ph);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + ph);
    ctx.lineTo(pad.left + pw, pad.top + ph);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Thermal Energy Q (Calories)', pad.left + pw / 2, h - 10);

    ctx.save();
    ctx.translate(16, pad.top + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Mechanical Work W (Joules)', 0, 0);
    ctx.restore();

    // Plot theoretical line W = 4.186 Q
    const maxQ = Math.max(500, state.totalHeatCal * 1.3);
    const maxW = maxQ * CONSTANTS.JOULE_EQUIVALENT;

    // Scale ticks
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Fira Code, monospace';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const valW = Math.round((i / 4) * maxW);
      const y = pad.top + ph - (i / 4) * ph;
      ctx.fillText(`${valW} J`, pad.left - 8, y + 3);

      const valQ = Math.round((i / 4) * maxQ);
      const x = pad.left + (i / 4) * pw;
      ctx.textAlign = 'center';
      ctx.fillText(`${valQ} cal`, x, pad.top + ph + 18);
      ctx.textAlign = 'right';
    }

    // Theoretical Joule slope line (dashed sky blue)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + ph);
    ctx.lineTo(pad.left + pw, pad.top);
    ctx.stroke();
    ctx.setLineDash([]);

    // Current State marker
    const currQNorm = state.totalHeatCal / maxQ;
    const currWNorm = state.totalWorkJ / maxW;

    const markerX = pad.left + currQNorm * pw;
    const markerY = pad.top + ph - currWNorm * ph;

    // Glowing Trail
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + ph);
    ctx.lineTo(markerX, markerY);
    ctx.stroke();

    // Active pointer
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(markerX, markerY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Text Badge overlay
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pad.left + 12, pad.top + 10, 190, 60, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`J = W / Q = ${(state.totalHeatCal > 0 ? (state.totalWorkJ / state.totalHeatCal).toFixed(3) : '4.186')} J/cal`, pad.left + 20, pad.top + 30);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10px Fira Code, monospace';
    ctx.fillText(`W = ${state.totalWorkJ.toFixed(1)} J (2mgh)`, pad.left + 20, pad.top + 46);
    ctx.fillText(`Q = ${state.totalHeatCal.toFixed(1)} cal | T = ${state.currentTempC.toFixed(2)} °C`, pad.left + 20, pad.top + 60);
  };

  // -------------------------------------------------------------
  // 2. IDEAL GAS P-V DIAGRAM WITH DYNAMIC SLOPES & WORK AREA
  // -------------------------------------------------------------
  const drawGasPVPlot = (ctx: CanvasRenderingContext2D, w: number, h: number, state: IdealGasState) => {
    const pad = { top: 30, right: 30, bottom: 45, left: 60 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    const minV = 4;
    const maxV = 32;
    const minP = 0.4;
    const maxP = 5.5;

    const vToX = (v: number) => pad.left + ((v - minV) / (maxV - minV)) * pw;
    const pToY = (p: number) => pad.top + ph - ((p - minP) / (maxP - minP)) * ph;

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let v = 5; v <= 30; v += 5) {
      const x = vToX(v);
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + ph);
      ctx.stroke();
    }
    for (let p = 1; p <= 5; p += 1) {
      const y = pToY(p);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + pw, y);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + ph);
    ctx.lineTo(pad.left + pw, pad.top + ph);
    ctx.stroke();

    // Axis Labels & Ticks
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Volume V (Liters)', pad.left + pw / 2, h - 10);

    ctx.save();
    ctx.translate(16, pad.top + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Pressure P (atm)', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#64748b';
    ctx.font = '10px Fira Code, monospace';
    for (let v = 5; v <= 30; v += 5) {
      ctx.textAlign = 'center';
      ctx.fillText(`${v}`, vToX(v), pad.top + ph + 16);
    }
    ctx.textAlign = 'right';
    for (let p = 1; p <= 5; p += 1) {
      ctx.fillText(`${p}`, pad.left - 8, pToY(p) + 4);
    }

    // 1. Draw Family of Isotherms (T = 200K, 300K, 450K, 600K)
    const isothermTemps = [200, 300, 450, 600];
    isothermTemps.forEach((tK) => {
      ctx.strokeStyle = tK === Math.round(state.temperatureK) ? 'rgba(56, 189, 248, 0.9)' : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = tK === Math.round(state.temperatureK) ? 2 : 1;
      ctx.beginPath();
      let first = true;
      for (let v = 5; v <= 30; v += 0.5) {
        // P = nRT / V
        const p = (state.moles * CONSTANTS.R_GAS_ATM_L * tK) / v;
        if (p >= minP && p <= maxP) {
          const x = vToX(v);
          const y = pToY(p);
          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
      }
      ctx.stroke();
    });

    // 2. Draw Adiabat curve passing through current point (P * V^gamma = Const)
    const adiabatConst = state.pressureAtm * Math.pow(state.volumeL, state.gamma);
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.6)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    let firstAd = true;
    for (let v = 5; v <= 30; v += 0.5) {
      const p = adiabatConst / Math.pow(v, state.gamma);
      if (p >= minP && p <= maxP) {
        const x = vToX(v);
        const y = pToY(p);
        if (firstAd) {
          ctx.moveTo(x, y);
          firstAd = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Process History Loop / Trail
    if (state.history.length > 1) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      state.history.forEach((pt, idx) => {
        const x = vToX(pt.v);
        const y = pToY(pt.p);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // 4. Current State Pointer (V, P)
    const currX = vToX(state.volumeL);
    const currY = pToY(state.pressureAtm);

    // Tangent Slope Vectors Visualization
    // Isotherm Slope: dP/dV = -P/V
    const isoSlope = -state.pressureAtm / state.volumeL;
    // Adiabat Slope: dP/dV = -gamma * P/V
    const adSlope = -state.gamma * (state.pressureAtm / state.volumeL);

    const deltaV = 3.0;
    // Draw Isotherm tangent line (Cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vToX(state.volumeL - deltaV), pToY(state.pressureAtm - isoSlope * deltaV));
    ctx.lineTo(vToX(state.volumeL + deltaV), pToY(state.pressureAtm + isoSlope * deltaV));
    ctx.stroke();

    // Draw Adiabat tangent line (Amber - Steeper!)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vToX(state.volumeL - deltaV * 0.7), pToY(state.pressureAtm - adSlope * deltaV * 0.7));
    ctx.lineTo(vToX(state.volumeL + deltaV * 0.7), pToY(state.pressureAtm + adSlope * deltaV * 0.7));
    ctx.stroke();

    // Active marker dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(currX, currY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Slope Badge legend
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pad.left + pw - 210, pad.top + 8, 200, 78, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Dynamic Slope Comparison:', pad.left + pw - 200, pad.top + 24);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '10px Fira Code, monospace';
    ctx.fillText(`(dP/dV)_T = -P/V = ${isoSlope.toFixed(3)}`, pad.left + pw - 200, pad.top + 40);

    ctx.fillStyle = '#f97316';
    ctx.fillText(`(dP/dV)_S = -γ(P/V) = ${adSlope.toFixed(3)}`, pad.left + pw - 200, pad.top + 56);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px Plus Jakarta Sans, sans-serif';
    ctx.fillText(`Ratio = γ = ${state.gamma.toFixed(2)} (Adiabat is steeper)`, pad.left + pw - 200, pad.top + 72);
  };

  // -------------------------------------------------------------
  // 3. HEAT TRANSFER PLOT (Conduction T(x) or Radiation Planck Spectrum)
  // -------------------------------------------------------------
  const drawHeatTransferPlot = (ctx: CanvasRenderingContext2D, w: number, h: number, state: HeatTransferState) => {
    const pad = { top: 30, right: 30, bottom: 45, left: 60 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    if (state.mode === 'CONDUCTION') {
      // Linear Temperature Profile T(x) along rod
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = pad.top + (i / 4) * ph;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + pw, y);
        ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad.left, pad.top);
      ctx.lineTo(pad.left, pad.top + ph);
      ctx.lineTo(pad.left + pw, pad.top + ph);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Position along Rod x (0 to ${state.lengthM} m)`, pad.left + pw / 2, h - 10);

      ctx.save();
      ctx.translate(16, pad.top + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Temperature T (°C)', 0, 0);
      ctx.restore();

      // T(x) line: T(0) = Th, T(L) = Tc
      const yHot = pad.top + 10;
      const yCold = pad.top + ph - 10;

      // Gradient fill under T(x)
      const grad = ctx.createLinearGradient(pad.left, 0, pad.left + pw, 0);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.3)');
      grad.addColorStop(1, 'rgba(2, 132, 199, 0.1)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pad.left, pad.top + ph);
      ctx.lineTo(pad.left, yHot);
      ctx.lineTo(pad.left + pw, yCold);
      ctx.lineTo(pad.left + pw, pad.top + ph);
      ctx.closePath();
      ctx.fill();

      // Temperature line
      const lineGrad = ctx.createLinearGradient(pad.left, 0, pad.left + pw, 0);
      lineGrad.addColorStop(0, '#ef4444');
      lineGrad.addColorStop(1, '#0284c7');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pad.left, yHot);
      ctx.lineTo(pad.left + pw, yCold);
      ctx.stroke();

      // End-point badges
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px Fira Code, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`T_H = ${state.tempHotC}°C`, pad.left + 10, yHot - 8);

      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'right';
      ctx.fillText(`T_C = ${state.tempColdC}°C`, pad.left + pw - 10, yCold - 8);

      // Rate equation overlay
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(pad.left + pw / 2 - 110, pad.top + 8, 220, 50, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Fourier's Law: H = KA(T_H - T_C) / L`, pad.left + pw / 2, pad.top + 26);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '11px Fira Code, monospace';
      ctx.fillText(`H = ${state.conductionRateH.toFixed(1)} W (J/s)`, pad.left + pw / 2, pad.top + 44);

    } else if (state.mode === 'CONVECTION') {
      // Convection Heat Transfer summary
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Rayleigh-Bénard Convection Cell Circulation', w / 2, 24);

      // Draw circulation loops schema
      const cx1 = w * 0.32;
      const cx2 = w * 0.68;
      const cy = h * 0.52;
      const r = Math.min(w * 0.18, h * 0.28);

      // Left Loop (Clockwise)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx1, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Right Loop (Counter-clockwise)
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx2, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Central buoyant plume (upward)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w / 2, cy + r * 0.9);
      ctx.lineTo(w / 2, cy - r * 0.9);
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Hot Buoyant Plume ↑ (Rising)', w / 2, cy - r - 8);

      ctx.fillStyle = '#38bdf8';
      ctx.fillText('Cool Dense Downflow ↓ (Sinking)', w / 2, cy + r + 24);

    } else {
      // RADIATION: Blackbody Planck Spectrum & Wien's Displacement Law
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = pad.top + (i / 4) * ph;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + pw, y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad.left, pad.top);
      ctx.lineTo(pad.left, pad.top + ph);
      ctx.lineTo(pad.left + pw, pad.top + ph);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Wavelength λ (nm)', pad.left + pw / 2, h - 10);

      ctx.save();
      ctx.translate(16, pad.top + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Spectral Radiance I(λ, T)', 0, 0);
      ctx.restore();

      // Visible light spectrum band (380nm to 750nm)
      const minLambda = 100;
      const maxLambda = 4000;
      const lToX = (l: number) => pad.left + ((l - minLambda) / (maxLambda - minLambda)) * pw;

      const visX1 = lToX(380);
      const visX2 = lToX(750);

      const visGrad = ctx.createLinearGradient(visX1, 0, visX2, 0);
      visGrad.addColorStop(0, 'rgba(147, 51, 234, 0.25)'); // Violet
      visGrad.addColorStop(0.2, 'rgba(59, 130, 246, 0.25)'); // Blue
      visGrad.addColorStop(0.4, 'rgba(34, 197, 94, 0.25)'); // Green
      visGrad.addColorStop(0.7, 'rgba(234, 179, 8, 0.25)'); // Yellow
      visGrad.addColorStop(1, 'rgba(239, 68, 68, 0.25)'); // Red

      ctx.fillStyle = visGrad;
      ctx.fillRect(visX1, pad.top, visX2 - visX1, ph);

      // Plot Planck distribution curve for sourceTempK
      const T = state.sourceTempK;
      const lambdaPeakNm = (CONSTANTS.WIEN_CONSTANT / T) * 1e9;

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      let first = true;

      // Approximate Planck curve shape: I ~ (1/x^5) / (exp(1/x) - 1)
      for (let l = 150; l <= maxLambda; l += 25) {
        const xVal = l / lambdaPeakNm;
        const normIntensity = Math.pow(xVal, -5) / (Math.exp(4.965 / xVal) - 1);
        const peakMax = 0.007; // Scaling constant
        const yNorm = Math.min(1.0, normIntensity / peakMax);

        const x = lToX(l);
        const y = pad.top + ph - yNorm * ph * 0.85;

        if (first) {
          ctx.moveTo(x, y);
          first = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Peak wavelength marker
      const peakX = lToX(lambdaPeakNm);
      if (peakX >= pad.left && peakX <= pad.left + pw) {
        ctx.strokeStyle = '#ef4444';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(peakX, pad.top);
        ctx.lineTo(peakX, pad.top + ph);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px Fira Code, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`λ_max = ${Math.round(lambdaPeakNm)} nm`, peakX, pad.top + 16);
      }
    }
  };

  return (
    <div id="diagram-panel" className="w-full h-full flex flex-col bg-[#1E293B] border border-slate-700 rounded-xl overflow-hidden shadow-xl">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">
            {activeModule === 'JOULE' && 'Dynamic Conversion Plot & Work Rate'}
            {activeModule === 'IDEAL_GAS' && 'Thermodynamic P-V Diagram & Slopes'}
            {activeModule === 'HEAT_TRANSFER' && 'Heat Transfer Gradient & Spectrum'}
          </span>
        </div>

        <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
          <button
            onClick={() => setActiveTab('MAIN')}
            className={`px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === 'MAIN' ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Plot View
          </button>
          <button
            onClick={() => setActiveTab('DETAILS')}
            className={`px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === 'DETAILS' ? 'bg-[#38BDF8] text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Formulas
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative flex-1 min-h-0 p-3 bg-[#0F172A]">
        {activeTab === 'MAIN' ? (
          <canvas ref={canvasRef} className="w-full h-full block rounded-lg bg-[#0F172A]" />
        ) : (
          <div className="w-full h-full overflow-y-auto p-3 space-y-3 text-xs text-slate-300">
            {activeModule === 'JOULE' && (
              <>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <div className="text-xs text-[#38BDF8] font-bold uppercase tracking-wider mb-2">Mechanical Equivalent of Heat</div>
                  <MathFormula latex="J = \frac{W}{Q} = \frac{2mgh}{m_w c_w \Delta T} = 4.186\text{ J/cal}" display />
                  <p className="text-[11px] text-slate-400 mt-2">
                    Gravitational potential energy of twin weights is converted into rotational kinetic energy of paddles, dissipating viscously into water internal thermal energy.
                  </p>
                </div>
              </>
            )}

            {activeModule === 'IDEAL_GAS' && (
              <>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <div className="text-xs text-[#F97316] font-bold uppercase tracking-wider mb-2">First Law of Thermodynamics</div>
                  <MathFormula latex="\Delta E_{\text{int}} = Q - W_{\text{by}} \quad \text{or} \quad \Delta E_{\text{int}} = Q + W_{\text{on}}" display />
                  <div className="mt-2">
                    <MathFormula latex="W = \int_{V_i}^{V_f} P\, dV" display />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <div className="text-xs text-[#38BDF8] font-bold uppercase tracking-wider mb-2">Adiabatic vs Isothermal Slopes</div>
                  <MathFormula latex="\left(\frac{dP}{dV}\right)_T = -\frac{P}{V}, \quad \left(\frac{dP}{dV}\right)_S = -\gamma \frac{P}{V}" display />
                  <p className="text-[11px] text-slate-400 mt-2">
                    The adiabat slope is steeper by a factor of <MathFormula latex="\gamma = C_P/C_V" /> ({gasState.gamma.toFixed(2)}).
                  </p>
                </div>
              </>
            )}

            {activeModule === 'HEAT_TRANSFER' && (
              <>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <div className="text-xs text-[#38BDF8] font-bold uppercase tracking-wider mb-2">Thermal Conduction (Fourier's Law)</div>
                  <MathFormula latex="H = -k A \frac{dT}{dx} = \frac{k A (T_H - T_C)}{L}" display />
                </div>
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                  <div className="text-xs text-[#F97316] font-bold uppercase tracking-wider mb-2">Stefan-Boltzmann & Wien's Radiation</div>
                  <MathFormula latex="P = \epsilon \sigma A (T^4 - T_0^4), \quad \lambda_{\text{max}} T = 2.898 \times 10^{-3}\text{ m}\cdot\text{K}" display />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
