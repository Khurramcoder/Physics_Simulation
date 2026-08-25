export type SimulationMode = 'superposition' | 'doppler' | 'workbench';

export type MediumType = 'air_20' | 'air_0' | 'air_40' | 'water' | 'helium' | 'custom';

export interface Medium {
  id: MediumType;
  name: string;
  speedOfSound: number; // m/s
  description: string;
}

export interface SuperpositionState {
  f1: number; // Frequency 1 in Hz
  f2: number; // Frequency 2 in Hz
  amp1: number; // Amplitude 1 (0 to 1)
  amp2: number; // Amplitude 2 (0 to 1)
  phase1: number; // Phase 1 in radians
  phase2: number; // Phase 2 in radians
  isPlaying1: boolean;
  isPlaying2: boolean;
  isPlayingBoth: boolean;
}

export interface DopplerState {
  sourceFreq: number; // Hz (fs or nu)
  sourceVelocity: number; // m/s (vs)
  sourceDirection: 1 | -1; // 1: moving towards positive x, -1: moving towards negative x
  observerVelocity: number; // m/s (vo)
  observerDirection: 1 | -1;
  sourcePos: number; // current x position in meters (-100 to 100)
  observerPos: number; // current x position in meters
  soundSpeed: number; // m/s (v)
  isPlayingAudio: boolean;
  showWavefronts: boolean;
  showMachCone: boolean;
  showVectors: boolean;
  cameraView: 'perspective' | 'top' | 'follow_source' | 'follow_observer';
}

export interface ProblemPreset {
  id: string;
  title: string;
  scenario: string;
  given: {
    sourceFreq: number;
    soundSpeed: number;
    vs: number;
    vsDirection: 'towards' | 'away' | 'stationary';
    vo: number;
    voDirection: 'towards' | 'away' | 'stationary';
  };
  expectedFreq: number;
  expectedWavelength: number;
  formulaLatex: string;
  stepByStepLatex: string[];
  explanation: string;
}

export interface OscilloscopeConfig {
  showWave1: boolean;
  showWave2: boolean;
  showResultant: boolean;
  showEnvelope: boolean;
  timeWindow: number; // milliseconds (e.g. 20ms to 200ms)
  domain: 'time' | 'space';
  viewMode: 'waveform' | 'spectrum';
}
