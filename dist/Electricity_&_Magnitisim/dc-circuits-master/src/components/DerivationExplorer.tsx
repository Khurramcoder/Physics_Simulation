import React, { useState } from "react";
import { MathFormula } from "./MathFormula";
import { DERIVATIONS } from "../data/physicsData";
import { BookOpen, ChevronRight, ChevronLeft, Lightbulb, Sparkles, Calculator } from "lucide-react";

export const DerivationExplorer: React.FC = () => {
  const [selectedDerivId, setSelectedDerivId] = useState<string>(DERIVATIONS[0].id);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);

  const activeDeriv = DERIVATIONS.find((d) => d.id === selectedDerivId) || DERIVATIONS[0];

  const handleSelectDeriv = (id: string) => {
    setSelectedDerivId(id);
    setCurrentStepIndex(0);
  };

  const handlePrevStep = () => {
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextStep = () => {
    setCurrentStepIndex((prev) => Math.min(activeDeriv.steps.length - 1, prev + 1));
  };

  const currentStep = activeDeriv.steps[currentStepIndex];

  return (
    <div id="module-derivations" className="w-full rounded-2xl bg-slate-900/90 border border-purple-500/30 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Mathematical Derivations Center</h2>
            <p className="text-xs text-purple-400">Rigorous Step-by-Step Analytical Physics & Proofs</p>
          </div>
        </div>

        {/* Final Formula Badge */}
        <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-purple-500/40 flex items-center gap-3">
          <span className="text-[10px] font-mono text-purple-300 uppercase">Target Theorem</span>
          <MathFormula formula={activeDeriv.finalFormula} className="text-amber-300 font-bold text-sm" />
        </div>
      </div>

      {/* Grid: Derivation Selector (Left) + Interactive Step-by-Step Proof (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Column: Derivation Topic Picker (4 cols) */}
        <div className="lg:col-span-4 space-y-2 overflow-y-auto max-h-[560px] pr-1">
          {DERIVATIONS.map((deriv) => (
            <button
              key={deriv.id}
              id={`btn-deriv-${deriv.id}`}
              onClick={() => handleSelectDeriv(deriv.id)}
              className={`w-full p-3.5 rounded-xl text-left border transition flex flex-col gap-1.5 ${
                selectedDerivId === deriv.id
                  ? "bg-purple-500/20 text-purple-200 border-purple-500/60 shadow-lg shadow-purple-500/10"
                  : "bg-slate-950/50 text-slate-400 border-slate-800 hover:bg-slate-900 hover:text-slate-200"
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white tracking-wide">{deriv.title}</span>
                <span className="text-[10px] font-mono text-purple-400">{deriv.steps.length} Steps</span>
              </div>
              <div className="text-[11px] font-mono text-amber-300/80 truncate">
                <MathFormula formula={deriv.finalFormula} className="text-xs" />
              </div>
            </button>
          ))}
        </div>

        {/* Right Column: Step-by-Step Proof Stage (8 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between p-6 rounded-2xl bg-slate-950/80 border border-slate-800">
          <div>
            {/* Step Progress Pills */}
            <div className="flex items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {activeDeriv.steps.map((_, idx) => (
                  <button
                    key={idx}
                    id={`btn-step-pill-${idx}`}
                    onClick={() => setCurrentStepIndex(idx)}
                    className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center border transition ${
                      idx === currentStepIndex
                        ? "bg-purple-500 text-white border-purple-400 shadow-md"
                        : idx < currentStepIndex
                        ? "bg-purple-950/60 text-purple-300 border-purple-800"
                        : "bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <span className="text-xs font-mono text-purple-400 shrink-0">
                Step {currentStepIndex + 1} of {activeDeriv.steps.length}
              </span>
            </div>

            {/* Current Step Formula Display */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-purple-500/30 text-center shadow-inner mb-6">
              <div className="text-xs font-mono text-purple-400 mb-3 tracking-widest uppercase">Equation Expression</div>
              <div className="py-3 px-4 bg-slate-950/80 rounded-xl border border-slate-800 inline-block max-w-full overflow-x-auto">
                <MathFormula formula={currentStep.latex} block className="text-xl sm:text-2xl text-amber-300 font-serif" />
              </div>
            </div>

            {/* Physical Explanation & Justification */}
            <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/20 flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 shrink-0 mt-0.5">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-purple-300 mb-1">Physical Interpretation & Justification</div>
                <p className="text-xs text-slate-300 leading-relaxed">{currentStep.explanation}</p>
              </div>
            </div>
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between gap-4 mt-8 pt-4 border-t border-slate-800">
            <button
              id="btn-prev-deriv-step"
              onClick={handlePrevStep}
              disabled={currentStepIndex === 0}
              className={`px-4 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                currentStepIndex === 0
                  ? "opacity-40 cursor-not-allowed bg-slate-900 text-slate-600 border-slate-800"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700 border-slate-700"
              }`}
            >
              <ChevronLeft className="w-4 h-4" /> Previous Step
            </button>

            <div className="text-xs font-mono text-slate-400">
              {currentStepIndex === activeDeriv.steps.length - 1 ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Q.E.D. (Proof Complete)
                </span>
              ) : (
                <span>Derivation in Progress...</span>
              )}
            </div>

            <button
              id="btn-next-deriv-step"
              onClick={handleNextStep}
              disabled={currentStepIndex === activeDeriv.steps.length - 1}
              className={`px-4 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                currentStepIndex === activeDeriv.steps.length - 1
                  ? "opacity-40 cursor-not-allowed bg-slate-900 text-slate-600 border-slate-800"
                  : "bg-purple-600 text-white hover:bg-purple-500 border-purple-500 shadow-lg shadow-purple-500/20"
              }`}
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
