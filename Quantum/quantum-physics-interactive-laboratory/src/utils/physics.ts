import { MetalWorkFunction, PhysicsConstant } from '../types';

// Fundamental Constants
export const CONSTANTS = {
  h: 6.62607015e-34,     // Planck's constant (J·s)
  hbar: 1.054571817e-34,  // Reduced Planck constant (J·s)
  c: 2.99792458e8,       // Speed of light (m/s)
  e: 1.602176634e-19,    // Elementary charge (C)
  me: 9.1093837015e-31,  // Electron mass (kg)
  kB: 1.380649e-23,      // Boltzmann constant (J/K)
  sigma: 5.670374419e-8, // Stefan-Boltzmann constant (W/(m²·K⁴))
  b_wien: 2.897771955e-3,// Wien's displacement constant (m·K)
  lambda_c: 2.42631023867e-12, // Compton wavelength of electron h/(me*c) in meters
};

export const PHYSICS_CONSTANTS_LIST: PhysicsConstant[] = [
  {
    symbol: 'h',
    name: "Planck's Constant",
    value: '6.626 × 10⁻³⁴',
    unit: 'J · s',
    latex: 'h = 6.626 \\times 10^{-34} \\text{ J}\\cdot\\text{s} = 4.136 \\times 10^{-15} \\text{ eV}\\cdot\\text{s}',
    description: 'Fundamental quantum constant relating photon energy to electromagnetic frequency: E = h\\nu',
  },
  {
    symbol: 'c',
    name: 'Speed of Light in Vacuum',
    value: '2.998 × 10⁸',
    unit: 'm / s',
    latex: 'c = 2.9979 \\times 10^8 \\text{ m/s}',
    description: 'Universal physical constant representing the maximum speed of information and electromagnetic waves',
  },
  {
    symbol: 'e',
    name: 'Elementary Charge',
    value: '1.602 × 10⁻¹⁹',
    unit: 'C',
    latex: 'e = 1.6022 \\times 10^{-19} \\text{ C}',
    description: 'The electric charge carried by a single proton or magnitude of charge on an electron',
  },
  {
    symbol: 'm_e',
    name: 'Electron Rest Mass',
    value: '9.109 × 10⁻³¹',
    unit: 'kg',
    latex: 'm_0 = 9.1094 \\times 10^{-31} \\text{ kg} = 0.5110 \\text{ MeV}/c^2',
    description: 'Rest mass of a stationary electron, critical in Compton scattering and photoelectric kinematics',
  },
  {
    symbol: 'k_B',
    name: 'Boltzmann Constant',
    value: '1.381 × 10⁻²³',
    unit: 'J / K',
    latex: 'k_B = 1.3806 \\times 10^{-23} \\text{ J/K}',
    description: 'Relates average relative thermal kinetic energy of particles in a gas with temperature',
  },
  {
    symbol: 'b',
    name: "Wien's Displacement Constant",
    value: '2.898 × 10⁻³',
    unit: 'm · K',
    latex: 'b = 2.8978 \\times 10^{-3} \\text{ m}\\cdot\\text{K}',
    description: 'Determines the wavelength at which blackbody spectral radiancy reaches peak intensity: \\lambda_{\\max} T = b',
  },
  {
    symbol: '\\lambda_c',
    name: 'Compton Wavelength (Electron)',
    value: '2.426 × 10⁻¹²',
    unit: 'm',
    latex: '\\lambda_c = \\frac{h}{m_0 c} = 2.4263 \\times 10^{-12} \\text{ m} = 0.02426 \\text{ \\AA}',
    description: 'Natural quantum mechanical scale for relativistic electron scattering: \\Delta\\lambda = \\lambda_c(1 - \\cos\\phi)',
  },
  {
    symbol: '\\sigma',
    name: 'Stefan-Boltzmann Constant',
    value: '5.670 × 10⁻⁸',
    unit: 'W / (m² · K⁴)',
    latex: '\\sigma = \\frac{2\\pi^5 k_B^4}{15 c^2 h^3} = 5.6704 \\times 10^{-8} \\text{ W}/(\\text{m}^2\\cdot\\text{K}^4)',
    description: 'Total power radiated per unit area of a black body across all frequencies: P/A = \\sigma T^4',
  },
];

