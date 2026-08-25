/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LivePhysicsData, MaterialProperties, SemiconductorMaterial, SimulationParams } from '../types';

// Physical Constants (SI & Electronic units)
export const CONSTANTS = {
  q: 1.602176634e-19, // C (Elementary charge)
  kB: 1.380649e-23, // J/K (Boltzmann constant)
  kBeV: 8.617333262e-5, // eV/K
  eps0: 8.8541878128e-14, // F/cm (Permittivity of free space)
  h: 6.62607015e-34, // J*s (Planck's constant)
};

export const MATERIALS_MAP: Record<SemiconductorMaterial, MaterialProperties> = {
  Si: {
    name: 'Silicon (Si)',
    symbol: 'Si',
    atomicNumber: 14,
    bandGap300K: 1.12, // eV
    barrierPotential: 0.70, // V
    dielectricConstant: 11.7,
    intrinsicDensity300K: 1.5e10, // cm^-3
    electronMobility: 1400, // cm^2/(V*s)
    holeMobility: 450, // cm^2/(V*s)
    breakdownVoltage: 7.5, // V
    color: '#38BDF8', // Electric Blue
    description: 'Most widely used semiconductor. Indirect band gap of 1.12 eV with standard ~0.7V forward knee voltage.',
  },
  Ge: {
    name: 'Germanium (Ge)',
    symbol: 'Ge',
    atomicNumber: 32,
    bandGap300K: 0.67, // eV
    barrierPotential: 0.30, // V
    dielectricConstant: 16.0,
    intrinsicDensity300K: 2.4e13, // cm^-3
    electronMobility: 3900, // cm^2/(V*s)
    holeMobility: 1900, // cm^2/(V*s)
    breakdownVoltage: 5.0, // V
    color: '#A78BFA', // Violet
    description: 'Higher carrier mobility with narrower 0.67 eV band gap and ~0.3V low forward barrier voltage.',
  },
  GaAs: {
    name: 'Gallium Arsenide (GaAs)',
    symbol: 'GaAs',
    atomicNumber: 31,
    bandGap300K: 1.42, // eV
    barrierPotential: 1.15, // V
    dielectricConstant: 12.9,
    intrinsicDensity300K: 2.1e6, // cm^-3
    electronMobility: 8500, // cm^2/(V*s)
    holeMobility: 400, // cm^2/(V*s)
    breakdownVoltage: 10.0, // V
    color: '#34D399', // Emerald
    description: 'Direct band gap (1.42 eV), ideal for optoelectronics, LEDs, and high-frequency microwave devices.',
  },
};

/**
 * Calculates temperature-dependent band gap Eg(T) using Varshni's empirical formula
 */
export function calculateBandGap(mat: SemiconductorMaterial, T: number): number {
  if (T <= 0) {
    if (mat === 'Si') return 1.17;
    if (mat === 'Ge') return 0.74;
    return 1.52;
  }
  // Varshni parameters: Eg(T) = Eg(0) - alpha*T^2 / (T + beta)
  let eg0 = 1.17;
  let alpha = 4.73e-4;
  let beta = 636;

  if (mat === 'Ge') {
    eg0 = 0.7437;
    alpha = 4.77e-4;
    beta = 235;
  } else if (mat === 'GaAs') {
    eg0 = 1.519;
    alpha = 5.405e-4;
    beta = 204;
  }

  const eg = eg0 - (alpha * T * T) / (T + beta);
  return Math.max(0.1, Number(eg.toFixed(3)));
}

/**
 * Calculates Intrinsic Carrier Concentration n_i(T)
 */
export function calculateIntrinsicDensity(mat: SemiconductorMaterial, T: number): number {
  if (T <= 5) return 0;
  const Eg = calculateBandGap(mat, T); // in eV
  const kB = CONSTANTS.kBeV; // eV/K
  // Effective density factor NC*NV ~ B * T^3
  let B = 5.4e15; // standard factor for Si (cm^-3 K^-1.5)
  if (mat === 'Ge') B = 1.66e15;
  if (mat === 'GaAs') B = 2.1e14;

  const ni = B * Math.pow(T, 1.5) * Math.exp(-Eg / (2 * kB * T));
  return Math.max(0, ni);
}

/**
 * Calculates Thermal Voltage Vt = kT/q
 */
