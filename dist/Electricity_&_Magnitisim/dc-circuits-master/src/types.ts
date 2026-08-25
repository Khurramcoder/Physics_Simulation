export type ModuleId =
  | "electric-current"
  | "drift-velocity"
  | "ohms-law"
  | "resistance-factors"
  | "resistivity-lab"
  | "temp-coeff"
  | "emf-internal-resistance"
  | "kcl"
  | "kvl"
  | "series-circuits"
  | "parallel-circuits"
  | "max-power"
  | "rc-circuits"
  | "capacitor-charging"
  | "capacitor-discharging"
  | "time-constant"
  | "wheatstone-bridge"
  | "meter-bridge"
  | "potentiometer"
  | "joule-heating"
  | "engineering-apps"
  | "ai-tutor"
  | "quiz-center";

export interface ModuleItem {
  id: string;
  number: number;
  title: string;
  category: "fundamentals" | "circuits" | "capacitors" | "lab" | "derivations" | "applications" | "exam";
  description: string;
  formula: string;
  iconName: string;
}

export interface MaterialData {
  id: string;
  name: string;
  symbol: string;
  resistivity: number; // in Ohm·m (at 20°C)
  tempCoeff: number; // alpha (/°C)
  electronDensity: number; // free electrons / m³ (n)
  color: string;
  threeColor: string;
  category: "Conductor" | "Alloy" | "Semiconductor" | "Insulator";
  description: string;
  typicalUses: string;
}

export interface VirtualLabExperiment {
  id: string;
  title: string;
  category: string;
  objective: string;
  theory: string;
  apparatus: string[];
  formula: string;
  independentVar: string;
  dependentVar: string;
  units: { indep: string; dep: string };
  defaultData: { x: number; y: number; computed: number }[];
  instructions: string[];
  steps: string[];
  description: string;
}

export interface DerivationStep {
  stepNumber: number;
  title: string;
  latex: string;
  explanation: string;
  physicalMeaning: string;
}

export interface DerivationTopic {
  id: string;
  title: string;
  category: "Fundamentals" | "Kirchhoff" | "Circuits" | "Transients";
  summaryFormula: string;
  finalFormula: string;
  description: string;
  prerequisites: string[];
  steps: DerivationStep[];
}

export interface QuizQuestion {
  id: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Mastery";
  question: string;
  latex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
}

export interface EngineeringAppItem {
  id: string;
  title: string;
  category: string;
  systemType: string;
  badge: string;
  subtitle: string;
  description: string;
  realWorldSignificance: string;
  governingFormula: string;
  dcPrinciples: string[];
  specifications: { label: string; value: string }[];
  schematicExplanation: string;
  iconName: string;
}
