/**
 * Dreamy Romantic Music Engine (Web Audio API)
 * Inspired by emotional melodic electronic / piano ballads (Alan Walker mood):
 *   - Progression: D#m -> B -> F# -> C# at 86 BPM
 *   - Felt-piano / crystalline pluck lead melody
 *   - Shimmering 8th-note atmospheric arpeggio
 *   - Lush evolving warm chord pad
 *   - Soft deep bass following chord roots
 *   - Stereo-like feedback delay + algorithmic warm hall reverb
 */

interface ChordStep {
  root: number;
  pad: number[];
  arp: number[];
}

// Emotional F# major / D# minor frequencies (Alan Walker inspired progression)
const PROGRESSION: ChordStep[] = [
  {
    // D#m7
    root: 77.78, // D#2
    pad: [155.56, 233.08, 277.18, 311.13, 369.99], // D#3, A#3, C#4, D#4, F#4
    arp: [311.13, 369.99, 466.16, 622.25, 466.16, 369.99, 554.37, 466.16],
  },
  {
    // Bmaj7
    root: 61.74, // B1
    pad: [123.47, 185.0, 233.08, 246.94, 311.13], // B2, F#3, A#3, B3, D#4
    arp: [246.94, 311.13, 369.99, 493.88, 369.99, 311.13, 466.16, 369.99],
  },
  {
    // F# major
    root: 92.5, // F#2
    pad: [185.0, 233.08, 277.18, 369.99, 466.16], // F#3, A#3, C#4, F#4, A#4
    arp: [369.99, 466.16, 554.37, 739.99, 554.37, 466.16, 622.25, 554.37],
  },
  {
    // C# add9
    root: 69.3, // C#2
    pad: [138.59, 207.65, 277.18, 311.13, 415.3], // C#3, G#3, C#4, D#4, G#4
    arp: [277.18, 311.13, 415.3, 554.37, 415.3, 349.23, 466.16, 415.3],
  },
];

