import { describe, expect, it } from 'vitest';
import {
  focusAfterCardLeaves,
  inlineMessageFromRefusal,
  mainAction,
  inlineMessageLines,
  isMarkReadyBlocked,
  nextInlineMessages,
  shouldClearInlineMessage,
  type InlineMessageOrder,
  type InlineMessages,
  type InlineOrderMessage,
} from './inline-messages.ts';

const facts = (
  status: InlineMessageOrder['status'],
  ...flags: InlineMessageOrder['flags'][number][]
) => ({
  status,
  flags,
});
const sam = { orderNumber: 42, customerFirstName: 'Sam' };

const conflict: InlineOrderMessage = { kind: 'conflict', status: 'being_made' };
const oc48: InlineOrderMessage = { kind: 'conflict', status: 'being_made', blocked: 'mark_ready' };
const tooLate: InlineOrderMessage = { kind: 'undo_too_late', status: 'picked_up' };
const failed: InlineOrderMessage = { kind: 'failed', status: 'received' };

describe('inline order messages: which message (tablet flow §2.15)', () => {
  it('conflict, OC-48, undo too late and failed make a message; a duplicate makes none', () => {
    expect(
      inlineMessageFromRefusal({ kind: 'conflict', status: 'being_made' }, facts('being_made')),
    ).toEqual(conflict);
    expect(
      inlineMessageFromRefusal(
        { kind: 'conflict', status: 'being_made', blocked: 'mark_ready' },
        facts('being_made', 'swap_or_refund_needed'),
      ),
    ).toEqual(oc48);
    expect(
      inlineMessageFromRefusal({ kind: 'undo_too_late', status: 'picked_up' }, facts('picked_up')),
    ).toEqual(tooLate);
    // "Couldn't update": the status of the order fetched again after the failure.
    expect(inlineMessageFromRefusal({ kind: 'failed' }, facts('received'))).toEqual(failed);
    expect(inlineMessageFromRefusal({ kind: 'duplicate' }, facts('received'))).toBeNull();
    expect(inlineMessageFromRefusal({ kind: 'invalid' }, facts('received'))).toBeNull();
  });

  it('lines are the copy-deck messages; OC-48 has two', () => {
    expect(inlineMessageLines(conflict, sam)).toEqual([
      "Order 42 changed before your tap went through. It's now Being made.",
    ]);
    expect(inlineMessageLines(oc48, sam)).toEqual([
      "Order 42 changed before your tap went through. It's now Being made.",
      "Can't mark ready until Sam chooses a swap or refund.",
    ]);
    expect(inlineMessageLines({ kind: 'conflict', status: 'cancelled' }, sam)).toEqual([
      "Order 42 changed before your tap went through. It's now Canceled.",
    ]);
    expect(inlineMessageLines(tooLate, sam)).toEqual(['Too late to undo. Order 42 is Picked up.']);
    expect(inlineMessageLines(failed, sam)).toEqual(["Couldn't update Order 42. Try again."]);
  });
});

describe('rule 5: the order changing on its own clears a message only when it is no longer true', () => {
  it('barista refusal and "Too late to undo": clears when the named status changes', () => {
    expect(shouldClearInlineMessage(conflict, facts('being_made'))).toBe(false);
    expect(shouldClearInlineMessage(conflict, facts('cancelled'))).toBe(true);
    expect(shouldClearInlineMessage(tooLate, facts('picked_up'))).toBe(false);
    expect(shouldClearInlineMessage(tooLate, facts('ready'))).toBe(true);
  });

  it('"Couldn\'t update": clears when the order status changes (the retry no longer applies)', () => {
    expect(shouldClearInlineMessage(failed, facts('received', 'running_late'))).toBe(false);
    expect(shouldClearInlineMessage(failed, facts('cancelled'))).toBe(true);
  });

  it('OC-48: clears when "Mark ready" is no longer blocked, or the status changes; both lines go together', () => {
    expect(isMarkReadyBlocked(facts('being_made', 'swap_or_refund_needed'))).toBe(true);
    expect(isMarkReadyBlocked(facts('being_made'))).toBe(false);
    expect(isMarkReadyBlocked(facts('received', 'swap_or_refund_needed'))).toBe(false);
    // Another item still Unavailable after a swap: still blocked, message stays.
    expect(shouldClearInlineMessage(oc48, facts('being_made', 'swap_or_refund_needed'))).toBe(
      false,
    );
    // Priya swaps the latte (C5): nothing left Unavailable, both lines go.
    expect(shouldClearInlineMessage(oc48, facts('being_made'))).toBe(true);
    expect(shouldClearInlineMessage(oc48, facts('cancelled', 'swap_or_refund_needed'))).toBe(true);
  });

  it('changes that leave the message true keep it: Running late, Pickup overdue, refund confirmed', () => {
    expect(shouldClearInlineMessage(conflict, facts('being_made', 'running_late'))).toBe(false);
    expect(
      shouldClearInlineMessage(
        { kind: 'conflict', status: 'ready' },
        facts('ready', 'pickup_overdue'),
      ),
    ).toBe(false);
  });
});

