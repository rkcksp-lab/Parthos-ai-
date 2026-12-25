// Ambient Music Synthesizer Engine for Parthos Video Presentation Theater
// Generates procedural, adaptive background audio tuned to cinematic styles using Web Audio API

export type AmbientStyle = 'cinematic' | 'cyberpunk' | 'documentary' | 'deep_explainer';

export interface StylePresetMeta {
  id: AmbientStyle;
  label: string;
  badge: string;
  description: string;
  color: string;
  tempoBpm: number;
}

export const AMBIENT_STYLE_META: Record<AmbientStyle, StylePresetMeta> = {
  cinematic: {
    id: 'cinematic',
    label: 'Cinematic Orchestral',
    badge: 'IMAX Atmospheric',
    description: 'Deep cosmic chords, sweeping analog pads & majestic swells',
    color: 'from-blue-600 to-indigo-600',
    tempoBpm: 60,
  },
  cyberpunk: {
    id: 'cyberpunk',
    label: 'Cyberpunk Synthwave',
    badge: 'Neon Arp',
    description: 'Resonant 16th-note analog bass arpeggios & high-tech shimmer',
    color: 'from-cyan-500 to-fuchsia-600',
    tempoBpm: 124,
  },
  documentary: {
    id: 'documentary',
    label: 'Scientific Discovery',
    badge: 'Cosmos Ambient',
    description: 'Pristine marimba chimes, thoughtful harmony & warm acoustic drone',
    color: 'from-emerald-500 to-teal-600',
    tempoBpm: 72,
  },
  deep_explainer: {
    id: 'deep_explainer',
    label: 'Deep Focus Binaural',
    badge: 'Theta Focus',
    description: 'Harmonic sine chords, calming binaural tone & crystalline focus layer',
    color: 'from-amber-500 to-orange-600',
    tempoBpm: 54,
  },
};