export const METALS: MetalWorkFunction[] = [
  {
    id: 'cs',
    name: 'Cesium (Cs)',
    symbol: 'Cs',
    workFunctionEV: 2.14,
    thresholdFreqHz: (2.14 * CONSTANTS.e) / CONSTANTS.h,
    thresholdWavelengthNm: ((CONSTANTS.h * CONSTANTS.c) / (2.14 * CONSTANTS.e)) * 1e9,
    color: '#eab308',
  },
  {
    id: 'k',
    name: 'Potassium (K)',
    symbol: 'K',
    workFunctionEV: 2.30,
    thresholdFreqHz: (2.30 * CONSTANTS.e) / CONSTANTS.h,
    thresholdWavelengthNm: ((CONSTANTS.h * CONSTANTS.c) / (2.30 * CONSTANTS.e)) * 1e9,
    color: '#a855f7',
  },
  {
    id: 'na',
    name: 'Sodium (Na)',
    symbol: 'Na',
    workFunctionEV: 2.36,
    thresholdFreqHz: (2.36 * CONSTANTS.e) / CONSTANTS.h,
    thresholdWavelengthNm: ((CONSTANTS.h * CONSTANTS.c) / (2.36 * CONSTANTS.e)) * 1e9,
    color: '#f97316',
  },
  {
    id: 'zn',
    name: 'Zinc (Zn)',
    symbol: 'Zn',
    workFunctionEV: 4.31,
    thresholdFreqHz: (4.31 * CONSTANTS.e) / CONSTANTS.h,
    thresholdWavelengthNm: ((CONSTANTS.h * CONSTANTS.c) / (4.31 * CONSTANTS.e)) * 1e9,
    color: '#94a3b8',
  },
  {
    id: 'cu',
    name: 'Copper (Cu)',
    symbol: 'Cu',
    workFunctionEV: 4.70,
    thresholdFreqHz: (4.70 * CONSTANTS.e) / CONSTANTS.h,
    thresholdWavelengthNm: ((CONSTANTS.h * CONSTANTS.c) / (4.70 * CONSTANTS.e)) * 1e9,
    color: '#f59e0b',
  },
  {
    id: 'pt',
    name: 'Platinum (Pt)',
    symbol: 'Pt',
    workFunctionEV: 6.35,
    thresholdFreqHz: (6.35 * CONSTANTS.e) / CONSTANTS.h,
    thresholdWavelengthNm: ((CONSTANTS.h * CONSTANTS.c) / (6.35 * CONSTANTS.e)) * 1e9,
    color: '#cbd5e1',
  },
];

// --- Black Body Radiation Formulas ---
// Spectral Radiancy R(lambda) in W / (m^2 * m)
export function planckSpectralRadiancy(lambdaM: number, tempK: number): number {
  if (lambdaM <= 0 || tempK <= 0) return 0;
  const { h, c, kB } = CONSTANTS;
  const exponent = (h * c) / (lambdaM * kB * tempK);
  if (exponent > 700) return 0; // avoid overflow
  const numerator = 2 * Math.PI * h * Math.pow(c, 2);
  const denominator = Math.pow(lambdaM, 5) * (Math.exp(exponent) - 1);
  return numerator / denominator;
}

export function rayleighJeansSpectralRadiancy(lambdaM: number, tempK: number): number {
  if (lambdaM <= 0 || tempK <= 0) return 0;
  const { c, kB } = CONSTANTS;
  // R_RJ(lambda) = 2 * pi * c * k_B * T / lambda^4
  return (2 * Math.PI * c * kB * tempK) / Math.pow(lambdaM, 4);
}

