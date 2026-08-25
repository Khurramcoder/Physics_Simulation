/**
 * High-performance Web Audio API Engine for Sound Physics Laboratory
 * Handles dual sine tone beats synthesis and real-time 3D Doppler pitch shifting
 */

export class SoundLaboratoryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  // Superposition Oscillators
  private osc1: OscillatorNode | null = null;
  private gain1: GainNode | null = null;
  private osc2: OscillatorNode | null = null;
  private gain2: GainNode | null = null;

  // Doppler Engine
  private dopplerOsc: OscillatorNode | null = null;
  private dopplerHarmonic1: OscillatorNode | null = null;
  private dopplerHarmonic2: OscillatorNode | null = null;
  private dopplerGain: GainNode | null = null;
  private dopplerPanner: StereoPannerNode | null = null;
  private isSirenMode: boolean = true;

  private isMuted: boolean = false;
  private masterVolume: number = 0.5;

  constructor() {
    // AudioContext will be initialized on first user gesture
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setMasterVolume(val: number) {
    this.masterVolume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.02);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.02);
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // ==========================================
  // SUPERPOSITION & BEAT SYNTHESIS
  // ==========================================

  public startBeats(f1: number, f2: number, amp1: number = 0.5, amp2: number = 0.5, play1: boolean = true, play2: boolean = true) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.stopBeats();

    const now = this.ctx.currentTime;

    // Osc 1
    if (play1) {
      this.osc1 = this.ctx.createOscillator();
      this.gain1 = this.ctx.createGain();
      this.osc1.type = 'sine';
      this.osc1.frequency.setValueAtTime(f1, now);
      this.gain1.gain.setValueAtTime(0, now);
      this.gain1.gain.linearRampToValueAtTime(amp1 * 0.4, now + 0.05);

      this.osc1.connect(this.gain1);
      this.gain1.connect(this.masterGain);
      this.osc1.start(now);
    }

    // Osc 2
    if (play2) {
      this.osc2 = this.ctx.createOscillator();
      this.gain2 = this.ctx.createGain();
      this.osc2.type = 'sine';
      this.osc2.frequency.setValueAtTime(f2, now);
      this.gain2.gain.setValueAtTime(0, now);
      this.gain2.gain.linearRampToValueAtTime(amp2 * 0.4, now + 0.05);

      this.osc2.connect(this.gain2);
      this.gain2.connect(this.masterGain);
      this.osc2.start(now);
    }
  }

  public updateBeatsFrequencies(f1: number, f2: number, amp1: number = 0.5, amp2: number = 0.5) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.osc1 && this.gain1) {
      this.osc1.frequency.setTargetAtTime(f1, now, 0.02);
      this.gain1.gain.setTargetAtTime(amp1 * 0.4, now, 0.02);
    }
    if (this.osc2 && this.gain2) {
      this.osc2.frequency.setTargetAtTime(f2, now, 0.02);
      this.gain2.gain.setTargetAtTime(amp2 * 0.4, now, 0.02);
    }
  }

  public stopBeats() {
    if (this.osc1) {
      try {
        this.osc1.stop();
        this.osc1.disconnect();
      } catch {}
      this.osc1 = null;
    }
    if (this.gain1) {
      this.gain1.disconnect();
      this.gain1 = null;
    }

    if (this.osc2) {
      try {
        this.osc2.stop();
        this.osc2.disconnect();
      } catch {}
      this.osc2 = null;
    }
    if (this.gain2) {
      this.gain2.disconnect();
      this.gain2 = null;
    }
  }

  // ==========================================
  // DOPPLER EFFECT SYNTHESIS
  // ==========================================

  public startDoppler(baseFreq: number = 1125, isSiren: boolean = true) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.stopDoppler();
    this.isSirenMode = isSiren;

    const now = this.ctx.currentTime;

    this.dopplerGain = this.ctx.createGain();
    this.dopplerGain.gain.setValueAtTime(0, now);
    this.dopplerGain.gain.linearRampToValueAtTime(0.35, now + 0.05);

    this.dopplerPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

    // Main fundamental
    this.dopplerOsc = this.ctx.createOscillator();
    this.dopplerOsc.type = isSiren ? 'triangle' : 'sine';
    this.dopplerOsc.frequency.setValueAtTime(baseFreq, now);

    if (isSiren) {
      // Add subtle harmonics for realistic siren tone
      this.dopplerHarmonic1 = this.ctx.createOscillator();
      this.dopplerHarmonic1.type = 'sine';
      this.dopplerHarmonic1.frequency.setValueAtTime(baseFreq * 2, now);

      const h1Gain = this.ctx.createGain();
      h1Gain.gain.setValueAtTime(0.2, now);
      this.dopplerHarmonic1.connect(h1Gain);
      h1Gain.connect(this.dopplerGain);
      this.dopplerHarmonic1.start(now);
    }

    this.dopplerOsc.connect(this.dopplerGain);

    if (this.dopplerPanner) {
      this.dopplerGain.connect(this.dopplerPanner);
      this.dopplerPanner.connect(this.masterGain);
    } else {
      this.dopplerGain.connect(this.masterGain);
    }

    this.dopplerOsc.start(now);
  }

  public updateDoppler(instantObservedFreq: number, distance: number = 10, panPos: number = 0) {
    if (!this.ctx || !this.dopplerOsc || !this.dopplerGain) return;

    const now = this.ctx.currentTime;
    const clampedFreq = Math.max(30, Math.min(12000, instantObservedFreq));

    // Smooth ramp to avoid audio clicks
    this.dopplerOsc.frequency.setTargetAtTime(clampedFreq, now, 0.015);

    if (this.dopplerHarmonic1) {
      this.dopplerHarmonic1.frequency.setTargetAtTime(clampedFreq * 2, now, 0.015);
    }

    // Distance attenuation: 1 / (1 + dist * 0.03)
    const distGain = Math.max(0.08, Math.min(1.0, 1.0 / (1.0 + Math.max(0, distance - 4) * 0.025)));
    this.dopplerGain.gain.setTargetAtTime(distGain * 0.35, now, 0.03);

    // Stereo panning (-1 to 1)
    if (this.dopplerPanner) {
      const clampedPan = Math.max(-1, Math.min(1, panPos));
      this.dopplerPanner.pan.setTargetAtTime(clampedPan, now, 0.03);
    }
  }

  public stopDoppler() {
    if (this.dopplerOsc) {
      try {
        this.dopplerOsc.stop();
        this.dopplerOsc.disconnect();
      } catch {}
      this.dopplerOsc = null;
    }
    if (this.dopplerHarmonic1) {
      try {
        this.dopplerHarmonic1.stop();
        this.dopplerHarmonic1.disconnect();
      } catch {}
      this.dopplerHarmonic1 = null;
    }
    if (this.dopplerGain) {
      this.dopplerGain.disconnect();
      this.dopplerGain = null;
    }
    if (this.dopplerPanner) {
      this.dopplerPanner.disconnect();
      this.dopplerPanner = null;
    }
  }

  public stopAll() {
    this.stopBeats();
    this.stopDoppler();
  }
}

export const audioEngine = new SoundLaboratoryAudioEngine();
