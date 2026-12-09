/**
 * One timer for the whole server. It sleeps until the soonest moment anything changes by itself
 * (OrderService.nextWakeAt, on the server clock), runs every due rule, broadcasts, and sleeps
 * again. It also wakes at least every MAX_SLEEP_MS, so a wall-clock jump (laptop sleep) or a
 * restart never leaves a rule waiting, and is woken at once after any change or dev clock move.
 */
import type { Clock } from './clock.ts';
import type { Logger } from './logger.ts';
import type { Effects, OrderService } from './service.ts';

export const MAX_SLEEP_MS = 30_000;

export class Scheduler {
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    private service: OrderService,
    private clock: Clock,
    private apply: (effects: Effects) => void,
    private log: Logger,
  ) {}

  start(): void {
    this.running = true;
    this.run();
  }

  stop(): void {
    this.running = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /** Run everything due now, then re-arm. Safe to call any time (after requests, clock moves). */
  run(): void {
    if (!this.running) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    let changed = false;
    try {
      const effects = this.service.runDue();
      changed = effects.orders.length > 0 || !!effects.ordering;
      if (changed) this.apply(effects);
    } catch (e) {
      this.log.error('scheduler: run failed', e);
    }
    this.arm(changed);
  }

  private arm(changedLastRun: boolean): void {
    const next = this.service.nextWakeAt();
    const now = +this.clock.now();
    let delay = next === null ? MAX_SLEEP_MS : Math.min(MAX_SLEEP_MS, Math.max(0, next - now));
    // Something is due but the last run changed nothing: don't spin.
    if (delay === 0 && !changedLastRun) delay = 1000;
    this.timer = setTimeout(() => this.run(), delay);
    this.timer.unref();
  }
}