export function wienSpectralRadiancy(lambdaM: number, tempK: number): number {
  if (lambdaM <= 0 || tempK <= 0) return 0;
  const { h, c, kB } = CONSTANTS;
  const c1 = 2 * Math.PI * h * Math.pow(c, 2);
  const c2 = (h * c) / kB;
  const exponent = c2 / (lambdaM * tempK);
  if (exponent > 700) return 0;
  return (c1 / Math.pow(lambdaM, 5)) * Math.exp(-exponent);
}

export function getWienPeakWavelengthNm(tempK: number): number {
  if (tempK <= 0) return 0;
  return (CONSTANTS.b_wien / tempK) * 1e9; // in nm
}

export function getStefanBoltzmannTotalPower(tempK: number): number {
  return CONSTANTS.sigma * Math.pow(tempK, 4); // W/m^2
}

// Convert temperature in Kelvin to approximate RGB glow color
export function kelvinToRGB(kelvin: number): { r: number; g: number; b: number; hex: string } {
  const temp = Math.max(1000, Math.min(40000, kelvin)) / 100;
  let r: number, g: number, b: number;

  // Red
  if (temp <= 66) {
    r = 255;
  } else {
    r = temp - 60;
    r = 329.698727446 * Math.pow(r, -0.1332047592);
    if (r < 0) r = 0;
    if (r > 255) r = 255;
  }

  // Green
  if (temp <= 66) {
    g = temp;
    g = 99.4708025861 * Math.log(g) - 161.1195681661;
    if (g < 0) g = 0;
    if (g > 255) g = 255;
  } else {
    g = temp - 60;
    g = 288.1221695283 * Math.pow(g, -0.0755148492);
    if (g < 0) g = 0;
    if (g > 255) g = 255;
  }

  // Blue
  if (temp >= 66) {
    b = 255;
  } else if (temp <= 19) {
    b = 0;
  } else {
    b = temp - 10;
    b = 138.5177312231 * Math.log(b) - 305.0447927307;
    if (b < 0) b = 0;
    if (b > 255) b = 255;
  }

  const red = Math.round(r);
  const green = Math.round(g);
  const blue = Math.round(b);
  const hex = `#${((1 << 24) + (red << 16) + (green << 8) + blue).toString(16).slice(1)}`;

  return { r: red, g: green, b: blue, hex };
}

