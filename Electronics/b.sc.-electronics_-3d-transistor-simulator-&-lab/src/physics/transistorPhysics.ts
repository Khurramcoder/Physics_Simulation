import { CircuitState, TransistorCalculations, OperatingRegion, PresetScenario } from '../types';

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'active_amp',
    name: 'Class-A Linear Amplifier (Q-Point Centered)',
    description: 'Operating point set in the middle of active region (V_CE ≈ V_CC/2) for symmetric amplification without clipping.',
    category: 'Amplifier',
    settings: {
      V_BB: 2.0,
      V_CC: 12.0,
      R_B: 100000, // 100kΩ
      R_C: 1000,   // 1kΩ
      beta_dc: 150,
      material: 'Si',
      transistorType: 'NPN',
      acSignal: true,
      acAmplitude: 0.3,
    },
  },
  {
    id: 'saturation_switch',
    name: 'Digital Inverter / Switch ON (Saturation)',
    description: 'High base current drives V_CE down to ≈ 0.2V (V_CE(sat)). Transistor acts as a closed switch with maximum current.',
    category: 'Switching',
    settings: {
      V_BB: 4.5,
      V_CC: 10.0,
      R_B: 20000,  // 20kΩ (high base drive)
      R_C: 1200,   // 1.2kΩ
      beta_dc: 200,
      material: 'Si',
      transistorType: 'NPN',
      acSignal: false,
    },
  },
  {
    id: 'cutoff_switch',
    name: 'Switch OFF (Cutoff Region)',
    description: 'Base voltage V_BB < 0.7V (barrier potential). Base-Emitter junction reverse/unbiased. Transistor is completely OFF.',
    category: 'Switching',
    settings: {
      V_BB: 0.3,
      V_CC: 15.0,
      R_B: 100000,
      R_C: 2200,
      beta_dc: 100,
      material: 'Si',
      transistorType: 'NPN',
      acSignal: false,
    },
  },
  {
    id: 'edge_saturation',
    name: 'Edge of Saturation (EOS Threshold)',
    description: 'Crucial transition boundary where base current is just enough to begin saturation (I_B = I_C(sat) / β).',
    category: 'Special',
    settings: {
      V_BB: 1.5,
      V_CC: 10.0,
      R_B: 80000,
      R_C: 1000,
      beta_dc: 100,
      material: 'Si',
      transistorType: 'NPN',
      acSignal: false,
    },
  },
  {
    id: 'pnp_amplifier',
    name: 'PNP Transistor Active Mode',
    description: 'Hole transport through N-base with inverted voltage polarities (V_EB forward biased, V_CB reverse biased).',
    category: 'Normal',
    settings: {
      V_BB: 2.2,
      V_CC: 12.0,
      R_B: 120000,
      R_C: 1500,
      beta_dc: 120,
      material: 'Si',
      transistorType: 'PNP',
      acSignal: true,
      acAmplitude: 0.25,
    },
  },
  {
    id: 'germanium_demo',
    name: 'Germanium (Ge) Transistor Lab Demo',
    description: 'Lower barrier potential V_gamma = 0.3V compared to Silicon 0.7V. Higher leakage and lower knee voltage.',
    category: 'Special',
    settings: {
      V_BB: 1.2,
      V_CC: 9.0,
      R_B: 150000,
      R_C: 1800,
      beta_dc: 80,
      material: 'Ge',
      transistorType: 'NPN',
      acSignal: false,
    },
  },
];

