import { describe, expect, it } from 'vitest';
import {
  cartLineProblem,
  cartLineProblems,
  checkCheckout,
  createOrder,
  isValidPickupTime,
  orderingState,
  pickupSlots,
  readyByFor,
  type CheckoutRequest,
} from './checkout.ts';
import { setTargetAvailability } from './menu.ts';
import { at, min, T0, testConfig, testMenu } from './test-fixtures.ts';

const base: CheckoutRequest = {
  checkoutKey: 'k1',
  customerFirstName: 'Sam',
  pickup: { kind: 'asap' },
  lines: [
    { menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 2 },
    { menuItemId: 'almond_croissant', optionIds: [], quantity: 1 },
  ],
};

const check = (
  req: Partial<CheckoutRequest> = {},
  opts: { now?: Date; paused?: boolean; menu?: ReturnType<typeof testMenu> } = {},
) =>
  checkCheckout(
    { ...base, ...req },
    {
      now: opts.now ?? T0,
      config: testConfig,
      menu: opts.menu ?? testMenu(),
      paused: opts.paused ?? false,
    },
  );

describe('checkCheckout (contract §5.6: R1, R2, `invalid`, R3, R4, G1, before any payment)', () => {
  it('passes and prices a valid basket', () => {
    const r = check();
    expect(r).toMatchObject({ ok: true, total: 380 * 2 + 320 });
  });

  it('R1 outside ordering hours (from 30 min before closing until opening), with the next opening time', () => {
    const r = check({}, { now: new Date('2026-12-05T16:30:00Z') });
    expect(r).toEqual({ ok: false, refusal: { code: 'R1', opensAt: '2026-12-06T07:30:00.000Z' } });
    const early = check({}, { now: new Date('2026-12-05T06:00:00Z') });
    expect(early).toEqual({
      ok: false,
      refusal: { code: 'R1', opensAt: '2026-12-05T07:30:00.000Z' },
    });
    expect(check({}, { now: new Date('2026-12-05T16:29:59Z') }).ok).toBe(true);
  });

  it('R2 ordering paused', () => {
    expect(check({}, { paused: true })).toEqual({ ok: false, refusal: { code: 'R2' } });
  });

  it('R1 is reported before R2 (first failing check only)', () => {
    expect(check({}, { now: new Date('2026-12-05T17:00:00Z'), paused: true })).toEqual({
      ok: false,
      refusal: { code: 'R1', opensAt: '2026-12-06T07:30:00.000Z' },
    });
  });

  it('an empty cart is reported after R1 and R2: closed first, then paused, then invalid (review 1 issue 15)', () => {
    expect(check({ lines: [] }, { now: new Date('2026-12-05T17:00:00Z') })).toEqual({
      ok: false,
      refusal: { code: 'R1', opensAt: '2026-12-06T07:30:00.000Z' },
    });
    expect(check({ lines: [] }, { paused: true })).toEqual({ ok: false, refusal: { code: 'R2' } });
    expect(
      check({ lines: [] }, { now: new Date('2026-12-05T17:00:00Z'), paused: true }),
    ).toMatchObject({ ok: false, refusal: { code: 'R1' } });
    expect(check({ lines: [] })).toEqual({
      ok: false,
      refusal: { code: 'invalid', detail: 'empty cart', lineIndexes: [] },
    });
  });

  it('R3 names the first affected item or option and lists every affected line', () => {
    let menu = setTargetAvailability(testMenu(), { kind: 'option', optionId: 'oat' }, false);
    menu = setTargetAvailability(
      menu,
      { kind: 'menu_item', menuItemId: 'almond_croissant' },
      false,
    );
    const r = check({}, { menu });
    expect(r).toEqual({
      ok: false,
      refusal: { code: 'R3', first: { kind: 'option', name: 'Oat milk' }, lineIndexes: [0, 1] },
    });
    const item = check(
      {},
      {
        menu: setTargetAvailability(testMenu(), { kind: 'menu_item', menuItemId: 'latte' }, false),
      },
    );
    expect(item).toEqual({
      ok: false,
      refusal: { code: 'R3', first: { kind: 'menu_item', name: 'Latte' }, lineIndexes: [0] },
    });
  });

  it('R4 when the scheduled pickup time has passed, is too soon, after the last pickup time or off the 15-min steps', () => {
    for (const time of [
      '2026-12-05T09:45:00.000Z',
      '2026-12-05T10:10:00.000Z',
      '2026-12-05T16:45:00.000Z',
      '2026-12-05T11:05:00.000Z',
    ]) {
      expect(check({ pickup: { kind: 'scheduled', time } })).toEqual({
        ok: false,
        refusal: { code: 'R4', time },
      });
    }
    expect(check({ pickup: { kind: 'scheduled', time: '2026-12-05T10:15:00.000Z' } }).ok).toBe(
      true,
    );
    expect(check({ pickup: { kind: 'scheduled', time: '2026-12-05T16:30:00.000Z' } }).ok).toBe(
      true,
    );
  });

  it('G1 server-only guard: first name missing or over 20 characters; quantity outside 1 to 10 (checked last)', () => {
    expect(check({ customerFirstName: '  ' })).toEqual({
      ok: false,
      refusal: { code: 'G1', problems: [{ field: 'customer_first_name', problem: 'missing' }] },
    });
    expect(check({ customerFirstName: 'A'.repeat(21) })).toEqual({
      ok: false,
      refusal: { code: 'G1', problems: [{ field: 'customer_first_name', problem: 'too_long' }] },
    });
    expect(check({ customerFirstName: 'A'.repeat(20) }).ok).toBe(true);
    const q = check({
      lines: [
        { menuItemId: 'tea', optionIds: [], quantity: 11 },
        { menuItemId: 'tea', optionIds: [], quantity: 0 },
      ],
    });
    expect(q).toEqual({
      ok: false,
      refusal: {
        code: 'G1',
        problems: [
          { field: 'quantity', lineIndex: 0, problem: 'too_high' },
          { field: 'quantity', lineIndex: 1, problem: 'too_low' },
        ],
      },
    });
    // G1 comes after R3.
    const menu = setTargetAvailability(testMenu(), { kind: 'menu_item', menuItemId: 'tea' }, false);
    expect(
      (
        check(
          { customerFirstName: '', lines: [{ menuItemId: 'tea', optionIds: [], quantity: 11 }] },
          { menu },
        ) as { refusal: { code: string } }
      ).refusal.code,
    ).toBe('R3');
  });

  it('invalid (§5.6 Phase 5 clarification): a cart that no longer matches the menu, every failing line listed', () => {
    // The menu changed under a saved cart: the croissant and oat milk are gone from the menu.
    const menu = testMenu();
    menu.items = menu.items.filter((i) => i.id !== 'almond_croissant');
    delete menu.options.oat;
    const r = check({}, { menu });
    expect(r).toEqual({
      ok: false,
      refusal: {
        code: 'invalid',
        detail: 'line 0: unknown_option; line 1: unknown_menu_item',
        lineIndexes: [0, 1],
      },
    });
    // The same shared check the phone runs on its cart (P3-11): the same lines fail.
    expect(cartLineProblems(menu, base.lines)).toEqual([
      { lineIndex: 0, problem: 'unknown_option' },
      { lineIndex: 1, problem: 'unknown_menu_item' },
    ]);
    // A menu item that no longer accepts the choices (single-choice group missing a choice).
    expect(cartLineProblem(testMenu(), { menuItemId: 'latte', optionIds: ['oat'] })).toBe(
      'invalid_choice',
    );
    expect(cartLineProblem(testMenu(), base.lines[0]!)).toBeNull();
  });

  it('invalid is checked before R3 and G1, and an empty cart lists no lines', () => {
    const menu = setTargetAvailability(
      testMenu(),
      { kind: 'menu_item', menuItemId: 'latte' },
      false,
    );
    const r = check(
      {
        customerFirstName: '',
        lines: [
          { menuItemId: 'latte', optionIds: ['regular', 'whole'], quantity: 1 },
          { menuItemId: 'gone', optionIds: [], quantity: 1 },
        ],
      },
      { menu },
    );
    expect(r).toMatchObject({ ok: false, refusal: { code: 'invalid', lineIndexes: [1] } });
    expect(check({ lines: [] })).toEqual({
      ok: false,
      refusal: { code: 'invalid', detail: 'empty cart', lineIndexes: [] },
    });
  });

  it('rejects malformed requests the phone never sends', () => {
    expect(check({ lines: [] })).toMatchObject({ ok: false, refusal: { code: 'invalid' } });
    expect(check({ lines: [{ menuItemId: 'nope', optionIds: [], quantity: 1 }] })).toMatchObject({
      ok: false,
      refusal: { code: 'invalid' },
    });
    expect(
      check({ lines: [{ menuItemId: 'latte', optionIds: ['oat'], quantity: 1 }] }),
    ).toMatchObject({ ok: false, refusal: { code: 'invalid' } });
  });
});