describe('nextInlineMessages: one message per order, cleared by the next action on that order', () => {
  const start: InlineMessages = { o1: conflict, o2: failed };

  it('a new message for the same order replaces the old one; other orders keep theirs', () => {
    const s = nextInlineMessages(start, {
      type: 'action_refused',
      orderId: 'o1',
      refusal: { kind: 'undo_too_late', status: 'ready' },
      order: facts('ready'),
    });
    expect(s).toEqual({ o1: { kind: 'undo_too_late', status: 'ready' }, o2: failed });
  });

  it("success on that order clears it; an action on another order doesn't (rule 4)", () => {
    const s = nextInlineMessages(start, { type: 'action_succeeded', orderId: 'o1' });
    expect(s).toEqual({ o2: failed });
    expect(nextInlineMessages(s, { type: 'action_succeeded', orderId: 'o3' })).toBe(s);
  });

  it('a quiet duplicate clears it (rule 2)', () => {
    expect(
      nextInlineMessages(start, {
        type: 'action_refused',
        orderId: 'o2',
        refusal: { kind: 'duplicate' },
        order: facts('received'),
      }),
    ).toEqual({ o1: conflict });
  });

  it("an order change clears only when untrue, and never while the barista's own action is pending", () => {
    const changed = { type: 'order_changed', orderId: 'o1', order: facts('cancelled') } as const;
    expect(nextInlineMessages(start, changed)).toEqual({ o2: failed });
    expect(nextInlineMessages(start, { ...changed, actionPending: true })).toBe(start);
    // Still true: same object back (no re-render).
    expect(
      nextInlineMessages(start, {
        type: 'order_changed',
        orderId: 'o1',
        order: facts('being_made', 'running_late'),
      }),
    ).toBe(start);
    // No message for that order: nothing to do.
    expect(nextInlineMessages(start, { ...changed, orderId: 'o9' })).toBe(start);
  });

  it('an order leaving the tablet takes its message with it', () => {
    expect(nextInlineMessages(start, { type: 'order_removed', orderId: 'o2' })).toEqual({
      o1: conflict,
    });
  });

  it('never a timer, and not stored: the state is a plain object the app keeps in memory', () => {
    expect(JSON.parse(JSON.stringify(start))).toEqual(start);
  });
});

describe("focus rule 2: the order's main action when the tapped control is gone (2026-12-07d)", () => {
  const a = (role: 'primary' | 'got_it' | 'other', blocked = false, name: string = role) => ({
    role,
    blocked,
    name,
  });

  it('(1) a usable primary comes first, even after "Got it" in reading order', () => {
    expect(mainAction([a('other'), a('got_it'), a('primary')])?.name).toBe('primary');
  });

  it('(2) "Got it" before a blocked primary (OC-20: "Start making" gone, "Got it" left)', () => {
    expect(mainAction([a('got_it')])?.name).toBe('got_it');
    expect(mainAction([a('primary', true), a('got_it')])?.role).toBe('got_it');
    // Offline: everything blocked; the order of preference doesn't change.
    expect(mainAction([a('primary', true), a('got_it', true)])?.role).toBe('got_it');
  });

  it('(3) a blocked primary before any other action (OC-48: "Mark ready" blocked, still focusable)', () => {
    expect(mainAction([a('other', false, 'Add 5 min'), a('primary', true)])?.role).toBe('primary');
  });

  it('(4) any other action, the first in reading order', () => {
    expect(
      mainAction([
        a('other', true, 'Mark unavailable, Latte'),
        a('other', false, 'Mark unavailable, Tea'),
      ])?.name,
    ).toBe('Mark unavailable, Latte');
  });

  it('(5) no action left: null, so the app focuses the "Order {n}" link (T1) or the T2 <h1>', () => {
    expect(mainAction([])).toBeNull();
  });
});

describe('focus rule 5: a card leaves the board with focus in it (2026-12-07e)', () => {
  it("next card in the same group, in the removed card's place", () => {
    expect(
      focusAfterCardLeaves({ removedIndex: 1, groupAfter: ['a', 'c', 'd'], groupRendered: true }),
    ).toEqual({
      kind: 'card',
      orderId: 'c',
    });
    expect(
      focusAfterCardLeaves({ removedIndex: 0, groupAfter: ['b'], groupRendered: true }),
    ).toEqual({
      kind: 'card',
      orderId: 'b',
    });
  });

  it('the previous card when the removed card was last', () => {
    expect(
      focusAfterCardLeaves({ removedIndex: 2, groupAfter: ['a', 'b'], groupRendered: true }),
    ).toEqual({
      kind: 'card',
      orderId: 'b',
    });
  });

  it('the group heading when the group is now empty but still shown (T1-9)', () => {
    expect(focusAfterCardLeaves({ removedIndex: 0, groupAfter: [], groupRendered: true })).toEqual({
      kind: 'group_heading',
    });
  });

  it('the list heading when the group is no longer shown (Later today gone, T1c-3)', () => {
    expect(focusAfterCardLeaves({ removedIndex: 0, groupAfter: [], groupRendered: false })).toEqual(
      {
        kind: 'list_heading',
      },
    );
  });
});
