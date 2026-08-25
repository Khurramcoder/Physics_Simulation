import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { MathView } from './MathView';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Sparkles,
  ChevronRight,
  Flame,
  Zap,
  Orbit,
} from 'lucide-react';

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    module: 'blackbody',
    question:
      "In the classical derivation of Black Body Radiation, Rayleigh and Jeans applied the Equipartition Theorem (<E> = kT) leading to the Ultraviolet Catastrophe because:",
    options: [
      'The number of standing wave electromagnetic modes in a cavity per unit volume scales as 1/λ⁴, causing total energy to diverge to infinity as λ → 0.',
      'Cavity wall oscillators were assumed to emit only discrete energy quanta.',
      'The velocity of light was assumed to decrease at higher temperatures.',
      'Radiation was assumed to undergo zero reflection at the cavity walls.',
    ],
    correctIndex: 0,
    explanation:
      'Rayleigh and Jeans used classical continuous standing wave density n(ν)dν = (8πν²/c³)dν with classical equipartition <E> = k_BT, yielding R(λ) ∝ 1/λ⁴ which diverges to infinity at short wavelengths (UV catastrophe).',
    latexExplanation: 'R_{\\text{RJ}}(\\lambda) = \\frac{2\\pi c k_B T}{\\lambda^4} \\xrightarrow{\\lambda \\to 0} \\infty',
  },
  {
    id: 'q2',
    module: 'blackbody',
    question:
      "When expanding Planck's radiation law for very long wavelengths (x = hc / (λkT) << 1) via Taylor series, what approximation is used for e^x - 1?",
    options: [
      'e^x - 1 ≈ x²/2',
      'e^x - 1 ≈ x = hc / (λkT)',
      'e^x - 1 ≈ 1 + x',
      'e^x - 1 ≈ e⁻ˣ',
    ],
    correctIndex: 1,
    explanation:
      'Using Maclaurin expansion e^x ≈ 1 + x, we have e^x - 1 ≈ (1 + x) - 1 = x = hc/(λkT). When substituted into Planck\'s denominator, it cancels terms and yields Rayleigh-Jeans law 2πckT/λ⁴.',
  },
  {
    id: 'q3',
    module: 'photoelectric',
    question:
      'In a photoelectric experiment, if the intensity of incident monochromatic light with ν > ν₀ is doubled while keeping frequency constant, which of the following will double?',
    options: [
      'The maximum kinetic energy of emitted photoelectrons (K_max)',
      'The stopping potential (V₀)',
      'The saturation photocurrent (I_sat)',
      'The threshold frequency of the metal (ν₀)',
    ],
    correctIndex: 2,
    explanation:
      'Doubling light intensity doubles the number of incident photons arriving per second, which doubles the number of emitted photoelectrons per second (hence doubling saturation photocurrent I_sat). K_max and V₀ depend strictly on frequency ν, not intensity.',
  },
  {
    id: 'q4',
    module: 'photoelectric',
    question:
      'When plotting Stopping Potential V₀ (on y-axis) versus Photon Frequency ν (on x-axis) for different metals, what is identical for all metals?',
    options: [
      'The x-intercept (threshold frequency ν₀)',
      'The y-intercept (-Φ/e)',
      'The slope of the line, which equals h/e',
      'The work function of each surface',
    ],
    correctIndex: 2,
    explanation:
      'Einstein\'s stopping equation V₀ = (h/e)ν - (Φ/e) is a straight line y = mx + c. The slope m = h/e is a universal constant (4.136 × 10⁻¹⁵ V·s) identical for all emitter metals.',
  },
  {
    id: 'q5',
    module: 'compton',
    question:
      'At what photon scattering angle ϕ is the Compton wavelength shift Δλ maximized, and what is its maximum theoretical value?',
    options: [
      'ϕ = 90°, Δλ = λ_c = 0.02426 Å',
      'ϕ = 180° (backscattering), Δλ = 2λ_c = 0.04853 Å',
      'ϕ = 0°, Δλ = 0',
      'ϕ = 45°, Δλ = 0.707 λ_c',
    ],
    correctIndex: 1,
    explanation:
      'From the Compton shift equation Δλ = λ_c(1 - cos ϕ), (1 - cos ϕ) attains its maximum value of 2 when ϕ = 180° (cos 180° = -1). Thus, Δλ_max = 2λ_c = 2h/(m₀c) ≈ 0.04853 Å.',
    latexExplanation: '\\Delta\\lambda_{\\max} = \\lambda_c(1 - (-1)) = 2\\lambda_c = \\frac{2h}{m_0 c} \\approx 0.04853 \\text{ \\AA}',
  },
  {
    id: 'q6',
    module: 'compton',
    question:
      'Why is the Compton effect readily observable with X-rays (λ ~ 0.1 Å) but virtually undetectable with visible light (λ ~ 5000 Å)?',
    options: [
      'Visible light photons cannot collide with electrons.',
      'The absolute Compton shift Δλ ≤ 0.0485 Å is a negligible fraction (~0.001%) of visible light wavelength, but is a substantial fraction (~50%) of X-ray wavelength.',
      'Electrons absorb visible photons without recoiling.',
      'Compton wavelength λ_c varies directly with the incident wavelength.',
    ],
    correctIndex: 1,
    explanation:
      'Because Δλ has a fixed maximum value of ~0.0485 Å determined solely by fundamental constants, Δλ/λ is (~0.0485 / 5000) ≈ 0.001% for visible light (imperceptible), but for X-rays (λ ~ 0.1 Å) Δλ/λ is ~50%, making wavelength change very pronounced.',
  },
];

