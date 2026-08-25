import React, { useState } from 'react';
import { ProblemPreset, DopplerState } from '../types';
import { PROBLEM_PRESETS } from '../utils/mathUtils';
import { MathFormula } from './MathFormula';
import { audioEngine } from '../audio/AudioEngine';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Play,
  CheckCircle2,
  HelpCircle,
  Calculator,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Award,
  ChevronRight,
  Volume2
} from 'lucide-react';

interface ProblemSolverProps {
  onLoadPresetToDoppler: (preset: ProblemPreset) => void;
  doppler: DopplerState;
}

export const ProblemSolver: React.FC<ProblemSolverProps> = ({
  onLoadPresetToDoppler,
  doppler,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('case_a');
  const [activeTab, setActiveTab] = useState<'presets' | 'custom_solver' | 'quiz'>('presets');

  // Custom Solver State
  const [customV, setCustomV] = useState<number>(343);
  const [customFs, setCustomFs] = useState<number>(1125);
  const [customVs, setCustomVs] = useState<number>(29);
  const [customVsDir, setCustomVsDir] = useState<'towards' | 'away' | 'stationary'>('towards');
  const [customVo, setCustomVo] = useState<number>(0);
  const [customVoDir, setCustomVoDir] = useState<'towards' | 'away' | 'stationary'>('stationary');

  // Quiz State
  const [quizAnswer, setQuizAnswer] = useState<string>('');
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  const selectedPreset = PROBLEM_PRESETS.find(p => p.id === selectedPresetId) || PROBLEM_PRESETS[0];

  const handleSelectPreset = (preset: ProblemPreset) => {
    setSelectedPresetId(preset.id);
    onLoadPresetToDoppler(preset);
    // Play demonstration pitch
    audioEngine.startDoppler(preset.given.sourceFreq, true);
    setTimeout(() => {
      audioEngine.updateDoppler(preset.expectedFreq, 10, 0);
    }, 400);
  };

  // Custom calculation derivation
  const calculateCustom = () => {
    let vsSigned = 0;
    if (customVsDir === 'towards') vsSigned = customVs;
    if (customVsDir === 'away') vsSigned = -customVs;

    let voSigned = 0;
    if (customVoDir === 'towards') voSigned = customVo;
    if (customVoDir === 'away') voSigned = -customVo;

    const denom = customV - vsSigned;
    const num = customV + voSigned;
    const fObs = denom !== 0 ? customFs * (num / denom) : 0;
    const lambdaComp = (customV - vsSigned) / customFs;

    return {
      fObs,
      lambdaComp,
      num,
      denom,
      vsSigned,
      voSigned,
    };
  };

  const customResult = calculateCustom();

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userVal = parseFloat(quizAnswer);
    if (isNaN(userVal)) return;

    const expected = selectedPreset.expectedFreq;
    const diff = Math.abs(userVal - expected);

    if (diff <= 3) {
      setQuizFeedback('correct');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06B6D4', '#EC4899', '#F59E0B', '#10B981'],
      });
    } else {
      setQuizFeedback('incorrect');
    }
  };

  return (
    <div id="problem-solver-workbench" className="w-full bg-slate-900/95 backdrop-blur border border-slate-800 rounded-xl p-5 flex flex-col gap-5 shadow-2xl overflow-y-auto">
      {/* Module Title & Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Chapter 3: Interactive Problem Solver & Workbench
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Physics Rigor
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Preset scenarios, step-by-step algebraic derivations, and custom equation solver
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            id="workbench-presets-tab-btn"
            onClick={() => setActiveTab('presets')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'presets'
                ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Standard Cases (A-E)
          </button>
          <button
            id="workbench-calculator-tab-btn"
            onClick={() => setActiveTab('custom_solver')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'custom_solver'
                ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Equation Solver
          </button>
          <button
            id="workbench-quiz-tab-btn"
            onClick={() => {
              setActiveTab('quiz');
              setQuizFeedback('idle');
              setQuizAnswer('');
            }}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'quiz'
                ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Interactive Quiz
          </button>
        </div>
      </div>

      {/* TAB 1: STANDARD PRESET CASES */}
      {activeTab === 'presets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Preset Cases Selector (Left 4 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Select Preset Scenario:
            </span>
            <div className="flex flex-col gap-2">
              {PROBLEM_PRESETS.map(preset => {
                const isSelected = preset.id === selectedPresetId;
                return (
                  <button
                    key={preset.id}
                    id={`preset-${preset.id}-btn`}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-3.5 rounded-xl text-left transition-all border flex flex-col gap-1.5 relative overflow-hidden ${
                      isSelected
                        ? 'bg-slate-950 border-amber-500/80 shadow-lg shadow-amber-500/10 glow-gold'
                        : 'bg-slate-950/60 hover:bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isSelected ? 'text-amber-400' : 'text-slate-200'}`}>
                        {preset.title}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 flex items-center gap-1">
                          <Play className="w-2.5 h-2.5 fill-current" /> Active in 3D
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {preset.scenario}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] font-mono mt-1 text-slate-300">
                      <span>Result: <strong className="text-amber-400">{preset.expectedFreq} Hz</strong></span>
                      <span className="text-slate-600">|</span>
                      <span>v = {preset.given.soundSpeed} m/s</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step-by-Step Derivation View (Right 7 cols) */}
          <div className="lg:col-span-7 bg-slate-950/90 rounded-xl border border-slate-800 p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {selectedPreset.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Complete mathematical solution & physical insight
                </p>
              </div>

              <button
                id="run-preset-animation-btn"
                onClick={() => handleSelectPreset(selectedPreset)}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Run in 3D Stage
              </button>
            </div>

            {/* Core Governing Equation */}
            <div className="bg-slate-900/90 p-3.5 rounded-lg border border-amber-500/30 flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
                Governing Formula
              </span>
              <div className="text-slate-100 font-mono py-1 overflow-x-auto">
                <MathFormula latex={selectedPreset.formulaLatex} displayMode />
              </div>
            </div>

            {/* Step-by-Step LaTeX Derivation */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Step-by-Step Algebraic Substitution:
              </span>
              <div className="flex flex-col gap-2">
                {selectedPreset.stepByStepLatex.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs text-slate-200 overflow-x-auto leading-relaxed"
                  >
                    <MathFormula latex={step} />
                  </div>
                ))}
              </div>
            </div>

            {/* Physical Explanation Box */}
            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300">
              <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-cyan-300 block mb-0.5">Physical Mechanism:</strong>
                <p className="text-slate-300 leading-relaxed">{selectedPreset.explanation}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM EQUATION SOLVER */}
      {activeTab === 'custom_solver' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Inputs (Left 5 cols) */}
          <div className="lg:col-span-5 bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col gap-3.5">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Custom Variable Parameters:
            </h3>

            {/* Source Frequency */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400 flex justify-between font-mono">
                <span>Source Frequency (ν):</span>
                <span className="text-red-400 font-bold">{customFs} Hz</span>
              </label>
              <input
                id="custom-freq-input"
                type="number"
                min={20}
                max={5000}
                value={customFs}
                onChange={e => setCustomFs(Number(e.target.value))}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
              />
            </div>

            {/* Speed of Sound */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-400 flex justify-between font-mono">
                <span>Speed of Sound in Medium (v):</span>
                <span className="text-sky-400 font-bold">{customV} m/s</span>
              </label>
              <input
                id="custom-v-input"
                type="number"
                min={50}
                max={3000}
                value={customV}
                onChange={e => setCustomV(Number(e.target.value))}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
              />
            </div>

            {/* Source Velocity & Direction */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 flex justify-between font-mono">
                <span>Source Velocity (vₛ):</span>
                <span className="text-red-400 font-bold">{customVs} m/s</span>
              </label>
              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => setCustomVsDir('towards')}
                  className={`py-1 rounded text-[11px] font-semibold transition-all ${
                    customVsDir === 'towards' ? 'bg-red-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Towards (+vs)
                </button>
                <button
                  onClick={() => setCustomVsDir('away')}
                  className={`py-1 rounded text-[11px] font-semibold transition-all ${
                    customVsDir === 'away' ? 'bg-red-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Away (-vs)
                </button>
                <button
                  onClick={() => {
                    setCustomVsDir('stationary');
                    setCustomVs(0);
                  }}
                  className={`py-1 rounded text-[11px] font-semibold transition-all ${
                    customVsDir === 'stationary' ? 'bg-red-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Stationary
                </button>
              </div>
              {customVsDir !== 'stationary' && (
                <input
                  type="range"
                  min={1}
                  max={300}
                  value={customVs}
                  onChange={e => setCustomVs(Number(e.target.value))}
                  className="w-full accent-red-500 mt-1"
                />
              )}
            </div>

            {/* Observer Velocity & Direction */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 flex justify-between font-mono">
                <span>Observer Velocity (vₒ):</span>
                <span className="text-cyan-400 font-bold">{customVo} m/s</span>
              </label>
              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => setCustomVoDir('towards')}
                  className={`py-1 rounded text-[11px] font-semibold transition-all ${
                    customVoDir === 'towards' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Towards (+vo)
                </button>
                <button
                  onClick={() => setCustomVoDir('away')}
                  className={`py-1 rounded text-[11px] font-semibold transition-all ${
                    customVoDir === 'away' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Away (-vo)
                </button>
                <button
                  onClick={() => {
                    setCustomVoDir('stationary');
                    setCustomVo(0);
                  }}
                  className={`py-1 rounded text-[11px] font-semibold transition-all ${
                    customVoDir === 'stationary' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Stationary
                </button>
              </div>
              {customVoDir !== 'stationary' && (
                <input
                  type="range"
                  min={1}
                  max={150}
                  value={customVo}
                  onChange={e => setCustomVo(Number(e.target.value))}
                  className="w-full accent-cyan-500 mt-1"
                />
              )}
            </div>
          </div>

          {/* Live Custom Derivation (Right 7 cols) */}
          <div className="lg:col-span-7 bg-slate-950/90 p-4 rounded-xl border border-slate-800 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Instant Algebraic Derivation
            </h3>

            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Calculated Perceived Frequency</span>
                <div className="text-2xl font-bold font-mono text-cyan-300 mt-0.5">
                  {customResult.fObs.toFixed(2)} Hz
                </div>
              </div>
              <div className="text-right font-mono text-xs text-slate-400">
                <div>Δf = {(customResult.fObs - customFs > 0 ? '+' : '') + (customResult.fObs - customFs).toFixed(2)} Hz</div>
                <div className="text-amber-400 font-bold">λ' = {customResult.lambdaComp.toFixed(3)} m</div>
              </div>
            </div>

            {/* Formula steps */}
            <div className="flex flex-col gap-2">
              <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-200">
                <MathFormula
                  latex={`\\nu' = \\left(\\frac{v \\pm v_o}{v \\mp v_s}\\right) \\nu = \\left(\\frac{${customV} + (${customResult.voSigned})}{${customV} - (${customResult.vsSigned})}\\right) \\times ${customFs}`}
                  displayMode
                />
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-xs text-slate-200">
                <MathFormula
                  latex={`\\nu' = \\left(\\frac{${customResult.num.toFixed(1)}}{${customResult.denom.toFixed(1)}}\\right) \\times ${customFs} = ${(customResult.num / customResult.denom).toFixed(5)} \\times ${customFs} = ${customResult.fObs.toFixed(2)}\\text{ Hz}`}
                  displayMode
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE QUIZ & TEST YOUR KNOWLEDGE */}
      {activeTab === 'quiz' && (
        <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 flex flex-col gap-4 max-w-2xl mx-auto w-full">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Award className="w-5 h-5" />
            <span>Interactive Physics Knowledge Check</span>
          </div>

          <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-200 leading-relaxed">
            <strong className="text-amber-300 block mb-1 text-sm">{selectedPreset.title}</strong>
            <p>{selectedPreset.scenario}</p>
            <p className="mt-2 text-slate-400 font-mono">
              Calculate the perceived sound frequency in Hz (round to nearest whole integer):
            </p>
          </div>

          <form onSubmit={handleQuizSubmit} className="flex flex-col sm:flex-row items-center gap-3">
            <input
              id="quiz-answer-input"
              type="number"
              placeholder="e.g. 1229"
              value={quizAnswer}
              onChange={e => {
                setQuizAnswer(e.target.value);
                setQuizFeedback('idle');
              }}
              className="w-full sm:w-64 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-500"
            />
            <button
              id="submit-quiz-answer-btn"
              type="submit"
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md"
            >
              Verify Answer
            </button>
          </form>

          {quizFeedback === 'correct' && (
            <div className="p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <strong>Correct!</strong> The observed frequency is approximately {selectedPreset.expectedFreq} Hz.
              </div>
            </div>
          )}

          {quizFeedback === 'incorrect' && (
            <div className="p-3.5 rounded-lg bg-red-950/60 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-red-400 shrink-0" />
              <div>
                <strong>Try again.</strong> Expected result is ~{selectedPreset.expectedFreq} Hz. Check the formula substitution in the Standard Cases tab.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
