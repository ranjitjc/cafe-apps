/**
 * The passcode step's behavior (docs/ux/order-ahead-tablet/passcode.md section 2 and 3): what T0
 * shows when the app opens, what happens on each submit, the lockout countdown, and sign-out.
 * The view is `PasscodeStep` in the design system; this holds the state and the rules and talks to
 * the server through a `PasscodeApi`.
 *
 * Faces of T0:
 *  - `checking` (T0-2): no stored token, asking whether a passcode is needed;
 *  - `unreachable` (T0-3): the server can't be reached; asks again by itself;
 *  - `ready` (T0-1): a stored token, or the server needs no passcode: "Show orders" as before;
 *  - `step` (T0-4 to T0-14, T0-17): the passcode step.
 */
import { fill, normalizePasscode, reconnectDelay, tabletCopy } from '@levelbrew/orders';
import type { LockoutPresentation } from '@levelbrew/design-system';
import { PasscodeError, type PasscodeApi, type PasscodeOutcome } from './api.ts';
import type { TokenStore } from './tokens.ts';

export type Face = 'checking' | 'unreachable' | 'ready' | 'step';

export interface PasscodeState {
  face: Face;
  /** T0-5: a stored token stopped working (or the list was showing and the server now wants one). */
  signedOut: boolean;
  value: string;
  /** T0-8 */
  checking: boolean;
  /** T0-7, T0-9: red edge and aria-invalid. */
  invalid: boolean;
  /** Text for the alert slot (T0-7, T0-9, T0-13, T0-14); the lockout text is the step's own. */
  message: string | null;
  /** New for each result, so the same words twice are announced twice. */
  messageKey: number;
  /** Local-clock ms when the lockout ends (the server's time left, from when it was reported). */
  lockout: { endsAt: number; presentation: LockoutPresentation } | null;
  /** Local-clock ms, read at the start of a lockout and then once a second while it runs. */
  now: number;
  /** T0-12 */
  unlocked: boolean;
}

export interface PasscodeDeps {
  api: PasscodeApi;
  tokens: TokenStore;
  /** Right after a correct passcode (or "none needed"): start the connection and show the orders. */
  onSignedIn: () => void;
  /** Called synchronously from the submit tap (a user gesture): unlock sound. */
  onGesture: () => void;
  now?: () => number;
  random?: () => number;
}

/** The longest T0-2 waits for the server's answer before showing T0-3 (the API's own limit is 8 s). */
export const STATUS_DEADLINE_MS = 10_000;

const initial: PasscodeState = {
  face: 'ready',
  signedOut: false,
  value: '',
  checking: false,
  invalid: false,
  message: null,
  messageKey: 0,
  lockout: null,
  now: 0,
  unlocked: false,
};

export class PasscodeController {
  private state: PasscodeState;
  private readonly listeners = new Set<() => void>();
  private lockTimer: ReturnType<typeof setTimeout> | null = null;
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private attempt = 0;
  private disposed = false;
  /** Bumps on sign-out and dispose so answers to older questions are dropped. */
  private epoch = 0;
  private readonly now: () => number;
  private readonly random: () => number;

  constructor(private readonly deps: PasscodeDeps) {
    this.now = deps.now ?? Date.now;
    this.random = deps.random ?? Math.random;
    this.state = { ...initial, face: deps.tokens.get() ? 'ready' : 'checking' };
  }

  getState = () => this.state;
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  private set(patch: Partial<PasscodeState>) {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l();
  }

  dispose() {
    this.disposed = true;
    this.epoch++;
    this.stopLockTimers();
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }

  /* ------------------------------------------------------------------ opening (T0-2, T0-3) */

  /** The app opened. With a stored token T0-1 shows at once; without one, ask the server. */
  begin(): void {
    // React StrictMode (every `pnpm dev` page) mounts, cleans up, and mounts again with the same
    // controller: the cleanup's dispose() must not leave it dead, or the answer to the second
    // question is dropped and T0-2 never ends. Answers to the first question stay dropped (epoch).
    this.disposed = false;
    if (this.state.face === 'checking') void this.ask();
  }

  /** The browser says it is online again: ask now instead of waiting. */
  retryNow(): void {
    if (this.state.face !== 'unreachable') return;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    void this.ask();
  }

  private async ask() {
    const epoch = this.epoch;
    // T0-2 never waits forever: the API times out by itself, and this deadline covers an API that
    // never answers at all. Either way the tablet shows T0-3 and asks again.
    let giveUp: () => void = () => {};
    const deadline = new Promise<never>((_, reject) => {
      giveUp = () => reject(new PasscodeError('offline'));
    });
    const timer = setTimeout(() => giveUp(), STATUS_DEADLINE_MS);
    try {
      const s = await Promise.race([this.deps.api.status(), deadline]);
      clearTimeout(timer);
      if (this.disposed || epoch !== this.epoch) return;
      this.attempt = 0;
      if (!s.required) return this.set({ face: 'ready' });
      this.set({ face: 'step', signedOut: false });
      if (s.lockedForMs > 0) this.lock(s.lockedForMs, 'banner');
    } catch {
      clearTimeout(timer);
      if (this.disposed || epoch !== this.epoch) return;
      this.set({ face: 'unreachable' });
      this.retryTimer = setTimeout(
        () => {
          this.retryTimer = null;
          void this.ask();
        },
        reconnectDelay(this.attempt++, this.random) + 500,
      );
    }
  }