// Iconic haunting, tender melodic motif (note Hz or null for rest) per 8th-note step over 4 chords (32 steps)
const MELODY_PATTERN: (number | null)[] = [
  // Bar 1 (D#m)
  739.99, null, 739.99, null, 739.99, null, 932.33, null,
  // Bar 2 (B)
  622.25, null, 622.25, null, 622.25, null, 554.37, null,
  // Bar 3 (F#)
  466.16, null, 466.16, null, 554.37, null, 622.25, null,
  // Bar 4 (C#)
  554.37, null, null, null, 493.88, null, 466.16, null,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  private isPlaying: boolean = false;
  private isMuted: boolean = true;
  private isHapticsEnabled: boolean = true;
  private stepTimer: number | null = null;
  private currentStep: number = 0;
  private activePadOscs: OscillatorNode[] = [];
  private activePadGain: GainNode | null = null;

  private readonly bpm = 86;
  private get eighthNoteMs(): number {
    return (60 / this.bpm / 2) * 1000;
  }

  private createImpulseResponse(ctx: AudioContext, duration = 2.8, decay = 2.4): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const envelope = Math.pow(1 - i / length, decay);
        channel[i] = (Math.random() * 2 - 1) * envelope * 0.5;
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      const masterFilter = this.ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.setValueAtTime(4800, this.ctx.currentTime);

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.setValueAtTime(0.85, this.ctx.currentTime);

      // Dreamy dotted-8th delay echo
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime((60 / this.bpm) * 0.75, this.ctx.currentTime);

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(2200, this.ctx.currentTime);

      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.setValueAtTime(0.36, this.ctx.currentTime);

      const delayWet = this.ctx.createGain();
      delayWet.gain.setValueAtTime(0.3, this.ctx.currentTime);

      // Lush hall reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createImpulseResponse(this.ctx, 2.8, 2.5);

      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.setValueAtTime(0.42, this.ctx.currentTime);

      // Routing graph
      this.dryBus.connect(masterFilter);
      this.dryBus.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(delayWet);
      delayWet.connect(masterFilter);

      this.dryBus.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(masterFilter);

      masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (!muted) {
      this.startMusic();
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.linearRampToValueAtTime(0.55, now + 0.9);
      }
    } else if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
      this.stopMusicLoop();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setHaptics(enabled: boolean) {
    this.isHapticsEnabled = enabled;
  }

  public triggerHaptic(type: 'light' | 'medium' | 'success' = 'light') {
    if (!this.isHapticsEnabled || typeof window === 'undefined') return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        if (type === 'light') navigator.vibrate(8);
        else if (type === 'medium') navigator.vibrate(14);
        else navigator.vibrate([12, 40, 18]);
      }
    } catch {
      // ignore unsupported devices
    }
  }

  private playPadChord(freqs: number[], durationSec: number) {
    const ctx = this.ctx;
    const bus = this.dryBus;
    if (!ctx || !bus) return;

    this.stopPad();
    const now = ctx.currentTime;
    const padGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + durationSec * 0.45);
    filter.frequency.exponentialRampToValueAtTime(460, now + durationSec);

    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.048, now + 0.65);
    padGain.gain.setValueAtTime(0.048, now + Math.max(0.7, durationSec - 0.8));
    padGain.gain.linearRampToValueAtTime(0.0001, now + durationSec + 0.4);

    filter.connect(padGain);
    padGain.connect(bus);

    const oscs: OscillatorNode[] = [];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      // subtle chorus detune for lush Alan Walker pad width
      osc.detune.setValueAtTime((i - 2) * 5.5, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + durationSec + 0.5);
      oscs.push(osc);
    });

    this.activePadOscs = oscs;
    this.activePadGain = padGain;
  }

  private stopPad() {
    if (this.activePadGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.activePadGain.gain.cancelScheduledValues(now);
        this.activePadGain.gain.setValueAtTime(Math.max(this.activePadGain.gain.value, 0.0001), now);
        this.activePadGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // ignore
      }
    }
    this.activePadOscs.forEach((osc) => {
      try {
        osc.stop(this.ctx ? this.ctx.currentTime + 0.4 : 0);
      } catch {
        // already stopped
      }
    });
    this.activePadOscs = [];
    this.activePadGain = null;
  }

  private playBassNote(freq: number, durationSec: number) {
    const ctx = this.ctx;
    const bus = this.masterGain; // keep sub bass clean & dry
    if (!ctx || !bus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.08, now + durationSec * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc.stop(now + durationSec + 0.08);
  }

  private playArpPluck(freq: number) {
    const ctx = this.ctx;
    const bus = this.dryBus;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + 0.45);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  private playPianoLead(freq: number) {
    const ctx = this.ctx;
    const bus = this.dryBus;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;

    // Warm layered sine + soft overtone for felt piano / crystalline synth feel
    const fundamental = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.18, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 1.15);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    fundamental.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    fundamental.start(now);
    overtone.start(now);
    fundamental.stop(now + 1.5);
    overtone.stop(now + 1.5);
  }

  private playSoftHeartbeatPulse() {
    const ctx = this.ctx;
    const bus = this.masterGain;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  private tick() {
    if (!this.isPlaying || this.isMuted || !this.ctx) return;
    const step = this.currentStep % 32;
    const chordIdx = Math.floor(step / 8);
    const stepInBar = step % 8;
    const chord = PROGRESSION[chordIdx];
    const barDurationSec = (this.eighthNoteMs * 8) / 1000;

    // Trigger lush chord pad & sub-bass at each bar start
    if (stepInBar === 0) {
      this.playPadChord(chord.pad, barDurationSec);
      this.playBassNote(chord.root, barDurationSec * 0.96);
    }

    // Gentle electronic romantic pulse on beats 1 and 3 (steps 0 and 4)
    if (stepInBar === 0 || stepInBar === 4) {
      this.playSoftHeartbeatPulse();
    }

    // Shimmering 8th-note arpeggio
    const arpFreq = chord.arp[stepInBar];
    if (arpFreq) {
      this.playArpPluck(arpFreq);
    }

    // Emotional Alan-Walker-style melody lead
    const melodyFreq = MELODY_PATTERN[step];
    if (melodyFreq) {
      this.playPianoLead(melodyFreq);
    }

    this.currentStep = (this.currentStep + 1) % 32;
  }

  public startMusic() {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlaying = true;
    this.tick();
    this.stepTimer = window.setInterval(() => {
      this.tick();
    }, this.eighthNoteMs);
  }

  private stopMusicLoop() {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.stopPad();
  }

  public playChime(noteFrequency: number = 622.25) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFrequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(this.dryBus);
      osc.start(now);
      osc.stop(now + 0.7);
    } catch {
      // ignore
    }
  }

  public playRomanticBloom() {
    if (this.isMuted) return;
    const notes = [466.16, 554.37, 622.25, 739.99, 932.33]; // A#4, C#5, D#5, F#5, A#5
    notes.forEach((freq, i) => {
      window.setTimeout(() => this.playChime(freq), i * 95);
    });
  }
}

export const soundEngine = new SoundEngine();
