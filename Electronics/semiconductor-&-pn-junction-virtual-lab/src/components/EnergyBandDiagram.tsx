/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { LivePhysicsData, SimulationParams } from '../types';
import { MATERIALS_MAP } from '../physics/semiconductorMath';

interface EnergyBandDiagramProps {
  params: SimulationParams;
  physics: LivePhysicsData;
}

export const EnergyBandDiagram: React.FC<EnergyBandDiagramProps> = ({ params, physics }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    const matProps = MATERIALS_MAP[params.material];
    const Eg = physics.bandGap; // eV
    const { module, dopingType, biasVoltage, temperature } = params;

    // Clear background
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
    ctx.lineWidth = 1;
    for (let x = 20; x < w; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 20; y < h; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const padding = { left: 45, right: 30, top: 35, bottom: 35 };
    const plotW = w - padding.left - padding.right;
    const plotH = h - padding.top - padding.bottom;
    const midY = padding.top + plotH / 2;

    if (module === 'lattice') {
      // ----------------------------------------------------
      // MODULE 1: FLAT BANDS & DOPANT ENERGY LEVELS
      // ----------------------------------------------------
      // Base band height proportional to Eg
      const gapPixelHeight = Math.min(100, Math.max(50, Eg * 50));
      const EcY = midY - gapPixelHeight / 2;
      const EvY = midY + gapPixelHeight / 2;

      let EfY = midY; // Intrinsic
      if (dopingType === 'n-type') {
        EfY = EcY + 14; // Near Ec
      } else if (dopingType === 'p-type') {
        EfY = EvY - 14; // Near Ev
      }

      // Draw Conduction Band (Ec) shaded area
      const ecGrad = ctx.createLinearGradient(0, padding.top, 0, EcY);
      ecGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
      ecGrad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
      ctx.fillStyle = ecGrad;
      ctx.fillRect(padding.left, padding.top, plotW, EcY - padding.top);

      // Ec line
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(padding.left, EcY);
      ctx.lineTo(padding.left + plotW, EcY);
      ctx.stroke();

      // Draw Valence Band (Ev) shaded area
      const evGrad = ctx.createLinearGradient(0, EvY, 0, padding.top + plotH);
      evGrad.addColorStop(0, 'rgba(236, 72, 153, 0.05)');
      evGrad.addColorStop(1, 'rgba(236, 72, 153, 0.35)');
      ctx.fillStyle = evGrad;
      ctx.fillRect(padding.left, EvY, plotW, padding.top + plotH - EvY);

      // Ev line
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(padding.left, EvY);
      ctx.lineTo(padding.left + plotW, EvY);
      ctx.stroke();

      // Fermi Level (Ef) dashed gold line
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padding.left, EfY);
      ctx.lineTo(padding.left + plotW, EfY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Intrinsic Level (Ei) thin dotted line
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(padding.left, midY);
      ctx.lineTo(padding.left + plotW, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Dopant discrete energy level line
      if (dopingType === 'n-type') {
        const EdY = EcY + 8;
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 2]);
        ctx.beginPath();
        ctx.moveTo(padding.left + 20, EdY);
        ctx.lineTo(padding.left + plotW - 20, EdY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#10B981';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText('Donor Level (E_D) ~0.045 eV below Ec', padding.left + 30, EdY - 4);
      } else if (dopingType === 'p-type') {
        const EaY = EvY - 8;
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 2]);
        ctx.beginPath();
        ctx.moveTo(padding.left + 20, EaY);
        ctx.lineTo(padding.left + plotW - 20, EaY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#F472B6';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText('Acceptor Level (E_A) ~0.045 eV above Ev', padding.left + 30, EaY + 12);
      }

      // Draw thermal carrier particles in conduction/valence bands
      const numThermalCarriers = temperature > 0 ? Math.min(18, Math.round(temperature / 22)) : 0;
      for (let i = 0; i < numThermalCarriers; i++) {
        const px = padding.left + 30 + (i * (plotW - 60)) / Math.max(1, numThermalCarriers - 1);
        // Electron in CB
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc(px, EcY - 10 - (i % 3) * 6, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Hole in VB
        ctx.fillStyle = '#EC4899';
        ctx.beginPath();
        ctx.arc(px, EvY + 10 + (i % 3) * 6, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Energy Band Labels
      ctx.fillStyle = '#38BDF8';
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.fillText('E_c (Conduction Band)', padding.left + 8, EcY - 6);

      ctx.fillStyle = '#EC4899';
      ctx.fillText('E_v (Valence Band)', padding.left + 8, EvY + 16);

      ctx.fillStyle = '#F59E0B';
      ctx.fillText('E_F (Fermi Level)', padding.left + plotW - 130, EfY - 5);

      // Band Gap double-arrow indicator
      const arrX = padding.left + plotW - 25;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(arrX, EcY);
      ctx.lineTo(arrX, EvY);
      ctx.stroke();

      ctx.fillStyle = '#F1F5F9';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`E_g = ${Eg.toFixed(2)} eV`, arrX - 8, midY + 4);
      ctx.textAlign = 'left';

    } else {
      // ----------------------------------------------------
      // MODULE 2 & 3: PN-JUNCTION SPATIAL BAND BENDING
      // ----------------------------------------------------
      const barrierV = physics.effectiveBarrier; // V0 - Vbias in eV (q*V)
      const bendHeight = Math.min(100, Math.max(15, barrierV * 55));
      const depPixelW = Math.min(plotW * 0.6, Math.max(30, physics.depletionWidth * 25));
      const junctionCenterX = padding.left + plotW / 2;

      const leftX = padding.left;
      const rightX = padding.left + plotW;
      const depLeftX = junctionCenterX - depPixelW / 2;
      const depRightX = junctionCenterX + depPixelW / 2;

      // In P-side (left), bands are shifted UP relative to N-side (right)
      const baseEcRight = midY - 20;
      const baseEvRight = baseEcRight + 55;
      const baseEcLeft = baseEcRight - bendHeight;
      const baseEvLeft = baseEvRight - bendHeight;

      // Function to calculate smoothly bended band Y at coordinate x
      const getBendedY = (x: number, yLeft: number, yRight: number) => {
        if (x <= depLeftX) return yLeft;
        if (x >= depRightX) return yRight;
        // Smooth cubic Hermite interpolation across depletion layer
        const t = (x - depLeftX) / (depRightX - depLeftX);
        const smoothT = t * t * (3 - 2 * t);
        return yLeft + (yRight - yLeft) * smoothT;
      };

      // Shaded Depletion region background column
      ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
      ctx.fillRect(depLeftX, padding.top, depRightX - depLeftX, plotH);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(depLeftX, padding.top, depRightX - depLeftX, plotH);
      ctx.setLineDash([]);

      // 1. Draw Ec(x) Curve
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = leftX; x <= rightX; x += 2) {
        const y = getBendedY(x, baseEcLeft, baseEcRight);
        if (x === leftX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Draw Ev(x) Curve
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = leftX; x <= rightX; x += 2) {
        const y = getBendedY(x, baseEvLeft, baseEvRight);
        if (x === leftX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 3. Draw Quasi-Fermi Levels (EFp on Left, EFn on Right)
      const EFp_Y = baseEvLeft - 10;
      const EFn_Y = baseEcRight + 12;

      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);

      // EFp in P-region
      ctx.beginPath();
      ctx.moveTo(leftX, EFp_Y);
      ctx.lineTo(depRightX, EFp_Y);
      ctx.stroke();

      // EFn in N-region
      ctx.beginPath();
      ctx.moveTo(depLeftX, EFn_Y);
      ctx.lineTo(rightX, EFn_Y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Barrier height dimension line q(V0 - V)
      const dimX = depRightX + 10;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dimX, baseEcLeft);
      ctx.lineTo(dimX, baseEcRight);
      ctx.stroke();

      // Arrowheads
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(`q(V₀ - V) = ${barrierV.toFixed(2)} eV`, dimX + 6, (baseEcLeft + baseEcRight) / 2 + 3);

      // Region Labels
      ctx.fillStyle = '#EC4899';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.fillText('P-Type (Anode)', leftX + 10, padding.top + 14);

      ctx.fillStyle = '#10B981';
      ctx.fillText('N-Type (Cathode)', rightX - 110, padding.top + 14);

      ctx.fillStyle = '#F59E0B';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Depletion Region W`, junctionCenterX, padding.top + plotH - 6);
      ctx.textAlign = 'left';

      // Band labels
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('E_c', leftX + 6, baseEcLeft - 6);
      ctx.fillStyle = '#EC4899';
      ctx.fillText('E_v', leftX + 6, baseEvLeft + 16);
      ctx.fillStyle = '#F59E0B';
      ctx.fillText('E_Fp', leftX + 6, EFp_Y - 4);
      ctx.fillText('E_Fn', rightX - 30, EFn_Y - 4);
    }

    // Axes & title banner
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillText('Energy (E)', padding.left - 35, padding.top - 8);
    ctx.fillText('Position (x)', padding.left + plotW - 40, padding.top + plotH + 20);

  }, [params, physics]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-900/90 rounded-xl border border-slate-800 p-3 shadow-xl select-none">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-display">
            Live Energy Band Diagram
          </h3>
        </div>
        <span className="text-[11px] font-mono text-sky-400 bg-sky-950/60 px-2 py-0.5 rounded border border-sky-800/50">
          E_g = {physics.bandGap.toFixed(2)} eV
        </span>
      </div>

      <div className="relative flex-1 min-h-[180px] w-full">
        <canvas ref={canvasRef} className="w-full h-full block rounded-lg" />
      </div>

      <div className="pt-2 mt-1 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>Conduction: <strong className="text-sky-300">E_c</strong> • Valence: <strong className="text-pink-300">E_v</strong></span>
        <span>Fermi Level: <strong className="text-amber-300">E_F</strong></span>
      </div>
    </div>
  );
};
