/**
 * Web Audio API procedural sound effects & gentle market ambience engine.
 * Never autoplays before user interaction. Respects mute and volume settings.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private volume: number = 0.65;
  private ambienceEnabled: boolean = false;
  private ambienceGain: GainNode | null = null;
  private ambienceNodes: AudioNode[] = [];
  private unlocked: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('jessica_farms_audio');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
        if (typeof parsed.volume === 'number') this.volume = parsed.volume;
        if (typeof parsed.ambienceEnabled === 'boolean') {
          this.ambienceEnabled = parsed.ambienceEnabled;
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private persist() {
    try {
      localStorage.setItem(
        'jessica_farms_audio',
        JSON.stringify({
          muted: this.muted,
          volume: this.volume,
          ambienceEnabled: this.ambienceEnabled,
        })
      );
    } catch {
      // ignore
    }
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.ambienceEnabled && !this.muted && this.ambienceNodes.length === 0) {
      this.startAmbienceInternal();
    }
  }

  public isMuted() {
    return this.muted;
  }

  public getVolume() {
    return this.volume;
  }

  public isAmbienceEnabled() {
    return this.ambienceEnabled;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.persist();
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        muted || !this.ambienceEnabled ? 0 : this.volume * 0.045,
        this.ctx.currentTime,
        0.15
      );
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.persist();
    if (this.ambienceGain && this.ctx && !this.muted && this.ambienceEnabled) {
      this.ambienceGain.gain.setTargetAtTime(this.volume * 0.045, this.ctx.currentTime, 0.1);
    }
  }

  public setAmbience(enabled: boolean) {
    this.ambienceEnabled = enabled;
    this.persist();
    if (!this.unlocked) return;
    if (enabled && !this.muted) {
      if (this.ambienceNodes.length === 0) {
        this.startAmbienceInternal();
      } else if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.setTargetAtTime(this.volume * 0.045, this.ctx.currentTime, 0.25);
      }
    } else if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    }
  }

  private startAmbienceInternal() {
    if (!this.ctx) return;
    try {
      // Soft filtered pink-ish murmur resembling distant outdoor market breeze & chatter
      const bufferSize = this.ctx.sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.5;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.8;

      const gain = this.ctx.createGain();
      gain.gain.value = this.muted ? 0 : this.volume * 0.045;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      this.ambienceGain = gain;
      this.ambienceNodes = [noise, filter, gain];
    } catch {
      // ignore audio init issues
    }
  }

  private ready(): AudioContext | null {
    if (this.muted || this.volume <= 0.001) return null;
    if (!this.unlocked) this.unlock();
    if (!this.ctx) return null;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainScale = 0.2,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playDiceRoll() {
    // Wooden cup rattle clicks
    const clicks = [0, 0.06, 0.13, 0.21, 0.30, 0.40, 0.51, 0.62];
    clicks.forEach((d, idx) => {
      const freq = 260 + ((idx * 97) % 240) + Math.random() * 80;
      this.playTone(freq, 0.045, 'triangle', 0.22 * (1 - idx * 0.07), d, freq * 0.65);
    });
  }

  public playTokenHop(stepIndex = 0) {
    const base = 390 + (stepIndex % 6) * 28;
    this.playTone(base, 0.085, 'sine', 0.18, 0, base * 1.32);
  }

  public playCashRegister() {
    // Classic bright "cha-ching!" bell
    this.playTone(987.77, 0.07, 'triangle', 0.2, 0); // B5
    this.playTone(1318.51, 0.28, 'sine', 0.26, 0.065); // E6
    this.playTone(2637.02, 0.22, 'sine', 0.11, 0.07); // E7 shimmer
  }

  public playCoins() {
    this.playTone(1480, 0.09, 'sine', 0.16, 0);
    this.playTone(1760, 0.12, 'sine', 0.16, 0.055);
    this.playTone(2093, 0.18, 'sine', 0.14, 0.11);
  }

  public playExpense() {
    // Polite descending wooden thud / receipt stamp
    this.playTone(310, 0.12, 'triangle', 0.22, 0, 195);
    this.playTone(185, 0.18, 'sine', 0.2, 0.1, 130);
  }

  public playCardFlip() {
    this.playTone(520, 0.06, 'triangle', 0.15, 0, 820);
    this.playTone(760, 0.08, 'sine', 0.12, 0.055, 610);
  }

  public playUpgrade() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.19, 'triangle', 0.2, i * 0.075);
    });
  }

  public playCustomerRush() {
    // Exciting bustling chatter chimes
    const notes = [587.33, 659.25, 783.99, 880, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.11, 'sine', 0.16, i * 0.055);
    });
  }

  public playSocialViral() {
    this.playTone(698.46, 0.09, 'sine', 0.18, 0);
    this.playTone(880, 0.09, 'sine', 0.18, 0.07);
    this.playTone(1174.66, 0.16, 'sine', 0.22, 0.14);
    this.playTone(1396.91, 0.26, 'triangle', 0.18, 0.22);
  }

  public playVictory() {
    const fanfare = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.13 },
      { f: 783.99, d: 0.14, t: 0.26 },
      { f: 1046.5, d: 0.32, t: 0.39 },
      { f: 783.99, d: 0.12, t: 0.65 },
      { f: 1046.5, d: 0.55, t: 0.78 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.f, n.d, 'triangle', 0.24, n.t);
      this.playTone(n.f * 1.5, n.d * 0.8, 'sine', 0.08, n.t);
    });
  }

  public playClick() {
    this.playTone(620, 0.04, 'sine', 0.1, 0, 480);
  }
}

export const soundEngine = new SoundEngine();
