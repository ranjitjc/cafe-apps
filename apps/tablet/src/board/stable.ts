/**
 * "Nothing moves under a finger" (tablet flow §2.3 rule 4, patterns.md §7, §14).
 *
 * The server's sort (`groupBoard` from @levelbrew/orders) decides where orders belong. While an
 * order is being touched, has a request in progress, or is in its Undo countdown, it keeps the
 * position it had in its group; new arrivals and re-sorts fill the other places. An order that
 * has just entered a group (Start making moved it to Being made) takes its sorted place there and
 * is then held. Re-sorts caused by "Add 5 min" wait until the tap completes (the order is held
 * while its request runs).
 */

export function stabilise(
  previous: readonly string[] | undefined,
  sorted: readonly string[],
  held: ReadonlySet<string>,
): string[] {
  if (!previous || !sorted.some((id) => held.has(id))) return [...sorted];
  const slots: (string | undefined)[] = new Array(sorted.length);
  const pinned = new Set<string>();
  for (const id of sorted) {
    if (!held.has(id)) continue;
    const was = previous.indexOf(id);
    if (was === -1) continue;
    let i = Math.min(was, sorted.length - 1);
    while (slots[i] !== undefined && i < sorted.length - 1) i++;
    while (slots[i] !== undefined && i > 0) i--;
    if (slots[i] === undefined) {
      slots[i] = id;
      pinned.add(id);
    }
  }
  const rest = sorted.filter((id) => !pinned.has(id));
  let r = 0;
  for (let i = 0; i < slots.length; i++) if (slots[i] === undefined) slots[i] = rest[r++];
  return slots as string[];
}

/** Orders held by a touch on their card (pointer down until shortly after it lifts). */
export class TouchHolds {
  private readonly held = new Set<string>();
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly listeners = new Set<() => void>();
  private version = 0;

  constructor(private readonly releaseDelayMs = 800) {}

  getVersion = () => this.version;
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  private changed() {
    this.version++;
    for (const l of this.listeners) l();
  }

  has(id: string) {
    return this.held.has(id);
  }

  hold(id: string) {
    const t = this.timers.get(id);
    if (t) clearTimeout(t);
    this.timers.delete(id);
    if (!this.held.has(id)) {
      this.held.add(id);
      this.changed();
    }
  }

  release(id: string) {
    if (!this.held.has(id) || this.timers.has(id)) return;
    this.timers.set(
      id,
      setTimeout(() => {
        this.timers.delete(id);
        this.held.delete(id);
        this.changed();
      }, this.releaseDelayMs),
    );
  }
}

/**
 * What the board drew last, per group, so held orders keep those places on the next render.
 * `arrange` is idempotent for the same inputs (safe under React's double render in dev).
 */
export class BoardMemory {
  private readonly previous = new Map<string, string[]>();

  arrange(group: string, sorted: readonly string[], held: ReadonlySet<string>): string[] {
    const next = stabilise(this.previous.get(group), sorted, held);
    this.previous.set(group, next);
    return next;
  }
}

/**
 * Each card's group and place on T1 as last drawn (tablet flow §2.15 focus rule 5: "from the
 * place the card had"). Kept for the session in the services, so "Close" from T2 can still place
 * focus after the order has left the board while T2 was open. Entries for orders that left stay
 * (that is what they are for); they are only overwritten when the order is drawn again.
 */
export class BoardPositions {
  private readonly at = new Map<string, { group: string; index: number }>();

  remember(groups: Readonly<Record<string, readonly { id: string }[]>>): void {
    for (const [group, orders] of Object.entries(groups))
      orders.forEach((o, index) => this.at.set(o.id, { group, index }));
  }

  get(orderId: string): { group: string; index: number } | undefined {
    return this.at.get(orderId);
  }
}