// Convert light wavelength (nm) to representative RGB color
export function wavelengthToRGB(wavelengthNm: number): string {
  let r = 0, g = 0, b = 0;
  const wl = wavelengthNm;

  if (wl < 380) {
    // UV range - deep violet/indigo glow
    return '#8b5cf6';
  } else if (wl >= 380 && wl < 440) {
    r = -(wl - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (wl >= 440 && wl < 490) {
    r = 0;
    g = (wl - 440) / (490 - 440);
    b = 1;
  } else if (wl >= 490 && wl < 510) {
    r = 0;
    g = 1;
    b = -(wl - 510) / (510 - 490);
  } else if (wl >= 510 && wl < 580) {
    r = (wl - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (wl >= 580 && wl < 645) {
    r = 1;
    g = -(wl - 645) / (645 - 580);
    b = 0;
  } else if (wl >= 645 && wl <= 780) {
    r = 1;
    g = 0;
    b = 0;
  } else {
    // Infrared range - deep crimson/dark red
    return '#ef4444';
  }

  // Intensity factor falls off near spectrum edges
  let factor = 1.0;
  if (wl >= 380 && wl < 420) {
    factor = 0.3 + 0.7 * (wl - 380) / (420 - 380);
  } else if (wl >= 700 && wl <= 780) {
    factor = 0.3 + 0.7 * (780 - wl) / (780 - 700);
  }

  const red = Math.round(r * factor * 255);
  const green = Math.round(g * factor * 255);
  const blue = Math.round(b * factor * 255);

  return `rgb(${red}, ${green}, ${blue})`;
}

// --- Photoelectric Effect Formulas ---
export interface PhotoelectricResult {
  photonEnergyEV: number;
  photonEnergyJoules: number;
  workFunctionEV: number;
  thresholdFreqHz: number;
  thresholdWavelengthNm: number;
  isEmitted: boolean;
  maxKineticEnergyEV: number;
  maxKineticEnergyJoules: number;
  maxVelocityMPerS: number;
  stoppingPotentialV: number;
  currentUA: number; // in microamperes
}

export function calculatePhotoelectric(
  wavelengthNm: number,
  intensityPercent: number,
  appliedVoltageV: number,
  metal: MetalWorkFunction
): PhotoelectricResult {
  const { h, c, e, me } = CONSTANTS;
  const lambdaM = wavelengthNm * 1e-9;
  const freqHz = c / lambdaM;
  const photonEnergyJoules = h * freqHz;
  const photonEnergyEV = photonEnergyJoules / e;

  const workFunctionEV = metal.workFunctionEV;
  const thresholdFreqHz = (workFunctionEV * e) / h;
  const thresholdWavelengthNm = ((h * c) / (workFunctionEV * e)) * 1e9;

  const isEmitted = photonEnergyEV > workFunctionEV;
  const maxKineticEnergyEV = isEmitted ? Math.max(0, photonEnergyEV - workFunctionEV) : 0;
  const maxKineticEnergyJoules = maxKineticEnergyEV * e;
  
  // v_max = sqrt(2 * K_max / m_e)
  const maxVelocityMPerS = isEmitted ? Math.sqrt((2 * maxKineticEnergyJoules) / me) : 0;
  const stoppingPotentialV = maxKineticEnergyEV; // in Volts (e * V0 = K_max)

  // Current calculation model:
  // Saturation current scales linearly with light intensity
  // When V >= 0, current reaches saturation: I = I_sat
  // When -V_0 < V < 0, current decreases to 0 smoothly: I = I_sat * ((V + V_0) / V_0)^1.5
  // When V <= -V_0, current = 0
  let currentUA = 0;
  if (isEmitted) {
    const maxSatCurrentUA = (intensityPercent / 100) * 50; // max 50 microamps at 100%
    if (appliedVoltageV >= 0) {
      // Saturation region with slight positive slope due to field collection
      currentUA = maxSatCurrentUA * (1 + 0.05 * Math.min(appliedVoltageV, 5));
    } else if (appliedVoltageV > -stoppingPotentialV) {
      const ratio = (appliedVoltageV + stoppingPotentialV) / stoppingPotentialV;
      currentUA = maxSatCurrentUA * Math.pow(Math.max(0, ratio), 1.5);
    } else {
      currentUA = 0;
    }
  }

  return {
    photonEnergyEV,
    photonEnergyJoules,
    workFunctionEV,
    thresholdFreqHz,
    thresholdWavelengthNm,
    isEmitted,
    maxKineticEnergyEV,
    maxKineticEnergyJoules,
    maxVelocityMPerS,
    stoppingPotentialV,
    currentUA,
  };
}

// --- Compton Effect Formulas ---
export interface ComptonResult {
  incidentWavelengthAngstrom: number;
  incidentWavelengthM: number;
  incidentFreqHz: number;
  incidentEnergyKeV: number;
  incidentMomentumKgMS: number;
  scatteringAngleDeg: number;
  scatteringAngleRad: number;
  comptonShiftAngstrom: number;
  comptonShiftM: number;
  scatteredWavelengthAngstrom: number;
  scatteredWavelengthM: number;
  scatteredFreqHz: number;
  scatteredEnergyKeV: number;
  scatteredMomentumKgMS: number;
  electronRecoilAngleDeg: number;
  electronRecoilAngleRad: number;
  electronKineticEnergyKeV: number;
  electronKineticEnergyJoules: number;
  electronRecoilMomentumKgMS: number;
  electronVelocityFracC: number;
  fractionalEnergyLossPercent: number;
}

export function calculateComptonEffect(
  incidentWavelengthAngstrom: number,
  scatteringAngleDeg: number
): ComptonResult {
  const { h, c, me, lambda_c, e } = CONSTANTS;
  const lambda1_m = incidentWavelengthAngstrom * 1e-10;
  const phi_rad = (scatteringAngleDeg * Math.PI) / 180;

  // Compton shift: Delta lambda = lambda_c * (1 - cos(phi))
  const deltaLambda_m = lambda_c * (1 - Math.cos(phi_rad));
  const deltaLambda_angstrom = deltaLambda_m * 1e10;

  const lambda2_m = lambda1_m + deltaLambda_m;
  const lambda2_angstrom = lambda2_m * 1e10;

  // Frequencies
  const nu1 = c / lambda1_m;
  const nu2 = c / lambda2_m;

  // Photon Energies in Joules & keV
  const E1_J = h * nu1;
  const E1_keV = E1_J / (e * 1000);

  const E2_J = h * nu2;
  const E2_keV = E2_J / (e * 1000);

  // Photon Momenta
  const p1 = h / lambda1_m;
  const p2 = h / lambda2_m;

  // Electron kinetic energy: K_e = E1 - E2
  const Ke_J = Math.max(0, E1_J - E2_J);
  const Ke_keV = Ke_J / (e * 1000);

  // Recoil angle theta of electron:
  // tan(theta) = (sin(phi)) / ((lambda2 / lambda1) - cos(phi))
  // Or: tan(theta) = (h*nu2 * sin(phi)) / (h*nu1 - h*nu2 * cos(phi))
  let theta_rad = 0;
  if (scatteringAngleDeg > 0 && scatteringAngleDeg < 180) {
    const numerator = Math.sin(phi_rad);
    const denominator = (lambda2_m / lambda1_m) - Math.cos(phi_rad);
    theta_rad = Math.atan2(numerator, denominator);
  } else if (scatteringAngleDeg === 180) {
    theta_rad = 0; // Electron recoils directly forward along X-axis
  } else {
    theta_rad = Math.PI / 2;
  }
  const theta_deg = (theta_rad * 180) / Math.PI;

  // Relativistic electron velocity:
  // E_total = K_e + m0*c^2 = gamma * m0 * c^2
  // gamma = 1 + K_e / (m0 * c^2)
  const restEnergy_J = me * c * c;
  const gamma = 1 + Ke_J / restEnergy_J;
  // v/c = sqrt(1 - 1/gamma^2)
  const v_frac_c = gamma > 1 ? Math.sqrt(Math.max(0, 1 - 1 / (gamma * gamma))) : 0;

  // Electron momentum p_e:
  // (p_e * c)^2 = E_total^2 - (m0*c^2)^2 = (K_e + m0*c^2)^2 - (m0*c^2)^2
  const pe_c_squared = Math.pow(Ke_J + restEnergy_J, 2) - Math.pow(restEnergy_J, 2);
  const pe = pe_c_squared > 0 ? Math.sqrt(pe_c_squared) / c : 0;

  const fractionalEnergyLossPercent = E1_J > 0 ? ((E1_J - E2_J) / E1_J) * 100 : 0;

  return {
    incidentWavelengthAngstrom,
    incidentWavelengthM: lambda1_m,
    incidentFreqHz: nu1,
    incidentEnergyKeV: E1_keV,
    incidentMomentumKgMS: p1,
    scatteringAngleDeg,
    scatteringAngleRad: phi_rad,
    comptonShiftAngstrom: deltaLambda_angstrom,
    comptonShiftM: deltaLambda_m,
    scatteredWavelengthAngstrom: lambda2_angstrom,
    scatteredWavelengthM: lambda2_m,
    scatteredFreqHz: nu2,
    scatteredEnergyKeV: E2_keV,
    scatteredMomentumKgMS: p2,
    electronRecoilAngleDeg: theta_deg,
    electronRecoilAngleRad: theta_rad,
    electronKineticEnergyKeV: Ke_keV,
    electronKineticEnergyJoules: Ke_J,
    electronRecoilMomentumKgMS: pe,
    electronVelocityFracC: v_frac_c,
    fractionalEnergyLossPercent,
  };
}
