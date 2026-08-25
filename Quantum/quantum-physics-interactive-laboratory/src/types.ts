export type ActiveModule = 'blackbody' | 'photoelectric' | 'compton' | 'quiz' | 'constants';

export interface PhysicsConstant {
  symbol: string;
  name: string;
  value: string;
  unit: string;
  latex: string;
  description: string;
}

export interface MetalWorkFunction {
  id: string;
  name: string;
  symbol: string;
  workFunctionEV: number;
  thresholdFreqHz: number; // calculated: (workFunctionEV * e) / h
  thresholdWavelengthNm: number; // calculated: (h * c) / (workFunctionEV * e) * 1e9
  color: string;
}

export interface DerivationStep {
  id: string;
  title: string;
  description: string;
  latex: string;
  note?: string;
  highlight?: boolean;
}

export interface QuizQuestion {
  id: string;
  module: 'blackbody' | 'photoelectric' | 'compton';
  question: string;
  latexQuestion?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  latexExplanation?: string;
}
