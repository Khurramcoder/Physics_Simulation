import React, { useState } from 'react';
import { MathView, FormattedPhysicsText } from '../MathView';
import { BookOpen, ChevronRight, Sparkles, CheckCircle2, Search } from 'lucide-react';
import { sound } from '../../utils/audio';

interface DerivationItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  keyFormula: string;
  sections: {
    heading: string;
    content: string;
    mathBlock?: string;
  }[];
}

export const DerivationsModule: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('faraday-maxwell');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const derivations: DerivationItem[] = [
    {
      id: 'faraday-maxwell',
      title: "Faraday-Lenz Law & Maxwell's Equation",
      category: "Fundamental Laws",
      summary: "Rigorous integral and differential vector formulation of electromagnetic induction.",
      keyFormula: "\\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}",
      sections: [
        {
          heading: "1. Definition of Magnetic Flux",
          content: "The magnetic flux $\\Phi_B$ through any arbitrary surface $S$ bounded by a closed contour $C$ is defined by the surface integral of the magnetic flux density $\\mathbf{B}$:",
          mathBlock: "\\Phi_B = \\iint_S \\mathbf{B} \\cdot d\\mathbf{A} = \\iint_S B \\cos\\theta \\, dA",
        },
        {
          heading: "2. Integral Form of Faraday's Law",
          content: "Faraday discovered that an electromotive force (EMF) $\\mathcal{E}$ is induced along the boundary contour $C$ whenever $\\Phi_B$ changes with time:",
          mathBlock: "\\mathcal{E} = \\oint_C \\mathbf{E} \\cdot d\\mathbf{l} = -\\frac{d\\Phi_B}{dt} = -\\frac{d}{dt} \\iint_S \\mathbf{B} \\cdot d\\mathbf{A}",
        },
        {
          heading: "3. Applying Stokes' Theorem to derive Differential Form",
          content: "By applying Stokes' curl theorem to the electric line integral $\\oint_C \\mathbf{E} \\cdot d\\mathbf{l} = \\iint_S (\\nabla \\times \\mathbf{E}) \\cdot d\\mathbf{A}$:",
          mathBlock: "\\iint_S (\\nabla \\times \\mathbf{E}) \\cdot d\\mathbf{A} = -\\iint_S \\frac{\\partial \\mathbf{B}}{\\partial t} \\cdot d\\mathbf{A} \\implies \\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}",
        },
        {
          heading: "4. Physical Significance of Non-Conservative Electric Field",
          content: "Unlike electrostatic fields where $\\nabla \\times \\mathbf{E} = 0$ and electric potential is single-valued, an induced electric field is non-conservative with closed electric field loops. Work done moving a charge around a closed loop is non-zero and equals $\\mathcal{E}$.",
        },
      ],
    },
    {
      id: 'motional-emf',
      title: "Motional EMF from Lorentz Force",
      category: "Conductors in Motion",
      summary: "Derivation of induced EMF in a moving conductor from microscopic magnetic force.",
      keyFormula: "\\mathcal{E} = \\int (\\mathbf{v} \\times \\mathbf{B}) \\cdot d\\mathbf{l} = Bvl",
      sections: [
        {
          heading: "1. Microscopic Lorentz Force on Conduction Electrons",
          content: "Consider a conducting rod of length $l$ moving with velocity $\\mathbf{v}$ perpendicular to a uniform magnetic field $\\mathbf{B}$. Each conduction electron with charge $q = -e$ experiences a magnetic force:",
          mathBlock: "\\mathbf{F}_m = q(\\mathbf{v} \\times \\mathbf{B})",
        },
        {
          heading: "2. Charge Separation and Electrostatic Equilibrium",
          content: "This force pushes free electrons toward one end, leaving the opposite end positively charged. An electrostatic field $\\mathbf{E}$ builds up until electrostatic force balances magnetic force:",
          mathBlock: "q\\mathbf{E} + q(\\mathbf{v} \\times \\mathbf{B}) = 0 \\implies E = vB",
        },
        {
          heading: "3. Potential Difference & Total Motional EMF",
          content: "The potential difference (EMF) developed across the length of the conductor is:",
          mathBlock: "\\mathcal{E} = \\int_0^l E \\, dl = \\int_0^l vB \\, dl = Bvl",
        },
        {
          heading: "4. Equivalence to Rate of Flux Cutting",
          content: "In time $dt$, the rod sweeps out an area $dA = l \\cdot (v \\, dt)$. The change in magnetic flux is $d\\Phi = B \\cdot dA = B l v \\, dt$. Therefore, $\\mathcal{E} = \\frac{d\\Phi}{dt} = Bvl$, proving motional EMF is identical to Faraday's flux cutting.",
        },
      ],
    },
    {
      id: 'solenoid-inductance',
      title: "Self-Inductance of a Solenoid & Toroid",
      category: "Inductance",
      summary: "Derivation of self-inductance $L$ from geometry and permeability parameters.",
      keyFormula: "L = \\frac{\\mu_0 \\mu_r N^2 A}{l}",
      sections: [
        {
          heading: "1. Magnetic Field Inside an Ideal Long Solenoid",
          content: "For a solenoid with $N$ turns, length $l$, and cross-sectional area $A$, with current $I$ flowing, Ampere's law gives the uniform interior field:",
          mathBlock: "B = \\mu n I = \\mu \\left(\\frac{N}{l}\\right) I = \\frac{\\mu_0 \\mu_r N I}{l}",
        },
        {
          heading: "2. Total Flux Linkage",
          content: "The magnetic flux through a single turn is $\\Phi_1 = B \\cdot A$. The total flux linkage $\\lambda$ through all $N$ turns is:",
          mathBlock: "\\lambda = N \\Phi_1 = N \\cdot (B A) = N \\cdot \\left(\\frac{\\mu_0 \\mu_r N I}{l}\\right) A = \\frac{\\mu_0 \\mu_r N^2 A}{l} I",
        },
        {
          heading: "3. Definition of Self-Inductance",
          content: "By definition, flux linkage is related to current by $\\lambda = L I$. Dividing by $I$ yields:",
          mathBlock: "L = \\frac{\\lambda}{I} = \\frac{\\mu_0 \\mu_r N^2 A}{l}",
        },
      ],
    },
    {
      id: 'magnetic-energy',
      title: "Energy Stored in an Inductor & Energy Density",
      category: "Energy & Fields",
      summary: "Derivation of work required to build magnetic field and magnetic energy density $u_B$.",
      keyFormula: "U = \\frac{1}{2} L I^2 = \\int \\frac{B^2}{2\\mu} \\, dV",
      sections: [
        {
          heading: "1. Work Done Against Induced Back EMF",
          content: "To increase current from $0$ to $I$, the power delivered against the back EMF $e_L = -L \\frac{di}{dt}$ is:",
          mathBlock: "P = |e_L| \\cdot i = L i \\frac{di}{dt}",
        },
        {
          heading: "2. Total Work Done & Field Energy",
          content: "Integrating power over time from $0$ to $t$ gives total stored energy $U$:",
          mathBlock: "U = \\int_0^t P \\, dt = \\int_0^I L i \\, di = \\frac{1}{2} L I^2",
        },
        {
          heading: "3. Magnetic Energy Density $u_B$",
          content: "Substituting $L = \\frac{\\mu N^2 A}{l}$ and $I = \\frac{B l}{\\mu N}$, with volume $V = A l$:",
          mathBlock: "U = \\frac{1}{2} \\left(\\frac{\\mu N^2 A}{l}\\right) \\left(\\frac{B l}{\\mu N}\\right)^2 = \\frac{B^2}{2\\mu} (A l) \\implies u_B = \\frac{U}{V} = \\frac{B^2}{2\\mu}",
        },
      ],
    },
    {
      id: 'rl-transients',
      title: "RL Transient Differential Equation Solutions",
      category: "Circuit Analysis",
      summary: "Growth and decay of current in an inductive circuit using first-order differential equations.",
      keyFormula: "I(t) = \\frac{V_0}{R}\\left(1 - e^{-t/\\tau}\\right), \\quad \\tau = \\frac{L}{R}",
      sections: [
        {
          heading: "1. Kirchhoff's Voltage Law for Series RL Circuit",
          content: "Applying KVL around the loop with DC source $V_0$, resistor $R$, and inductor $L$:",
          mathBlock: "V_0 - i R - L \\frac{di}{dt} = 0 \\implies L \\frac{di}{dt} + R i = V_0",
        },
        {
          heading: "2. Separation of Variables & Integration",
          content: "Rearranging into separable differential form with initial condition $i(0) = 0$:",
          mathBlock: "\\frac{di}{V_0 - R i} = \\frac{dt}{L} \\implies -\\frac{1}{R} \\ln(V_0 - R i) = \\frac{t}{L} + C",
        },
        {
          heading: "3. Exact Growth Expression & Time Constant",
          content: "Applying initial condition $C = -\\frac{1}{R} \\ln(V_0)$ gives:",
          mathBlock: "I(t) = \\frac{V_0}{R}\\left(1 - e^{-Rt/L}\\right) = I_{\\text{max}}\\left(1 - e^{-t/\\tau}\\right)",
        },
        {
          heading: "4. Inductor Voltage & Current Decay",
          content: "The inductor voltage during growth is $v_L(t) = L \\frac{di}{dt} = V_0 e^{-t/\\tau}$. For current decay after disconnecting the source: $I(t) = I_0 e^{-t/\\tau}$.",
        },
      ],
    },
    {
      id: 'mutual-inductance',
      title: "Mutual Inductance & Reciprocity Theorem",
      category: "Inductance",
      summary: "Coupling between two circuits and proof that $M_{12} = M_{21}$.",
      keyFormula: "M_{12} = M_{21} = k\\sqrt{L_1 L_2}",
      sections: [
        {
          heading: "1. Neumann's Mutual Inductance Formula",
          content: "The mutual flux linkage between two closed loops $C_1$ and $C_2$ is expressed by Neumann's double contour integral:",
          mathBlock: "M_{12} = \\frac{\\mu_0}{4\\pi} \\oint_{C_1} \\oint_{C_2} \\frac{d\\mathbf{l}_1 \\cdot d\\mathbf{l}_2}{r_{12}}",
        },
        {
          heading: "2. Reciprocity Theorem",
          content: "Because the dot product $d\\mathbf{l}_1 \\cdot d\\mathbf{l}_2$ and distance $r_{12} = r_{21}$ are symmetric under index swap:",
          mathBlock: "M_{12} = M_{21} = M",
        },
        {
          heading: "3. Coupling Coefficient $k$",
          content: "When two coils with self-inductances $L_1$ and $L_2$ are placed near each other, the mutual inductance satisfies $0 \\le k \\le 1$ where $k = 1$ denotes ideal perfect flux linkage.",
        },
      ],
    },
  ];

  const filteredDerivations = derivations.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const current = derivations.find((d) => d.id === selectedId) || derivations[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-yellow-950 text-yellow-400 border border-yellow-800">
                Mathematical Theory & Proofs
              </span>
              <h2 className="text-xl font-bold font-display text-white tracking-wide">
                Theoretical Derivations & Maxwell Formulation
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              Complete, step-by-step vector calculus proofs, integral theorems, and differential equation solutions for EMI and inductance.
            </p>
          </div>
        </div>
      </div>

      {/* Main Layout: Sidebar & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Selector */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search derivations & proofs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-500/50"
              />
            </div>

            {/* List */}
            <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredDerivations.map((item) => {
                const isSelected = item.id === current.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      setSelectedId(item.id);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition cursor-pointer border ${
                      isSelected
                        ? 'bg-yellow-950/40 text-yellow-200 border-yellow-700/60 shadow-sm'
                        : 'bg-slate-950/40 text-slate-300 border-slate-800/80 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        {item.category}
                      </span>
                      <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-yellow-400' : 'text-slate-600'}`} />
                    </div>
                    <div className="font-semibold text-xs text-white mb-1.5">{item.title}</div>
                    <div className="text-[11px] font-mono text-yellow-400/90">
                      <MathView math={item.keyFormula} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Proof Document Body */}
        <div className="lg:col-span-8">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            {/* Title & Key Equation Box */}
            <div className="border-b border-slate-800 pb-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-yellow-950 text-yellow-400 border border-yellow-800">
                  {current.category}
                </span>
              </div>
              <h3 className="text-2xl font-bold font-display text-white mb-2">{current.title}</h3>
              <p className="text-sm text-slate-400">{current.summary}</p>

              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800/90 flex items-center justify-center">
                <MathView math={current.keyFormula} block={true} className="text-yellow-300 font-bold text-lg" />
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-6">
              {current.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2.5">
                  <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{sec.heading}</span>
                  </h4>
                  <FormattedPhysicsText text={sec.content} className="text-sm text-slate-300" />
                  {sec.mathBlock && (
                    <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 text-center my-2 shadow-inner">
                      <MathView math={sec.mathBlock} block={true} className="text-yellow-300 text-sm font-bold" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