export function calculateTransistorState(state: CircuitState, acOffset: number = 0): TransistorCalculations {
  const { V_BB: nominal_V_BB, V_CC, R_B, R_C, beta_dc, material, temperature } = state;
  const V_BB = Math.max(0, nominal_V_BB + (state.acSignal ? acOffset : 0));

  // Temperature effect: ~ -2mV/°C from 25°C
  const deltaT = temperature - 25;
  const tempVBEMod = deltaT * -0.002;
  const baseVgamma = material === 'Si' ? 0.7 : 0.3;
  const V_gamma = Math.max(0.1, baseVgamma + tempVBEMod);

  // Thermal voltage V_T = k*T / q
  const V_T = (8.617333e-5 * (273.15 + temperature)); // in Volts (~0.02586V at 25C)

  const V_CE_sat = material === 'Si' ? 0.2 : 0.1;
  const I_C_sat = Math.max(0, (V_CC - V_CE_sat) / R_C);
  const I_C_sat_mA = I_C_sat * 1000;
  const V_CE_cutoff = V_CC;

  let V_BE = 0;
  let I_B = 0;
  let I_C = 0;
  let V_CE = V_CC;
  let region: OperatingRegion = 'cutoff';

  if (V_BB <= V_gamma) {
    // Cutoff Region
    V_BE = V_BB;
    I_B = 1e-9; // leakage ~ 1nA
    I_C = 1e-8; // I_CEO leakage ~ 10nA
    V_CE = V_CC;
    region = 'cutoff';
  } else {
    // Forward biased Base-Emitter
    // Approximate dynamic V_BE with logarithmic current dependence
    const vDiff = V_BB - V_gamma;
    const estIB = vDiff / R_B;
    V_BE = V_gamma + 0.03 * Math.log10(1 + Math.max(0, estIB * 1e6));
    V_BE = Math.min(V_BE, V_gamma + 0.25);

    I_B = Math.max(0, (V_BB - V_BE) / R_B);

    const I_C_active_demand = beta_dc * I_B;

    if (I_C_active_demand >= I_C_sat) {
      // Saturation Region
      region = 'saturation';
      I_C = I_C_sat;
      // In saturation, V_CE drops to ~ 0.2V or less
      V_CE = Math.max(0.05, V_CE_sat - 0.05 * Math.min(1, (I_C_active_demand - I_C_sat) / I_C_sat));
    } else {
      // Active Region
      region = 'active';
      // Include Early effect: I_C = beta * I_B * (1 + V_CE / V_Early)
      const V_Early = 100;
      let calculated_V_CE = V_CC - I_C_active_demand * R_C;
      calculated_V_CE = Math.max(V_CE_sat, calculated_V_CE);
      
      const earlyFactor = 1 + (calculated_V_CE / V_Early);
      I_C = Math.min(I_C_sat, I_C_active_demand * earlyFactor);
      V_CE = Math.max(V_CE_sat, V_CC - I_C * R_C);
    }
  }

  const I_E = I_C + I_B;
  const I_B_uA = I_B * 1e6;
  const I_C_mA = I_C * 1000;
  const I_E_mA = I_E * 1000;

  const alpha_dc = I_E > 0 ? I_C / I_E : beta_dc / (1 + beta_dc);
  const V_CB = V_CE - V_BE;

  const forcedBeta = I_B > 0 ? I_C / I_B : 0;
  const powerDissipation_mW = (V_CE * I_C + V_BE * I_B) * 1000;
  const maxPower_mW = 500; // 500 mW standard rating
  const isOverheating = powerDissipation_mW > maxPower_mW;

  // Recombination and Sweep percentages
  const baseRecombinationPct = I_E > 0 ? Math.min(10, Math.max(0.5, (I_B / I_E) * 100)) : 100 / (1 + beta_dc);
  const collectorSweepPct = 100 - baseRecombinationPct;

  // Dynamic hybrid parameters (CE configuration)
  const h_fe = beta_dc;
  const h_ie = Math.round(((beta_dc + 1) * V_T) / Math.max(1e-6, I_E) + 25); // in Ohms
  const h_oe_uS = parseFloat(((I_C / 100) * 1e6).toFixed(2)); // in microSiemens
  const h_re = 2.5e-4; // dimensionless

  // Normalized depletion widths (for 3D rendering)
  // EB is forward biased when V_BE > 0: depletion narrows
  const normEB = Math.max(0.08, 0.45 * (1 - Math.min(0.85, V_BE / (V_gamma + 0.2))));
  // BC is reverse biased: depletion widens as V_CB grows
  const normBC = Math.min(0.95, 0.35 + 0.12 * Math.sqrt(Math.max(0, V_CB + 0.5)));

  return {
    V_gamma,
    V_BE,
    I_B,
    I_B_uA,
    I_C,
    I_C_mA,
    I_E,
    I_E_mA,
    alpha_dc,
    V_CE,
    V_CB,
    I_C_sat,
    I_C_sat_mA,
    V_CE_cutoff,
    region,
    forcedBeta,
    powerDissipation_mW,
    maxPower_mW,
    isOverheating,
    baseRecombinationPct,
    collectorSweepPct,
    h_fe,
    h_ie,
    h_oe_uS,
    h_re,
    depletion_EB: normEB,
    depletion_BC: normBC,
  };
}
