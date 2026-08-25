// Procedural Web Audio API sound synthesizer for EMI laboratory

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private acOscillator: OscillatorNode | null = null;
  private acGain: GainNode | null = null;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.acGain) {
      this.acGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  public playSwitchToggle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  public playSparkDischarge() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    // White noise burst with resonance for high-voltage inductive kick spark
    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3500;
    filter.Q.value = 4.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
  }

  public playJumpingRingWhoosh() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(480, this.ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  public updateAcHum(frequencyHz: number, isRunning: boolean) {
    if (this.isMuted || !isRunning || frequencyHz <= 0) {
      if (this.acGain && this.ctx) {
        this.acGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      return;
    }

    this.initCtx();
    if (!this.ctx) return;

    if (!this.acOscillator) {
      this.acOscillator = this.ctx.createOscillator();
      this.acGain = this.ctx.createGain();
      this.acOscillator.type = 'sine';
      this.acGain.gain.setValueAtTime(0, this.ctx.currentTime);

      this.acOscillator.connect(this.acGain);
      this.acGain.connect(this.ctx.destination);
      this.acOscillator.start();
    }

    const targetFreq = Math.max(20, Math.min(600, frequencyHz));
    this.acOscillator.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.05);
    this.acGain?.gain.setTargetAtTime(0.04, this.ctx.currentTime, 0.05);
  }

  public stopAcHum() {
    if (this.acGain && this.ctx) {
      this.acGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }
}

export const sound = new SoundEngine();
