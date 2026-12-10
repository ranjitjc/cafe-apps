/**
 * Product values from the contract. Values marked (proposal) are the recommended defaults of
 * the contract's open questions, which apply until answered; (placeholder) values wait for the
 * owner (assumptions A1, A2).
 */
export interface OpeningHours {
  /** "HH:MM" in the cafe's time zone. */
  open: string;
  /** "HH:MM" in the cafe's time zone. Closing sweep runs here (S4). */
  close: string;
}

export interface OrdersConfig {
  /** IANA time zone of the cafe (A8). */
  timeZone: string;
  /** Opening hours, every day (A1, placeholder). */
  openingHours: OpeningHours;
  /** Ordering ahead ends this long before closing (OQ 15, proposal). */
  orderingEndsBeforeCloseMs: number;
  /** Fixed preparation time (A2, placeholder 10 min). Also start-by = pickup - this. */
  prepMs: number;
  /** Extra per order already Received or Being made (A2, placeholder 2 min). */
  perOrderMs: number;
  /** Undo window after Start making and Mark ready (OQ 1, proposal). */
  undoWindowMs: number;
  /** Swap-or-refund choice window (OQ 5, proposal). */
  choiceWindowMs: number;
  /** Add 5 min step (OQ 12, proposal). */
  addTimeMs: number;
  /** Pickup grace period (OQ 13, proposal). */
  pickupGraceMs: number;
  /** Ordering pauses after the tablet has been offline this long (OQ 8, proposal). */
  pauseAfterOfflineMs: number;
  /** Scheduled pickup step (OQ 9, proposal). */
  pickupStepMinutes: number;
  /** Earliest scheduled pickup from now (OQ 9, proposal). */
  earliestPickupMs: number;
  /** Quantity per item, inclusive (§3). */
  minQuantity: number;
  maxQuantity: number;
  /** First name length (§3). */
  maxFirstNameLength: number;
}

const MIN = 60_000;

export const defaultConfig: OrdersConfig = {
  timeZone: 'America/New_York',
  openingHours: { open: '07:30', close: '17:00' },
  orderingEndsBeforeCloseMs: 30 * MIN,
  prepMs: 10 * MIN,
  perOrderMs: 2 * MIN,
  undoWindowMs: 10_000,
  choiceWindowMs: 5 * MIN,
  addTimeMs: 5 * MIN,
  pickupGraceMs: 15 * MIN,
  pauseAfterOfflineMs: 2 * MIN,
  pickupStepMinutes: 15,
  earliestPickupMs: 15 * MIN,
  minQuantity: 1,
  maxQuantity: 10,
  maxFirstNameLength: 20,
};

const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Minutes after midnight for an "HH:MM" string, or null when it isn't one. */
export function parseClockTime(value: string): number | null {
  if (!HH_MM.test(value)) return null;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

/**
 * Throws a plain-English Error for a setting the rules can't work with: a time zone `Intl` doesn't
 * know, opening or closing time that isn't "HH:MM" (24-hour, as written in .env), or a closing time
 * at or before opening. Called at start-up so a typo fails there, not at the first date calculation.
 */
export function validateOrdersConfig(config: OrdersConfig): OrdersConfig {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: config.timeZone });
  } catch {
    throw new Error(
      `CAFE_TIME_ZONE must be an IANA time zone such as America/New_York, got "${config.timeZone}"`,
    );
  }
  const open = parseClockTime(config.openingHours.open);
  const close = parseClockTime(config.openingHours.close);
  if (open === null)
    throw new Error(`CAFE_OPENS must be HH:MM (00:00 to 23:59), got "${config.openingHours.open}"`);
  if (close === null)
    throw new Error(
      `CAFE_CLOSES must be HH:MM (00:00 to 23:59), got "${config.openingHours.close}"`,
    );
  if (close <= open)
    throw new Error(
      `CAFE_CLOSES (${config.openingHours.close}) must be after CAFE_OPENS (${config.openingHours.open})`,
    );
  return config;
}

export function makeConfig(overrides: Partial<OrdersConfig> = {}): OrdersConfig {
  return validateOrdersConfig({ ...defaultConfig, ...overrides });
}