describe('ordering hours, pickup slots and ready-by (A1, A2, OQ 9, OQ 15)', () => {
  it('orderingState: open from opening until 30 min before closing', () => {
    expect(orderingState(T0, testConfig, false)).toEqual({
      open: true,
      paused: false,
      opensAt: '2026-12-06T07:30:00.000Z',
      orderingEndsAt: '2026-12-05T16:30:00.000Z',
      closesAt: '2026-12-05T17:00:00.000Z',
    });
    expect(orderingState(new Date('2026-12-05T16:30:00Z'), testConfig, true)).toMatchObject({
      open: false,
      paused: true,
    });
  });

  it('pickupSlots: 15-min steps, earliest 15 min from now, latest 30 min before closing', () => {
    const slots = pickupSlots(new Date('2026-12-05T10:03:20Z'), testConfig);
    expect(slots[0]).toBe('2026-12-05T10:30:00.000Z');
    expect(slots.at(-1)).toBe('2026-12-05T16:30:00.000Z');
    expect(pickupSlots(T0, testConfig)[0]).toBe('2026-12-05T10:15:00.000Z');
    expect(pickupSlots(new Date('2026-12-05T16:20:00Z'), testConfig)).toEqual([]);
    for (const s of slots)
      expect(isValidPickupTime(s, new Date('2026-12-05T10:03:20Z'), testConfig)).toBe(true);
  });

  it('pickup slots follow the cafe time zone (BST/GMT agnostic)', () => {
    const london = { ...testConfig, timeZone: 'Europe/London' };
    const summer = new Date('2026-07-01T09:00:00Z'); // 10:00 in London (BST)
    expect(pickupSlots(summer, london)[0]).toBe('2026-07-01T09:15:00.000Z');
    expect(orderingState(summer, london, false).closesAt).toBe('2026-07-01T16:00:00.000Z');
  });

  it('readyByFor: ASAP = placed + 10 min + 2 min per active order; scheduled = pickup, start-by = pickup - 10 min', () => {
    expect(readyByFor({ kind: 'asap' }, T0, 3, testConfig)).toEqual({
      readyBy: at(min(16)).toISOString(),
      startBy: null,
    });
    expect(
      readyByFor({ kind: 'scheduled', time: at(min(90)).toISOString() }, T0, 3, testConfig),
    ).toEqual({
      readyBy: at(min(90)).toISOString(),
      startBy: at(min(80)).toISOString(),
    });
  });

  it('createOrder: Received, version 1, Paid, first name trimmed', () => {
    const priced = check();
    if (!priced.ok) throw new Error('unexpected');
    const o = createOrder({
      id: 'o1',
      orderNumber: 1,
      request: { ...base, customerFirstName: ' Sam ' },
      priced,
      now: T0,
      activeOrders: 0,
      config: testConfig,
      itemId: (i) => `i${i}`,
    });
    expect(o).toMatchObject({
      status: 'received',
      version: 1,
      customerFirstName: 'Sam',
      totalPaid: 1080,
      totalRefunded: 0,
      placedAt: T0.toISOString(),
    });
    expect(o.items.map((i) => i.state)).toEqual(['normal', 'normal']);
    expect(o.items[0]!.options.map((x) => x.name)).toEqual(['Regular', 'Oat milk']);
  });
});