export class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private currentStyle: AmbientStyle = 'cinematic';
  private targetVolume: number = 0.35; // default 35% background volume
  private isMuted: boolean = false;
  private isRunning: boolean = false;
  private isPaused: boolean = false;

  // Active audio elements for cleanup
  private activeNodes: (AudioNode | { stop?: () => void; disconnect: () => void })[] = [];
  private schedulerTimer: number | null = null;
  private lfoTimer: number | null = null;

  // Pattern step tracker
  private step: number = 0;

  constructor(defaultStyle: AmbientStyle = 'cinematic', initialVolume: number = 0.35) {
    this.currentStyle = defaultStyle;
    this.targetVolume = initialVolume;
  }

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return null;
      this.ctx = new AudioCtxClass();

      // Master output pipeline: duckGain -> masterGain -> destination
      this.duckGain = this.ctx.createGain();
      this.duckGain.gain.value = 1.0;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.targetVolume;

      this.duckGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch((e) => console.warn('Could not resume audio ctx:', e));
    }
    return this.ctx;
  }

  public start(style?: AmbientStyle, volume?: number) {
    if (style) this.currentStyle = style;
    if (volume !== undefined) this.targetVolume = Math.max(0, Math.min(1, volume));

    const ctx = this.initContext();
    if (!ctx) return;

    this.stopAudioGenerators();
    this.isRunning = true;
    this.isPaused = false;

    // Apply master volume with smooth ramp
    if (this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.targetVolume, now + 0.3);
    }

    // Launch style-specific musical architecture
    switch (this.currentStyle) {
      case 'cyberpunk':
        this.startCyberpunkEngine(ctx);
        break;
      case 'documentary':
        this.startDocumentaryEngine(ctx);
        break;
      case 'deep_explainer':
        this.startDeepExplainerEngine(ctx);
        break;
      case 'cinematic':
      default:
        this.startCinematicEngine(ctx);
        break;
    }
  }

  public setStyle(newStyle: AmbientStyle) {
    if (this.currentStyle === newStyle && this.isRunning) return;
    this.currentStyle = newStyle;
    if (this.isRunning && !this.isPaused) {
      this.start(newStyle, this.targetVolume);
    }
  }

  public setVolume(volume: number) {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.targetVolume, now + 0.1);
  }

  public getVolume(): number {
    return this.targetVolume;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    this.setVolume(this.targetVolume);
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    this.setVolume(this.targetVolume);
  }

  public pause() {
    this.isPaused = true;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.3);
    }
  }

  public resume() {
    this.isPaused = false;
    if (!this.isRunning) {
      this.start();
      return;
    }
    if (this.ctx && this.masterGain) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.targetVolume, now + 0.3);
    }
  }

  /**
   * Duck background ambient music slightly during live voice narration,
   * so Parthos voice synthesis is crisp and dominant.
   */
  public duckForNarration(isSpeaking: boolean) {
    if (!this.ctx || !this.duckGain) return;
    const now = this.ctx.currentTime;
    const target = isSpeaking ? 0.35 : 1.0; // 65% reduction during narration
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now);
    this.duckGain.gain.linearRampToValueAtTime(target, now + (isSpeaking ? 0.25 : 0.6));
  }

  public stop() {
    this.isRunning = false;
    this.isPaused = false;
    this.stopAudioGenerators();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0, now);
    }
  }

  private stopAudioGenerators() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.lfoTimer !== null) {
      window.clearInterval(this.lfoTimer);
      this.lfoTimer = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof node.stop === 'function') {
          node.stop();
        }
        node.disconnect();
      } catch {
        // Node already disconnected
      }
    }
    this.activeNodes = [];
    this.step = 0;
  }

  // ==========================================
  // STYLE 1: CINEMATIC ORCHESTRAL PAD & DRONE
  // ==========================================
  private startCinematicEngine(ctx: AudioContext) {
    if (!this.duckGain) return;

    // Filter for warm analog response
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);
    filter.Q.setValueAtTime(1.8, ctx.currentTime);
    filter.connect(this.duckGain);
    this.activeNodes.push(filter);

    // Chords: C minor -> Ab maj -> Eb maj -> Bb maj
    // Root frequencies: C2 (65.4), Eb2 (77.8), G2 (98.0), Bb2 (116.5), C3 (130.8), Eb3 (155.6), G3 (196.0)
    const chords = [
      [65.41, 98.00, 155.56, 196.00], // Cm
      [51.91, 103.83, 155.56, 207.65], // Ab
      [77.78, 116.54, 155.56, 233.08], // Eb
      [58.27, 87.31, 146.83, 233.08], // Bb
    ];

    // Sub Bass Drone (C1 = 32.7Hz)
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(32.7, ctx.currentTime);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.4, ctx.currentTime);
    subOsc.connect(subGain);
    subGain.connect(filter);
    subOsc.start();
    this.activeNodes.push(subOsc, subGain);

    // 4 harmonic pad voices with gentle chorusing/detuning
    const chordGains: GainNode[] = [];
    const chordOscs: OscillatorNode[] = [];

    chords[0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 6, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.25 : 0.15, ctx.currentTime);

      osc.connect(gain);
      gain.connect(filter);
      osc.start();

      chordOscs.push(osc);
      chordGains.push(gain);
      this.activeNodes.push(osc, gain);
    });

    // Slow chord progression modulator (changes chord every 8 seconds)
    let chordIdx = 0;
    this.schedulerTimer = window.setInterval(() => {
      if (!this.isRunning || this.isPaused) return;
      chordIdx = (chordIdx + 1) % chords.length;
      const targetChord = chords[chordIdx];
      const now = ctx.currentTime;

      chordOscs.forEach((osc, i) => {
        if (targetChord[i]) {
          osc.frequency.cancelScheduledValues(now);
          osc.frequency.setValueAtTime(osc.frequency.value, now);
          osc.frequency.exponentialRampToValueAtTime(targetChord[i], now + 2.5);
        }
      });

      // Filter breathing sweep
      filter.frequency.cancelScheduledValues(now);
      filter.frequency.setValueAtTime(filter.frequency.value, now);
      filter.frequency.linearRampToValueAtTime(750, now + 3.0);
      filter.frequency.linearRampToValueAtTime(420, now + 7.5);
    }, 8000);

    // Stereo shimmer pulse (sparkling celestial overtone)
    const shimmerOsc = ctx.createOscillator();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.04, ctx.currentTime);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(this.duckGain);
    shimmerOsc.start();
    this.activeNodes.push(shimmerOsc, shimmerGain);
  }

  // ==========================================
  // STYLE 2: CYBERPUNK SYNTHWAVE & ARPEGGIO
  // ==========================================
  private startCyberpunkEngine(ctx: AudioContext) {
    if (!this.duckGain) return;

    // Resonant ladder-style filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);
    filter.Q.setValueAtTime(4.2, ctx.currentTime);
    filter.connect(this.duckGain);
    this.activeNodes.push(filter);

    // Dark cyberpunk pad
    const padFrequencies = [73.42, 110.0, 146.83, 220.0]; // D2, A2, D3, A3
    padFrequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 8, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.09, ctx.currentTime);

      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      this.activeNodes.push(osc, gain);
    });

    // 16th-note Synth Arpeggio (D minor scale run)
    // D3, F3, A3, C4, D4, C4, A3, F3, D3, E3, G3, Bb3, A3, G3, E3, C3
    const arpNotes = [
      146.83, 174.61, 220.0, 261.63, 293.66, 261.63, 220.0, 174.61,
      146.83, 164.81, 196.0, 233.08, 220.0, 196.0, 164.81, 130.81
    ];
    const bpm = 120;
    const intervalMs = (60 / bpm / 4) * 1000; // 16th note ~125ms

    let step = 0;
    this.schedulerTimer = window.setInterval(() => {
      if (!this.isRunning || this.isPaused || this.isMuted) return;

      const freq = arpNotes[step % arpNotes.length];
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.08, now);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      const noteFilter = ctx.createBiquadFilter();
      noteFilter.type = 'lowpass';
      noteFilter.frequency.setValueAtTime(1400, now);
      noteFilter.frequency.exponentialRampToValueAtTime(350, now + 0.16);
      noteFilter.Q.setValueAtTime(3.0, now);

      osc.connect(noteGain);
      noteGain.connect(noteFilter);
      noteFilter.connect(this.duckGain!);

      osc.start(now);
      osc.stop(now + 0.2);

      // Sub punch on quarter notes
      if (step % 4 === 0) {
        const kickOsc = ctx.createOscillator();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(110, now);
        kickOsc.frequency.exponentialRampToValueAtTime(45, now + 0.15);

        const kickGain = ctx.createGain();
        kickGain.gain.setValueAtTime(0.22, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        kickOsc.connect(kickGain);
        kickGain.connect(this.duckGain!);
        kickOsc.start(now);
        kickOsc.stop(now + 0.2);
      }

      step = (step + 1) % arpNotes.length;
    }, intervalMs);
  }

  // ==========================================
  // STYLE 3: SCIENTIFIC DOCUMENTARY MARIMBA & DRONE
  // ==========================================
  private startDocumentaryEngine(ctx: AudioContext) {
    if (!this.duckGain) return;

    // Warm peaceful bed (F major 9th warmth)
    // F2 (87.3), C3 (130.8), A3 (220.0), E4 (329.6)
    const baseDroneFreqs = [87.31, 130.81, 174.61, 261.63];
    baseDroneFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, ctx.currentTime);

      osc.connect(gain);
      gain.connect(this.duckGain!);
      osc.start();
      this.activeNodes.push(osc, gain);
    });

    // Pristine Glass Marimba Notes (Scientific curious exploration)
    // Pentatonic F major / D minor notes: F4, G4, A4, C5, D5, E5, F5
    const bellNotes = [349.23, 392.00, 440.00, 523.25, 587.33, 659.25, 698.46];
    let noteIdx = 0;

    this.schedulerTimer = window.setInterval(() => {
      if (!this.isRunning || this.isPaused || this.isMuted) return;

      const now = ctx.currentTime;
      const pickFreq = bellNotes[(noteIdx * 3 + Math.floor(Math.random() * 2)) % bellNotes.length];

      // Fundamental crystal tone
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pickFreq, now);

      // Soft harmonic overtone
      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(pickFreq * 2.75, now);

      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.14, now);
      noteGain.gain.exponentialRampToValueAtTime(0.0005, now + 1.2);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.03, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(noteGain);
      overtone.connect(overtoneGain);
      noteGain.connect(this.duckGain!);
      overtoneGain.connect(this.duckGain!);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.3);
      overtone.stop(now + 0.7);

      noteIdx++;
    }, 900);
  }

  // ==========================================
  // STYLE 4: DEEP EXPLAINER BINAURAL FOCUS
  // ==========================================
  private startDeepExplainerEngine(ctx: AudioContext) {
    if (!this.duckGain) return;

    // Binaural Focus Carrier (110Hz left, 115Hz right -> 5Hz Theta wave for intense focus)
    const merger = ctx.createChannelMerger(2);

    const leftOsc = ctx.createOscillator();
    leftOsc.type = 'sine';
    leftOsc.frequency.setValueAtTime(110.0, ctx.currentTime);
    const leftGain = ctx.createGain();
    leftGain.gain.setValueAtTime(0.18, ctx.currentTime);
    leftOsc.connect(leftGain);
    leftGain.connect(merger, 0, 0); // Left channel

    const rightOsc = ctx.createOscillator();
    rightOsc.type = 'sine';
    rightOsc.frequency.setValueAtTime(115.0, ctx.currentTime); // 5Hz beat
    const rightGain = ctx.createGain();
    rightGain.gain.setValueAtTime(0.18, ctx.currentTime);
    rightOsc.connect(rightGain);
    rightGain.connect(merger, 0, 1); // Right channel

    merger.connect(this.duckGain);
    leftOsc.start();
    rightOsc.start();
    this.activeNodes.push(leftOsc, rightOsc, leftGain, rightGain, merger);

    // Warm Rhodes-like ambient sine chords (A minor 9th / C maj7)
    // A2 (110.0), E3 (164.8), C4 (261.6), G4 (392.0), B4 (493.8)
    const chordFrequencies = [
      [110.0, 164.81, 261.63, 392.00], // Am7
      [130.81, 164.81, 246.94, 329.63], // Cmaj7
      [98.00, 146.83, 220.00, 293.66],  // Gsus
    ];

    let chordIdx = 0;
    this.schedulerTimer = window.setInterval(() => {
      if (!this.isRunning || this.isPaused || this.isMuted) return;

      const now = ctx.currentTime;
      const currentChord = chordFrequencies[chordIdx % chordFrequencies.length];

      currentChord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.07, now + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);

        osc.connect(gain);
        gain.connect(this.duckGain!);

        osc.start(now);
        osc.stop(now + 5.6);
      });

      chordIdx++;
    }, 6000);
  }
}

// Export singleton instance for quick usage across presentations
export const ambientMusicEngine = new AmbientMusicEngine('cinematic', 0.35);
