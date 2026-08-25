import { QuizProblem } from '../types';

export const PRACTICE_PROBLEMS: QuizProblem[] = [
  {
    id: 'prob-1-closest-approach',
    title: 'Closest Approach in Alpha Scattering (HRK §54-2)',
    problemStatement: 'An alpha particle (q = +2e) with kinetic energy K = 7.70 MeV is fired head-on (impact parameter b = 0) directly toward a Gold nucleus (Z = 79). Assuming the Gold nucleus remains stationary, calculate the distance of closest approach d_min.',
    latexFormulas: [
      'd_{\\text{min}} = \\frac{1}{4\\pi\\varepsilon_0} \\frac{2 Z e^2}{K}',
      '\\text{where } \\frac{e^2}{4\\pi\\varepsilon_0} = 1.440\\text{ MeV}\\cdot\\text{fm}'
    ],
    givenData: {
      'Kinetic Energy K': '7.70 MeV',
      'Target Nucleus': 'Gold (Z = 79)',
      'Projectile': 'Alpha particle (z = 2)'
    },
    options: [
      '29.5 fm',
      '45.2 fm',
      '14.8 fm',
      '79.0 fm'
    ],
    correctIndex: 0,
    stepByStepSolution: [
      'At the point of closest approach for head-on collision, all kinetic energy is converted into electrostatic Coulomb potential energy: K = U_e(d_min).',
      'Formula: d_min = (1 / 4πε₀) · (q₁ · q₂) / K = (1.440 MeV·fm) · (2 · 79) / (7.70 MeV).',
      'Numerator = 1.440 × 158 = 227.52 MeV·fm.',
      'd_min = 227.52 / 7.70 = 29.55 fm (approx 29.5 fm).'
    ],
    hint: 'Use the Coulomb constant product (k_e · e² = 1.440 MeV·fm) to avoid converting between Joules and Coulombs.'
  },
  {
    id: 'prob-2-nuclear-radius-density',
    title: 'Nuclear Radius of Lead-208 (HRK §54-2)',
    problemStatement: 'Using the empirical formula R = R₀ A^(1/3) with R₀ = 1.20 fm, determine the nuclear radius of Lead-208 (²⁰⁸Pb), and compare its nuclear density to that of water (1.0 × 10³ kg/m³).',
    latexFormulas: [
      'R = R_0 A^{1/3}',
      '\\rho = \\frac{m_N}{\\frac{4}{3}\\pi R_0^3}'
    ],
    givenData: {
      'Mass number A': '208',
      'Radius constant R₀': '1.20 fm',
      'Nucleon mass m_N': '1.66 × 10⁻²⁷ kg'
    },
    options: [
      'R = 7.11 fm, ρ ≈ 2.3 × 10¹⁷ kg/m³ (~2.3 × 10¹⁴ times water)',
      'R = 12.4 fm, ρ ≈ 4.1 × 10¹² kg/m³',
      'R = 3.55 fm, ρ ≈ 1.8 × 10¹⁸ kg/m³',
      'R = 15.6 fm, ρ ≈ 9.8 × 10¹⁶ kg/m³'
    ],
    correctIndex: 0,
    stepByStepSolution: [
      'Calculate A^(1/3): 208^(1/3) ≈ 5.925.',
      'R = 1.20 fm × 5.925 = 7.11 fm.',
      'Volume V = (4/3)π (7.11 × 10⁻¹⁵)³ ≈ 1.50 × 10⁻⁴² m³.',
      'Mass M = 208 × 1.6605 × 10⁻²⁷ kg = 3.454 × 10⁻²⁵ kg.',
      'Density ρ = M / V ≈ 2.29 × 10¹⁷ kg/m³, which is ~2.3 × 10¹⁴ times denser than water.'
    ],
    hint: 'Take the cube root of 208 first (5.925) and multiply by 1.20 fm.'
  },
  {
    id: 'prob-3-deuteron-binding',
    title: 'Deuteron Mass Defect & Binding Energy (HRK §54-3)',
    problemStatement: 'Calculate the total binding energy and binding energy per nucleon of the Deuteron (²H), given: atomic mass of ¹H = 1.007825 u, neutron mass = 1.008665 u, and ²H atomic mass = 2.014102 u.',
    latexFormulas: [
      '\\Delta m = m(^1\\text{H}) + m_n - m(^2\\text{H})',
      'E_B = \\Delta m \\times 931.494\\text{ MeV/u}'
    ],
    givenData: {
      'm(¹H)': '1.007825 u',
      'm(n)': '1.008665 u',
      'm(²H)': '2.014102 u'
    },
    options: [
      'E_B = 2.224 MeV, E_B/A = 1.112 MeV/nucleon',
      'E_B = 8.482 MeV, E_B/A = 4.241 MeV/nucleon',
      'E_B = 1.440 MeV, E_B/A = 0.720 MeV/nucleon',
      'E_B = 28.30 MeV, E_B/A = 14.15 MeV/nucleon'
    ],
    correctIndex: 0,
    stepByStepSolution: [
      'Sum the constituent masses: 1.007825 u + 1.008665 u = 2.016490 u.',
      'Subtract the deuteron mass: Δm = 2.016490 u - 2.014102 u = 0.002388 u.',
      'Convert mass defect to energy: E_B = 0.002388 u × 931.494 MeV/u = 2.2244 MeV.',
      'Binding energy per nucleon: E_B / 2 = 1.112 MeV/nucleon.'
    ],
    hint: 'Deuterium has 1 proton and 1 neutron (A = 2).'
  },
  {
    id: 'prob-4-carbon14-dating',
    title: 'Radiocarbon Dating of Ancient Wood (HRK §54-4)',
    problemStatement: 'A sample of ancient wood from an archaeological excavation exhibits a ¹⁴C activity of 3.75 disintegrations per minute per gram of carbon. Living wood has an activity of 15.0 dpm/g. Given that the half-life of ¹⁴C is 5,730 years, find the age of the wood sample.',
    latexFormulas: [
      'R(t) = R_0 e^{-\\lambda t} = R_0 \\left(\\frac{1}{2}\\right)^{t/T_{1/2}}',
      't = \\frac{T_{1/2}}{\\ln 2} \\ln\\left(\\frac{R_0}{R(t)}\\right)'
    ],
    givenData: {
      'Initial activity R₀': '15.0 dpm/g',
      'Current activity R(t)': '3.75 dpm/g',
      'Half-life T_{1/2}': '5,730 years'
    },
    options: [
      '11,460 years (exactly 2 half-lives)',
      '5,730 years (1 half-life)',
      '17,190 years (3 half-lives)',
      '22,920 years (4 half-lives)'
    ],
    correctIndex: 0,
    stepByStepSolution: [
      'Determine the fraction of activity remaining: R(t) / R₀ = 3.75 / 15.0 = 0.25 = 1/4.',
      'Since (1/2)² = 1/4, exactly 2 half-lives have elapsed.',
      'Age t = 2 × T_{1/2} = 2 × 5,730 years = 11,460 years.'
    ],
    hint: 'Notice that 3.75 is one-quarter (1/4) of 15.0.'
  },
  {
    id: 'prob-5-reaction-qvalue',
    title: 'Threshold Energy for Chadwick Reaction (HRK §54-7)',
    problemStatement: 'Consider Rutherford\'s transmutation reaction: ⁴He (4.002603 u) + ¹⁴N (14.003074 u) → ¹⁷O (16.999132 u) + ¹H (1.007825 u). Find the Q-value and the minimum threshold kinetic energy K_th required in the laboratory frame.',
    latexFormulas: [
      'Q = (m_a + m_X - m_Y - m_b) c^2',
      'K_{\\text{th}} = |Q|\\left(1 + \\frac{m_a}{m_X}\\right)'
    ],
    givenData: {
      'Reactant mass': '4.002603 u + 14.003074 u = 18.005677 u',
      'Product mass': '16.999132 u + 1.007825 u = 18.006957 u',
      'Conversion': '1 u = 931.494 MeV'
    },
    options: [
      'Q = -1.192 MeV (Endothermic), K_th = 1.533 MeV',
      'Q = +1.192 MeV (Exothermic), K_th = 0 MeV',
      'Q = -5.420 MeV (Endothermic), K_th = 6.97 MeV',
      'Q = -0.511 MeV (Endothermic), K_th = 0.657 MeV'
    ],
    correctIndex: 0,
    stepByStepSolution: [
      'Calculate mass defect Δm = (18.005677 u - 18.006957 u) = -0.001280 u.',
      'Q-value = -0.001280 u × 931.494 MeV/u = -1.1923 MeV (Endothermic).',
      'Calculate threshold factor: (1 + m_alpha / m_N) = 1 + (4.0026 / 14.0031) = 1 + 0.2858 = 1.2858.',
      'Threshold kinetic energy K_th = 1.1923 MeV × 1.2858 = 1.533 MeV.'
    ],
    hint: 'Endothermic reactions (Q < 0) require a projectile kinetic energy greater than |Q| to conserve linear momentum.'
  }
];
