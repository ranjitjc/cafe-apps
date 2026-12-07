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

export function makeConfig(overrides: Partial<OrdersConfig> = {}): OrdersConfig {
  return { ...defaultConfig, ...overrides };
}
