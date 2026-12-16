/**
 * The barista passcode (docs/ux/order-ahead-tablet/passcode.md, docs/build/order-ahead.md §4 and §9).
 *
 * Who may act as the barista is decided here, not by the client. One cafe passcode (6 to 8
 * digits, `BARISTA_PASSCODE`) is checked on `passcode_check`; a correct one gets a long-lived
 * device token that the tablet keeps and sends in `hello`.
 *
 * Tokens need no table and survive a restart with the same passcode:
 *  - `secret` is 32 random bytes made once and kept in the database (`meta`). It never leaves the
 *    server and is not derived from the passcode, so a captured token or a copy of the database
 *    alone cannot be used to guess the passcode offline (6 to 8 digits would fall in seconds).
 *  - The signing key is HMAC-SHA256(secret, passcode). A token is `v1.<nonce>.<mac>` with
 *    mac = HMAC-SHA256(key, nonce). Change the passcode and every token fails verification at
 *    once; restart with the same passcode and every token still works. Tokens never expire.
 *  - The passcode itself is never stored: it is compared as an HMAC with the secret, in constant
 *    time. Tokens and passcodes are never logged.
 *
 * Lockout (per cafe): 5 wrong tries, then 1 minute in which every entry is refused without being
 * looked at, so a lockout is no oracle. After it ends there are 5 tries again. The count of wrong
 * tries also goes back to zero after 15 minutes with no wrong try, as well as after a lockout ends
 * or a correct passcode. Count and lockout are kept in memory (a restart clears them; restarting
 * needs access to the server anyway). Time comes from the injected `now` (the server's wall clock).
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  normalizePasscode,
  PASSCODE_LOCKOUT_MS,
  PASSCODE_MAX_LENGTH,
  PASSCODE_MAX_TRIES,
  PASSCODE_MIN_LENGTH,
} from '@levelbrew/orders';
import type { Logger } from './logger.ts';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

/** True for a HOST that only this computer can reach. */
export function isLoopbackHost(host: string): boolean {
  return LOOPBACK_HOSTS.has(host.trim().toLowerCase());
}

/**
 * Reads `BARISTA_PASSCODE`: null when unset or blank (the `.env.example` placeholder), else the
 * 6 to 8 digits. Throws the start-up error of passcode.md section 7, never with the passcode in it.
 */
export function parseBaristaPasscode(value: string | undefined): string | null {
  const v = value?.trim();
  if (!v) return null;
  if (!new RegExp(`^[0-9]{${PASSCODE_MIN_LENGTH},${PASSCODE_MAX_LENGTH}}$`).test(v))
    throw new Error(
      `BARISTA_PASSCODE must be ${PASSCODE_MIN_LENGTH} to ${PASSCODE_MAX_LENGTH} digits, numbers only. The server did not start.`,
    );
  return v;
}

/** Refuses to start on a network address without a passcode (passcode.md section 7). */
export function requirePasscodeForHost(host: string, passcode: string | null): void {
  if (passcode === null && !isLoopbackHost(host))
    throw new Error(
      'BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.',
    );
}

export type PasscodeOutcome =
  | { kind: 'accepted'; token: string }
  | { kind: 'wrong'; triesLeft: number }
  | { kind: 'locked'; lockedForMs: number }
  | { kind: 'invalid' }
  | { kind: 'not_required' };

export interface PasscodeGateOptions {
  /** null = no passcode (loopback only): everything is allowed, as before the passcode existed. */
  passcode: string | null;
  /** 32 random bytes kept in the database; see the file comment. */
  secret: Buffer;
  /** Wall clock in ms. */
  now: () => number;
  log: Logger;
  maxTries?: number;
  lockoutMs?: number;
  /** Quiet time after which the wrong-try count goes back to zero (default 15 minutes). */
  forgetAfterMs?: number;
}

const b64 = (b: Buffer) => b.toString('base64url');
const hmac = (key: Buffer | string, data: string) =>
  createHmac('sha256', key).update(data).digest();

