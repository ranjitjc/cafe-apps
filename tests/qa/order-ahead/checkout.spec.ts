// Cross-device sync: checkout outcomes, duplicates and failures.
// Source: docs/ux/order-ahead/order-contract.md rev 5: 4.2 C1, C2, C2a; 5.6 (payment failed, Checking
// payment: succeeded / declined / never arrived; stub can simulate failure); 5.7 (duplicate submit:
// one order per checkout key, same key for repeats, new key for Try again); ground rule 6 (an order
// exists only once it is paid: the barista sees nothing for any outcome except success).
import { test, expect } from '../lib/stack';
import {
  choosePickupAndName,
  expectAgree,
  expectUsCopy,
  fillCheckout,
  installHold,
  openPhone,
  openTablet,
  pageText,
  phoneOrderNumber,
  tabletCard,
} from './helpers';

const DECLINED = "Your payment didn't go through. You haven't been charged. Check your details and try again.";

async function tabletOrderCount(tablet: import('@playwright/test').Page): Promise<number> {
  return tablet.getByRole('article', { name: /^Order \d+$/ }).count();
}

test.describe('Checkout outcomes, duplicates and failures (app)', () => {
  test('C2 + 5.6: a declined payment shows the locked message on the phone and nothing on the tablet; Try again creates exactly one order that both devices agree on', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Dee', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
    await stack.failNextPayment();
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(phone.getByText(DECLINED, { exact: true })).toBeVisible();
    await expect(phone.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(
      phone.getByRole('button', { name: 'Back to cart' }).or(phone.getByRole('link', { name: 'Back to cart' })),
    ).toBeVisible();
    // the barista sees nothing: no card, the empty state, no "Dee"
    expect(await tabletOrderCount(tablet)).toBe(0);
    expect(await pageText(tablet)).toContain('No orders right now');
    expect(await pageText(tablet)).not.toContain('Dee');
    // Try again is a new attempt and succeeds (later charges succeed)
    await phone.getByRole('button', { name: 'Try again' }).click();
    const n = await phoneOrderNumber(phone);
    expect(n).toBe(1);
    await expect(tabletCard(tablet, n)).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(1);
    await expectAgree(phone, tablet, n);
    await expectUsCopy(phone, tablet);
  });

  test('5.7 double tap and the same checkout sent twice on the wire: one order, one number, the next order is number 2 on both devices', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Dan', lines: [{ item: 'Banana bread' }] });
    hold.duplicateOutgoing('checkout');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    const n = await phoneOrderNumber(phone);
    expect(n).toBe(1);
    await expect(tabletCard(tablet, n)).toBeVisible();
    await stack.advanceClock(1_000); // let any second order (a bug) show up
    expect(await tabletOrderCount(tablet)).toBe(1);
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.money).toContain('Total $3.00');
    expect(p.text.match(/Total \$/g)).toHaveLength(1);
    expect(t.timestamps).toHaveLength(1);
    // the next customer order is number 2, not 3
    await phone.goto(stack.phoneUrl);
    await fillCheckout(phone, { name: 'Dan', lines: [{ item: 'Banana bread' }] });
    hold.duplicateOutgoing();
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    const k = await phoneOrderNumber(phone);
    expect(k).toBe(2);
    await expect(tabletCard(tablet, k)).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(2);
  });

  test('5.6 Checking payment, payment had succeeded: the reply was lost; after reconnecting the phone ends on the one order (Received) and the tablet has exactly one', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Gus', lines: [{ item: 'Banana bread' }] });
    hold.start('checkout_result', 'order_updated');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(tabletCard(tablet, 1)).toBeVisible(); // the server created the order
    await stack.dropConnections('customers', 60_000);
    hold.discard();
    await stack.restoreConnections();
    const n = await phoneOrderNumber(phone);
    expect(n).toBe(1);
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('received');
    expect(t.status).toBe('received');
    expect(await tabletOrderCount(tablet)).toBe(1);
    // the phone never charged twice: Total once, on its one order
    expect(p.money).toContain('Total $3.00');
  });

  test('5.6 Checking payment, the request never arrived: the phone says so, goes back to the cart (kept) and the tablet has no order; paying again makes exactly one', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Hal', lines: [{ item: 'Banana bread' }] });
    hold.holdOutgoing('checkout');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect.poll(() => hold.heldOutgoing).toBe(1);
    await stack.dropConnections('customers', 60_000);
    hold.discardOutgoing(); // the request was lost on the wire
    await stack.restoreConnections();
    await expect(
      phone.getByText("We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again.", { exact: true }),
    ).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(0);
    expect(await pageText(tablet)).toContain('No orders right now');
    // back in the cart (P3-7): the cart is kept; carry on to pickup, then pay again
    await expect(phone.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
    await expect(phone.getByRole('main')).toContainText('1 x Banana bread');
    await choosePickupAndName(phone, { name: 'Hal' });
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    const n = await phoneOrderNumber(phone);
    expect(n).toBe(1);
    await expect(tabletCard(tablet, n)).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(1);
    await expectAgree(phone, tablet, n);
  });

  test('C2a invalid (5.6 Phase 5 clarification): a checkout the server cannot price against the menu is refused before payment; the phone is back in the cart with the locked message, not charged, and the tablet sees nothing; the next try is a new attempt and works', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Ivo', lines: [{ item: 'Banana bread' }] });
    // the request is changed on the wire to name a menu item that does not exist (the phone never sends this itself)
    hold.rewriteOutgoing('checkout', (m) => ({
      ...m,
      lines: (m['lines'] as Array<Record<string, unknown>>).map((l) => ({ ...l, menuItemId: 'no-such-item' })),
    }));
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(
      phone.getByText("Sorry, we couldn't place your order. You haven't been charged. Your cart is saved. Please try again. If it happens again, talk to us at the counter.", { exact: true }),
    ).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(0);
    expect(await pageText(tablet)).toContain('No orders right now');
    hold.clearRewrites();
    await choosePickupAndName(phone, { name: 'Ivo' });
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    const n = await phoneOrderNumber(phone);
    expect(n).toBe(1);
    await expect(tabletCard(tablet, n)).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(1);
    await expectAgree(phone, tablet, n);
  });

  test('C2a G1 (server-only guard): a checkout with no first name, or a quantity of 11, is refused by the server before payment; the phone shows the field message, nothing is charged, the tablet sees nothing', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Gil', lines: [{ item: 'Banana bread' }] });
    hold.rewriteOutgoing('checkout', (m) => ({ ...m, customerFirstName: '' }));
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(phone.getByText('Enter your first name so we know who to call at the counter.').first()).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(0);
    // quantity 11 for the next attempt
    hold.rewriteOutgoing('checkout', (m) => ({
      ...m,
      lines: (m['lines'] as Array<Record<string, unknown>>).map((l) => ({ ...l, quantity: 11 })),
    }));
    await phone.getByRole('textbox', { name: 'Your first name' }).fill('Gil');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(phone.getByText('You can order up to 10 of each item.').first()).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(0);
    expect(await pageText(tablet)).toContain('No orders right now');
    // a valid attempt afterwards creates exactly one order
    hold.clearRewrites();
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    const n = await phoneOrderNumber(phone);
    await expect(tabletCard(tablet, n)).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(1);
    await expectAgree(phone, tablet, n);
  });

  test('5.6 Checking payment, payment was tried and declined: the phone ends on Payment failed with the locked message and the tablet has no order', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Ivy', lines: [{ item: 'Banana bread' }] });
    await stack.failNextPayment();
    hold.start('checkout_result');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect.poll(() => hold.held).toBeGreaterThan(0); // the decline was sent and held
    await stack.dropConnections('customers', 60_000);
    hold.discard();
    await stack.restoreConnections();
    await expect(phone.getByText(DECLINED, { exact: true })).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(0);
    await phone.getByRole('button', { name: 'Try again' }).click();
    const n = await phoneOrderNumber(phone);
    await expect(tabletCard(tablet, n)).toBeVisible();
    expect(await tabletOrderCount(tablet)).toBe(1);
  });
});
