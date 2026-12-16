/**
 * What the order page says when an order changes (phone flow §5.4 announcements, §4.8 outcome
 * messages). Pure: given the order before and after and the server's events, return the
 * announcements (with their priority) and the outcome message to show, so the rules can be
 * tested on their own.
 *
 * The five §5.4 rules (ANNOUNCEMENT_RULES in @levelbrew/orders, flow 2026-12-07e) as applied here:
 *  1. Only changes: callers use these only while the order's screen is open; a first load or a
 *     reconnect with nothing changed announces nothing (snapshotEffects returns nothing).
 *  2. One announcement per change: a status change that starts Running late uses only
 *     a11y.running_late (statusChangeAnnouncementKey); the flag_started event is then skipped.
 *  3. A message that takes focus is read by focus and never sent to a live region: outcomes
 *     whose key has delivery `focus` (announcementDelivery) carry no announcement here. Since
 *     07e that includes swap.success (P6-14) and refund.item_success (P6-16) on every route.
 *     refund.window_ended (P6-17) is polite here; the session drops it and focuses the message
 *     instead when it closes a swap picker or swap mode.
 *  4. Priorities come from phoneAnnouncements (announcementPriority); only the plain "Urgent"
 *     keys reach the assertive region.
 *  5. a11y.cancelled after the focused system-cancellation message is polite and sent after
 *     focus has moved (cancelledAnnouncement(order, { followOn: true }), held by the session).
 */
import {
  announcementDelivery,
  announcementPriority,
  paymentStateLabel,
  phoneText,
  reasonLabel,
  statusChangeAnnouncementKey,
  statusLabel,
  type AnnouncementPriority,
  type OrderView,
  type PhoneCopyKey,
} from '@levelbrew/orders';
import type { DomainEventLike } from '../sync/SyncClient.ts';

export interface Announcement {
  /** The copy key announced (phone flow §5.4.1 / §5.4.2). */
  key: PhoneCopyKey;
  text: string;
  priority: AnnouncementPriority;
}

export type Outcome =
  | { kind: 'swap_success'; newItem: string }
  | { kind: 'refund_success'; amount: number; item: string }
  | { kind: 'window_ended'; amount: number; item: string; itemId: string }
  | { kind: 'already_refunded'; item: string }
  | { kind: 'too_late' }
  | { kind: 'system_cancelled' }
  | { kind: 'cancelled_while_offline'; n: number; reasonLabel: string }
  /** P6-27, P6-28 (c): `action.not_applied`. */
  | { kind: 'not_applied' }
  /** P6-28 (b): `action.failed`. */
  | { kind: 'action_failed' };

/** The copy key of an outcome message (its announcement row in §5.4.2). */
export function outcomeKey(o: Outcome): PhoneCopyKey {
  switch (o.kind) {
    case 'swap_success':
      return 'swap.success';
    case 'refund_success':
      return 'refund.item_success';
    case 'window_ended':
      return 'refund.window_ended';
    case 'already_refunded':
      return 'refund.already';
    case 'too_late':
      return 'cancel.too_late';
    case 'system_cancelled':
      return 'conflict.system_cancelled';
    case 'cancelled_while_offline':
      return 'conn.cancelled_while_offline';
    case 'not_applied':
      return 'action.not_applied';
    case 'action_failed':
      return 'action.failed';
  }
}

/**
 * Whether an outcome message takes focus (a focused banner) or is silent with the polite region
 * announcing it. Decided when the message appears, never switched (DS components.md §9).
 */
export function outcomeTakesFocus(o: Outcome, closesSwap = false): boolean {
  return announcementDelivery(outcomeKey(o), { closesSwap }) === 'focus';
}

export interface OrderEffects {
  announcements: Announcement[];
  outcome: Outcome | null;
  /** ready confirmed happened now: in-page Ready alert and one vibration (P6-7). */
  readyAlert: boolean;
}

export interface Formatters {
  time: (iso: string) => string;
  money: (cents: number) => string;
}

const empty = (): OrderEffects => ({ announcements: [], outcome: null, readyAlert: false });

function say(
  key: PhoneCopyKey,
  values: Record<string, string | number>,
  ctx: { status?: OrderView['status']; followOnAfterFocus?: boolean } = {},
): Announcement {
  return { key, text: phoneText(key, values), priority: announcementPriority(key, ctx) };
}

/**
 * a11y.cancelled: urgent for P6-22 to P6-25; polite as the follow-on after the focused
 * system-cancellation message (P6-26, P6-C6, P2-12; §5.4 rule 5).
 */
export function cancelledAnnouncement(
  order: OrderView,
  opts: { followOn?: boolean } = {},
): Announcement | null {
  if (order.status !== 'cancelled' || !order.cancellationReason) return null;
  return say(
    'a11y.cancelled',
    {
      n: order.orderNumber,
      'customer reason label': reasonLabel(order.cancellationReason, 'customer'),
    },
    { followOnAfterFocus: !!opts.followOn },
  );
}

/** Text of an outcome message (shown in a banner; announced only when it isn't focused). */
export function outcomeText(o: Outcome, f: Formatters): string {
  switch (o.kind) {
    case 'swap_success':
      return phoneText('swap.success', { 'new item': o.newItem });
    case 'refund_success':
      return phoneText('refund.item_success', { amount: f.money(o.amount), item: o.item });
    case 'window_ended':
      return phoneText('refund.window_ended', { amount: f.money(o.amount), item: o.item });
    case 'already_refunded':
      return phoneText('refund.already', { item: o.item });
    case 'too_late':
      return phoneText('cancel.too_late');
    case 'system_cancelled':
      return phoneText('conflict.system_cancelled');
    case 'cancelled_while_offline':
      return phoneText('conn.cancelled_while_offline', {
        n: o.n,
        'customer reason label': o.reasonLabel,
      });
    case 'not_applied':
      return phoneText('action.not_applied');
    case 'action_failed':
      return phoneText('action.failed');
  }
}

