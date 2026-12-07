/**
 * Order sounds (tablet flow §2.5 rules 3, 4, 6; T0, T1-8).
 *
 * Two distinct sounds: one for arrival and start-by, one for changes to check (also the
 * 60-second reminder). Browsers block audio until a person taps, so the T0 "Show orders" tap
 * calls `unlock()`; if audio is still not running, T1 shows "Order sounds are off." with
 * "Turn on sounds", which calls `unlock()` again from that tap.
 *
 * TODO(design-gap #1): neither the flow nor the design system defines the sounds themselves
 * (§2.5: "sound and visuals are for Design"). These are PLACEHOLDER tones generated with the
 * Web Audio API (no audio files, no new dependency): arrival = two rising notes, change = three
 * falling notes. Replace `playPattern` inputs once UX or Design Systems specify the sounds.
 */

export type SoundKind = 'arrival' | 'change';
export type SoundState = 'locked' | 'on' | 'off';

export interface SoundPlayer {
  getState(): SoundState;
  subscribe(listener: () => void): () => void;
  /** Call from a user gesture (T0 tap, "Turn on sounds"). */
  unlock(): void;
  play(kind: SoundKind): void;
}

// Placeholder patterns: [frequency Hz, start s, duration s].
const PATTERNS: Record<SoundKind, [number, number, number][]> = {
  arrival: [
    [660, 0, 0.18],
    [990, 0.2, 0.28],
  ],
  change: [
    [880, 0, 0.16],
    [660, 0.19, 0.16],
    [440, 0.38, 0.3],
  ],
};

type AudioContextCtor = new () => AudioContext;

export class WebAudioSoundPlayer implements SoundPlayer {
  private ctx: AudioContext | null = null;
  private state: SoundState = 'locked';
  private readonly listeners = new Set<() => void>();

  constructor(private readonly Ctor: AudioContextCtor | undefined = audioContextCtor()) {}

  getState = () => this.state;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private setState(state: SoundState) {
    if (state === this.state) return;
    this.state = state;
    for (const l of this.listeners) l();
  }

  private refresh = () => {
    this.setState(this.ctx?.state === 'running' ? 'on' : 'off');
  };

  unlock(): void {
    if (!this.Ctor) {
      this.setState('off');
      return;
    }
    try {
      if (!this.ctx) {
        this.ctx = new this.Ctor();
        this.ctx.addEventListener('statechange', this.refresh);
      }
      // A silent blip inside the gesture is what lets some browsers (Safari) play later.
      const ctx = this.ctx;
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      void ctx.resume().then(this.refresh, this.refresh);
      this.refresh();
    } catch {
      this.setState('off');
    }
  }

  play(kind: SoundKind): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.refresh();
      return;
    }
    const t0 = ctx.currentTime + 0.02;
    for (const [freq, start, dur] of PATTERNS[kind]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + start);
      gain.gain.exponentialRampToValueAtTime(0.4, t0 + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + start);
      osc.stop(t0 + start + dur + 0.05);
    }
  }
}

function audioContextCtor(): AudioContextCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return w.AudioContext ?? w.webkitAudioContext;
}
