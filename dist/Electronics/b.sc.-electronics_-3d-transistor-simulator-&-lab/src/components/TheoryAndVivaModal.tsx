import React, { useState } from 'react';
import { MathView } from './MathView';
import { 
  X, BookOpen, CheckCircle, XCircle, Award, 
  HelpCircle, ChevronRight, Sparkles, Lightbulb, RefreshCw 
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const VIVA_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Why is the Base region of a BJT made extremely thin and lightly doped?',
    options: [
      'To prevent the transistor from overheating under high voltages.',
      'To minimize electron-hole recombination so almost all injected carriers reach the collector.',
      'To ensure high reverse breakdown voltage across the collector junction.',
      'To reduce manufacturing costs of silicon wafers.',
    ],
    correctIndex: 1,
    explanation: 'A thin, lightly-doped base reduces the density of majority carriers (and width), ensuring less than 2–5% of injected carriers recombine, allowing α ≈ 0.95–0.995 to reach the collector.',
  },
  {
    id: 2,
    question: 'Why is the Collector physically larger in volume than the Emitter in a transistor?',
    options: [
      'To accommodate the higher doping concentration of donor atoms.',
      'Because the reverse-biased collector junction dissipates significant heat (P = V_CB × I_C).',
      'To increase the base-emitter capacitance for high frequencies.',
      'To allow easier wire bonding during packaging.',
    ],
    correctIndex: 1,
    explanation: 'The Collector-Base junction is reverse-biased with a large voltage drop (V_CB). The product V_CB × I_C generates substantial heat, so a larger surface area is physically needed for heat dissipation.',
  },
  {
    id: 3,
    question: 'If α_dc = 0.98, what is the value of DC current gain β_dc?',
    options: [
      'β = 49',
      'β = 98',
      'β = 50',
      'β = 0.02',
    ],
    correctIndex: 0,
    explanation: 'Using the relation β = α / (1 - α) = 0.98 / (1 - 0.98) = 0.98 / 0.02 = 49.',
  },
  {
    id: 4,
    question: 'What are the biasing conditions for a transistor operating in the Active (Amplification) Region?',
    options: [
      'Both Base-Emitter and Base-Collector junctions are forward biased.',
      'Base-Emitter is forward biased, Base-Collector is reverse biased.',
      'Both Base-Emitter and Base-Collector junctions are reverse biased.',
      'Base-Emitter is reverse biased, Base-Collector is forward biased.',
    ],
    correctIndex: 1,
    explanation: 'Active amplification requires the Emitter junction to be Forward Biased (to inject carriers) and Collector junction to be Reverse Biased (to sweep and collect carriers).',
  },
  {
    id: 5,
    question: 'In a Common Emitter (CE) amplifier, what is the phase relationship between input AC signal and output voltage?',
    options: [
      'In-phase (0° phase shift)',
      '180° out of phase (Phase inversion)',
      '90° phase lead',
      '270° phase lag',
    ],
    correctIndex: 1,
    explanation: 'In CE configuration, as base voltage increases, I_B and I_C increase, causing the collector voltage V_C = V_CC - I_C*R_C to drop. This yields an exact 180° phase inversion.',
  },
  {
    id: 6,
    question: 'What defines the two endpoints of the DC Load Line on the output characteristics (I_C vs V_CE)?',
    options: [
      'Saturation Current I_C(sat) = V_CC / R_C on Y-axis and Cutoff Voltage V_CE(off) = V_CC on X-axis.',
      'Knee voltage V_γ on Y-axis and Early Voltage V_A on X-axis.',
      'Base current I_B on Y-axis and Emitter current I_E on X-axis.',
      'Maximum power point on both axes.',
    ],
    correctIndex: 0,
    explanation: 'From V_CE = V_CC - I_C*R_C: when V_CE = 0, I_C = V_CC / R_C (Saturation); when I_C = 0, V_CE = V_CC (Cutoff).',
  },
  {
    id: 7,
    question: 'What is the "Early Effect" (Base-Width Modulation) in transistors?',
    options: [
      'Early breakdown of the transistor before reaching 100°C.',
      'Effective base width narrows as reverse collector-base voltage V_CB increases, slightly increasing I_C.',
      'Premature injection of carriers into the substrate.',
      'The decay of beta gain after 1000 operating hours.',
    ],
    correctIndex: 1,
    explanation: 'Increasing reverse bias on the BC junction widens the depletion layer into the lightly-doped base, narrowing the effective neutral base width and slightly increasing gradient & current (represented by Early Voltage V_A).',
  },
  {
    id: 8,
    question: 'In the CE hybrid parameter model, which parameter represents the forward current transfer ratio?',
    options: [
      'h_ie (Input resistance)',
      'h_re (Reverse voltage ratio)',
      'h_fe (Forward current gain β)',
      'h_oe (Output admittance)',
    ],
    correctIndex: 2,
    explanation: 'h_fe = ΔI_c / ΔI_b (with v_ce = 0) is the forward current transfer ratio (AC current gain β_ac).',
  },
];

