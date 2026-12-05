/**
 * The server clock. Every rule in the contract that depends on time (Undo window, choice
 * windows, Running late, Pickup overdue, start-by, ordering hours, the closing sweep, the
 * ordering pause) reads `now()` from here, never `Date.now()` directly.
 *
 * `now() = wall clock + dev offset`. The offset only exists with DEV_TOOLS=1 (the ?dev panel's
 * "move the clock forward"); it is stored in SQLite so a restart keeps the same server time.
 */
export interface Clock {
  /** Server time, including the dev offset. */
  now(): Date;
  /** The wall clock without the offset (used for reconnect refusals and housekeeping). */
  wall(): number;
  offsetMs(): number;
  setOffset(ms: number): void;
}

export function createClock(wall: () => number = Date.now, initialOffsetMs = 0): Clock {
  let offset = initialOffsetMs;
  return {
    now: () => new Date(wall() + offset),
    wall,
    offsetMs: () => offset,
    setOffset: (ms) => {
      offset = ms;
    },
  };
}
