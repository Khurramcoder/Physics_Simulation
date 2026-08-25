import React, { useState } from "react";
import { MathFormula } from "./MathFormula";
import { QUIZ_QUESTIONS } from "../data/physicsData";
import { Award, CheckCircle2, XCircle, RotateCcw, ChevronRight, HelpCircle, Trophy } from "lucide-react";
import confetti from "canvas-confetti";

export const QuizEngine: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const currentQ = QUIZ_QUESTIONS[currentIdx];

  const handleSelectOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);

    if (selectedOption === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      setIsCompleted(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const handleRestartQuiz = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setIsCompleted(false);
  };

  return (
    <div id="module-quiz" className="w-full rounded-2xl bg-slate-900/90 border border-amber-500/30 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Mastery Exam & Problem Center</h2>
            <p className="text-xs text-amber-400">Standard Concept Checks, Circuit Analysis & Numerical Problems</p>
          </div>
        </div>

        {/* Score & Progress Badge */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300">
            Score: <span className="text-amber-400 font-bold">{score}</span> / {QUIZ_QUESTIONS.length}
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-cyan-400">
            Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-950 rounded-full my-4 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all duration-300"
          style={{ width: `${((currentIdx + (isCompleted ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%` }}
        />
      </div>

      {/* Main Quiz Area */}
      {!isCompleted ? (
        <div className="space-y-6 mt-4">
          {/* Question Box */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-2">
              <HelpCircle className="w-4 h-4" />
              <span>Concept Check {currentIdx + 1}</span>
            </div>
            <h3 className="text-base font-bold text-white leading-relaxed">{currentQ.question}</h3>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map((opt, idx) => {
              let optionStyle = "bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700";

              if (selectedOption === idx) {
                optionStyle = "bg-amber-500/20 border-amber-500 text-amber-200 shadow-md shadow-amber-500/10";
              }

              if (isAnswerSubmitted) {
                if (idx === currentQ.correctIndex) {
                  optionStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                } else if (selectedOption === idx && idx !== currentQ.correctIndex) {
                  optionStyle = "bg-rose-500/20 border-rose-500 text-rose-200";
                } else {
                  optionStyle = "opacity-40 bg-slate-950 border-slate-900 text-slate-600";
                }
              }

              return (
                <button
                  key={idx}
                  id={`btn-quiz-option-${idx}`}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-4 rounded-xl text-left text-xs font-medium border transition flex items-center justify-between gap-3 ${optionStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 font-mono text-xs flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isAnswerSubmitted && idx === currentQ.correctIndex && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {isAnswerSubmitted && selectedOption === idx && idx !== currentQ.correctIndex && (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Solution & Explanation Box */}
          {isAnswerSubmitted && (
            <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 animate-in fade-in duration-300">
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">
                Mathematical Solution & Physical Explanation
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{currentQ.explanation}</p>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              id="btn-quiz-reset-all"
              onClick={handleRestartQuiz}
              className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restart Exam
            </button>

            {!isAnswerSubmitted ? (
              <button
                id="btn-submit-answer"
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition ${
                  selectedOption === null
                    ? "opacity-40 cursor-not-allowed bg-slate-800 text-slate-500"
                    : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20"
                }`}
              >
                Submit Answer
              </button>
            ) : (
              <button
                id="btn-next-question"
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-cyan-400 text-slate-950 hover:opacity-90 shadow-lg flex items-center gap-1.5 transition"
              >
                {currentIdx === QUIZ_QUESTIONS.length - 1 ? "Complete Exam" : "Next Question"}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Completion Certificate Card */
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Trophy className="w-8 h-8" />
          </div>

          <h3 className="text-xl font-bold text-white">DC Circuits Mastery Exam Completed!</h3>
          <p className="text-xs text-slate-400 max-w-md">
            You scored <span className="text-amber-400 font-bold font-mono text-sm">{score}</span> out of{" "}
            <span className="text-white font-bold font-mono">{QUIZ_QUESTIONS.length}</span> (
            {((score / QUIZ_QUESTIONS.length) * 100).toFixed(0)}% Mastery).
          </p>

          <button
            id="btn-restart-exam-finished"
            onClick={handleRestartQuiz}
            className="mt-4 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" /> Retake Mastery Exam
          </button>
        </div>
      )}
    </div>
  );
};
