export type ActiveModule = 'JOULE' | 'IDEAL_GAS' | 'HEAT_TRANSFER';

export type GasProcess = 'ISOTHERMAL' | 'ADIABATIC' | 'ISOCHORIC' | 'ISOBARIC' | 'CYCLIC' | 'FREE_EXPANSION';

export type HeatTransferMode = 'CONDUCTION' | 'CONVECTION' | 'RADIATION';

export interface JouleState {
  massKg: number; // Mass of each falling weight (e.g. 5 to 50 kg)
  heightM: number; // Drop height (e.g. 0.5 to 5 m)
  waterMassKg: number; // Mass of water in calorimeter (e.g. 0.2 to 2.0 kg)
  waterSpecificHeat: number; // 4186 J/(kg·K) or 1.0 cal/(g·°C)
  initialTempC: number; // e.g. 20.0 °C
  currentTempC: number;
  totalWorkJ: number; // W = 2 * m * g * h
  totalHeatCal: number; // Q = W / J
  isFalling: boolean;
  fallProgress: number; // 0 to 1
  paddleSpeed: number; // rad/s
  weightsGrounded: boolean;
  dropCount: number;
  vibrationAmp: number;
}

export interface IdealGasState {
  process: GasProcess;
  volumeL: number; // Liters (e.g. 5 to 30 L)
  pressureAtm: number; // atm (e.g. 0.5 to 5.0 atm)
  temperatureK: number; // K (e.g. 150 to 600 K)
  moles: number; // n = 1.0 mol
  gasType: 'monatomic' | 'diatomic';
  gamma: number; // 1.67 or 1.40
  heatAddedQ: number; // J
  workDoneW: number; // J
  deltaEint: number; // J
  pistonTargetV: number;
  isSimulating: boolean;
  isInsulated: boolean;
  heatSourceState: 'OFF' | 'HEATING' | 'COOLING';
  flameIntensity: number; // 0 to 1
  iceIntensity: number; // 0 to 1
  isBarrierRemoved: boolean; // For free expansion
  cycleStep: number; // 0: A->B, 1: B->C, 2: C->D, 3: D->A
  cyclePlaying: boolean;
  history: Array<{ v: number; p: number; t: number }>;
}

export interface HeatTransferState {
  mode: HeatTransferMode;
  // Conduction params
  material: 'COPPER' | 'ALUMINUM' | 'IRON' | 'GLASS' | 'WOOD';
  thermalConductivityK: number; // W/(m·K)
  areaM2: number; // m^2
  lengthM: number; // m
  tempHotC: number; // °C
  tempColdC: number; // °C
  conductionRateH: number; // H = K * A * (Th - Tc) / L in Watts
  
  // Convection params
  convectionDeltaT: number; // Temperature diff between bottom & top
  fluidViscosity: 'LOW' | 'MEDIUM' | 'HIGH';
  convectionSpeed: number;
  
  // Radiation params
  sourceTempK: number; // Source temperature (e.g. 300 K to 3000 K)
  ambientTempK: number; // Surroundings temp (e.g. 300 K)
  emissivity: number; // 0.1 to 1.0 (Stefan-Boltzmann)
  radiationPowerW: number; // P = eps * sigma * A * (T^4 - T0^4)
  peakWavelengthNm: number; // Wien's Law: lambda_max = b / T
}

export interface MaterialProperties {
  name: string;
  k: number; // Thermal conductivity W/(m·K)
  color: string;
  desc: string;
}

export const MATERIAL_DATA: Record<string, MaterialProperties> = {
  COPPER: { name: 'Copper (Cu)', k: 401, color: '#f97316', desc: 'Superior electrical and thermal conductor with rapid lattice transmission' },
  ALUMINUM: { name: 'Aluminum (Al)', k: 205, color: '#38bdf8', desc: 'Lightweight metal with high phonon conductivity' },
  IRON: { name: 'Iron (Fe)', k: 80, color: '#94a3b8', desc: 'Moderate metallic conduction with standard lattice resistance' },
  GLASS: { name: 'Pyrex Glass', k: 1.1, color: '#67e8f9', desc: 'Amorphous non-metal insulator with minimal electron transport' },
  WOOD: { name: 'Wood (Oak)', k: 0.15, color: '#eab308', desc: 'Fibrous natural thermal insulator' }
};

export const CONSTANTS = {
  g: 9.80665, // m/s^2
  JOULE_EQUIVALENT: 4.1868, // J / cal
  R_GAS: 8.314462, // J / (mol·K)
  R_GAS_ATM_L: 0.082057, // L·atm / (mol·K)
  STEFAN_BOLTZMANN: 5.670374e-8, // W / (m^2·K^4)
  WIEN_CONSTANT: 2.897771955e-3, // m·K
};
