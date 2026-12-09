/**
 * Order sounds (tablet flow §2.5 rules 3, 4, 6, 7, 8; T0, T1-8; DS patterns.md §12.1, 0.6.0).
 *
 * PLACEHOLDER until the rebrand (patterns.md §12.1): neutral tones generated with the Web Audio
 * API, no audio files and no dependency. The values below are the design system's, word for
 * word; replace them only when Design Systems changes §12.1.
 *
 *  - Sound A, "new order" (arrival and start-by, once per event): sine, two rising notes,
 *    660 Hz for 180 ms, a 20 ms gap, then 990 Hz for 280 ms; peak gain 0.4.
 *  - Sound B, "check this order" (a change to check, and the 60-second reminder): triangle,
 *    three falling notes, 880 / 660 / 440 Hz for 160 / 160 / 300 ms with 30 ms gaps; peak 0.3.
 *  - Each note: rise to the peak in 15 ms, then an exponential fall to silence by its end.
 *  - Never overlap: a sound asked for while another is playing (or queued) waits for it, then
 *    250 ms more (patterns.md: "If both sounds are due together, play B, then A 250 ms after B
 *    ends"; the alerts controller asks for B first). Several events of one kind in one update
 *    ask once (alerts.ts). Nothing is played for restored cues (alerts.ts, `syncCues`).
 *
 * Browsers block audio until a person taps, so the T0 "Show orders" tap calls `unlock()`; if
 * audio is still not running, T1 shows "Order sounds are off." with "Turn on sounds", which
 * calls `unlock()` again from that tap. While off, nothing plays (T1-8).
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

export interface SoundSpec {
  wave: OscillatorType;
  /** Peak gain. */
  peak: number;
  /** [frequency Hz, duration s], in order. */
  notes: readonly (readonly [number, number])[];
  /** Silence between notes, s. */
  gap: number;
}

/** patterns.md §12.1. `arrival` = Sound A, `change` = Sound B. */
export const SOUNDS: Record<SoundKind, SoundSpec> = {
  arrival: {
    wave: 'sine',
    peak: 0.4,
    notes: [
      [660, 0.18],
      [990, 0.28],
    ],
    gap: 0.02,
  },
  change: {
    wave: 'triangle',
    peak: 0.3,
    notes: [
      [880, 0.16],
      [660, 0.16],
      [440, 0.3],
    ],
    gap: 0.03,
  },
};

/** Rise to the peak (s). */
export const ATTACK_S = 0.015;
/** Wait after one sound ends before the next starts (s). */
export const BETWEEN_SOUNDS_S = 0.25;
/** Exponential ramps can't reach 0: this is silence (−80 dB). */
const SILENT = 0.0001;
/** Schedule slightly ahead of the audio clock so the first note's start isn't in the past. */
const LEAD_S = 0.02;

export function soundLength(kind: SoundKind): number {
  const { notes, gap } = SOUNDS[kind];
  return notes.reduce((t, [, d]) => t + d, 0) + gap * (notes.length - 1);
}

/** The parts of an AudioContext this uses (tests pass a fake). */
export type AudioContextLike = Pick<
  AudioContext,
  | 'state'
  | 'currentTime'
  | 'destination'
  | 'resume'
  | 'createOscillator'
  | 'createGain'
  | 'createBuffer'
  | 'createBufferSource'
  | 'addEventListener'
>;
type AudioContextCtor = new () => AudioContextLike;

export class WebAudioSoundPlayer implements SoundPlayer {
  private ctx: AudioContextLike | null = null;
  private state: SoundState = 'locked';
  private readonly listeners = new Set<() => void>();
  /** Audio-clock time when the last scheduled sound ends. */
  private busyUntil = 0;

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
    const now = ctx.currentTime + LEAD_S;
    // Never overlap: wait for whatever is playing or queued, then the gap between sounds.
    const start = this.busyUntil > now ? this.busyUntil + BETWEEN_SOUNDS_S : now;
    const { wave, peak, notes, gap } = SOUNDS[kind];
    let t = start;
    for (const [freq, dur] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(SILENT, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + ATTACK_S);
      gain.gain.exponentialRampToValueAtTime(SILENT, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur + gap;
    }
    this.busyUntil = start + soundLength(kind);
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
