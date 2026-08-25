import React, { useState } from 'react';
import { MathView, FormattedPhysicsText } from '../MathView';
import { CheckCircle, XCircle, Award, RotateCcw, Sparkles, Send, HelpCircle, Loader2 } from 'lucide-react';
import { sound } from '../../utils/audio';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MasteryExam: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'ai-tutor'>('quiz');

  // Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  // AI Tutor State
  const [aiQuestion, setAiQuestion] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const questions: Question[] = [
    {
      id: 1,
      question: "A copper ring is dropped horizontally through the center of a strong vertical bar magnet (North pole facing up). As the ring approaches and leaves the magnet, what is the direction of the magnetic force exerted on the ring?",
      options: [
        "Upward while approaching, downward while leaving.",
        "Upward both while approaching and while leaving.",
        "Downward while approaching, upward while leaving.",
        "Zero throughout because copper is non-magnetic.",
      ],
      correctIndex: 1,
      explanation: "By Lenz's Law, induced currents always oppose the relative motion causing them. When approaching from above, upward repulsive force opposes the fall. When falling away below, upward attractive force opposes the departure. Thus, the magnetic force is upward throughout the entire fall.",
    },
    {
      id: 2,
      question: "A long solenoid has self-inductance $L$. If the number of turns $N$ is doubled and its length $l$ is doubled, how does its self-inductance change?",
      options: [
        "Doubles ($2L$)",
        "Quadruples ($4L$)",
        "Remains unchanged ($L$)",
        "Halves ($L/2$)",
      ],
      correctIndex: 0,
      explanation: "The self-inductance of a solenoid is $L = \\frac{\\mu_0 N^2 A}{l}$. If $N \\to 2N$ and $l \\to 2l$, then $L' = \\frac{\\mu_0 (2N)^2 A}{2l} = \\frac{4}{2} \\frac{\\mu_0 N^2 A}{l} = 2L$.",
    },
    {
      id: 3,
      question: "In an AC generator, the armature coil rotates with constant angular speed $\\omega$ in a uniform magnetic field $\\mathbf{B}$. When the magnetic flux through the coil is at its maximum value, the induced electromotive force (EMF) is:",
      options: [
        "Maximum",
        "Zero",
        "RMS value ($E_0 / \\sqrt{2}$)",
        "Negative maximum",
      ],
      correctIndex: 1,
      explanation: "Magnetic flux is $\\Phi(t) = BA \\cos(\\omega t)$. The induced EMF is $\\mathcal{E}(t) = -\\frac{d\\Phi}{dt} = NBA\\omega \\sin(\\omega t)$. When flux is maximum ($\\cos(\\omega t) = \\pm 1$), the time derivative of cosine is zero ($\\sin(\\omega t) = 0$), so the induced EMF is zero.",
    },
    {
      id: 4,
      question: "In a series $RL$ circuit connected to a DC voltage $V_0$, how much time does it take for the current to reach approximately $63.2\\%$ of its final steady-state value?",
      options: [
        "One time constant $\\tau = L/R$",
        "Two time constants $2\\tau = 2L/R$",
        "Half a time constant $\\tau/2$",
        "$4.6$ time constants",
      ],
      correctIndex: 0,
      explanation: "The current during growth is $I(t) = I_{\\text{max}}(1 - e^{-t/\\tau})$. At $t = \\tau$, $I(\\tau) = I_{\\text{max}}(1 - e^{-1}) = I_{\\text{max}}(1 - 0.368) = 0.632 I_{\\text{max}}$ ($63.2\\%$).",
    },
    {
      id: 5,
      question: "A metal rod of length $l$ rotates with constant angular velocity $\\omega$ about one of its ends in a plane perpendicular to a uniform magnetic field $B$. The induced EMF between the two ends of the rod is:",
      options: [
        "$B \\omega l^2$",
        "$\\frac{1}{2} B \\omega l^2$",
        "$\\frac{1}{4} B \\omega l^2$",
        "$2 B \\omega l^2$",
      ],
      correctIndex: 1,
      explanation: "The velocity of a point at distance $r$ from the pivot is $v = \\omega r$. The infinitesimal motional EMF is $d\\mathcal{E} = B v \\, dr = B (\\omega r) \\, dr$. Integrating from $r = 0$ to $r = l$: $\\mathcal{E} = \\int_0^l B \\omega r \\, dr = \\frac{1}{2} B \\omega l^2$.",
    },
    {
      id: 6,
      question: "Why are the iron cores of transformers and AC dynamos constructed from thin insulated laminated steel sheets rather than solid blocks of steel?",
      options: [
        "To increase the magnetic permeability of the core.",
        "To reduce power loss caused by circulating eddy currents.",
        "To prevent electrical shock hazard on the chassis.",
        "To increase the structural tensile strength of the transformer.",
      ],
      correctIndex: 1,
      explanation: "Changing magnetic flux induces circulating eddy currents in conductive metal cores, creating significant $I^2 R$ Joule heat dissipation. Lamination slices the conductive loops into thin sheets separated by insulation, greatly increasing path resistance and reducing eddy losses.",
    },
  ];

  const handleSelectOption = (questionId: number, optionIdx: number) => {
    if (submitted) return;
    sound.playClick();
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitExam = () => {
    sound.playSwitchToggle();
    setSubmitted(true);
  };

  const handleResetExam = () => {
    sound.playClick();
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) score += 1;
    });
    return score;
  };

  const handleAskAiTutor = async (promptQuery?: string) => {
    const query = promptQuery || aiQuestion;
    if (!query.trim()) return;

    sound.playClick();
    setIsAiLoading(true);
    setAiResponse(null);

    try {
      const res = await fetch('/api/gemini/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are an elite physics professor specializing in Electromagnetic Induction, Faraday's Law, Lenz's Law, Motional EMF, Self and Mutual Inductance, Eddy Currents, and AC Generators.
          
Provide a rigorous, clear, step-by-step mathematical explanation using standard LaTeX formatted as $inline$ or $$block$$.

User Question: ${query}`,
        }),
      });

      const data = await res.json();
      if (data.solution) {
        setAiResponse(data.solution);
      } else {
        setAiResponse('Unable to generate answer at this time. Please ensure the server is running.');
      }
    } catch (err) {
      setAiResponse('Network error connecting to AI Physics Tutor service.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const score = calculateScore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-950 text-amber-400 border border-amber-800">
                Evaluation & AI Physics Assistant
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                Electromagnetic Induction Mastery & AI Tutor
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              Test your understanding with rigorous conceptual and numerical problems, or ask the AI Physics Tutor to derive custom solutions.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('quiz');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'quiz' ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Mastery Exam</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                setActiveTab('ai-tutor');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'ai-tutor' ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Physics Tutor</span>
            </button>
          </div>
        </div>
      </div>

      {/* QUIZ TAB */}
      {activeTab === 'quiz' && (
        <div className="space-y-6">
          {/* Questions List */}
          <div className="space-y-4">
            {questions.map((q, qIndex) => {
              const isAnswered = selectedAnswers[q.id] !== undefined;
              const isCorrect = submitted && selectedAnswers[q.id] === q.correctIndex;
              const isIncorrect = submitted && selectedAnswers[q.id] !== q.correctIndex;

              return (
                <div
                  key={q.id}
                  className={`p-6 rounded-2xl border transition-all ${
                    submitted
                      ? isCorrect
                        ? 'bg-emerald-950/20 border-emerald-800/80 shadow-emerald-950/30'
                        : 'bg-rose-950/20 border-rose-800/80 shadow-rose-950/30'
                      : 'bg-slate-900/90 border-slate-800 shadow-xl'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono font-bold flex items-center justify-center text-slate-300">
                        {qIndex + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-white">
                        <FormattedPhysicsText text={q.question} />
                      </h3>
                    </div>

                    {submitted && (
                      <span className="flex items-center gap-1 text-xs font-bold font-mono">
                        {isCorrect ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" /> Correct (+1)
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Incorrect
                          </span>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[q.id] === optIdx;
                      const isOptionCorrect = submitted && optIdx === q.correctIndex;
                      const isSelectedWrong = submitted && isSelected && !isOptionCorrect;

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`p-3.5 rounded-xl text-left text-xs transition cursor-pointer border flex items-start gap-2.5 ${
                            isOptionCorrect
                              ? 'bg-emerald-950/60 border-emerald-600 text-emerald-200 font-semibold'
                              : isSelectedWrong
                              ? 'bg-rose-950/60 border-rose-600 text-rose-200'
                              : isSelected
                              ? 'bg-amber-950/50 border-amber-600 text-amber-200 font-semibold'
                              : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/50'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-slate-800/80 border border-slate-700 text-[10px] font-mono flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="flex-1">
                            <FormattedPhysicsText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation after submission */}
                  {submitted && (
                    <div className="mt-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5 text-slate-300">
                      <span className="font-bold text-amber-400 block">Explanation & Principle:</span>
                      <FormattedPhysicsText text={q.explanation} className="text-slate-300 leading-relaxed" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Submit / Result Bar */}
          <div className="sticky bottom-6 p-4 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-800 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              {submitted ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-white">Final Score:</span>
                  <span className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold text-sm">
                    {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
                  </span>
                  <span className="text-xs text-slate-400">
                    {score === questions.length ? 'Mastery Achieved! 🎉' : 'Review the explanations above to solidify concepts.'}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-slate-400">
                  {Object.keys(selectedAnswers).length} of {questions.length} questions answered.
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {submitted ? (
                <button
                  onClick={handleResetExam}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer border border-slate-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Exam</span>
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  disabled={Object.keys(selectedAnswers).length === 0}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Submit & Grade Exam</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI TUTOR TAB */}
      {activeTab === 'ai-tutor' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-base font-bold text-white">AI Physics Professor & Problem Solver</h3>
            </div>
            <p className="text-xs text-slate-400">
              Ask any complex question about electromagnetic induction, Lenz's law, Maxwell-Faraday equations, or circuit transients.
            </p>
          </div>

          {/* Quick Prompts */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-400 block font-medium">Quick Prompts:</span>
            <div className="flex flex-wrap gap-2">
              {[
                "Why is the induced electric field non-conservative?",
                "Derive magnetic energy density u_B = B^2 / (2 mu)",
                "How does a Betatron accelerate electrons using EMI?",
                "Explain magnetic levitation with superconductivity and eddy currents",
              ].map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setAiQuestion(prompt);
                    handleAskAiTutor(prompt);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 hover:border-amber-500/50 hover:text-amber-300 transition cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="relative">
            <textarea
              rows={3}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Type your physics question or paste a problem statement..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 resize-none font-sans"
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={() => handleAskAiTutor()}
                disabled={isAiLoading || !aiQuestion.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer disabled:opacity-50 shadow-md shadow-amber-500/20"
              >
                {isAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isAiLoading ? 'Deriving Solution...' : 'Ask AI Tutor'}</span>
              </button>
            </div>
          </div>

          {/* Response Box */}
          {aiResponse && (
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400 border-b border-slate-800 pb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Tutor Mathematical Solution:</span>
              </div>
              <div className="prose prose-invert max-w-none text-xs text-slate-300 leading-relaxed font-sans">
                <FormattedPhysicsText text={aiResponse} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
