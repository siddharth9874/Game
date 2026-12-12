import { SportMechanicId } from './GameState';

/**
 * Rich procedural Web Audio API sound designer tuned to Jammie's playful, tactile arcade energy.
 * Uses a master DynamicsCompressorNode for punchy, warm, non-clipping audio:
 * - Playful Jammie jar-lid pop UI sounds & scroll ticks
 * - Layered 12-sport foley (bow twang + whistle, bat crack, bowling pin scatter, net swish, cup rattle)
 * - Funky major-9th celebration sparkle chords & playful cartoon boing misses
 * - Toggleable upbeat lo-fi Jammie groove beat (matching the equalizer button in jammie.ai's navbar!)
 */
export class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastScrollTickMs = 0;

  // Toggleable subtle Jammie background groove beat
  private groovePlaying = false;
  private grooveTimer: number | null = null;
  private grooveStep = 0;

  private ensureContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.92;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.masterGain ? { ctx: this.ctx, out: this.masterGain } : null;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopGrooveInternal();
    } else if (this.groovePlaying) {
      this.startGrooveInternal();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isGroovePlaying(): boolean {
    return this.groovePlaying && !this.muted;
  }

  public toggleGroove(): boolean {
    if (this.muted) {
      this.muted = false;
    }
    this.groovePlaying = !this.groovePlaying;
    if (this.groovePlaying) {
      this.playUiPop();
      this.startGrooveInternal();
    } else {
      this.stopGrooveInternal();
    }
    return this.groovePlaying;
  }

  private startGrooveInternal(): void {
    if (this.grooveTimer !== null) return;
    this.grooveStep = 0;
    // Playful 116 BPM funky arcade 16th-note groove
    const stepMs = (60 / 116 / 2) * 1000;
    this.grooveTimer = window.setInterval(() => {
      if (this.muted || !this.groovePlaying) return;
      this.triggerGrooveStep(this.grooveStep);
      this.grooveStep = (this.grooveStep + 1) % 16;
    }, stepMs);
  }

  private stopGrooveInternal(): void {
    if (this.grooveTimer !== null) {
      clearInterval(this.grooveTimer);
      this.grooveTimer = null;
    }
  }

  private triggerGrooveStep(step: number): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Warm punchy kick on 0, 4, 8, 12 + syncopated 14
    if (step === 0 || step === 4 || step === 8 || step === 12 || step === 14) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      g.gain.setValueAtTime(step === 14 ? 0.055 : 0.085, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    // Crisp hi-hat tick on offbeats
    if (step % 2 === 1) {
      this.playNoiseBurst(0.032, 7600, 0.022, 3.0);
    }

    // Funky bouncy marimba/synth bassline (F major / D minor pentatonic vibe)
    const bassNotes: Record<number, number> = {
      0: 146.83, // D3
      3: 174.61, // F3
      6: 196.0,  // G3
      8: 220.0,  // A3
      11: 196.0, // G3
      13: 174.61, // F3
    };
    if (bassNotes[step]) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassNotes[step], now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);
      g.gain.setValueAtTime(0.065, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(filter);
      filter.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    // Sparkly upbeat chord pluck on 2, 10
    if (step === 2 || step === 10) {
      const chord = step === 2 ? [587.33, 739.99, 880] : [523.25, 659.25, 783.99];
      chord.forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.018, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.18);
      });
    }
  }

  /**
   * Signature Jammie playful jar-lid "bloop-pop" sound for UI buttons & character customization!
   */
  public playUiPop(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Warm bubble pop pitch sweep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.065);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);

    // Subtle crisp glass-rim sparkle overtone
    const ping = ctx.createOscillator();
    const pGain = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(1480, now + 0.012);
    pGain.gain.setValueAtTime(0.04, now + 0.012);
    pGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    ping.connect(pGain);
    pGain.connect(out);
    ping.start(now + 0.012);
    ping.stop(now + 0.08);
  }

  /**
   * Subtle crisp pitch-rising scroll tick as the user scrolls down into the 3D path.
   */
  public playScrollTick(progress: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastScrollTickMs < 55) return;
    this.lastScrollTickMs = nowMs;

    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 320 + progress * 480;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.028);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /**
   * Warm marimba hover tick when aiming across targets A / B / C.
   */
  public playHoverTick(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.035);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Elastic tension-draw swell when holding down to charge a shot.
   */
  public playChargeStart(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.22);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  private playNoiseBurst(
    duration: number,
    filterFreq: number,
    volume: number,
    q = 1.2,
    filterEndFreq?: number,
  ): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const bufferSize = Math.max(64, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.42));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    if (filterEndFreq) {
      filter.frequency.exponentialRampToValueAtTime(filterEndFreq, now + duration);
    }
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    source.start(now);
  }

  public playSportLaunch(sport: SportMechanicId): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    switch (sport) {
      case 'archery': {
        // Authentic crisp bowstring snap + resonant twang + sleek arrow air-whistle!
        const twang = ctx.createOscillator();
        const tGain = ctx.createGain();
        twang.type = 'triangle';
        twang.frequency.setValueAtTime(340, now);
        twang.frequency.exponentialRampToValueAtTime(118, now + 0.16);
        tGain.gain.setValueAtTime(0.19, now);
        tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        twang.connect(tGain);
        tGain.connect(out);
        twang.start(now);
        twang.stop(now + 0.24);

        // High harmonic string overtone
        const overtone = ctx.createOscillator();
        const oGain = ctx.createGain();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(680, now);
        overtone.frequency.exponentialRampToValueAtTime(240, now + 0.11);
        oGain.gain.setValueAtTime(0.08, now);
        oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        overtone.connect(oGain);
        oGain.connect(out);
        overtone.start(now);
        overtone.stop(now + 0.13);

        // Air-slicing arrow whistle
        this.playNoiseBurst(0.26, 3200, 0.11, 3.2, 1100);
        break;
      }
      case 'javelin':
      case 'disc-throw': {
        this.playNoiseBurst(
          0.34,
          sport === 'javelin' ? 2100 : 1200,
          0.14,
          2.0,
          sport === 'javelin' ? 620 : 480,
        );
        const whoosh = ctx.createOscillator();
        const wGain = ctx.createGain();
        whoosh.type = 'sine';
        whoosh.frequency.setValueAtTime(sport === 'javelin' ? 520 : 380, now);
        whoosh.frequency.exponentialRampToValueAtTime(180, now + 0.25);
        wGain.gain.setValueAtTime(0.07, now);
        wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        whoosh.connect(wGain);
        wGain.connect(out);
        whoosh.start(now);
        whoosh.stop(now + 0.28);
        break;
      }
      case 'football':
      case 'basketball': {
        // Punchy leather thump + air release
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(sport === 'football' ? 190 : 250, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.17);
        this.playNoiseBurst(0.09, 950, 0.08, 1.2);
        break;
      }
      case 'cricket':
      case 'baseball':
      case 'golf': {
        // Sharp sweet-spot bat / willow / iron club crack + ring
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(sport === 'golf' ? 1420 : sport === 'baseball' ? 880 : 640, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.11);
        this.playNoiseBurst(0.11, 3100, 0.15, 1.5, 900);
        break;
      }
      case 'bowling': {
        // Heavy maple-lane bowling rumble + drop thud
        const thud = ctx.createOscillator();
        const tGain = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(110, now);
        thud.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        tGain.gain.setValueAtTime(0.2, now);
        tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        thud.connect(tGain);
        tGain.connect(out);
        thud.start(now);
        thud.stop(now + 0.17);
        this.playNoiseBurst(0.58, 260, 0.16, 0.9, 180);
        break;
      }
      case 'tennis':
      case 'table-tennis': {
        // Hollow ping-pong "tok" or tight tennis gut pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(sport === 'table-tennis' ? 1320 : 540, now);
        osc.frequency.exponentialRampToValueAtTime(sport === 'table-tennis' ? 820 : 195, now + 0.055);
        gain.gain.setValueAtTime(0.17, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.08);
        this.playNoiseBurst(0.05, sport === 'table-tennis' ? 2800 : 1400, 0.08, 2.2);
        break;
      }
      case 'final-championship': {
        // Heroic championship energy launch chord + whoosh
        [220, 330, 440].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.02);
          osc.frequency.exponentialRampToValueAtTime(f * 2.2, now + 0.3);
          gain.gain.setValueAtTime(0.09, now + idx * 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
          osc.connect(gain);
          gain.connect(out);
          osc.start(now + idx * 0.02);
          osc.stop(now + 0.36);
        });
        this.playNoiseBurst(0.32, 2200, 0.12, 1.3, 800);
        break;
      }
    }
  }

  public playImpact(sport: SportMechanicId): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    if (sport === 'archery') {
      // Deep crisp straw target "THWACK!"
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
      this.playNoiseBurst(0.08, 1950, 0.16, 1.4, 700);
    } else if (sport === 'bowling') {
      // Cascading multi-pin hardwood strike clatter!
      this.playNoiseBurst(0.28, 2100, 0.18, 1.1);
      setTimeout(() => this.playNoiseBurst(0.24, 2750, 0.14, 1.4), 50);
      setTimeout(() => this.playNoiseBurst(0.2, 1650, 0.11, 1.2), 115);
    } else if (sport === 'basketball') {
      // Crisp nylon swish!
      this.playNoiseBurst(0.26, 4200, 0.15, 2.2, 1800);
    } else if (sport === 'golf') {
      // Iconic double cup-rattle clink!
      [920, 740, 1080].forEach((freq, idx) => {
        const t = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.11);
      });
    } else {
      // Solid tactile impact thump + crisp pop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
      gain.gain.setValueAtTime(0.21, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.15);
      this.playNoiseBurst(0.07, 1600, 0.1, 1.5);
    }
  }

  /**
   * Joyful Jammie major-9th sparkle chime + celebratory pop!
   */
  public playCorrect(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Bright Cmaj9 ascending arcade sparkle
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.048;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      harmonic.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      harmonic.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.032, t);
      hGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

      osc.connect(gain);
      harmonic.connect(hGain);
      hGain.connect(gain);
      gain.connect(out);

      osc.start(t);
      harmonic.start(t);
      osc.stop(t + 0.45);
      harmonic.stop(t + 0.26);
    });
  }

  /**
   * 3-Tier Positive Result Chime:
   * - 'best' (100 pts): Full 5-note Cmaj9 sparkle chime
   * - 'mid'  (70 pts):  Upbeat 3-note major triad chime
   * - 'avg'  (40 pts):  Warm 2-note friendly pop chime
   */
  public playTierResult(quality: 'best' | 'mid' | 'avg'): void {
    if (quality === 'best') {
      this.playCorrect();
      return;
    }

    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const notes = quality === 'mid' ? [440.0, 554.37, 659.25] : [392.0, 523.25];
    const spacing = quality === 'mid' ? 0.055 : 0.068;

    notes.forEach((freq, idx) => {
      const t = now + idx * spacing;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(quality === 'mid' ? 0.1 : 0.085, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  /**
   * Playful cartoon "bonk-womp" downward slide (retained as utility).
   */
  public playIncorrect(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const pairs: Array<[number, number, number]> = [
      [330, 260, 0],
      [255, 165, 0.12],
    ];
    pairs.forEach(([startF, endF, delay]) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(endF, t + 0.18);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, t);

      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  /**
   * Kinetic Jammie path scroll rush: airy filtered breeze + ascending warm harmonic glide!
   */
  public playStageTransition(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Sweeping air whoosh
    this.playNoiseBurst(0.42, 480, 0.11, 1.4, 2400);

    // Warm ascending synth glide
    const chord = [293.66, 440.0];
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(f * 1.65, now + 0.32);
      gain.gain.setValueAtTime(0.065, now + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + idx * 0.03);
      osc.stop(now + 0.38);
    });
  }

  /**
   * Grand Championship celebratory Jammie victory fanfare!
   */
  public playChampionshipFanfare(): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const melody: Array<{ f: number; t: number; dur: number }> = [
      { f: 523.25, t: 0.0, dur: 0.18 },
      { f: 659.25, t: 0.1, dur: 0.18 },
      { f: 783.99, t: 0.2, dur: 0.18 },
      { f: 1046.5, t: 0.32, dur: 0.85 },
      { f: 1318.51, t: 0.38, dur: 0.85 },
      { f: 1567.98, t: 0.44, dur: 0.9 },
    ];
    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.11, now + n.t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.04);
    });
  }

  public dispose(): void {
    this.stopGrooveInternal();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