  /* ------------------------------------------------------------------ signed out (T0-5) */

  /**
   * The server refused this tablet's token. `showMessage`: the list had been showing, or a stored
   * token was rejected, so say so (T0-5); a tablet that never had a token just sees the step (T0-4).
   */
  signOut(showMessage: boolean): void {
    if (this.disposed) return;
    this.epoch++;
    this.deps.tokens.clear();
    this.stopLockTimers();
    this.set({
      ...initial,
      face: 'step',
      signedOut: showMessage,
      messageKey: this.state.messageKey + 1,
    });
    // T0-17: the cafe may be locked out as well. Ask; if the server can't be reached, the first
    // submit finds out.
    const epoch = this.epoch;
    void this.deps.api.status().then(
      (s) => {
        if (this.disposed || epoch !== this.epoch || this.state.lockout) return;
        if (s.required && s.lockedForMs > 0)
          this.lock(s.lockedForMs, showMessage ? 'static' : 'banner');
      },
      () => {},
    );
  }

  /* ------------------------------------------------------------------ the step */

  setValue = (value: string): void => {
    // Typing clears only the "You can try again now." line and aria-invalid; messages stay (3.1).
    this.set({ value, unlocked: false, invalid: false });
  };

  submit = async (): Promise<void> => {
    const s = this.state;
    if (s.checking || s.lockout || s.face !== 'step') return;
    this.set({ unlocked: false });
    const digits = normalizePasscode(s.value);
    if (digits === null) {
      // T0-7: nothing is sent, not a try, the entry stays.
      return this.say(tabletCopy['passcode.invalid'], { invalid: true });
    }
    // The tap is the gesture that lets the browser play sound later (T0-4 body, decision).
    this.deps.onGesture();
    this.set({ checking: true });
    const epoch = this.epoch;
    let outcome: PasscodeOutcome;
    try {
      outcome = await this.deps.api.check(digits);
    } catch (e) {
      if (this.disposed || epoch !== this.epoch) return;
      this.set({ checking: false });
      // T0-13 (no connection, or no reply) and T0-14 (the server failed): the entry is not at fault.
      // Only a lost connection or no reply is "offline"; anything else (an error the server sent,
      // or an unexpected throw in this app) is T0-14, so a bug here is not blamed on the Wi-Fi.
      const offline = e instanceof PasscodeError && e.kind === 'offline';
      // For a developer (Web Inspector on an iPad): why. Never the passcode or a token.
      console.warn(
        `[passcode] the check did not reach a verdict (${offline ? 'offline' : 'failed'}):`,
        e instanceof Error ? e.message : e,
      );
      return this.say(tabletCopy[offline ? 'passcode.offline' : 'passcode.failed'], {
        invalid: false,
      });
    }
    if (this.disposed || epoch !== this.epoch) return;
    this.set({ checking: false });
    switch (outcome.kind) {
      case 'accepted':
        this.deps.tokens.set(outcome.token);
        return this.signedIn();
      case 'not_required':
        return this.signedIn();
      case 'invalid':
        return this.say(tabletCopy['passcode.invalid'], { invalid: true });
      case 'wrong':
        // T0-9: the field is cleared, the one case where it is.
        return this.say(
          outcome.triesLeft <= 1
            ? tabletCopy['passcode.wrong_last']
            : fill(tabletCopy['passcode.wrong'], { n: outcome.triesLeft }),
          { invalid: true, value: '' },
        );
      case 'locked':
        // T0-10 (or T0-17 under T0-5): inline, the field is emptied, focus stays in the field.
        this.set({ value: '', invalid: false, message: null });
        return this.lock(outcome.lockedForMs, 'inline');
    }
  };

  private say(message: string, patch: { invalid: boolean; value?: string }) {
    this.set({ ...patch, message, messageKey: this.state.messageKey + 1 });
  }

  private signedIn() {
    this.stopLockTimers();
    this.set({ ...initial, face: 'ready', messageKey: this.state.messageKey + 1 });
    this.deps.onSignedIn();
  }

  /* ------------------------------------------------------------------ lockout (T0-10, T0-11, T0-17) */

  private stopLockTimers() {
    if (this.lockTimer) clearTimeout(this.lockTimer);
    if (this.tickTimer) clearInterval(this.tickTimer);
    this.lockTimer = this.tickTimer = null;
  }

  private lock(ms: number, presentation: LockoutPresentation) {
    this.stopLockTimers();
    const now = this.now();
    const endsAt = now + ms;
    this.set({
      lockout: { endsAt, presentation },
      now,
      message: null,
      invalid: false,
      unlocked: false,
      messageKey: this.state.messageKey + 1,
    });
    this.lockTimer = setTimeout(() => this.unlock(), ms);
    // The countdown line follows the time the server reported, once a second (never announced).
    this.tickTimer = setInterval(() => this.set({ now: this.now() }), 1000);
  }

  private unlock() {
    this.stopLockTimers();
    // T0-12: the lockout lines go, the field and button work, one polite line says so. Tries
    // start again from 5 (the server counts).
    this.set({ lockout: null, unlocked: true });
  }
}