function equal(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

export class PasscodeGate {
  private readonly passcode: string | null;
  private readonly secret: Buffer;
  private readonly now: () => number;
  private readonly log: Logger;
  private readonly maxTries: number;
  private readonly lockoutMs: number;
  private readonly forgetAfterMs: number;
  private lastWrongAt = 0;
  /** Digest of the passcode (compared, never the passcode itself). */
  private readonly passcodeDigest: Buffer | null;
  private readonly tokenKey: Buffer | null;
  private wrong = 0;
  private lockedUntil = 0;

  constructor(o: PasscodeGateOptions) {
    this.passcode = o.passcode;
    this.secret = o.secret;
    this.now = o.now;
    this.log = o.log;
    this.maxTries = o.maxTries ?? PASSCODE_MAX_TRIES;
    this.lockoutMs = o.lockoutMs ?? PASSCODE_LOCKOUT_MS;
    this.forgetAfterMs = o.forgetAfterMs ?? 15 * 60_000;
    this.passcodeDigest = o.passcode === null ? null : hmac(o.secret, `entry:${o.passcode}`);
    this.tokenKey = o.passcode === null ? null : hmac(o.secret, `key:${o.passcode}`);
  }

  /** A new secret for the database. */
  static newSecret(): Buffer {
    return randomBytes(32);
  }

  /** True when the barista role needs a device token. */
  get required(): boolean {
    return this.passcode !== null;
  }

  /** Milliseconds of lockout left (0 = not locked). Clears an ended lockout. */
  lockedForMs(): number {
    if (this.lockedUntil === 0) return 0;
    const left = this.lockedUntil - this.now();
    if (left > 0) return left;
    this.lockedUntil = 0;
    this.wrong = 0;
    return 0;
  }

  /** What `passcode_status` may tell anyone: needed or not, and the lockout time left. */
  status(): { required: boolean; lockedForMs: number } {
    return { required: this.required, lockedForMs: this.required ? this.lockedForMs() : 0 };
  }

  check(entry: string): PasscodeOutcome {
    if (this.passcodeDigest === null) return { kind: 'not_required' };
    const digits = normalizePasscode(entry);
    if (digits === null) return { kind: 'invalid' };
    const locked = this.lockedForMs();
    if (locked > 0) return { kind: 'locked', lockedForMs: locked };
    if (equal(hmac(this.secret, `entry:${digits}`), this.passcodeDigest)) {
      this.wrong = 0;
      this.log.info('barista passcode accepted; a device token was issued');
      return { kind: 'accepted', token: this.issueToken() };
    }
    // 15 minutes with no wrong try: start counting again.
    if (this.wrong > 0 && this.now() - this.lastWrongAt >= this.forgetAfterMs) this.wrong = 0;
    this.lastWrongAt = this.now();
    this.wrong++;
    if (this.wrong >= this.maxTries) {
      this.wrong = 0;
      this.lockedUntil = this.now() + this.lockoutMs;
      this.log.warn(
        `barista passcode: ${this.maxTries} wrong tries, locked for ${Math.round(this.lockoutMs / 1000)} s`,
      );
      return { kind: 'locked', lockedForMs: this.lockoutMs };
    }
    this.log.warn(`barista passcode: wrong try (${this.maxTries - this.wrong} left)`);
    return { kind: 'wrong', triesLeft: this.maxTries - this.wrong };
  }

  private issueToken(): string {
    const nonce = b64(randomBytes(16));
    return `v1.${nonce}.${b64(hmac(this.tokenKey!, `token:${nonce}`))}`;
  }

  /** True for a token issued for the current passcode by this server's secret. */
  verifyToken(token: string | undefined): boolean {
    if (this.tokenKey === null) return true;
    if (!token) return false;
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'v1' || !parts[1] || !parts[2]) return false;
    const given = Buffer.from(parts[2], 'base64url');
    return equal(given, hmac(this.tokenKey, `token:${parts[1]}`));
  }
}
