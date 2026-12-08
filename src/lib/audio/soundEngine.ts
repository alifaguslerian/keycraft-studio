import type { PlateId, SwitchId } from '../data/catalog';

export interface PlayKeystrokeOptions {
  switchType: SwitchId;
  plateMaterial: PlateId;
  stabilized?: boolean;
  stabilizerBoost?: boolean;
  volume?: number;
  isMuted?: boolean;
  phase?: 'down' | 'up';
}

interface SwitchDspProfile {
  bodyStartHz: number;
  bodyEndHz: number;
  bodyDuration: number;
  bodyGain: number;
  filterType: BiquadFilterType;
  filterCutoffHz: number;
  filterQ: number;
  noiseDecay: number;
  noiseGain: number;
  clickTransient?: {
    freqHz: number;
    gain: number;
    delaySec: number;
  };
  overallGain: number;
}

const SWITCH_PROFILES: Record<SwitchId, SwitchDspProfile> = {
  'creamy-linear': {
    bodyStartHz: 215,
    bodyEndHz: 95,
    bodyDuration: 0.055,
    bodyGain: 0.42,
    filterType: 'lowpass',
    filterCutoffHz: 1450,
    filterQ: 1.4,
    noiseDecay: 0.038,
    noiseGain: 0.48,
    overallGain: 0.95
  },
  'deep-thock': {
    bodyStartHz: 145,
    bodyEndHz: 62,
    bodyDuration: 0.068,
    bodyGain: 0.58,
    filterType: 'lowpass',
    filterCutoffHz: 820,
    filterQ: 1.8,
    noiseDecay: 0.048,
    noiseGain: 0.42,
    overallGain: 1.05
  },
  'crisp-clicky': {
    bodyStartHz: 310,
    bodyEndHz: 150,
    bodyDuration: 0.036,
    bodyGain: 0.3,
    filterType: 'bandpass',
    filterCutoffHz: 4200,
    filterQ: 1.2,
    noiseDecay: 0.024,
    noiseGain: 0.52,
    clickTransient: {
      freqHz: 2800,
      gain: 0.38,
      delaySec: 0.004
    },
    overallGain: 0.92
  },
  'muted-silent': {
    bodyStartHz: 120,
    bodyEndHz: 75,
    bodyDuration: 0.03,
    bodyGain: 0.28,
    filterType: 'lowpass',
    filterCutoffHz: 520,
    filterQ: 0.9,
    noiseDecay: 0.018,
    noiseGain: 0.25,
    overallGain: 0.38
  }
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPeakDb = -60;
  private lastSignalTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(12, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.08, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.78, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.72;

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Pre-generate reusable white noise buffer (0.2s) to avoid per-keystroke allocation
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.2);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  isSignalActive(): boolean {
    return this.lastSignalTime > 0 && performance.now() - this.lastSignalTime < 1150;
  }

  getLivePeakDb(): number {
    if (!this.analyser) return -60;
    const now = performance.now();
    if (now - this.lastSignalTime > 900) {
      this.lastPeakDb = Math.max(-60, this.lastPeakDb - 1.5);
    }
    return Math.round(this.lastPeakDb);
  }

  playKeystroke(opts: PlayKeystrokeOptions): void {
    const {
      switchType,
      plateMaterial,
      stabilized = false,
      stabilizerBoost = true,
      volume = 0.78,
      isMuted = false,
      phase = 'down'
    } = opts;

    if (isMuted || volume <= 0.005) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.compressor || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const profile = SWITCH_PROFILES[switchType];

    this.masterGain.gain.setTargetAtTime(Math.min(1, Math.max(0, volume)), now, 0.008);

    // Organic variance: ±3.5% pitch jitter, ±6% gain jitter
    const pitchJitter = 1 + (Math.random() * 0.07 - 0.035);
    const gainJitter = 1 + (Math.random() * 0.12 - 0.06);

    // Stabilized keys (2u+) shift pitch lower
    const stabPitch = stabilized ? (stabilizerBoost ? 0.74 : 0.82) : 1.0;
    const phasePitch = phase === 'up' ? 1.35 : 1.0;
    const phaseGain = phase === 'up' ? 0.35 : 1.0;

    // Plate modifiers
    let cutoffMult = 1.0;
    let decayMult = 1.0;
    let lowWarmthBoostDb = 0;
    let brassPing = false;

    if (plateMaterial === 'brass') {
      brassPing = true;
      cutoffMult = 1.06;
    } else if (plateMaterial === 'polycarbonate') {
      cutoffMult = 0.85;
      lowWarmthBoostDb = 3.2;
    } else if (plateMaterial === 'aluminum') {
      cutoffMult = 1.1;
      decayMult = 0.88;
    }

    // Plate resonance filter bus
    const plateBus = ctx.createBiquadFilter();
    if (lowWarmthBoostDb > 0) {
      plateBus.type = 'lowshelf';
      plateBus.frequency.setValueAtTime(140, now);
      plateBus.gain.setValueAtTime(lowWarmthBoostDb, now);
    } else {
      plateBus.type = 'peaking';
      plateBus.frequency.setValueAtTime(plateMaterial === 'aluminum' ? 1850 : 900, now);
      plateBus.Q.setValueAtTime(1.1, now);
      plateBus.gain.setValueAtTime(plateMaterial === 'aluminum' ? 1.8 : 0.4, now);
    }

    const strokeGain = ctx.createGain();
    const finalGain = profile.overallGain * phaseGain * gainJitter;
    strokeGain.gain.setValueAtTime(finalGain, now);

    plateBus.connect(strokeGain);
    strokeGain.connect(this.compressor);

    // 1. Filtered Noise Burst (Keycap Impact)
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = profile.filterType;
    noiseFilter.frequency.setValueAtTime(
      Math.min(12000, profile.filterCutoffHz * cutoffMult * phasePitch * pitchJitter),
      now
    );
    noiseFilter.Q.setValueAtTime(profile.filterQ, now);

    const noiseEnv = ctx.createGain();
    const nDecay = Math.max(0.01, profile.noiseDecay * decayMult * (phase === 'up' ? 0.7 : 1));
    noiseEnv.gain.setValueAtTime(0.0001, now);
    noiseEnv.gain.linearRampToValueAtTime(profile.noiseGain, now + 0.0018);
    noiseEnv.gain.exponentialRampToValueAtTime(0.0001, now + nDecay);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseEnv);
    noiseEnv.connect(plateBus);

    noiseSource.start(now);
    noiseSource.stop(now + nDecay + 0.015);

    // 2. Pitched Body Oscillator (Switch Housing Thock)
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = switchType === 'deep-thock' ? 'triangle' : 'sine';
    const startHz = profile.bodyStartHz * stabPitch * phasePitch * pitchJitter;
    const endHz = Math.max(38, profile.bodyEndHz * stabPitch * phasePitch * pitchJitter);
    const bodyDur = profile.bodyDuration * decayMult * (stabilized && stabilizerBoost ? 1.2 : 1.0);

    bodyOsc.frequency.setValueAtTime(startHz, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(endHz, now + bodyDur);

    const bodyEnv = ctx.createGain();
    const boostMult = stabilized && stabilizerBoost && phase === 'down' ? 1.28 : 1.0;
    bodyEnv.gain.setValueAtTime(0.0001, now);
    bodyEnv.gain.linearRampToValueAtTime(profile.bodyGain * boostMult, now + 0.002);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, now + bodyDur);

    bodyOsc.connect(bodyEnv);
    bodyEnv.connect(plateBus);

    bodyOsc.start(now);
    bodyOsc.stop(now + bodyDur + 0.015);

    // 3. Clicky Switch Jacket Double Transient (downstroke only)
    if (profile.clickTransient && phase === 'down') {
      const clickOsc = ctx.createOscillator();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(profile.clickTransient.freqHz * pitchJitter, now);

      const clickFilter = ctx.createBiquadFilter();
      clickFilter.type = 'bandpass';
      clickFilter.frequency.setValueAtTime(profile.clickTransient.freqHz, now);
      clickFilter.Q.setValueAtTime(3.2, now);

      const clickEnv = ctx.createGain();
      const tClick = now + profile.clickTransient.delaySec;
      clickEnv.gain.setValueAtTime(0.0001, now);
      clickEnv.gain.setValueAtTime(profile.clickTransient.gain, tClick);
      clickEnv.gain.exponentialRampToValueAtTime(0.0001, tClick + 0.012);

      clickOsc.connect(clickFilter);
      clickFilter.connect(clickEnv);
      clickEnv.connect(plateBus);

      clickOsc.start(tClick);
      clickOsc.stop(tClick + 0.018);
    }

    // 4. Brass Plate Subtle Metallic Ping (downstroke only)
    if (brassPing && phase === 'down') {
      const pingOsc = ctx.createOscillator();
      pingOsc.type = 'sine';
      pingOsc.frequency.setValueAtTime(2100 * pitchJitter, now);

      const pingEnv = ctx.createGain();
      pingEnv.gain.setValueAtTime(0.0001, now);
      pingEnv.gain.linearRampToValueAtTime(0.065, now + 0.003);
      pingEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      pingOsc.connect(pingEnv);
      pingEnv.connect(strokeGain);

      pingOsc.start(now);
      pingOsc.stop(now + 0.07);
    }

    // Estimate peak dB for Acoustic HUD telemetry
    const estimatedDb = Math.round(
      Math.min(72, Math.max(28, 42 + finalGain * volume * 24 + (stabilized ? 4 : 0)))
    );
    this.lastPeakDb = estimatedDb;
    this.lastSignalTime = performance.now();
  }
}

export const soundEngine = new SoundEngine();
