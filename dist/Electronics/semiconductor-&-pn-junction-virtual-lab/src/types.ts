/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LabModule = 'lattice' | 'junction' | 'biasing';

export type SemiconductorMaterial = 'Si' | 'Ge' | 'GaAs';

export type DopingType = 'intrinsic' | 'n-type' | 'p-type';

export interface MaterialProperties {
  name: string;
  symbol: SemiconductorMaterial;
  atomicNumber: number;
  bandGap300K: number; // eV
  barrierPotential: number; // V
  dielectricConstant: number; // relative permittivity epsilon_r
  intrinsicDensity300K: number; // cm^-3
  electronMobility: number; // cm^2 / (V*s)
  holeMobility: number; // cm^2 / (V*s)
  breakdownVoltage: number; // V
  color: string;
  description: string;
}

export interface SimulationParams {
  material: SemiconductorMaterial;
  module: LabModule;
  dopingType: DopingType;
  temperature: number; // Kelvin (0 to 400 K)
  biasVoltage: number; // Volts (-10V to +2V)
  acceptorDoping: number; // N_A in cm^-3 (e.g. 1e15 to 1e18)
  donorDoping: number; // N_D in cm^-3 (e.g. 1e15 to 1e18)
  simulationSpeed: number; // 0.2x to 3x
  isPaused: boolean;
  showElectricField: boolean;
  showBandBending: boolean;
  showCarrierLabels: boolean;
  showCurrentFlow: boolean;
  diffusionStep: number; // 0 to 100% for manual step-through
}

export interface LivePhysicsData {
  thermalVoltage: number; // V_t = kT/q in V
  bandGap: number; // E_g(T) in eV
  intrinsicDensity: number; // n_i in cm^-3
  builtInPotential: number; // V_0 in V
  effectiveBarrier: number; // V_0 - V_bias in V
  depletionWidth: number; // W in micrometers
  current: number; // Amperes (I)
  currentMilliamps: number; // mA
  currentDisplayString: string;
  dynamicResistance: number; // r_d in Ohms
  electricFieldMax: number; // V/cm
  junctionCapacitance: number; // pF
  conductionState: 'Thermal Equilibrium' | 'Forward Conduction (Knee Passed)' | 'Forward Sub-Threshold' | 'Reverse Saturation Leakage' | 'Avalanche Breakdown' | 'Absolute Zero (Insulator)';
}