export function calculateThermalVoltage(T: number): number {
  if (T <= 0) return 0;
  return (CONSTANTS.kB * T) / CONSTANTS.q; // in Volts (e.g. ~0.0259V at 300K)
}

/**
 * Computes all live physical parameters for the current lab state
 */
export function computePhysicsData(params: SimulationParams): LivePhysicsData {
  const { material, temperature, biasVoltage, acceptorDoping, donorDoping } = params;
  const matProps = MATERIALS_MAP[material];

  const T = Math.max(0, temperature);
  const Vt = calculateThermalVoltage(T);
  const Eg = calculateBandGap(material, T);
  const ni = calculateIntrinsicDensity(material, T);

  // When T=0 (Absolute zero), everything freezes
  if (T === 0) {
    return {
      thermalVoltage: 0,
      bandGap: Eg,
      intrinsicDensity: 0,
      builtInPotential: matProps.barrierPotential,
      effectiveBarrier: matProps.barrierPotential,
      depletionWidth: 0.8,
      current: 0,
      currentMilliamps: 0,
      currentDisplayString: '0.00 mA (Frozen)',
      dynamicResistance: Infinity,
      electricFieldMax: 0,
      junctionCapacitance: 10,
      conductionState: 'Absolute Zero (Insulator)',
    };
  }

  // Built-in potential V0 = Vt * ln(NA * ND / ni^2)
  // Clamped realistically to 0.1V - 1.4V
  let V0 = matProps.barrierPotential;
  if (ni > 0 && acceptorDoping > 0 && donorDoping > 0) {
    const ratio = (acceptorDoping * donorDoping) / (ni * ni);
    if (ratio > 1) {
      const calcV0 = Vt * Math.log(ratio);
      V0 = Math.min(1.4, Math.max(0.1, calcV0));
    }
  }

  // Effective barrier height: V_effective = V0 - V_bias
  const effectiveBarrier = Math.max(0.01, V0 - biasVoltage);

  // Depletion Width W = sqrt( (2 * eps_s / q) * (V0 - V_bias) * (1/NA + 1/ND) )
  const eps_s = matProps.dielectricConstant * CONSTANTS.eps0; // in F/cm
  const Na = Math.max(1e14, acceptorDoping);
  const Nd = Math.max(1e14, donorDoping);
  const factor = (2 * eps_s / CONSTANTS.q) * (1 / Na + 1 / Nd);
  
  // W in cm converted to micrometers (um)
  const W_cm = Math.sqrt(factor * effectiveBarrier);
  const depletionWidthUm = Number((W_cm * 1e4).toFixed(3)); // cm -> um

  // Maximum internal electric field E_max = 2*(V0 - V)/W
  const E_max = W_cm > 0 ? (2 * effectiveBarrier) / W_cm : 0; // V/cm

  // Junction Capacitance Cj = eps_s * Area / W (Assuming Area = 1e-4 cm^2 = 100um x 100um)
  const area_cm2 = 1e-4;
  const Cj_pF = W_cm > 0 ? ((eps_s * area_cm2) / W_cm) * 1e12 : 0;

  // Current Calculation via Shockley Diode Equation + Series Resistance + Breakdown
  // Is (Reverse saturation current) ~ proportional to ni^2
  const Is_ref = material === 'Ge' ? 1e-6 : material === 'Si' ? 1e-12 : 1e-15; // in Amps
  const T_factor = Math.pow(T / 300, 3) * Math.exp((-Eg / CONSTANTS.kBeV) * (1 / T - 1 / 300));
  const Is = Math.max(1e-15, Is_ref * Math.max(1e-4, T_factor));

  const idealityFactor = material === 'Ge' ? 1.0 : 1.3;
  const V_br = matProps.breakdownVoltage; // breakdown voltage threshold (positive value)

  let I = 0;
  let state: LivePhysicsData['conductionState'] = 'Thermal Equilibrium';

  if (Math.abs(biasVoltage) < 0.01) {
    I = 0;
    state = 'Thermal Equilibrium';
  } else if (biasVoltage > 0) {
    // Forward bias
    // Series resistance Rs limit
    const Rs = 50; // Ohms (internal + circuit resistance)
    // Approximate diode voltage drop V_diode with Newton iteration or effective forward surge
    const exponent = biasVoltage / (idealityFactor * Vt);
    if (exponent > 40) {
      // Linear resistive conduction regime above knee
      const knee = V0 * 0.9;
      const vDrop = Math.max(0, biasVoltage - knee);
      I = vDrop / Rs;
    } else {
      const idealI = Is * (Math.exp(exponent) - 1);
      // Limit by series resistance: I = V / (Rs + V/idealI)
      I = idealI / (1 + (idealI * Rs) / Math.max(0.1, biasVoltage));
    }

    if (biasVoltage >= V0 * 0.85) {
      state = 'Forward Conduction (Knee Passed)';
    } else {
      state = 'Forward Sub-Threshold';
    }
  } else {
    // Reverse bias (biasVoltage < 0)
    const Vr = Math.abs(biasVoltage);
    if (Vr >= V_br) {
      // Avalanche Breakdown
      const overVolt = Vr - V_br;
      const avalancheGain = 1 + Math.pow(overVolt / 0.5, 3) * 500;
      I = -Math.min(0.2, Is * avalancheGain + (overVolt / 20)); // large reverse surge
      state = 'Avalanche Breakdown';
    } else {
      // Reverse saturation
      // Miller multiplication factor M = 1 / (1 - (Vr / V_br)^n)
      const ratio = Vr / V_br;
      const M = ratio < 0.99 ? 1 / (1 - Math.pow(ratio, 4)) : 50;
      I = -Is * (1 - Math.exp(biasVoltage / Vt)) * Math.min(100, M);
      state = 'Reverse Saturation Leakage';
    }
  }

  const currentMilliamps = I * 1000;
  let currentDisplayString = '';
  if (Math.abs(I) < 1e-9) {
    currentDisplayString = `${(I * 1e12).toFixed(2)} pA`;
  } else if (Math.abs(I) < 1e-6) {
    currentDisplayString = `${(I * 1e9).toFixed(2)} nA`;
  } else if (Math.abs(I) < 1e-3) {
    currentDisplayString = `${(I * 1e6).toFixed(2)} µA`;
  } else {
    currentDisplayString = `${(I * 1e3).toFixed(2)} mA`;
  }

  // Dynamic Resistance r_d = dV / dI
  let dynamicResistance = 1e6;
  if (biasVoltage > 0.1 && I > 1e-6) {
    dynamicResistance = Math.max(1, (idealityFactor * Vt) / I + 5);
  } else if (state === 'Avalanche Breakdown') {
    dynamicResistance = 10;
  }

  return {
    thermalVoltage: Number(Vt.toFixed(4)),
    bandGap: Eg,
    intrinsicDensity: ni,
    builtInPotential: Number(V0.toFixed(3)),
    effectiveBarrier: Number(effectiveBarrier.toFixed(3)),
    depletionWidth: depletionWidthUm,
    current: I,
    currentMilliamps,
    currentDisplayString,
    dynamicResistance: Number(dynamicResistance.toFixed(1)),
    electricFieldMax: Math.round(E_max),
    junctionCapacitance: Number(Cj_pF.toFixed(2)),
    conductionState: state,
  };
}

/**
 * Generates V-I characteristic curve data points for charting
 */
export function generateVICurvePoints(material: SemiconductorMaterial, temperature: number) {
  const points: { v: number; i_mA: number; isBreakdown: boolean }[] = [];
  const matProps = MATERIALS_MAP[material];
  const V_br = matProps.breakdownVoltage;

  // Step through -10V to +2.0V
  for (let v = -10.0; v <= 2.0; v += 0.05) {
    const vRounded = Number(v.toFixed(2));
    const sim = computePhysicsData({
      material,
      module: 'biasing',
      dopingType: 'intrinsic',
      temperature,
      biasVoltage: vRounded,
      acceptorDoping: 1e16,
      donorDoping: 1e16,
      simulationSpeed: 1,
      isPaused: false,
      showElectricField: true,
      showBandBending: true,
      showCarrierLabels: true,
      showCurrentFlow: true,
      diffusionStep: 100,
    });

    points.push({
      v: vRounded,
      i_mA: sim.currentMilliamps,
      isBreakdown: vRounded <= -V_br,
    });
  }

  return points;
}
