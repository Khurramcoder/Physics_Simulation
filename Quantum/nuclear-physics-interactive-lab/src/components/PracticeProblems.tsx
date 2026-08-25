import React, { useState } from 'react';
import { 
  HelpCircle, 
  CheckCircle, 
  XCircle, 
  Lightbulb, 
  RotateCcw, 
  Award, 
  ChevronRight,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { PRACTICE_PROBLEMS } from '../data/practiceProblems';
import { MathView } from './MathView';
import { playReactionPulse } from '../utils/audio';

export const PracticeProblems: React.FC = () => {
  const [currentProblemIdx, setCurrentProblemIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [solvedScores, setSolvedScores] = useState<Record<string, boolean>>({});

  const problem = PRACTICE_PROBLEMS[currentProblemIdx];
  const isCorrect = selectedOption === problem.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    setIsAnswerSubmitted(true);
    const correct = selectedOption === problem.correctIndex;
    setSolvedScores((prev) => ({ ...prev, [problem.id]: correct }));
    playReactionPulse(correct);
  };

  const handleNextProblem = () => {
    const nextIdx = (currentProblemIdx + 1) % PRACTICE_PROBLEMS.length;
    setCurrentProblemIdx(nextIdx);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setShowHint(false);
  };

  const handleResetAll = () => {
    setSolvedScores({});
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setShowHint(false);
    setCurrentProblemIdx(0);
  };

  const totalAnswered = Object.keys(solvedScores).length;
  const totalCorrect = Object.values(solvedScores).filter(Boolean).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#0a0f18] border border-cyan-900/40 shadow-[0_0_20px_rgba(0,255,255,0.03)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-indigo-400">
            <span className="w-1.5 h-3.5 bg-indigo-500 shadow-[0_0_8px_#6366f1]"></span>
            MODULE 05 // HRK CHAPTER 54 ASSESSMENT SUITE
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight mt-1">
            Halliday, Resnick &amp; Krane Nuclear Physics Problem Solver
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
            Test your conceptual mastery with textbook problem scenarios, step-by-step mathematical proofs, and instant feedback.
          </p>
        </div>

        {/* Score & Progress Pill */}
        <div className="flex items-center gap-3 p-2 rounded-xl bg-[#05070a] border border-slate-800 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
            <Award className="w-4 h-4 text-indigo-400" />
            <span>Score: {totalCorrect} / {PRACTICE_PROBLEMS.length}</span>
          </div>
          <button
            onClick={handleResetAll}
            className="p-1 rounded text-slate-500 hover:text-white transition-colors"
            title="Reset Quiz Progress"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Problem Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none font-mono">
        {PRACTICE_PROBLEMS.map((p, idx) => {
          const isCurrent = currentProblemIdx === idx;
          const status = solvedScores[p.id];
          return (
            <button
              key={p.id}
              onClick={() => {
                setCurrentProblemIdx(idx);
                setSelectedOption(null);
                setIsAnswerSubmitted(false);
                setShowHint(false);
              }}
              className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
                isCurrent
                  ? 'bg-indigo-950/60 border-indigo-500/80 text-indigo-200 shadow-[0_0_10px_rgba(99,102,241,0.25)]'
                  : 'bg-[#05070a] border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <span className="font-mono">#{idx + 1}</span>
              <span className="truncate max-w-[120px] sm:max-w-[180px]">{p.title.split('(')[0]}</span>
              {status === true && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
              {status === false && <XCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Active Problem Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Problem Statement & Interactive Options (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-2xl bg-[#05070a] border border-cyan-900/40 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-3 bg-indigo-500 shadow-[0_0_8px_#6366f1]"></span>
                PROBLEM {currentProblemIdx + 1} OF {PRACTICE_PROBLEMS.length}
              </span>
              <span className="text-xs font-mono text-slate-400">{problem.title}</span>
            </div>

            {/* Problem Statement */}
            <div className="text-sm sm:text-base text-slate-200 font-medium leading-relaxed font-sans">
              {problem.problemStatement}
            </div>

            {/* Given Data Box */}
            <div className="p-3.5 rounded-xl bg-[#0a0f18] border border-slate-800 space-y-2 text-xs shadow-inner">
              <div className="text-slate-400 font-mono font-semibold uppercase tracking-wider text-[10px]">
                GIVEN PARAMETERS &amp; RELEVANT FORMULAS:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-slate-300">
                {Object.entries(problem.givenData).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-slate-800/60 pb-1">
                    <span className="text-slate-400">{k}:</span>
                    <span className="text-cyan-300 font-bold">{v}</span>
                  </div>
                ))}
              </div>
              <div className="pt-1 flex flex-wrap gap-2.5">
                {problem.latexFormulas.map((f, i) => (
                  <div key={i} className="bg-[#05070a] px-2.5 py-1 rounded-lg border border-slate-800 shadow-inner">
                    <MathView math={f} />
                  </div>
                ))}
              </div>
            </div>

            {/* Options List */}
            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider">SELECT THE CORRECT ANSWER:</div>
              {problem.options.map((opt, optIdx) => {
                const isSelected = selectedOption === optIdx;
                let optionStyle = 'bg-[#0a0f18] border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900';
                
                if (isAnswerSubmitted) {
                  if (optIdx === problem.correctIndex) {
                    optionStyle = 'bg-emerald-950/40 border-emerald-500 text-emerald-200 font-bold shadow-[0_0_10px_rgba(16,185,129,0.2)]';
                  } else if (isSelected) {
                    optionStyle = 'bg-rose-950/40 border-rose-500 text-rose-200 shadow-[0_0_10px_rgba(244,63,94,0.2)]';
                  }
                } else if (isSelected) {
                  optionStyle = 'bg-indigo-950/40 border-indigo-500 text-indigo-200 shadow-[0_0_10px_rgba(99,102,241,0.25)]';
                }

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    disabled={isAnswerSubmitted}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-[#05070a] border border-slate-800 flex items-center justify-center font-mono text-xs font-bold text-slate-400">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </div>

                    {isAnswerSubmitted && optIdx === problem.correctIndex && (
                      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 glow-emerald" />
                    )}
                    {isAnswerSubmitted && isSelected && optIdx !== problem.correctIndex && (
                      <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0 glow-rose" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowHint(!showHint)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a0f18] hover:bg-slate-900 text-amber-400 text-xs font-mono border border-slate-800 transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>

              <div className="flex items-center gap-2 font-mono">
                {!isAnswerSubmitted ? (
                  <button
                    onClick={handleSubmit}
                    disabled={selectedOption === null}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-950/50 transition-all cursor-pointer"
                  >
                    SUBMIT ANSWER
                  </button>
                ) : (
                  <button
                    onClick={handleNextProblem}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-950/50 transition-all cursor-pointer glow-emerald"
                  >
                    NEXT PROBLEM <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Hint Box */}
            {showHint && (
              <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/50 text-xs text-amber-200 space-y-1 shadow-inner">
                <div className="font-mono font-bold flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> PHYSICAL HINT
                </div>
                <p className="text-slate-300 font-sans">{problem.hint}</p>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Step-by-Step Solution & Mathematical Proof (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-cyan-900/40 space-y-4 max-h-[840px] overflow-y-auto shadow-2xl">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 glow-cyan">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Full Step-by-Step Solution</h3>
                <p className="text-[11px] font-mono text-slate-400">Mathematical derivation & calculation breakdown</p>
              </div>
            </div>

            {isAnswerSubmitted ? (
              <div className="space-y-3 animate-fadeIn">
                <div
                  className={`p-3.5 rounded-xl border text-xs font-mono font-semibold flex items-center gap-2 ${
                    isCorrect
                      ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                      : 'bg-rose-950/40 border-rose-500/60 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
                  }`}
                >
                  {isCorrect ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {isCorrect ? 'Correct! Calculation strictly matches textbook solution.' : 'Incorrect choice. Review the step-by-step mathematical proof below:'}
                </div>

                <div className="space-y-2.5">
                  {problem.stepByStepSolution.map((step, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-black/40 border border-slate-800/80 space-y-1 text-xs text-slate-300">
                      <div className="font-mono font-bold text-cyan-400">STEP {idx + 1}:</div>
                      <p className="leading-relaxed text-slate-300 font-sans">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2 font-mono">
                <BookOpen className="w-8 h-8 text-slate-700 mx-auto" />
                <p>Submit an answer to unlock the complete step-by-step mathematical derivation and physical solution.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
