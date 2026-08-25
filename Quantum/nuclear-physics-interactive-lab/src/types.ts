export interface NuclideData {
  symbol: string;
  name: string;
  Z: number;
  N: number;
  A: number;
  atomicMass: number; // in atomic mass units (u)
  bindingEnergy: number; // in MeV
  bindingEnergyPerNucleon: number; // in MeV/nucleon
  halfLifeStr?: string;
  decayMode?: string;
  isStable: boolean;
}

export interface RutherfordParticle {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  b: number; // impact parameter in fm
  path: [number, number, number][];
  isScattered: boolean;
  deflectionAngleDeg: number;
  closestDistance: number;
  color: string;
}

export interface RadioactiveIsotope {
  id: string;
  name: string;
  symbol: string;
  parentA: number;
  parentZ: number;
  daughterSymbol: string;
  halfLifeValue: number; // in seconds
  halfLifeDisplay: string;
  decayMode: 'alpha' | 'beta-minus' | 'beta-plus' | 'gamma' | 'fission';
  decayConstant: number; // in s^-1
  description: string;
}

export interface NuclearReactionPreset {
  id: string;
  name: string;
  target: { name: string; symbol: string; mass: number; Z: number; A: number };
  projectile: { name: string; symbol: string; mass: number; Z: number; A: number };
  product: { name: string; symbol: string; mass: number; Z: number; A: number };
  ejected: { name: string; symbol: string; mass: number; Z: number; A: number };
  notes: string;
}

export interface DerivationStep {
  title: string;
  latex: string;
  explanation: string;
  subtext?: string;
}

export interface ChapterDerivation {
  id: string;
  module: number;
  title: string;
  subtitle: string;
  summaryFormula: string;
  steps: DerivationStep[];
  physicalInsight: string;
}

export interface QuizProblem {
  id: string;
  title: string;
  problemStatement: string;
  latexFormulas: string[];
  givenData: Record<string, string>;
  options: string[];
  correctIndex: number;
  stepByStepSolution: string[];
  hint: string;
}