export const QuizModule: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [isQuizCompleted, setIsQuizCompleted] = useState<boolean>(false);

  const q = QUIZ_QUESTIONS[currentIdx];
  const userSelected = selectedAnswers[currentIdx];
  const isCorrect = userSelected === q.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedAnswers({ ...selectedAnswers, [currentIdx]: idx });
  };

  const handleCheckAnswer = () => {
    if (userSelected === undefined) return;
    setIsAnswerSubmitted(true);
  };

  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setIsAnswerSubmitted(selectedAnswers[currentIdx + 1] !== undefined);
    } else {
      setIsQuizCompleted(true);
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setCurrentIdx(0);
    setIsAnswerSubmitted(false);
    setIsQuizCompleted(false);
  };

  // Calculate score
  const totalScore = Object.entries(selectedAnswers).reduce(
    (acc, [idxStr, ans]) => (ans === QUIZ_QUESTIONS[Number(idxStr)].correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div id="quiz-module-container" className="max-w-4xl mx-auto space-y-4">
      {/* Quiz Progress & Stats */}
      <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-4 shadow-xl flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Award className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wide font-mono">
              Quantum Physics Mastery Assessment
            </h3>
            <p className="text-[11px] text-[#8B949E]">
              Evaluate theoretical comprehension and quantitative mastery
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1 rounded bg-[#161B22] border border-[#30363D]">
            <span className="text-[#8B949E]">QUESTION: </span>
            <span className="font-bold text-blue-400">
              {currentIdx + 1} / {QUIZ_QUESTIONS.length}
            </span>
          </div>
          <div className="px-3 py-1 rounded bg-[#161B22] border border-[#30363D]">
            <span className="text-[#8B949E]">SCORE: </span>
            <span className="font-bold text-green-400">
              {totalScore} / {Object.keys(selectedAnswers).length}
            </span>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded bg-[#161B22] hover:bg-[#21262D] text-[#8B949E] hover:text-white border border-[#30363D] transition-colors"
            title="Restart Quiz"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      {!isQuizCompleted ? (
        <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-5 shadow-xl space-y-4">
          {/* Question Category Badge */}
          <div className="flex items-center justify-between border-b border-[#2D333B] pb-3">
            <span
              className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold flex items-center gap-1.5 border ${
                q.module === 'blackbody'
                  ? 'bg-orange-500/10 text-orange-300 border-orange-500/30'
                  : q.module === 'photoelectric'
                  ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                  : 'bg-purple-500/10 text-purple-300 border-purple-500/30'
              }`}
            >
              {q.module === 'blackbody' && <Flame className="w-3 h-3" />}
              {q.module === 'photoelectric' && <Zap className="w-3 h-3" />}
              {q.module === 'compton' && <Orbit className="w-3 h-3" />}
              {q.module === 'blackbody'
                ? 'MODULE 01 :: BLACK BODY RADIATION'
                : q.module === 'photoelectric'
                ? 'MODULE 02 :: PHOTOELECTRIC EFFECT'
                : 'MODULE 03 :: COMPTON SCATTERING'}
            </span>

            <span className="text-[10px] text-[#8B949E] font-mono">
              QID: #{q.id.toUpperCase()}
            </span>
          </div>

          {/* Question Text */}
          <div className="text-sm text-[#E0E0E0] font-medium leading-relaxed">
            {q.question}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {q.options.map((option, idx) => {
              const isSelected = userSelected === idx;
              let btnStyle = 'bg-[#161B22] border-[#30363D] text-[#8B949E] hover:border-[#8B949E] hover:text-[#E0E0E0]';

              if (isAnswerSubmitted) {
                if (idx === q.correctIndex) {
                  btnStyle = 'bg-green-950/40 border-green-500 text-green-200 font-medium';
                } else if (isSelected && idx !== q.correctIndex) {
                  btnStyle = 'bg-red-950/40 border-red-500 text-red-200';
                }
              } else if (isSelected) {
                btnStyle = 'bg-blue-950/40 border-blue-500 text-blue-200 font-medium';
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswerSubmitted}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-3 rounded-lg border text-left text-xs transition-all flex items-start gap-3 ${btnStyle}`}
                >
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5 border ${
                      isSelected
                        ? 'bg-blue-500 text-black border-blue-400 font-bold'
                        : 'bg-[#0D1117] border-[#30363D] text-[#8B949E]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-normal">{option}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation Box (when submitted) */}
          {isAnswerSubmitted && (
            <div
              className={`p-3.5 rounded-lg border space-y-2 text-xs leading-relaxed font-mono ${
                isCorrect
                  ? 'bg-green-950/20 border-green-800/60 text-green-200'
                  : 'bg-red-950/20 border-red-800/60 text-red-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wide">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    <span className="text-green-300">Verification Success: Correct</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-400" />
                    <span className="text-red-300">Verification Failure: Incorrect</span>
                  </>
                )}
              </div>
              <p className="text-[#8B949E] font-sans">{q.explanation}</p>
              {q.latexExplanation && (
                <div className="pt-1">
                  <MathView block math={q.latexExplanation} />
                </div>
              )}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-3 border-t border-[#2D333B] font-mono">
            <button
              disabled={currentIdx === 0}
              onClick={() => {
                setCurrentIdx(currentIdx - 1);
                setIsAnswerSubmitted(selectedAnswers[currentIdx - 1] !== undefined);
              }}
              className="px-3.5 py-1.5 rounded text-xs font-medium bg-[#161B22] hover:bg-[#21262D] disabled:opacity-40 disabled:cursor-not-allowed text-[#8B949E] hover:text-white border border-[#30363D] transition-colors"
            >
              PREVIOUS
            </button>

            {!isAnswerSubmitted ? (
              <button
                disabled={userSelected === undefined}
                onClick={handleCheckAnswer}
                className="px-4 py-1.5 rounded text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors border border-blue-400"
              >
                SUBMIT ANSWER
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-4 py-1.5 rounded text-xs font-bold bg-green-600 hover:bg-green-500 text-white transition-colors border border-green-400 flex items-center gap-1.5"
              >
                {currentIdx === QUIZ_QUESTIONS.length - 1 ? 'VIEW FINAL RESULTS' : 'NEXT QUESTION'}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Quiz Complete Screen */
        <div className="bg-[#0D1117] rounded-xl border border-[#30363D] p-6 shadow-xl text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-white uppercase font-mono tracking-wider">Assessment Completed</h3>
            <p className="text-xs text-[#8B949E] font-mono">
              Final score: <span className="font-bold text-blue-400">{totalScore}</span> /{' '}
              <span className="font-bold text-white">{QUIZ_QUESTIONS.length}</span> ({Math.round((totalScore / QUIZ_QUESTIONS.length) * 100)}%)
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#161B22] border border-[#30363D] max-w-md mx-auto text-xs text-[#8B949E] space-y-2 text-left font-mono">
            <div className="font-bold text-[#E0E0E0] mb-1 text-[11px] uppercase tracking-wider">Module Breakdown:</div>
            <div className="flex justify-between border-b border-[#30363D]/60 pb-1">
              <span>01. Black Body & Planck:</span>
              <span className="font-bold text-blue-400">
                {selectedAnswers[0] === 0 ? 'PASS' : 'FAIL'} / {selectedAnswers[1] === 1 ? 'PASS' : 'FAIL'}
              </span>
            </div>
            <div className="flex justify-between border-b border-[#30363D]/60 pb-1">
              <span>02. Photoelectric Effect:</span>
              <span className="font-bold text-blue-400">
                {selectedAnswers[2] === 2 ? 'PASS' : 'FAIL'} / {selectedAnswers[3] === 2 ? 'PASS' : 'FAIL'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>03. Compton Scattering:</span>
              <span className="font-bold text-blue-400">
                {selectedAnswers[4] === 1 ? 'PASS' : 'FAIL'} / {selectedAnswers[5] === 1 ? 'PASS' : 'FAIL'}
              </span>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="px-5 py-2 rounded text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors border border-blue-400 inline-flex items-center gap-2 font-mono uppercase"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retake Assessment
          </button>
        </div>
      )}
    </div>
  );
};
