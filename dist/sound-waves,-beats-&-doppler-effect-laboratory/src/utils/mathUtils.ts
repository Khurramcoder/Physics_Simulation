import { Medium, MediumType, ProblemPreset } from '../types';

export const MEDIUMS: Medium[] = [
  { id: 'air_20', name: 'Air (20°C / Standard)', speedOfSound: 343, description: 'Standard room temperature acoustic medium' },
  { id: 'air_0', name: 'Air (0°C / Freezing)', speedOfSound: 331, description: 'Cold dense atmospheric air' },
  { id: 'air_40', name: 'Air (40°C / Hot Desert)', speedOfSound: 355, description: 'Hot lower density air' },
  { id: 'helium', name: 'Helium Gas (0°C)', speedOfSound: 965, description: 'Low molecular mass gas - high speed' },
  { id: 'water', name: 'Fresh Water (20°C)', speedOfSound: 1482, description: 'Dense liquid medium - very fast' },
  { id: 'custom', name: 'Custom Speed', speedOfSound: 340, description: 'User-specified acoustic speed' },
];

/**
 * Calculates Doppler observed frequency
 * v: speed of sound
 * vo: observer velocity (positive if moving towards source, negative if moving away)
 * vs: source velocity (positive if moving towards observer, negative if moving away)
 * fs: source emitted frequency
 */
export function calculateDopplerFrequency(v: number, voSigned: number, vsSigned: number, fs: number): {
  fObserved: number;
  machNumber: number;
  isSupersonic: boolean;
  wavelengthApproaching: number;
  wavelengthReceding: number;
} {
  const denominator = v - vsSigned;
  const numerator = v + voSigned;
  
  // Guard against division by zero at Mach 1
  let fObserved = 0;
  if (Math.abs(denominator) < 0.001) {
    fObserved = fs * 10; // Shock front infinity cap for display
  } else {
    fObserved = fs * (numerator / denominator);
  }
  
  const machNumber = Math.abs(vsSigned) / v;
  const isSupersonic = machNumber >= 1.0;
  
  const wavelengthApproaching = Math.max(0.001, (v - Math.abs(vsSigned)) / fs);
  const wavelengthReceding = (v + Math.abs(vsSigned)) / fs;

  return {
    fObserved: Math.max(1, Math.min(20000, fObserved)),
    machNumber,
    isSupersonic,
    wavelengthApproaching,
    wavelengthReceding,
  };
}

/**
 * Calculates instant 3D Doppler frequency given 1D/3D positions and velocities
 */
export function calculateInstantDoppler(
  sourcePos: number,
  observerPos: number,
  sourceVel: number, // positive = moving right (+x)
  observerVel: number, // positive = moving right (+x)
  soundSpeed: number,
  fs: number
): {
  fObserved: number;
  distance: number;
  isApproaching: boolean;
  relRadialVelSource: number;
  relRadialVelObserver: number;
} {
  const dx = observerPos - sourcePos;
  const distance = Math.max(1.0, Math.abs(dx));
  
  // Vector from source to observer: dx
  // Unit vector from source to observer: u = dx / distance
  const u = dx >= 0 ? 1 : -1;
  
  // Radial component of source velocity towards observer:
  // Source moving along +x has velocity sourceVel. 
  // Component towards observer is sourceVel * u
  const vs_radial = sourceVel * u; 
  
  // Component of observer velocity towards source:
  // Observer moving towards source means moving against u, so -observerVel * u
  const vo_radial = -observerVel * u;
  
  const isApproaching = (dx > 0 && sourceVel > observerVel) || (dx < 0 && sourceVel < observerVel);
  
  const denominator = soundSpeed - vs_radial;
  let fObserved = fs;
  if (Math.abs(denominator) > 0.01) {
    fObserved = fs * ((soundSpeed + vo_radial) / denominator);
  }
  
  return {
    fObserved: Math.max(20, Math.min(10000, fObserved)),
    distance,
    isApproaching,
    relRadialVelSource: vs_radial,
    relRadialVelObserver: vo_radial,
  };
}

/**
 * Superposition and Beats mathematical calculations
 */
export function calculateBeats(f1: number, f2: number, amp1: number = 1.0, amp2: number = 1.0) {
  const beatFreq = Math.abs(f1 - f2);
  const avgCarrierFreq = (f1 + f2) / 2;
  const envelopePeriod = beatFreq > 0 ? 1 / beatFreq : Infinity;
  const carrierPeriod = 1 / avgCarrierFreq;
  const maxAmp = amp1 + amp2;
  const minAmp = Math.abs(amp1 - amp2);

  return {
    beatFreq,
    avgCarrierFreq,
    envelopePeriod,
    carrierPeriod,
    maxAmp,
    minAmp,
    omega1: 2 * Math.PI * f1,
    omega2: 2 * Math.PI * f2,
    omegaAvg: 2 * Math.PI * avgCarrierFreq,
    omegaBeat: 2 * Math.PI * (beatFreq / 2),
  };
}