export const TheoryAndVivaModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'theory' | 'viva'>('theory');
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSelectAnswer = (qId: number, optionIdx: number) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    VIVA_QUESTIONS.forEach((q) => {
      if (userAnswers[q.id] === q.correctIndex) score++;
    });
    return score;
  };

  const resetQuiz = () => {
    setUserAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#0F172A] border border-[#1E293B] rounded w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden select-none">
        {/* Modal Header */}
        <div className="px-5 py-3 border-b border-[#1E293B] flex items-center justify-between bg-[#0B1120]">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-[#F59E0B]/20 text-[#F59E0B] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Chapter 4: Transistors (B.Sc. Physics - Electronics)
              </h2>
              <p className="text-[11px] text-gray-400">
                Core Formulations & Laboratory Viva Voce Examination Prep
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded text-gray-400 hover:text-white hover:bg-[#1E293B] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-2 border-b border-[#1E293B] flex gap-4 bg-[#0F172A]">
          <button
            onClick={() => setActiveTab('theory')}
            className={`pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
              activeTab === 'theory'
                ? 'border-[#F59E0B] text-[#F59E0B]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            Core Theory & Derivations
          </button>
          <button
            onClick={() => setActiveTab('viva')}
            className={`pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'viva'
                ? 'border-[#06B6D4] text-[#06B6D4]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#06B6D4]" />
            Viva Voce Exam Simulator ({VIVA_QUESTIONS.length} Questions)
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar text-sm text-gray-300 leading-relaxed">
          {activeTab === 'theory' ? (
            <div className="space-y-4">
              {/* Section 1: Transistor Action */}
              <section className="bg-[#0B1120] p-3.5 rounded border border-[#1E293B] space-y-2.5">
                <h3 className="text-xs font-bold text-[#06B6D4] uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4]"></span>
                  1. Fundamental Transistor Action (Carrier Transport)
                </h3>
                <p className="text-xs text-gray-300">
                  A Bipolar Junction Transistor (BJT) consists of two back-to-back p-n junctions sharing a common, extremely thin base region:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-[#0F172A] p-2.5 rounded border border-[#1E293B]">
                    <span className="text-[#F59E0B] font-bold block mb-1 uppercase text-[10px]">Emitter (E):</span>
                    Heavily doped (<MathView math="N_D^+ \text{ or } N_A^+" />) to inject a high density of majority carriers into the base. Moderate physical volume.
                  </div>
                  <div className="bg-[#0F172A] p-2.5 rounded border border-[#1E293B]">
                    <span className="text-[#EC4899] font-bold block mb-1 uppercase text-[10px]">Base (B):</span>
                    Lightly doped and ultra-thin (~a few microns) to ensure minimal recombination (<MathView math="< 2-5\%" />) before carriers diffuse across into the collector.
                  </div>
                  <div className="bg-[#0F172A] p-2.5 rounded border border-[#1E293B]">
                    <span className="text-[#06B6D4] font-bold block mb-1 uppercase text-[10px]">Collector (C):</span>
                    Moderately doped with the largest physical volume to safely dissipate heat generated by reverse voltage <MathView math="V_{CB} \times I_C" />.
                  </div>
                </div>
              </section>

              {/* Section 2: Mathematical Derivations */}
              <section className="bg-[#0B1120] p-3.5 rounded border border-[#1E293B] space-y-2.5">
                <h3 className="text-xs font-bold text-[#EC4899] uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899]"></span>
                  2. Current Relations & Gain Transformations
                </h3>
                <p className="text-xs text-gray-300">
                  By Kirchhoff's Current Law, the total emitter current entering or leaving the device equals the sum of base and collector currents:
                </p>
                <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B] text-center font-mono text-xs">
                  <MathView math="I_E = I_B + I_C" block />
                </div>
                <p className="text-xs text-gray-300">
                  The Common-Base DC current gain is <MathView math="\alpha_{dc} = \frac{I_C}{I_E}" /> (typically 0.95 to 0.998).
                  The Common-Emitter DC current gain is <MathView math="\beta_{dc} = \frac{I_C}{I_B}" /> (typically 50 to 400).
                </p>
                <div className="bg-[#0F172A] p-2.5 rounded border border-[#1E293B] space-y-1.5">
                  <div className="text-[10px] text-gray-400 uppercase font-bold">Mathematical Derivation:</div>
                  <div className="font-mono text-xs">
                    <MathView math="\frac{I_E}{I_C} = \frac{I_B}{I_C} + 1 \implies \frac{1}{\alpha} = \frac{1}{\beta} + 1 = \frac{1 + \beta}{\beta}" block />
                    <MathView math="\alpha = \frac{\beta}{1 + \beta} \iff \beta = \frac{\alpha}{1 - \alpha}" block />
                  </div>
                </div>
              </section>

              {/* Section 3: DC Load Line & Operating Regions */}
              <section className="bg-[#0B1120] p-3.5 rounded border border-[#1E293B] space-y-2.5">
                <h3 className="text-xs font-bold text-[#10B981] uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                  3. DC Load Line & Operating Regions
                </h3>
                <p className="text-xs text-gray-300">
                  Applying Kirchhoff's Voltage Law to the output collector-emitter loop yields the DC Load Line equation:
                </p>
                <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B] text-center font-mono text-xs">
                  <MathView math="V_{CE} = V_{CC} - I_C R_C \implies I_C = -\frac{1}{R_C} V_{CE} + \frac{V_{CC}}{R_C}" block />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs mt-2">
                  <div className="bg-[#0F172A] p-2.5 rounded border border-[#06B6D4]/30">
                    <span className="text-[#06B6D4] font-bold block mb-1 uppercase text-[10px]">Active Region:</span>
                    BE junction forward biased (<MathView math="V_{BE} \approx 0.7\text{V}" />), BC junction reverse biased. Linear amplification with <MathView math="I_C = \beta I_B" />.
                  </div>
                  <div className="bg-[#0F172A] p-2.5 rounded border border-[#10B981]/30">
                    <span className="text-[#10B981] font-bold block mb-1 uppercase text-[10px]">Saturation Region:</span>
                    Both junctions forward biased. <MathView math="V_{CE} \approx 0.2\text{V}" />. Transistor acts as an ON switch; <MathView math="I_C = I_{C(sat)}" />.
                  </div>
                  <div className="bg-[#0F172A] p-2.5 rounded border border-red-500/30">
                    <span className="text-red-400 font-bold block mb-1 uppercase text-[10px]">Cutoff Region:</span>
                    Both junctions reverse biased or unbiased (<MathView math="I_B = 0" />). Transistor is OFF with <MathView math="V_{CE} \approx V_{CC}" />.
                  </div>
                </div>
              </section>

              {/* Section 4: Hybrid Parameters */}
              <section className="bg-[#0B1120] p-3.5 rounded border border-[#1E293B] space-y-2.5">
                <h3 className="text-xs font-bold text-[#F59E0B] uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]"></span>
                  4. Common-Emitter Hybrid Parameter (h-Parameter) Model
                </h3>
                <p className="text-xs text-gray-300">
                  For small-signal low-frequency analysis, the BJT is modeled as a two-port linear network:
                </p>
                <div className="bg-[#0F172A] p-2 rounded border border-[#1E293B] font-mono text-xs space-y-1">
                  <MathView math="v_{be} = h_{ie} i_b + h_{re} v_{ce}" block />
                  <MathView math="i_c = h_{fe} i_b + h_{oe} v_{ce}" block />
                </div>
              </section>
            </div>
          ) : (
            /* Viva Voce Quiz Mode */
            <div className="space-y-4">
              <div className="bg-[#0B1120] p-3.5 rounded border border-[#1E293B] flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">B.Sc. Physics Lab Exam Viva Simulator</h3>
                  <p className="text-[11px] text-gray-400">Select answers to test your conceptual knowledge for the electronics exam.</p>
                </div>
                {submitted && (
                  <div className="bg-[#06B6D4]/20 border border-[#06B6D4]/50 px-3 py-1 rounded flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#06B6D4]" />
                    <span className="text-xs font-bold text-[#06B6D4] font-mono">
                      Score: {calculateScore()} / {VIVA_QUESTIONS.length} ({Math.round((calculateScore() / VIVA_QUESTIONS.length) * 100)}%)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {VIVA_QUESTIONS.map((q, qIndex) => {
                  const selected = userAnswers[q.id];
                  const isCorrect = selected === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded border transition ${
                        submitted
                          ? isCorrect
                            ? 'bg-[#10B981]/10 border-[#10B981]/40'
                            : 'bg-red-950/20 border-red-500/40'
                          : 'bg-[#0B1120] border-[#1E293B]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 mb-2.5">
                        <span className="w-4 h-4 rounded bg-[#1E293B] text-[#06B6D4] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 font-mono">
                          {qIndex + 1}
                        </span>
                        <p className="text-xs font-semibold text-gray-200">{q.question}</p>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 pl-6">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selected === optIdx;
                          let optStyle = 'bg-[#0F172A] border-[#1E293B] text-gray-300 hover:border-gray-500';

                          if (submitted) {
                            if (optIdx === q.correctIndex) {
                              optStyle = 'bg-[#10B981]/20 border-[#10B981] text-[#10B981] font-bold';
                            } else if (isSelected && !isCorrect) {
                              optStyle = 'bg-red-500/20 border-red-500 text-red-300';
                            }
                          } else if (isSelected) {
                            optStyle = 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4] font-bold';
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`text-left p-2 rounded border text-xs transition flex items-center justify-between ${optStyle}`}
                            >
                              <span>{opt}</span>
                              {submitted && optIdx === q.correctIndex && (
                                <CheckCircle className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                              )}
                              {submitted && isSelected && !isCorrect && (
                                <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div className="mt-2.5 pl-6 pt-2 border-t border-[#1E293B] text-[11px] text-gray-400">
                          <span className="text-[#F59E0B] font-bold">Explanation: </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Quiz Submit / Reset Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-1">
                {submitted ? (
                  <button
                    onClick={resetQuiz}
                    className="px-3.5 py-1.5 rounded bg-[#1E293B] hover:bg-[#334155] text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retake Viva Quiz
                  </button>
                ) : (
                  <button
                    onClick={() => setSubmitted(true)}
                    disabled={Object.keys(userAnswers).length === 0}
                    className="px-4 py-1.5 rounded bg-[#F59E0B] hover:bg-[#F59E0B]/90 disabled:opacity-40 text-black text-xs font-bold uppercase tracking-wider transition"
                  >
                    Submit Answers ({Object.keys(userAnswers).length}/{VIVA_QUESTIONS.length})
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-2.5 border-t border-[#1E293B] bg-[#0B1120] flex items-center justify-between text-xs text-gray-400">
          <span>B.Sc. Physics (Electronics) — Chapter 4 Reference Module</span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded bg-[#1E293B] hover:bg-[#334155] text-gray-200 font-medium transition text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
