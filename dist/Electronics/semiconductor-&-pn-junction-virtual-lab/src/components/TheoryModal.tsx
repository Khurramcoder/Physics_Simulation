/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, Sparkles, X } from 'lucide-react';
import { MathFormula } from './MathFormula';

interface TheoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TheoryModal: React.FC<TheoryModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'theory' | 'formulas' | 'quiz'>('theory');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  if (!isOpen) return null;

  const quizQuestions = [
    {
      q: '1. What is the typical forward knee voltage (barrier potential) for a Silicon PN-junction at 300K?',
      options: ['0.1 V', '0.3 V', '0.7 V', '1.1 V'],
      correct: 2,
      explanation: 'Silicon has an energy band gap Eg ~ 1.12 eV and built-in potential barrier V0 ≈ 0.7V.',
    },
    {
      q: '2. Under Forward Bias, what happens to the depletion region width (W)?',
      options: ['It widens', 'It narrows / shrinks', 'It remains strictly constant', 'It vanishes instantly to infinity'],
      correct: 1,
      explanation: 'The external forward bias voltage opposes the internal barrier field, flattening the energy hill and reducing the space charge depletion width.',
    },
    {
      q: '3. What happens to pure Silicon semiconductor conductivity at Absolute Zero (0 Kelvin)?',
      options: ['It acts as a superconductor', 'It behaves as a perfect electrical insulator', 'It has high forward current', 'It experiences breakdown'],
      correct: 1,
      explanation: 'At 0 Kelvin, all valence electrons are locked in covalent bonds with no thermal energy to jump across the band gap Eg, making σ = 0 (insulator).',
    },
    {
      q: '4. Which dopant impurity creates an N-type semiconductor in Silicon?',
      options: ['Trivalent Boron (B)', 'Pentavalent Phosphorus (P)', 'Monovalent Sodium (Na)', 'Divalent Zinc (Zn)'],
      correct: 1,
      explanation: 'Pentavalent atoms (Phosphorus, Arsenic, Antimony) have 5 valence electrons: 4 form covalent bonds with host Si, and 1 extra electron becomes a free conduction carrier.',
    },
  ];

  const handleSelectAnswer = (qIndex: number, optionIndex: number) => {
    setQuizAnswers({ ...quizAnswers, [qIndex]: optionIndex });
  };

  const score = Object.entries(quizAnswers).filter(
    ([qIdx, ans]) => quizQuestions[Number(qIdx)].correct === ans
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display text-slate-100">
                Semiconductor Electronics Syllabus Guide
              </h2>
              <p className="text-xs text-slate-400 font-mono">B.Sc. Physics - Solid State & Electronic Devices</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-4 pt-3 border-b border-slate-800 bg-slate-950/40 text-xs font-mono">
          <button
            onClick={() => setActiveTab('theory')}
            className={`pb-2 px-3 border-b-2 font-medium transition ${
              activeTab === 'theory'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Theory & Concepts
          </button>
          <button
            onClick={() => setActiveTab('formulas')}
            className={`pb-2 px-3 border-b-2 font-medium transition ${
              activeTab === 'formulas'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Formulas & Derivations
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`pb-2 px-3 border-b-2 font-medium transition ${
              activeTab === 'quiz'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Concept Quiz ({Object.keys(quizAnswers).length}/{quizQuestions.length})
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs leading-relaxed">
          {activeTab === 'theory' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <h3 className="font-bold text-sky-300 font-display text-sm">1. Energy Band Theory</h3>
                <p className="text-slate-300">
                  In solid-state physics, periodic potential from atomic lattices splits discrete electronic energy states into continuous <strong>Conduction Bands</strong> (<MathFormula formula="E_C" />) and <strong>Valence Bands</strong> (<MathFormula formula="E_V" />) separated by a forbidden energy band gap (<MathFormula formula="E_g" />).
                </p>
                <ul className="list-disc list-inside text-slate-400 space-y-1 pl-1">
                  <li><strong>Conductors:</strong> Overlapping conduction and valence bands (<MathFormula formula="E_g = 0" />).</li>
                  <li><strong>Insulators:</strong> Very wide energy gap (<MathFormula formula="E_g > 3.0\text{ eV}" />, e.g., Diamond <MathFormula formula="5.4\text{ eV}" />).</li>
                  <li><strong>Semiconductors:</strong> Moderate energy gap (<MathFormula formula="E_g \sim 1.12\text{ eV}" /> for Si, <MathFormula formula="0.67\text{ eV}" /> for Ge).</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <h3 className="font-bold text-amber-300 font-display text-sm">2. PN-Junction Formation</h3>
                <p className="text-slate-300">
                  When a P-type semiconductor (rich in mobile holes <MathFormula formula="h^+" /> and static negative acceptor ions <MathFormula formula="N_A^-" />) joins an N-type semiconductor (rich in mobile electrons <MathFormula formula="e^-" /> and static positive donor ions <MathFormula formula="N_D^+" />), high carrier concentration gradients induce mutual diffusion across the metallurgical junction.
                </p>
                <p className="text-slate-300">
                  Recombination near the interface depletes mobile carriers, unmasking fixed bound ionic charges that create the <strong>Depletion Layer</strong> and an internal electric field <MathFormula formula="\vec{E}_{int}" /> opposing further diffusion.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <h3 className="font-bold text-emerald-300 font-display text-sm">3. Diode Biasing & V-I Curve</h3>
                <p className="text-slate-300">
                  <strong>Forward Bias (<MathFormula formula="V > 0" />):</strong> Positive terminal to P-side, negative to N-side. Reduces the barrier height to <MathFormula formula="q(V_0 - V)" />. Beyond the knee voltage (<MathFormula formula="V_\gamma \approx 0.7\text{V}" /> in Si), massive exponential forward current flows.
                </p>
                <p className="text-slate-300">
                  <strong>Reverse Bias (<MathFormula formula="V < 0" />):</strong> Widens the barrier to <MathFormula formula="q(V_0 + |V|)" />. Only minority carriers drift, creating tiny reverse saturation current <MathFormula formula="I_S" /> until avalanche/Zener breakdown voltage <MathFormula formula="V_{BR}" />.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'formulas' && (
            <div className="space-y-3 font-mono">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="text-sky-300 font-bold mb-1">Shockley Ideal Diode Equation</div>
                <div className="p-2 bg-slate-900 rounded-lg text-center my-1 text-slate-100">
                  <MathFormula formula="I = I_S \left( e^{\frac{q V}{n k_B T}} - 1 \right)" displayMode />
                </div>
                <p className="text-[11px] text-slate-400">Where <MathFormula formula="I_S" /> is reverse saturation current, <MathFormula formula="q" /> is electron charge, <MathFormula formula="k_B" /> is Boltzmann constant, <MathFormula formula="T" /> is temperature in Kelvin, and <MathFormula formula="n" /> is ideality factor (1 for Ge, 1-2 for Si).</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="text-amber-300 font-bold mb-1">Built-in Barrier Potential (V₀)</div>
                <div className="p-2 bg-slate-900 rounded-lg text-center my-1 text-slate-100">
                  <MathFormula formula="V_0 = V_t \ln\left( \frac{N_A N_D}{n_i^2} \right) = \frac{k_B T}{q} \ln\left( \frac{N_A N_D}{n_i^2} \right)" displayMode />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="text-pink-300 font-bold mb-1">Depletion Layer Width (W)</div>
                <div className="p-2 bg-slate-900 rounded-lg text-center my-1 text-slate-100">
                  <MathFormula formula="W = \sqrt{ \frac{2 \varepsilon_s (V_0 - V)}{q} \left( \frac{1}{N_A} + \frac{1}{N_D} \right) }" displayMode />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="space-y-4">
              {quizQuestions.map((item, qIdx) => (
                <div key={qIdx} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <p className="font-semibold text-slate-200">{item.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.options.map((opt, optIdx) => {
                      const isSelected = quizAnswers[qIdx] === optIdx;
                      const isCorrect = item.correct === optIdx;
                      let btnStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800';

                      if (showResults) {
                        if (isCorrect) btnStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-semibold';
                        else if (isSelected && !isCorrect) btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-300';
                      } else if (isSelected) {
                        btnStyle = 'bg-sky-950/80 border-sky-500 text-sky-300 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectAnswer(qIdx, optIdx)}
                          className={`p-2.5 rounded-lg border text-left text-xs transition ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {showResults && (
                    <p className="text-[11px] text-slate-400 pt-1 font-mono">
                      💡 {item.explanation}
                    </p>
                  )}
                </div>
              ))}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setShowResults(!showResults)}
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold transition font-display"
                >
                  {showResults ? 'Hide Explanations' : 'Submit & Check Answers'}
                </button>

                {showResults && (
                  <div className="font-mono text-xs font-bold text-amber-300 bg-amber-950/50 px-3 py-1.5 rounded-lg border border-amber-600/50">
                    Your Score: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
