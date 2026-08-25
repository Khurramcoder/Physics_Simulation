import React from 'react';
import { MathFormula } from './MathFormula';
import { X, BookOpen, Flame, Zap, Waves, Sun, CheckCircle2 } from 'lucide-react';

interface TheoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TheoryModal: React.FC<TheoryModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#1E293B] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#38BDF8]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Chapter 25: Heat & First Law of Thermodynamics</h2>
              <p className="text-xs text-slate-400 font-mono">Physics (Halliday • Resnick • Krane)</p>
            </div>
          </div>
          <button
            id="btn-close-theory-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-300 text-sm leading-relaxed bg-[#0F172A]">
          {/* Section 1: Mechanical Equivalent of Heat */}
          <section className="p-4 rounded-xl bg-[#1E293B] border border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-[#38BDF8] font-bold text-sm uppercase tracking-wide">
              <Zap className="w-4 h-4" />
              <h3>1. Joule's Mechanical Equivalent of Heat</h3>
            </div>
            <p className="text-xs text-slate-300">
              In 1843, James Prescott Joule performed precision experiments establishing that heat is not a fluid substance (caloric), but a form of energy. When falling weights turn paddles inside an insulated calorimeter, mechanical work <MathFormula latex="W = 2mgh" /> is dissipated into the internal energy of the liquid, raising its temperature <MathFormula latex="\Delta T" />.
            </p>
            <div className="py-2 flex justify-center">
              <MathFormula latex="J = \frac{W}{Q} = 4.1868 \text{ Joules / calorie} \quad (1\text{ cal} = 4.1868\text{ J})" display />
            </div>
          </section>

          {/* Section 2: First Law of Thermodynamics */}
          <section className="p-4 rounded-xl bg-[#1E293B] border border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-[#F97316] font-bold text-sm uppercase tracking-wide">
              <Flame className="w-4 h-4" />
              <h3>2. The First Law of Thermodynamics</h3>
            </div>
            <p className="text-xs text-slate-300">
              The internal energy <MathFormula latex="E_{\text{int}}" /> is a state function depending only on the thermodynamic state of the system (e.g. temperature <MathFormula latex="T" />), whereas heat <MathFormula latex="Q" /> and work <MathFormula latex="W" /> are path-dependent process quantities:
            </p>
            <div className="py-2 flex justify-center">
              <MathFormula latex="\Delta E_{\text{int}} = Q - W_{\text{by}} \quad \text{where } W_{\text{by}} = \int_{V_i}^{V_f} P\, dV" display />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <span className="font-semibold text-[#38BDF8]">Isothermal Process (T = const):</span>
                <p className="text-slate-400 mt-1">
                  <MathFormula latex="\Delta E_{\text{int}} = 0 \implies Q = W = nRT \ln(V_f / V_i)" />
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <span className="font-semibold text-[#F97316]">Adiabatic Process (Q = 0):</span>
                <p className="text-slate-400 mt-1">
                  <MathFormula latex="Q = 0 \implies \Delta E_{\text{int}} = -W, \quad PV^\gamma = \text{const}" />
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <span className="font-semibold text-emerald-400">Isochoric Process (V = const):</span>
                <p className="text-slate-400 mt-1">
                  <MathFormula latex="W = 0 \implies \Delta E_{\text{int}} = Q = n C_V \Delta T" />
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <span className="font-semibold text-rose-400">Free Expansion into Vacuum:</span>
                <p className="text-slate-400 mt-1">
                  <MathFormula latex="Q = 0, \, W = 0 \implies \Delta E_{\text{int}} = 0, \, T_f = T_i" />
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: Heat Transfer Mechanisms */}
          <section className="p-4 rounded-xl bg-[#1E293B] border border-slate-700 space-y-3">
            <div className="flex items-center gap-2 text-[#38BDF8] font-bold text-sm uppercase tracking-wide">
              <Sun className="w-4 h-4" />
              <h3>3. Mechanisms of Heat Transfer</h3>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <div className="font-semibold text-[#38BDF8]">A. Conduction (Fourier's Law)</div>
                <p className="text-slate-400 mt-1">
                  Thermal energy flows through microscopic collisions of particles and movement of free electrons:
                </p>
                <MathFormula latex="H = -k A \frac{dT}{dx} = \frac{k A (T_H - T_C)}{L}" display />
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <div className="font-semibold text-amber-300">B. Convection (Fluid Buoyancy)</div>
                <p className="text-slate-400 mt-1">
                  Heat transfer by mass motion of a fluid when heated fluid expands, becomes less dense, and rises, forming continuous convection circulation cells.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-700">
                <div className="font-semibold text-rose-300">C. Thermal Radiation (Stefan-Boltzmann & Wien)</div>
                <p className="text-slate-400 mt-1">
                  Energy emitted in the form of electromagnetic waves:
                </p>
                <MathFormula latex="P_{\text{rad}} = \epsilon \sigma A (T^4 - T_{\text{env}}^4), \quad \lambda_{\text{peak}} = \frac{2.898 \times 10^{-3}\text{ m}\cdot\text{K}}{T}" display />
              </div>
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-6 py-3.5 border-t border-slate-700 bg-slate-900">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#38BDF8] hover:bg-[#0ea5e9] text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
          >
            Close Reference
          </button>
        </div>
      </div>
    </div>
  );
};