/** Effects of one `order_updated` (live, while the order's screen is open). */
export function updateEffects(
  before: OrderView | undefined,
  after: OrderView,
  events: DomainEventLike[],
  f: Formatters,
): OrderEffects {
  const out = empty();
  const n = after.orderNumber;
  const status = statusLabel(after.status);
  const cancelled = events.some((e) => e.type === 'order_cancelled');
  let runningLateSaid = false;
  for (const e of events) {
    switch (e.type) {
      case 'status_changed': {
        const to = e.to as OrderView['status'];
        if (to === 'ready' && !e.undo) break; // B3: nothing until ready confirmed (P6-6)
        const key = before ? statusChangeAnnouncementKey(before, after) : 'a11y.status';
        if (key === 'a11y.running_late') runningLateSaid = true;
        out.announcements.push(say(key, { n, status: statusLabel(to) }, { status: to }));
        break;
      }
      case 'ready_confirmed':
        if (after.status !== 'ready') break;
        out.readyAlert = true;
        out.announcements.push(say('a11y.status', { n, status }, { status: 'ready' }));
        break;
      case 'order_cancelled': {
        const a = cancelledAnnouncement(after);
        if (a) out.announcements.push(a);
        break;
      }
      case 'item_unavailable':
        out.announcements.push(say('a11y.unavailable', { n, status, item: String(e.itemName) }));
        break;
      case 'flag_started':
        if (e.flag === 'running_late' && !runningLateSaid && after.status !== 'cancelled') {
          runningLateSaid = true;
          out.announcements.push(say('a11y.running_late', { n, status }));
        }
        break;
      case 'time_added':
        out.announcements.push(say('a11y.time_added', { n, status, time: f.time(after.readyBy) }));
        break;
      case 'pickup_overdue_started':
        out.announcements.push(say('a11y.pickup_overdue', { n }));
        break;
      case 'refund_confirmed':
        // S7 is announced only when the customer saw "Refund in progress" before (rule 1). With
        // the instant stub the refund and its confirmation arrive together, so nothing changed.
        if (before?.refundInProgress && !after.refundInProgress)
          out.announcements.push(
            say('a11y.payment', { n, 'payment state': paymentStateLabel(after.paymentState) }),
          );
        break;
      case 'item_refunded': {
        if (cancelled) break; // last item: only the Canceled view (P6-23)
        const item = String(e.itemName);
        const amount = Number(e.amount);
        if (e.by === 'system') {
          // P6-17: polite unless it closes a picker or swap mode (the session decides).
          out.outcome = { kind: 'window_ended', amount, item, itemId: String(e.itemId) };
          out.announcements.push(say('refund.window_ended', { amount: f.money(amount), item }));
        } else {
          // P6-16: a focused message on every route (07e); nothing for a live region.
          out.outcome = { kind: 'refund_success', amount, item };
        }
        break;
      }
      case 'item_swapped':
        // P6-14: a focused message on every route (07e); nothing for a live region.
        out.outcome = { kind: 'swap_success', newItem: String(e.newItemName) };
        break;
      default:
        break;
    }
  }
  return out;
}

/**
 * Effects of a reconnect snapshot for one order (P6-N3): announce what changed meanwhile, once.
 * No in-page Ready alert (it fires only when ready confirmed happens while the page is open).
 */
export function snapshotEffects(
  before: OrderView | undefined,
  after: OrderView,
  f: Formatters,
): OrderEffects {
  const out = empty();
  if (!before || before.version === after.version) return out;
  const n = after.orderNumber;
  const status = statusLabel(after.status);
  if (after.status === 'cancelled') {
    if (before.status !== 'cancelled') {
      const a = cancelledAnnouncement(after);
      if (a) out.announcements.push(a);
    }
    return out;
  }
  if (before.status !== after.status) {
    if (after.status === 'ready') {
      if (after.readyConfirmed)
        out.announcements.push(say('a11y.status', { n, status }, { status: 'ready' }));
    } else {
      out.announcements.push(
        say(statusChangeAnnouncementKey(before, after), { n, status }, { status: after.status }),
      );
    }
  } else {
    if (after.status === 'ready' && after.readyConfirmed && !before.readyConfirmed)
      out.announcements.push(say('a11y.status', { n, status }, { status: 'ready' }));
    if (after.flags.includes('running_late') && !before.flags.includes('running_late'))
      out.announcements.push(say('a11y.running_late', { n, status }));
    if (after.timeAdded && !before.timeAdded)
      out.announcements.push(say('a11y.time_added', { n, status, time: f.time(after.readyBy) }));
    if (after.flags.includes('pickup_overdue') && !before.flags.includes('pickup_overdue'))
      out.announcements.push(say('a11y.pickup_overdue', { n }));
  }
  for (const item of after.items) {
    const was = before.items.find((i) => i.id === item.id);
    if (
      item.state === 'unavailable' &&
      (was?.state !== 'unavailable' || was.choiceWindowEndsAt !== item.choiceWindowEndsAt)
    )
      out.announcements.push(say('a11y.unavailable', { n, status, item: item.name }));
    if (
      item.state === 'item_refunded' &&
      was?.state === 'unavailable' &&
      item.refundedBy === 'system'
    ) {
      const amount = was.unitPricePaid * was.quantity;
      out.outcome = { kind: 'window_ended', amount, item: item.name, itemId: item.id };
      out.announcements.push(
        say('refund.window_ended', { amount: f.money(amount), item: item.name }),
      );
    }
  }
  return out;
}
