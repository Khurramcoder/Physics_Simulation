export type ActiveTab = 
  | 'faraday' 
  | 'lenz-eddy' 
  | 'motional-emf' 
  | 'ac-generator' 
  | 'self-inductance' 
  | 'mutual-transformer' 
  | 'derivations' 
  | 'calculator' 
  | 'quiz' 
  | 'ai-tutor';

export interface FaradayParams {
  magnetSpeed: number;
  magnetStrength: number; // in Tesla
  turns: number; // coil turns N
  coilRadius: number; // in cm
  poleReversed: boolean;
  isOscillating: boolean;
  oscillationFreq: number; // Hz
  circuitResistance: number; // Ohms
  showFieldLines: boolean;
  showVectors: boolean;
  showGalvanometer: boolean;
}

export interface LenzEddyParams {
  experiment: 'falling-magnet' | 'jumping-ring' | 'damped-pendulum';
  tubeMaterial: 'copper' | 'aluminum' | 'plastic';
  magnetStrength: number;
  ringCurrentPulse: number;
  pendulumType: 'solid' | 'slotted';
  isSimulating: boolean;
}

export interface MotionalEmfParams {
  rodVelocity: number; // m/s
  magneticField: number; // Tesla
  railSeparation: number; // meters
  resistance: number; // Ohms
  rodMass: number; // kg
  brakingActive: boolean;
  showFlemingsRule: boolean;
}

export interface AcGeneratorParams {
  rpm: number;
  turns: number;
  area: number; // m^2
  magneticField: number; // Tesla
  loadResistance: number; // Ohms
  showSplitRings: boolean;
  isRunning: boolean;
}

export interface SelfInductanceParams {
  turns: number;
  length: number; // cm
  radius: number; // cm
  coreMaterial: 'air' | 'iron' | 'ferrite';
  supplyVoltage: number; // Volts
  resistance: number; // Ohms
  switchState: 'open' | 'closed';
  inductance: number; // Henrys
}

export interface MutualInductanceParams {
  primaryTurns: number;
  secondaryTurns: number;
  distance: number; // cm
  couplingK: number; // 0 to 1
  primaryVoltage: number; // V_rms
  frequency: number; // Hz
  coreType: 'air' | 'iron-core' | 'toroidal';
}

export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  latexFormula?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  derivationSteps?: string[];
}