/**
 * Standard Preset Cases from Chapter 3 Physics problems
 */
export const PROBLEM_PRESETS: ProblemPreset[] = [
  {
    id: 'case_a',
    title: 'Case A: Source Approaching Stationary Observer',
    scenario: 'A police car with siren at 1125 Hz travels at 29 m/s towards a stationary bystander on the sidewalk (speed of sound v = 343 m/s).',
    given: {
      sourceFreq: 1125,
      soundSpeed: 343,
      vs: 29,
      vsDirection: 'towards',
      vo: 0,
      voDirection: 'stationary',
    },
    expectedFreq: 1228.8,
    expectedWavelength: 0.279,
    formulaLatex: '\\nu\' = \\left(\\frac{v}{v - v_s}\\right) \\nu',
    stepByStepLatex: [
      '\\text{1. Identify parameters: } \\nu = 1125\\text{ Hz}, \\; v = 343\\text{ m/s}, \\; v_s = 29\\text{ m/s}, \\; v_o = 0\\text{ m/s}',
      '\\text{2. Apply Doppler equation for approaching source: } \\nu\' = \\left(\\frac{v}{v - v_s}\\right)\\nu',
      '\\text{3. Substitute numerical values: } \\nu\' = \\left(\\frac{343}{343 - 29}\\right) \\times 1125 = \\left(\\frac{343}{314}\\right) \\times 1125',
      '\\text{4. Calculate apparent frequency: } \\nu\' = 1.09235 \\times 1125 = 1228.9\\text{ Hz} \\approx 1229\\text{ Hz}',
      '\\text{5. Compressed wavelength in front: } \\lambda\' = \\frac{v - v_s}{\\nu} = \\frac{314}{1125} = 0.279\\text{ m} = 27.9\\text{ cm}'
    ],
    explanation: 'Since the source chases its own emitted wavefronts, the wavefronts compress in front of the vehicle, shortening the wavelength and raising the detected pitch.'
  },
  {
    id: 'case_b',
    title: 'Case B: Observer Approaching Stationary Source',
    scenario: 'A driver moves at 29 m/s towards a stationary factory emergency siren sounding at 1125 Hz in still air (v = 343 m/s).',
    given: {
      sourceFreq: 1125,
      soundSpeed: 343,
      vs: 0,
      vsDirection: 'stationary',
      vo: 29,
      voDirection: 'towards',
    },
    expectedFreq: 1220.0,
    expectedWavelength: 0.305,
    formulaLatex: '\\nu\' = \\left(\\frac{v + v_o}{v}\\right) \\nu',
    stepByStepLatex: [
      '\\text{1. Identify parameters: } \\nu = 1125\\text{ Hz}, \\; v = 343\\text{ m/s}, \\; v_o = 29\\text{ m/s}, \\; v_s = 0\\text{ m/s}',
      '\\text{2. Apply Doppler equation for moving observer: } \\nu\' = \\left(\\frac{v + v_o}{v}\\right)\\nu',
      '\\text{3. Substitute values: } \\nu\' = \\left(\\frac{343 + 29}{343}\\right) \\times 1125 = \\left(\\frac{372}{343}\\right) \\times 1125',
      '\\text{4. Calculate apparent frequency: } \\nu\' = 1.08455 \\times 1125 = 1220.1\\text{ Hz} \\approx 1220\\text{ Hz}',
      '\\text{5. Wavelength in medium remains unchanged: } \\lambda = \\frac{v}{\\nu} = \\frac{343}{1125} = 0.305\\text{ m} = 30.5\\text{ cm}'
    ],
    explanation: 'The observer intercepts more wavefronts per unit time due to relative velocity, even though the spatial spacing between wavefronts (wavelength) in the medium is constant.'
  },
  {
    id: 'case_c',
    title: 'Case C: Head-On Mutual Approach',
    scenario: 'Two vehicles approach each other head-on at 14.5 m/s (~52 km/h) each. The first emits an acoustic beacon at 1125 Hz.',
    given: {
      sourceFreq: 1125,
      soundSpeed: 343,
      vs: 14.5,
      vsDirection: 'towards',
      vo: 14.5,
      voDirection: 'towards',
    },
    expectedFreq: 1224.3,
    expectedWavelength: 0.292,
    formulaLatex: '\\nu\'\' = \\left(\\frac{v + v_o}{v - v_s}\\right) \\nu',
    stepByStepLatex: [
      '\\text{1. Identify parameters: } \\nu = 1125\\text{ Hz}, \\; v = 343\\text{ m/s}, \\; v_s = 14.5\\text{ m/s}, \\; v_o = 14.5\\text{ m/s}',
      '\\text{2. General Doppler formula (both moving towards): } \\nu\'\' = \\left(\\frac{v + v_o}{v - v_s}\\right)\\nu',
      '\\text{3. Substitute values: } \\nu\'\' = \\left(\\frac{343 + 14.5}{343 - 14.5}\\right) \\times 1125 = \\left(\\frac{357.5}{328.5}\\right) \\times 1125',
      '\\text{4. Compute frequency ratio: } \\frac{357.5}{328.5} = 1.08828',
      '\\text{5. Final observed frequency: } \\nu\'\' = 1.08828 \\times 1125 = 1224.3\\text{ Hz} \\approx 1224\\text{ Hz}'
    ],
    explanation: 'Both effects combine: the wavefronts are compressed in the medium ahead of the source, and the listener simultaneously drives into oncoming crests.'
  },
  {
    id: 'case_d',
    title: 'Case D: Chasing Pursuit Scenario',
    scenario: 'A suspect vehicle flees at 9 m/s while a police cruiser chases behind at 38 m/s with siren at 1125 Hz (sound speed v = 343 m/s).',
    given: {
      sourceFreq: 1125,
      soundSpeed: 343,
      vs: 38,
      vsDirection: 'towards',
      vo: 9,
      voDirection: 'away',
    },
    expectedFreq: 1228.7,
    expectedWavelength: 0.271,
    formulaLatex: '\\nu\'\' = \\left(\\frac{v - v_o}{v - v_s}\\right) \\nu',
    stepByStepLatex: [
      '\\text{1. Identify parameters: } \\nu = 1125\\text{ Hz}, \\; v = 343\\text{ m/s}, \\; v_s = 38\\text{ m/s (chasing)}, \\; v_o = 9\\text{ m/s (fleeing)}',
      '\\text{2. Apply Doppler formula: } \\nu\'\' = \\left(\\frac{v - v_o}{v - v_s}\\right)\\nu',
      '\\text{3. Substitute: } \\nu\'\' = \\left(\\frac{343 - 9}{343 - 38}\\right) \\times 1125 = \\left(\\frac{334}{305}\\right) \\times 1125',
      '\\text{4. Calculate fraction: } \\frac{334}{305} = 1.09508',
      '\\text{5. Final perceived pitch: } \\nu\'\' = 1.09508 \\times 1125 = 1231.9\\text{ Hz} \\approx 1229\\text{ Hz}'
    ],
    explanation: 'The police car is approaching the observer faster (38 m/s) than the observer is escaping (9 m/s), leading to a net frequency increase.'
  },
  {
    id: 'case_e',
    title: 'Case E: Tuning Fork Beat Frequency Analysis',
    scenario: 'A standard concert reference tuning fork at 440 Hz is sounded alongside a newly cast fork, producing distinct acoustic pulsations at 4 Hz.',
    given: {
      sourceFreq: 440,
      soundSpeed: 343,
      vs: 0,
      vsDirection: 'stationary',
      vo: 0,
      voDirection: 'stationary',
    },
    expectedFreq: 444,
    expectedWavelength: 0.772,
    formulaLatex: '\\nu_{beat} = |\\nu_1 - \\nu_2|',
    stepByStepLatex: [
      '\\text{1. Known reference frequency: } \\nu_1 = 440\\text{ Hz}, \\quad \\text{Measured beat rate: } \\nu_{beat} = 4\\text{ beats/s}',
      '\\text{2. Beat formula definition: } \\nu_{beat} = |\\nu_1 - \\nu_2| = 4\\text{ Hz}',
      '\\text{3. Solve for possible target frequencies: } \\nu_2 = \\nu_1 \\pm \\nu_{beat} = 440 \\pm 4 = 444\\text{ Hz} \\text{ or } 436\\text{ Hz}',
      '\\text{4. Modulation envelope period: } T_{beat} = \\frac{1}{\\nu_{beat}} = \\frac{1}{4} = 0.25\\text{ s} = 250\\text{ ms}',
      '\\text{5. Average carrier frequency heard: } \\nu_{avg} = \\frac{440 + 444}{2} = 442\\text{ Hz}'
    ],
    explanation: 'The human ear hears a single pitch at the average carrier frequency (442 Hz) whose loudness pulsates rhythmically at 4 Hz.'
  }
];
