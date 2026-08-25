import { ChapterDerivation } from '../types';

export const CHAPTER_54_DERIVATIONS: ChapterDerivation[] = [
  {
    id: 'rutherford_radius_density',
    module: 1,
    title: 'Nuclear Radius & Core Density Derivation',
    subtitle: 'From electron scattering and alpha deflection experiments (Halliday §54-2)',
    summaryFormula: 'R = R_0 A^{1/3} \\quad (R_0 \\approx 1.2\\text{ fm}) \\implies \\rho \\approx 2.3 \\times 10^{17}\\text{ kg/m}^3',
    steps: [
      {
        title: '1. Empirical Nuclear Radius Scaling',
        latex: 'R = R_0 A^{1/3} \\quad \\text{where } R_0 \\approx 1.2\\text{ fm} = 1.2 \\times 10^{-15}\\text{ m}',
        explanation: 'High-energy electron diffraction and alpha scattering experiments prove that nuclear volume is directly proportional to mass number A (the total number of nucleons: protons + neutrons).',
        subtext: 'This implies that nucleons pack together like incompressible close-packed hard spheres.'
      },
      {
        title: '2. Nuclear Volume Formulation',
        latex: 'V = \\frac{4}{3}\\pi R^3 = \\frac{4}{3}\\pi (R_0 A^{1/3})^3 = \\frac{4}{3}\\pi R_0^3 A',
        explanation: 'Substituting the radius formula into the spherical volume equation eliminates the fractional power, revealing that nuclear volume scales linearly with A: V \\propto A.',
      },
      {
        title: '3. Nuclear Mass & Invariant Density Calculation',
        latex: 'M_{\\text{nucleus}} \\approx A \\cdot m_N \\quad (m_N \\approx 1.66 \\times 10^{-27}\\text{ kg}) \\\\\n\\rho = \\frac{M}{V} = \\frac{A m_N}{\\frac{4}{3}\\pi R_0^3 A} = \\frac{m_N}{\\frac{4}{3}\\pi R_0^3}',
        explanation: 'Notice that mass number A completely cancels out in numerator and denominator! The density of all stable atomic nuclei (from Hydrogen to Uranium) is essentially identical.',
      },
      {
        title: '4. Numerical Value & Physical Scale',
        latex: '\\rho = \\frac{1.66 \\times 10^{-27}\\text{ kg}}{\\frac{4}{3}\\pi (1.2 \\times 10^{-15}\\text{ m})^3} \\approx 2.3 \\times 10^{17}\\text{ kg/m}^3 = 230\\text{ million metric tons/cm}^3',
        explanation: 'Nuclear matter is roughly 200 trillion times denser than liquid water! Matter in normal everyday atoms is predominantly empty space, with virtually all mass concentrated in the tiny central nucleus.',
      },
      {
        title: '5. Distance of Closest Approach (Head-on Rutherford Scattering b = 0)',
        latex: 'K_{\\alpha} = U_e(d_{\\text{min}}) = \\frac{1}{4\\pi\\varepsilon_0} \\frac{(2e)(Ze)}{d_{\\text{min}}} \\implies d_{\\text{min}} = \\frac{2 Z e^2}{4\\pi\\varepsilon_0 K_{\\alpha}}',
        explanation: 'At the turnaround point of a head-on alpha particle collision, all initial kinetic energy K_alpha is converted into electrostatic Coulomb potential energy. For a 5.0 MeV alpha on Gold (Z=79), d_min ≈ 45.5 fm, establishing an upper bound on nuclear size.',
      }
    ],
    physicalInsight: 'Rutherford scattering conclusively discarded J.J. Thomson\'s plum pudding model by demonstrating that positive charge and mass are confined inside a volume less than 10^-14 m in diameter.'
  },
  {
    id: 'binding_energy_mass_defect',
    module: 2,
    title: 'Mass Defect & Deuteron Binding Energy Derivation',
    subtitle: 'Relativistic mass-energy equivalence in nuclear binding (Halliday §54-3)',
    summaryFormula: 'E_B = \\Delta m c^2 = \\left[ Z m(^1\\text{H}) + (A-Z)m_n - m(A, Z) \\right] c^2',
    steps: [
      {
        title: '1. Atomic Mass Unit (u) to Energy Conversion',
        latex: '1\\text{ u} = \\frac{1}{12} m(^{12}\\text{C}) = 1.660539 \\times 10^{-27}\\text{ kg} \\\\\nE = (1\\text{ u}) c^2 = (1.660539 \\times 10^{-27})(2.997925 \\times 10^8)^2\\text{ J} \\\\\nE = 1.492418 \\times 10^{-10}\\text{ J} = \\frac{1.492418 \\times 10^{-10}}{1.602177 \\times 10^{-13}}\\text{ MeV} = 931.494\\text{ MeV}',
        explanation: 'Every unified atomic mass unit of lost mass transforms into 931.494 MeV of nuclear binding energy.',
      },
      {
        title: '2. General Nuclear Mass Defect (\\Delta m)',
        latex: '\\Delta m = Z \\cdot m(^1\\text{H}^1) + (A - Z) \\cdot m_n - m(^A_Z\\text{X})',
        explanation: 'Using neutral atomic masses incorporates the Z orbital electron masses on both sides, ensuring that electron masses cancel out precisely when evaluating the mass difference.',
      },
      {
        title: '3. Step-by-Step Deuteron (^2H) Binding Energy Calculation',
        latex: 'm(^1\\text{H}^1) = 1.007825\\text{ u}, \\quad m_n = 1.008665\\text{ u}, \\quad m(^2\\text{H}) = 2.014102\\text{ u} \\\\\n\\text{Constituents Mass} = 1.007825\\text{ u} + 1.008665\\text{ u} = 2.016490\\text{ u} \\\\\n\\Delta m = 2.016490\\text{ u} - 2.014102\\text{ u} = 0.002388\\text{ u}',
        explanation: 'The bound deuteron is measurably lighter than an isolated proton and neutron by 0.002388 u.',
      },
      {
        title: '4. Evaluation of Deuteron Binding Energy (E_B)',
        latex: 'E_B = \\Delta m \\times 931.494\\text{ MeV/u} = 0.002388 \\times 931.494\\text{ MeV} = 2.224\\text{ MeV} \\\\\n\\frac{E_B}{A} = \\frac{2.224\\text{ MeV}}{2} = 1.112\\text{ MeV/nucleon}',
        explanation: 'To disassemble a deuteron into a free proton and neutron requires supplying exactly 2.224 MeV (e.g. via high-energy gamma photodisintegration: gamma + 2H -> p + n).',
      },
      {
        title: '5. Semi-Empirical Mass Formula (Liquid Drop Model)',
        latex: 'E_B(A, Z) = a_v A - a_s A^{2/3} - a_c \\frac{Z(Z-1)}{A^{1/3}} - a_{sym}\\frac{(A-2Z)^2}{A} + \\delta(A, Z)',
        explanation: 'Bethe-Weizsäcker model accounts for volume cohesion (a_v), surface tension loss (a_s), Coulomb electrostatic repulsion (a_c), Pauli asymmetry penalty (a_sym), and nucleon pairing spin coupling (delta).',
      }
    ],
    physicalInsight: 'The peak of E_B/A at Iron-56 and Nickel-62 (~8.8 MeV/nucleon) dictates that fusing elements lighter than iron releases net energy, while fissioning elements heavier than iron releases net energy.'
  },
  {
    id: 'decay_law_proofs',
    module: 3,
    title: 'Radioactive Decay Law, Half-Life & Mean Life Proofs',
    subtitle: 'Differential kinetics, integration by parts, and radiometric dating (Halliday §54-4)',
    summaryFormula: '\\frac{dN}{dt} = -\\lambda N \\implies N(t) = N_0 e^{-\\lambda t}, \\quad T_{1/2} = \\frac{\\ln 2}{\\lambda}, \\quad \\tau = \\frac{1}{\\lambda}',
    steps: [
      {
        title: '1. Radioactive Decay Differential Equation Integration',
        latex: '\\frac{dN}{dt} = -\\lambda N \\implies \\frac{dN}{N} = -\\lambda dt \\\\\n\\int_{N_0}^{N(t)} \\frac{dN}{N} = -\\int_0^t \\lambda dt \\implies \\left[ \\ln N \\right]_{N_0}^{N(t)} = -\\lambda t \\\\\n\\ln\\left(\\frac{N(t)}{N_0}\\right) = -\\lambda t \\implies N(t) = N_0 e^{-\\lambda t}',
        explanation: 'Because decay is a memoryless quantum process, the rate of disintegration at any instant is strictly proportional to the number of radioactive parent nuclei N currently present.',
      },
      {
        title: '2. Half-Life (T_{1/2}) Exact Analytical Proof',
        latex: '\\text{By definition, at } t = T_{1/2}, \\quad N(T_{1/2}) = \\frac{N_0}{2} \\\\\n\\frac{N_0}{2} = N_0 e^{-\\lambda T_{1/2}} \\implies \\frac{1}{2} = e^{-\\lambda T_{1/2}} \\\\\n\\ln\\left(\\frac{1}{2}\\right) = -\\lambda T_{1/2} \\implies -\\ln 2 = -\\lambda T_{1/2} \\\\\nT_{1/2} = \\frac{\\ln 2}{\\lambda} = \\frac{0.693147...}{\\lambda}',
        explanation: 'The half-life depends purely on the intrinsic nuclear decay constant lambda and is completely independent of temperature, chemical binding, pressure, or sample age.',
      },
      {
        title: '3. Mean Lifetime (T^* = \\tau) Integration by Parts',
        latex: 'T^* = \\tau = \\frac{1}{N_0}\\int_0^\\infty t \\cdot \\left(-\\frac{dN}{dt}\\right) dt = \\lambda \\int_0^\\infty t e^{-\\lambda t} dt \\\\\n\\text{Integration by Parts: } u = t \\implies du = dt, \\quad dv = e^{-\\lambda t} dt \\implies v = -\\frac{1}{\\lambda}e^{-\\lambda t} \\\\\n\\tau = \\lambda \\left[ \\left( -\\frac{t}{\\lambda}e^{-\\lambda t} \\right)_0^\\infty - \\int_0^\\infty \\left(-\\frac{1}{\\lambda}e^{-\\lambda t}\\right) dt \\right] \\\\\n\\tau = \\lambda \\left[ 0 + \\frac{1}{\\lambda} \\left[ -\\frac{1}{\\lambda} e^{-\\lambda t} \\right]_0^\\infty \\right] = \\frac{1}{\\lambda} \\\\\nT_{1/2} = \\tau \\ln 2 \\approx 0.693 \\tau',
        explanation: 'The mean lifetime tau = 1/lambda represents the time required for the initial activity and population to drop to 1/e (approx. 36.8%) of its initial value.',
      },
      {
        title: '4. Radiometric Dating Derivation (Parent-Daughter Ratio)',
        latex: 'N_0 = N(t) + N_{\\text{daughter}}(t) \\\\\nN_0 = N(t) e^{\\lambda t} \\implies N(t) + N_D(t) = N(t) e^{\\lambda t} \\\\\n1 + \\frac{N_D(t)}{N_P(t)} = e^{\\lambda t} \\implies \\ln\\left(1 + \\frac{N_D}{N_P}\\right) = \\lambda t \\\\\nt = \\frac{1}{\\lambda} \\ln\\left(1 + \\frac{N_D}{N_P}\\right) = \\frac{T_{1/2}}{\\ln 2} \\ln\\left(1 + \\frac{N_D}{N_P}\\right)',
        explanation: 'Allows calculating the absolute age of geological rocks (e.g. Uranium-Lead or Potassium-Argon) and archaeological artifacts (Carbon-14) by measuring the daughter-to-parent isotope ratio.',
      }
    ],
    physicalInsight: 'Radioactivity obeys pure statistical Poisson laws. While the moment of decay for an individual nucleus is indeterminable, a large ensemble decays with mathematical precision.'
  },
  {
    id: 'quantum_tunneling_and_beta_spectrum',
    module: 4,
    title: 'Alpha Quantum Tunneling, Beta Continuous Spectrum & Q-Values',
    subtitle: 'Gamow barrier penetration, 3-body neutrino kinematics, and reaction energetics (Halliday §54-5 to §54-7)',
    summaryFormula: 'P \\approx e^{-2G}, \\quad Q = (m_{\\text{reactants}} - m_{\\text{products}})c^2, \\quad K_{\\text{threshold}} = |Q|\\left(1 + \\frac{m_a}{m_X}\\right)',
    steps: [
      {
        title: '1. Alpha Decay Potential Barrier & Quantum Tunneling',
        latex: 'V(r) = \\begin{cases} -V_0 & r < R \\quad (\\text{Strong nuclear force}) \\\\ \\frac{1}{4\\pi\\varepsilon_0} \\frac{2(Z-2)e^2}{r} & r > R \\quad (\\text{Coulomb repulsion}) \\end{cases} \\\\\n\\text{WKB Tunneling Transmission: } T \\approx \\exp\\left( -2 \\int_R^{r_c} \\sqrt{\\frac{2m_\\alpha}{\\hbar^2}(V(r) - E_\\alpha)}\\, dr \\right)',
        explanation: 'Classically, an alpha particle with energy E_alpha ~ 4-8 MeV cannot climb a ~30 MeV Coulomb barrier. Quantum mechanically, its wave function penetrates the classically forbidden barrier, escaping with finite probability.',
      },
      {
        title: '2. Geiger-Nuttall Law & Exponential Sensitivity',
        latex: '\\ln T_{1/2} = C_1 \\frac{Z}{\\sqrt{E_\\alpha}} - C_2 \\quad (\\text{Gamow Factor } G \\propto Z E_\\alpha^{-1/2})',
        explanation: 'Because the decay constant depends exponentially on the barrier width and height, a mere doubling of alpha energy (from 4 MeV in U-238 to 8.8 MeV in Po-212) accelerates the decay rate by a factor of 10^24 (from billions of years to fractions of a microsecond)!',
      },
      {
        title: '3. Beta Decay & 3-Body Continuous Energy Spectrum',
        latex: 'n \\longrightarrow p + e^- + \\bar{\\nu}_e \\quad (\\beta^- \\text{ decay}) \\\\\np \\longrightarrow n + e^+ + \\nu_e \\quad (\\beta^+ \\text{ decay}) \\\\\nQ_\\beta = K_e + K_\\nu + K_{\\text{recoil}} \\approx K_e + K_\\nu \\implies K_e^{\\text{max}} = Q_\\beta',
        explanation: 'In 2-body alpha decay, alpha particles are strictly monoenergetic. In beta decay, the released energy Q_beta is shared continuously between the electron and the emitted neutrino/antineutrino, creating the smooth beta spectrum.',
      },
      {
        title: '4. Nuclear Reaction Q-Value & Exothermic / Endothermic Classification',
        latex: 'a + X \\longrightarrow Y + b + Q \\\\\nQ = (m_a + m_X - m_Y - m_b) c^2 = \\Delta m \\times 931.494\\text{ MeV} \\\\\n\\begin{cases} Q > 0 & \\text{Exothermic (Energy released, occurs spontaneously or at low projectile energy)} \\\\ Q < 0 & \\text{Endothermic (Energy absorbed, requires minimum kinetic energy)} \\end{cases}',
        explanation: 'The sign of the Q-value determines whether kinetic energy is generated or consumed in the nuclear transmutation.',
      },
      {
        title: '5. Endothermic Reaction Threshold Kinetic Energy (K_{\\text{th}})',
        latex: 'K_{\\text{threshold}} = |Q| \\left( 1 + \\frac{m_a}{m_X} \\right)',
        explanation: 'In the laboratory frame, projectile \'a\' must carry not only enough kinetic energy to supply |Q|, but extra kinetic energy to satisfy conservation of linear momentum in the center-of-mass frame.',
      }
    ],
    physicalInsight: 'Quantum tunneling is the cornerstone mechanism allowing nuclear fusion inside stellar cores at temperatures millions of degrees lower than the classical Coulomb barrier height.'
  }
];
