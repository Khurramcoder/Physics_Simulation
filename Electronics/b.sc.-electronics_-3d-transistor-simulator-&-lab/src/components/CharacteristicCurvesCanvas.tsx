import React, { useRef, useEffect, useState } from 'react';
import { CircuitState, TransistorCalculations } from '../types';
import { MathView } from './MathView';
import { Maximize2, Activity, Zap, TrendingUp, AlertTriangle } from 'lucide-react';

interface Props {
  state: CircuitState;
  calculations: TransistorCalculations;
  acPhase: number;
}

type GraphViewType = 'output_ce' | 'input_be' | 'transfer_ic_ib';

export const CharacteristicCurvesCanvas: React.FC<Props> = ({ state, calculations, acPhase }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeGraph, setActiveGraph] = useState<GraphViewType>('output_ce');
  const [showPowerLimit, setShowPowerLimit] = useState<boolean>(true);
  const [showRegions, setShowRegions] = useState<boolean>(true);

  const { V_CC, R_C, beta_dc, material, acSignal, acAmplitude } = state;
  const { V_CE, I_C_mA, I_B_uA, V_BE, region, I_C_sat_mA, powerDissipation_mW, isOverheating } = calculations;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Background
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, width, height);

    const padLeft = 60;
    const padRight = 35;
    const padTop = 35;
    const padBottom = 45;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    if (activeGraph === 'output_ce') {
      // OUTPUT CHARACTERISTICS: I_C vs V_CE
      // Scale axes
      const maxVCE = Math.max(20, Math.ceil((V_CC * 1.25) / 5) * 5);
      const theoreticalMaxIC = Math.max(15, Math.ceil((Math.max(I_C_sat_mA, I_C_mA, 10) * 1.35) / 5) * 5);
      const maxIC = theoreticalMaxIC;

      const toX = (v: number) => padLeft + (v / maxVCE) * plotW;
      const toY = (i: number) => padTop + plotH - (i / maxIC) * plotH;

      // Draw Grid & Ticks
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#64748B';
      ctx.font = '11px "Fira Code", monospace';

      // X Grid (V_CE)
      const vStep = maxVCE <= 15 ? 2 : maxVCE <= 30 ? 5 : 10;
      for (let v = 0; v <= maxVCE; v += vStep) {
        const x = toX(v);
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
        ctx.fillText(`${v}V`, x - 8, padTop + plotH + 18);
      }

      // Y Grid (I_C mA)
      const iStep = maxIC <= 10 ? 2 : maxIC <= 25 ? 5 : 10;
      for (let i = 0; i <= maxIC; i += iStep) {
        const y = toY(i);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillText(`${i}`, padLeft - 28, y + 4);
      }

      // Regions background shading if enabled
      if (showRegions) {
        const vSat = material === 'Si' ? 0.4 : 0.25;
        const xSat = toX(vSat);

        // Saturation region (0 to vSat)
        ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.fillRect(padLeft, padTop, xSat - padLeft, plotH);
        ctx.fillStyle = '#10B981';
        ctx.font = '10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('SATURATION', padLeft + 4, padTop + 14);

        // Cutoff region (near I_C = 0)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
        ctx.fillRect(padLeft, toY(0.4), plotW, plotH - (toY(0.4) - padTop));
        ctx.fillStyle = '#F87171';
        ctx.fillText('CUTOFF (IB = 0)', toX(maxVCE * 0.65), toY(0.15));

        // Active region label
        ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
        ctx.fillText('ACTIVE AMPLIFICATION REGION (BE Fwd / BC Rev)', toX(maxVCE * 0.25), padTop + 14);
      }

      // Max Power Dissipation Hyperbola (P_max = 500 mW => I_C = 500 / V_CE)
      if (showPowerLimit) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        let first = true;
        for (let v = 1; v <= maxVCE; v += 0.2) {
          const i_limit = 500 / v; // mA
          if (i_limit <= maxIC) {
            const x = toX(v);
            const y = toY(i_limit);
            if (first) {
              ctx.moveTo(x, y);
              first = false;
            } else {
              ctx.lineTo(x, y);
            }
          }
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#EF4444';
        ctx.font = '10px "Fira Code", monospace';
        ctx.fillText('P_D(max) = 500mW', toX(maxVCE * 0.75), toY(500 / (maxVCE * 0.75)) - 6);
      }

      // Draw Family of I_B Collector Curves
      const ibValues = [0, 10, 20, 30, 40, 50, 60, 80, 100];
      const maxCurrentIB = Math.max(I_B_uA, 60);
      if (!ibValues.includes(Math.round(I_B_uA)) && I_B_uA > 0) {
        ibValues.push(Math.round(I_B_uA));
      }
      ibValues.sort((a, b) => a - b);

      ibValues.forEach((ib) => {
        if (ib > maxCurrentIB * 1.5 && ib > 60) return;

        const isCurrentCurve = Math.abs(ib - I_B_uA) < 3;
        ctx.beginPath();
        ctx.strokeStyle = isCurrentCurve ? '#06B6D4' : 'rgba(100, 116, 139, 0.4)';
        ctx.lineWidth = isCurrentCurve ? 2.5 : 1.2;

        const vSatKnee = material === 'Si' ? 0.35 : 0.2;
        const targetActiveIC = (beta_dc * (ib * 1e-6)) * 1000; // mA
        const earlySlope = 0.008 * targetActiveIC; // Early voltage tilt

        for (let v = 0; v <= maxVCE; v += 0.2) {
          let ic = 0;
          if (ib === 0) {
            ic = 0.05 + 0.001 * v;
          } else if (v < vSatKnee) {
            ic = targetActiveIC * (1 - Math.exp(-v / 0.12));
          } else {
            const satIC = targetActiveIC * (1 - Math.exp(-vSatKnee / 0.12));
            ic = satIC + earlySlope * (v - vSatKnee);
          }

          const x = toX(v);
          const y = toY(Math.min(maxIC, ic));
          if (v === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Label for I_B curve
        if (ib > 0 && targetActiveIC <= maxIC * 0.95) {
          const endY = toY(targetActiveIC + earlySlope * (maxVCE - 0.35));
          ctx.fillStyle = isCurrentCurve ? '#22D3EE' : '#64748B';
          ctx.font = isCurrentCurve ? 'bold 10px "Fira Code", monospace' : '9px "Fira Code", monospace';
          ctx.fillText(`IB=${ib}µA`, toX(maxVCE) - 48, Math.max(padTop + 10, endY - 4));
        }
      });

      // DC LOAD LINE
      // Endpoints: (V_CE = V_CC, I_C = 0) and (V_CE = 0, I_C = V_CC / R_C)
      const loadLineX1 = toX(V_CC);
      const loadLineY1 = toY(0);
      const loadLineX2 = toX(0);
      const loadLineY2 = toY(I_C_sat_mA);

      // Load line shadow
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.lineWidth = 6;
      ctx.moveTo(loadLineX2, loadLineY2);
      ctx.lineTo(loadLineX1, loadLineY1);
      ctx.stroke();

      // Load line main
      ctx.beginPath();
      ctx.strokeStyle = '#F59E0B'; // Emitter Amber
      ctx.lineWidth = 2.2;
      ctx.moveTo(loadLineX2, loadLineY2);
      ctx.lineTo(loadLineX1, loadLineY1);
      ctx.stroke();

      // Load line endpoint markers
      // Saturation Point: (0, I_C(sat))
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(loadLineX2, loadLineY2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A7F3D0';
      ctx.font = '10px "Fira Code", monospace';
      ctx.fillText(`IC(sat)=${I_C_sat_mA.toFixed(1)}mA`, loadLineX2 + 8, Math.min(height - padBottom - 10, Math.max(padTop + 14, loadLineY2 + 4)));

      // Cutoff Point: (V_CC, 0)
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(loadLineX1, loadLineY1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FECACA';
      ctx.fillText(`VCE(off)=${V_CC.toFixed(1)}V`, Math.min(width - padRight - 85, loadLineX1 - 30), loadLineY1 - 10);

      // AC Instantaneous Operating Point calculation if AC is ON
      let currentVCE = V_CE;
      let currentIC = I_C_mA;
      if (acSignal && region === 'active') {
        const deltaIB = (acAmplitude / state.R_B) * 1e6; // µA
        const acIB = I_B_uA + deltaIB * Math.sin(acPhase);
        const acIC = Math.min(I_C_sat_mA, Math.max(0, (beta_dc * (acIB * 1e-6)) * 1000));
        currentIC = acIC;
        currentVCE = Math.max(material === 'Si' ? 0.2 : 0.1, Math.min(V_CC, V_CC - (acIC / 1000) * R_C));
      }

      // Q-POINT MARKER & Crosshairs
      const qX = toX(currentVCE);
      const qY = toY(currentIC);

      // Dashed Projection Lines to Axes
      ctx.beginPath();
      ctx.strokeStyle = '#EC4899'; // Base Magenta
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.moveTo(qX, qY);
      ctx.lineTo(qX, padTop + plotH);
      ctx.moveTo(qX, qY);
      ctx.lineTo(padLeft, qY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Axis labels on projections
      ctx.fillStyle = '#EC4899';
      ctx.font = 'bold 11px "Fira Code", monospace';
      ctx.fillText(`${currentVCE.toFixed(2)}V`, qX - 16, padTop + plotH + 34);
      ctx.fillText(`${currentIC.toFixed(2)}mA`, padLeft - 54, qY + 4);

      // Pulsing outer glow on Q-Point
      const pulseSize = 6 + Math.sin(Date.now() * 0.006) * 2;
      ctx.beginPath();
      ctx.fillStyle = isOverheating ? 'rgba(239, 68, 68, 0.4)' : 'rgba(236, 72, 153, 0.35)';
      ctx.arc(qX, qY, pulseSize + 4, 0, Math.PI * 2);
      ctx.fill();

      // Q-Point Center Node
      ctx.beginPath();
      ctx.fillStyle = isOverheating ? '#EF4444' : '#EC4899';
      ctx.arc(qX, qY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Q-Point Floating Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 1;
      const badgeText = `Q (${currentVCE.toFixed(2)}V, ${currentIC.toFixed(2)}mA)`;
      const badgeW = ctx.measureText(badgeText).width + 16;
      const badgeX = Math.min(width - padRight - badgeW - 5, Math.max(padLeft + 10, qX + 12));
      const badgeY = Math.max(padTop + 20, Math.min(height - padBottom - 25, qY - 14));
      ctx.fillRect(badgeX, badgeY - 12, badgeW, 20);
      ctx.strokeRect(badgeX, badgeY - 12, badgeW, 20);
      ctx.fillStyle = '#FDF2F8';
      ctx.fillText(badgeText, badgeX + 8, badgeY + 2);

      // AC Waveform overlay if active
      if (acSignal) {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const waveSpan = 40;
        for (let t = -waveSpan; t <= waveSpan; t += 2) {
          const angle = acPhase + (t / 10);
          const instV = currentVCE + (acAmplitude * (R_C / 1000) * 2) * Math.sin(angle);
          const boundedV = Math.max(0.2, Math.min(V_CC, instV));
          const wx = toX(boundedV);
          const wy = toY(I_C_sat_mA * (1 - boundedV / V_CC));
          if (t === -waveSpan) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // Axes lines
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop);
      ctx.lineTo(padLeft, padTop + plotH);
      ctx.lineTo(padLeft + plotW, padTop + plotH);
      ctx.stroke();

      // Axis Titles
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Collector-Emitter Voltage V_CE (Volts)', padLeft + plotW / 2 - 100, height - 10);

      ctx.save();
      ctx.translate(16, padTop + plotH / 2 + 50);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Collector Current I_C (mA)', 0, 0);
      ctx.restore();

    } else if (activeGraph === 'input_be') {
      // INPUT CHARACTERISTICS: I_B vs V_BE
      const maxVBE = 1.2;
      const maxIB = Math.max(100, Math.ceil((I_B_uA * 1.5) / 20) * 20);

      const toX = (v: number) => padLeft + (v / maxVBE) * plotW;
      const toY = (i: number) => padTop + plotH - (i / maxIB) * plotH;

      // Grid
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#64748B';
      ctx.font = '11px "Fira Code", monospace';

      for (let v = 0; v <= maxVBE; v += 0.2) {
        const x = toX(v);
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
        ctx.fillText(`${v.toFixed(1)}V`, x - 12, padTop + plotH + 18);
      }

      for (let i = 0; i <= maxIB; i += Math.ceil(maxIB / 5)) {
        const y = toY(i);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillText(`${i}µA`, padLeft - 38, y + 4);
      }

      const kneeV = material === 'Si' ? 0.7 : 0.3;

      // Knee voltage threshold line
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.setLineDash([4, 4]);
      ctx.moveTo(toX(kneeV), padTop);
      ctx.lineTo(toX(kneeV), padTop + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#F59E0B';
      ctx.font = '10px "Fira Code", monospace';
      ctx.fillText(`Knee V_γ = ${kneeV}V (${material})`, toX(kneeV) + 6, padTop + 20);

      // Draw Diode Exponential Input Curve
      ctx.beginPath();
      ctx.strokeStyle = '#EC4899'; // Base Magenta
      ctx.lineWidth = 2.5;

      for (let v = 0; v <= maxVBE; v += 0.01) {
        let ib = 0;
        if (v > kneeV) {
          // Exponential diode equation
          ib = 0.5 * (Math.exp((v - kneeV) / 0.06) - 1);
        }
        const x = toX(v);
        const y = toY(Math.min(maxIB, ib));
        if (v === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Operating Input Point
      const curX = toX(V_BE);
      const curY = toY(I_B_uA);

      ctx.beginPath();
      ctx.strokeStyle = '#38BDF8';
      ctx.setLineDash([3, 3]);
      ctx.moveTo(curX, curY);
      ctx.lineTo(curX, padTop + plotH);
      ctx.moveTo(curX, curY);
      ctx.lineTo(padLeft, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.fillStyle = '#38BDF8';
      ctx.arc(curX, curY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38BDF8';
      ctx.font = '11px "Fira Code", monospace';
      ctx.fillText(`(${V_BE.toFixed(2)}V, ${I_B_uA.toFixed(1)}µA)`, curX + 10, curY - 10);

      // Axes
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop);
      ctx.lineTo(padLeft, padTop + plotH);
      ctx.lineTo(padLeft + plotW, padTop + plotH);
      ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Base-Emitter Voltage V_BE (Volts)', padLeft + plotW / 2 - 100, height - 10);

      ctx.save();
      ctx.translate(16, padTop + plotH / 2 + 50);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Base Current I_B (µA)', 0, 0);
      ctx.restore();

    } else if (activeGraph === 'transfer_ic_ib') {
      // TRANSFER CHARACTERISTICS: I_C vs I_B
      const maxIB = Math.max(100, Math.ceil((I_B_uA * 1.6) / 20) * 20);
      const maxIC = Math.max(20, Math.ceil((Math.max(I_C_sat_mA, I_C_mA) * 1.3) / 5) * 5);

      const toX = (ib: number) => padLeft + (ib / maxIB) * plotW;
      const toY = (ic: number) => padTop + plotH - (ic / maxIC) * plotH;

      // Grid
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#64748B';
      ctx.font = '11px "Fira Code", monospace';

      for (let ib = 0; ib <= maxIB; ib += Math.ceil(maxIB / 5)) {
        const x = toX(ib);
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
        ctx.fillText(`${ib}µA`, x - 12, padTop + plotH + 18);
      }

      for (let ic = 0; ic <= maxIC; ic += Math.ceil(maxIC / 5)) {
        const y = toY(ic);
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillText(`${ic}mA`, padLeft - 38, y + 4);
      }

      // Saturation Ceiling
      const ySat = toY(I_C_sat_mA);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
      ctx.setLineDash([4, 4]);
      ctx.moveTo(padLeft, ySat);
      ctx.lineTo(padLeft + plotW, ySat);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#10B981';
      ctx.font = '10px "Fira Code", monospace';
      ctx.fillText(`I_C(sat) = ${I_C_sat_mA.toFixed(1)} mA (Saturation Limit)`, padLeft + 10, ySat - 6);

      // Draw Transfer line (Linear slope = beta, clamping at I_C(sat))
      ctx.beginPath();
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2.5;

      const ibSatThreshold = (I_C_sat_mA / beta_dc) * 1000; // µA
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(ibSatThreshold), toY(I_C_sat_mA));
      ctx.lineTo(toX(maxIB), toY(I_C_sat_mA));
      ctx.stroke();

      // Current operating point
      const curX = toX(I_B_uA);
      const curY = toY(I_C_mA);

      ctx.beginPath();
      ctx.fillStyle = '#EC4899';
      ctx.arc(curX, curY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#EC4899';
      ctx.font = '11px "Fira Code", monospace';
      ctx.fillText(`Slope β_dc = ${beta_dc}`, toX(ibSatThreshold * 0.4), toY(I_C_sat_mA * 0.5) - 10);

      // Axes
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop);
      ctx.lineTo(padLeft, padTop + plotH);
      ctx.lineTo(padLeft + plotW, padTop + plotH);
      ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Input Base Current I_B (µA)', padLeft + plotW / 2 - 80, height - 10);

      ctx.save();
      ctx.translate(16, padTop + plotH / 2 + 50);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Output Collector Current I_C (mA)', 0, 0);
      ctx.restore();
    }
  }, [state, calculations, activeGraph, showPowerLimit, showRegions, acPhase]);

  const getRegionBadge = () => {
    switch (region) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-[#06B6D4]/10 text-[#06B6D4] border border-[#06B6D4]/40 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4] animate-ping"></span>
            Active Region (Linear Amp)
          </span>
        );
      case 'saturation':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/40 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
            Saturation (Switch ON)
          </span>
        );
      case 'cutoff':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-[#EC4899]/10 text-[#EC4899] border border-[#EC4899]/40 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899]"></span>
            Cutoff (Switch OFF)
          </span>
        );
    }
  };

  return (
    <div id="characteristic-curves-panel" className="bg-[#0B1120] border border-[#1E293B] rounded p-3 flex flex-col h-full select-none shadow-2xl">
      {/* Top Bar with Graph Selector & Region Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E293B]">
        <div className="flex items-center gap-1 bg-[#0F172A] p-0.5 rounded border border-[#1E293B]">
          <button
            id="tab-output-curve-btn"
            onClick={() => setActiveGraph('output_ce')}
            className={`px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded transition-all flex items-center gap-1.5 ${
              activeGraph === 'output_ce'
                ? 'bg-[#06B6D4] text-black shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Output (I_C vs V_CE)
          </button>
          <button
            id="tab-input-curve-btn"
            onClick={() => setActiveGraph('input_be')}
            className={`px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded transition-all flex items-center gap-1.5 ${
              activeGraph === 'input_be'
                ? 'bg-[#EC4899] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Input (I_B vs V_BE)
          </button>
          <button
            id="tab-transfer-curve-btn"
            onClick={() => setActiveGraph('transfer_ic_ib')}
            className={`px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded transition-all flex items-center gap-1.5 ${
              activeGraph === 'transfer_ic_ib'
                ? 'bg-[#10B981] text-black shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Transfer (I_C vs I_B)
          </button>
        </div>

        <div className="flex items-center gap-2">
          {getRegionBadge()}
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="relative flex-1 min-h-[280px] my-2 rounded overflow-hidden border border-[#1E293B] bg-[#0B1120]">
        <canvas
          ref={canvasRef}
          id="characteristic-curve-canvas"
          className="w-full h-full block cursor-crosshair"
        />

        {/* Live Overlay Quick Info */}
        <div className="absolute top-2 right-2 bg-[#0F172A]/95 backdrop-blur border border-[#1E293B] px-3 py-2 rounded text-xs space-y-1 shadow-xl pointer-events-none">
          <div className="text-gray-400 flex justify-between gap-3 font-mono">
            <span>Q-Point:</span>
            <span className="text-[#EC4899] font-bold font-mono">
              ({V_CE.toFixed(2)}V, {I_C_mA.toFixed(2)}mA)
            </span>
          </div>
          <div className="text-gray-400 flex justify-between gap-3 font-mono">
            <span>Base Drive I_B:</span>
            <span className="text-[#F59E0B] font-bold">{I_B_uA.toFixed(1)} µA</span>
          </div>
          <div className="text-gray-400 flex justify-between gap-3 font-mono">
            <span>Load Line Slope:</span>
            <span className="text-gray-300 font-mono">-1/{R_C}Ω = -{(1000 / R_C).toFixed(2)} mS</span>
          </div>
          {isOverheating && (
            <div className="text-red-400 flex items-center gap-1 text-[11px] font-bold pt-1 border-t border-red-500/30 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              P_D ({powerDissipation_mW.toFixed(0)}mW) &gt; Max SOA (500mW)
            </div>
          )}
        </div>
      </div>

      {/* Bottom Graph Controls & Physics Parameters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#1E293B] text-xs">
        <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B]">
          <div className="text-gray-400 text-[10px] uppercase font-bold">Saturation Limit</div>
          <div className="text-[#10B981] font-mono font-bold text-sm">
            I<sub>C(sat)</sub> = {I_C_sat_mA.toFixed(2)} mA
          </div>
          <div className="text-[9px] text-gray-500 font-mono">V_CC / R_C</div>
        </div>

        <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B]">
          <div className="text-gray-400 text-[10px] uppercase font-bold">Cutoff Voltage</div>
          <div className="text-[#06B6D4] font-mono font-bold text-sm">
            V<sub>CE(off)</sub> = {V_CC.toFixed(1)} V
          </div>
          <div className="text-[9px] text-gray-500 font-mono">V_CC Open-Circuit</div>
        </div>

        <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B]">
          <div className="text-gray-400 text-[10px] uppercase font-bold">Power Dissipation</div>
          <div className={`font-mono font-bold text-sm ${isOverheating ? 'text-red-400' : 'text-[#06B6D4]'}`}>
            P<sub>D</sub> = {powerDissipation_mW.toFixed(1)} mW
          </div>
          <div className="text-[9px] text-gray-500 font-mono">V_CE × I_C</div>
        </div>

        <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B]">
          <div className="text-gray-400 text-[10px] uppercase font-bold">Effective Gain</div>
          <div className="text-[#F59E0B] font-mono font-bold text-sm">
            {region === 'saturation' ? `β_forced = ${calculations.forcedBeta.toFixed(1)}` : `β_dc = ${beta_dc}`}
          </div>
          <div className="text-[9px] text-gray-500 font-mono">
            {region === 'saturation' ? 'Clamped by R_C' : 'Active Region'}
          </div>
        </div>
      </div>
    </div>
  );
};
