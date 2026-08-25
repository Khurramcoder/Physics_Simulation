export type TransistorType = 'NPN' | 'PNP';
export type MaterialType = 'Si' | 'Ge';
export type ModuleTab = 'carrier_transport' | 'common_emitter' | 'load_line_qpoint' | 'theory_viva';
export type OperatingRegion = 'active' | 'saturation' | 'cutoff';
export type ViewMode3D = '3d_perspective' | 'top_down' | 'cross_section' | 'energy_band' | 'circuit_board';

export interface CircuitState {
  transistorType: TransistorType;
  material: MaterialType;
  V_BB: number; // Volts (0 to 5V)
  V_CC: number; // Volts (0 to 25V)
  R_B: number;  // Ohms (e.g. 10k to 500k)
  R_C: number;  // Ohms (e.g. 100 to 5000)
  beta_dc: number; // 50 to 400
  temperature: number; // Celsius (25 default)
  acSignal: boolean; // Enable AC input test
  acAmplitude: number; // Peak AC input voltage
  acFrequency: number; // Hz
}

export interface TransistorCalculations {
  V_gamma: number; // Cut-in voltage (0.7V for Si, 0.3V for Ge)
  V_BE: number; // Base-Emitter voltage
  I_B: number; // Base current in Amperes
  I_B_uA: number; // in microamperes
  I_C: number; // Collector current in Amperes
  I_C_mA: number; // in milliamperes
  I_E: number; // Emitter current in Amperes
  I_E_mA: number; // in milliamperes
  alpha_dc: number; // alpha = beta / (1 + beta)
  V_CE: number; // Collector-Emitter voltage
  V_CB: number; // Collector-Base voltage
  I_C_sat: number; // Saturation current V_CC / R_C
  I_C_sat_mA: number; // in mA
  V_CE_cutoff: number; // Cutoff voltage = V_CC
  region: OperatingRegion;
  forcedBeta: number; // In saturation: I_C(sat) / I_B
  powerDissipation_mW: number; // V_CE * I_C * 1000
  maxPower_mW: number; // 500mW max rating
  isOverheating: boolean;
  baseRecombinationPct: number; // ~2% to 5%
  collectorSweepPct: number; // ~95% to 98%
  // Dynamic hybrid parameters (CE)
  h_fe: number; // beta
  h_ie: number; // input impedance in Ohms (~ (beta+1)*26mV/I_E)
  h_oe_uS: number; // output admittance in microSiemens (~ I_C / V_Early)
  h_re: number; // reverse voltage ratio (~ 1e-4)
  // Dynamic depletion layer widths (normalized 0 to 1)
  depletion_EB: number; // Narrow under forward bias
  depletion_BC: number; // Wide under reverse bias
}

export interface PresetScenario {
  id: string;
  name: string;
  description: string;
  category: 'Normal' | 'Switching' | 'Amplifier' | 'Special';
  settings: Partial<CircuitState>;
}
