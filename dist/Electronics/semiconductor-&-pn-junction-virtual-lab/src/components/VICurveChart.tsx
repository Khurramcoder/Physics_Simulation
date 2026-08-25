/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { LivePhysicsData, SimulationParams } from '../types';
import { MATERIALS_MAP, generateVICurvePoints } from '../physics/semiconductorMath';
import { Eye, Layers, ZoomIn } from 'lucide-react';

interface VICurveChartProps {
  params: SimulationParams;
  physics: LivePhysicsData;
  onSelectVoltage?: (v: number) => void;
}

export const VICurveChart: React.FC<VICurveChartProps> = ({
  params,
  physics,
  onSelectVoltage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showComparison, setShowComparison] = useState(true);
  const [zoomMode, setZoomMode] = useState<'full' | 'knee'>('full');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Clear background
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, w, h);

    const padding = { left: 45, right: 25, top: 25, bottom: 35 };
    const plotW = w - padding.left - padding.right;
    const plotH = h - padding.top - padding.bottom;

    // Coordinate mapping bounds
    // Full mode: V from -10V to +2.0V, I from -60mA to +60mA
    // Knee mode: V from -0.5V to +1.5V, I from -5mA to +40mA
    const vMin = zoomMode === 'knee' ? -0.5 : -10.0;
    const vMax = zoomMode === 'knee' ? 1.5 : 2.0;
    const iMin = zoomMode === 'knee' ? -5.0 : -60.0;
    const iMax = zoomMode === 'knee' ? 40.0 : 60.0;

    const toScreenX = (v: number) => padding.left + ((v - vMin) / (vMax - vMin)) * plotW;
    const toScreenY = (i_mA: number) => padding.top + plotH - ((i_mA - iMin) / (iMax - iMin)) * plotH;

    const zeroX = toScreenX(0);
    const zeroY = toScreenY(0);

    // 1. Grid lines
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
    ctx.lineWidth = 1;

    // Vertical voltage grid
    const vStep = zoomMode === 'knee' ? 0.2 : 2.0;
    for (let v = Math.ceil(vMin / vStep) * vStep; v <= vMax; v += vStep) {
      const sx = toScreenX(v);
      ctx.beginPath();
      ctx.moveTo(sx, padding.top);
      ctx.lineTo(sx, padding.top + plotH);
      ctx.stroke();

      // Tick labels
      if (Math.abs(v) > 0.01) {
        ctx.fillStyle = '#64748B';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${v.toFixed(zoomMode === 'knee' ? 1 : 0)}V`, sx, padding.top + plotH + 14);
      }
    }

    // Horizontal current grid
    const iStep = zoomMode === 'knee' ? 10.0 : 20.0;
    for (let i = Math.ceil(iMin / iStep) * iStep; i <= iMax; i += iStep) {
      const sy = toScreenY(i);
      ctx.beginPath();
      ctx.moveTo(padding.left, sy);
      ctx.lineTo(padding.left + plotW, sy);
      ctx.stroke();

      if (Math.abs(i) > 0.1) {
        ctx.fillStyle = '#64748B';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${i.toFixed(0)}`, padding.left - 6, sy + 3);
      }
    }

    // 2. Primary Axes (X: Voltage, Y: Current)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;

    // X Axis (I = 0)
    ctx.beginPath();
    ctx.moveTo(padding.left, zeroY);
    ctx.lineTo(padding.left + plotW, zeroY);
    ctx.stroke();

    // Y Axis (V = 0)
    ctx.beginPath();
    ctx.moveTo(zeroX, padding.top);
    ctx.lineTo(zeroX, padding.top + plotH);
    ctx.stroke();

    // Axis titles
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Current I (mA)', padding.left, padding.top - 8);
    ctx.textAlign = 'right';
    ctx.fillText('Voltage V (V)', padding.left + plotW, zeroY - 6);

    // 3. Comparison Curves (Germanium vs Silicon)
    if (showComparison) {
      const otherMat = params.material === 'Si' ? 'Ge' : 'Si';
      const otherPoints = generateVICurvePoints(otherMat, params.temperature);
      ctx.strokeStyle = otherMat === 'Ge' ? 'rgba(167, 139, 250, 0.45)' : 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      let first = true;
      for (const p of otherPoints) {
        if (p.v >= vMin && p.v <= vMax) {
          const sx = toScreenX(p.v);
          const sy = toScreenY(Math.max(iMin, Math.min(iMax, p.i_mA)));
          if (first) {
            ctx.moveTo(sx, sy);
            first = false;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4. Active Material V-I Curve
    const currentPoints = generateVICurvePoints(params.material, params.temperature);
    const activeColor = params.material === 'Si' ? '#38BDF8' : params.material === 'Ge' ? '#A78BFA' : '#34D399';

    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 2.8;
    ctx.shadowColor = activeColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    let first = true;
    for (const p of currentPoints) {
      if (p.v >= vMin && p.v <= vMax) {
        const sx = toScreenX(p.v);
        const clampedI = Math.max(iMin, Math.min(iMax, p.i_mA));
        const sy = toScreenY(clampedI);
        if (first) {
          ctx.moveTo(sx, sy);
          first = false;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0; // reset shadow

    // 5. Knee Voltage Marker & Breakdown Marker Annotations
    const matProps = MATERIALS_MAP[params.material];
    const kneeV = matProps.barrierPotential;
    const kneeX = toScreenX(kneeV);
    const kneeY = toScreenY(0);

    if (kneeV >= vMin && kneeV <= vMax) {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(kneeX, kneeY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`V_γ=${kneeV}V`, kneeX + 4, kneeY - 8);
    }

    // 6. Current Operating Point Tracer Dot (V_bias, I)
    const opX = toScreenX(params.biasVoltage);
    const opY = toScreenY(Math.max(iMin, Math.min(iMax, physics.currentMilliamps)));

    if (params.biasVoltage >= vMin && params.biasVoltage <= vMax) {
      // Glow circle
      ctx.fillStyle = 'rgba(245, 158, 11, 0.3)';
      ctx.beginPath();
      ctx.arc(opX, opY, 9, 0, Math.PI * 2);
      ctx.fill();

      // Core point
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(opX, opY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Tangent line if in conduction mode
      if (physics.currentMilliamps > 0.5) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(opX - 25, opY + 25);
        ctx.lineTo(opX + 25, opY - 25);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Coordinate HUD badge
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1;
      const text = `(${params.biasVoltage.toFixed(2)}V, ${physics.currentDisplayString})`;
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      const textW = ctx.measureText(text).width;
      const badgeX = Math.min(plotW + padding.left - textW - 10, Math.max(padding.left + 5, opX - textW / 2));
      const badgeY = Math.max(padding.top + 16, opY - 14);

      ctx.fillRect(badgeX - 4, badgeY - 11, textW + 8, 16);
      ctx.strokeRect(badgeX - 4, badgeY - 11, textW + 8, 16);

      ctx.fillStyle = '#F59E0B';
      ctx.textAlign = 'left';
      ctx.fillText(text, badgeX, badgeY + 1);
    }
  }, [params, physics, showComparison, zoomMode]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-900/90 rounded-xl border border-slate-800 p-3 shadow-xl select-none">
      {/* Header with scale and comparison toggles */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-display">
            V-I Characteristic Curve
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="btn-toggle-comparison"
            onClick={() => setShowComparison(!showComparison)}
            className={`px-2 py-0.5 rounded text-[10px] font-mono transition border ${
              showComparison
                ? 'bg-purple-950/60 border-purple-600/50 text-purple-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
            title="Overlay Si vs Ge comparison curve"
          >
            Overlay Si/Ge
          </button>

          <button
            id="btn-toggle-zoom"
            onClick={() => setZoomMode(zoomMode === 'full' ? 'knee' : 'full')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono transition border ${
              zoomMode === 'knee'
                ? 'bg-sky-950/60 border-sky-600/50 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
            title="Zoom into Forward Knee Region"
          >
            {zoomMode === 'knee' ? 'Zoom: Knee' : 'Zoom: Full'}
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="relative flex-1 min-h-[180px] w-full">
        <canvas ref={canvasRef} className="w-full h-full block rounded-lg" />
      </div>

      {/* Quantitative footer */}
      <div className="pt-2 mt-1 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>Knee <strong className="text-amber-400">V_γ = {MATERIALS_MAP[params.material].barrierPotential}V</strong></span>
        <span>Dynamic Res: <strong className="text-emerald-400">{physics.dynamicResistance} Ω</strong></span>
        <span>Breakdown: <strong className="text-rose-400">-{MATERIALS_MAP[params.material].breakdownVoltage}V</strong></span>
      </div>
    </div>
  );
};
