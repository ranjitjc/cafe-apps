// Cross-device sync: unavailable items, swap, refund, choice window, menu availability.
// Source: docs/ux/order-ahead/order-contract.md rev 5: 4.1 B6, B8, B9; 4.2 C5, C6; 4.3 S1, S7;
// 2.4 (item states, "Swapped from" rule); 2.5 (menu availability); 5.1 (item unavailable: one flag
// per order, one notice per item, time left {m} rounded up and from the soonest window, last item
// refunded, nobody answers, swapped item unavailable again, conflict); 5.8 (crossed requests);
// section 6 (wording). Prices are from the seed menu (Latte Regular + Oat milk $3.80, Americano
// $2.90, Banana bread $3.00).
import { test, expect } from '../lib/stack';
import {
  expectAgree,
  expectUsCopy,
  installHold,
  newPhone,
  openPhone,
  openTablet,
  pageText,
  pairPlaceAndOpen,
  phoneCard,
  placeOrder,
  tabletCard,
  tabletCloseDetail,
  tabletDetail,
  tabletGroup,
  tabletMarkUnavailable,
  tabletOpenDetail,
  tabletTap,
  viewOf,
  addToCart,
} from './helpers';
import type { Page } from '@playwright/test';

const TWO_ITEMS = [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }];

async function startAndMarkLatte(
  pair: { phone: Page; tablet: Page },
  stack: Parameters<typeof pairPlaceAndOpen>[1],
  choice = 'Oat milk only',
  start = true,
): Promise<number> {
  const n = await pairPlaceAndOpen(pair as never, stack, { name: 'Sam', lines: TWO_ITEMS });
  if (start) await tabletTap(pair.tablet, 'Start making', n);
  await tabletOpenDetail(pair.tablet, n);
  await tabletMarkUnavailable(pair.tablet, 'Latte', choice);
  await expect(phoneCard(pair.phone, n)).toContainText('Swap or refund needed');
  return n;
}

test.describe('Unavailable items, swap and refund (app)', () => {
  test('B6: marking an item unavailable shows the same flag, item state and countdown on both devices, and blocks Mark ready on the tablet only', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await startAndMarkLatte(pair, stack);
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.flags).toEqual(['swap_or_refund_needed']);
    expect(t.flags).toEqual(['swap_or_refund_needed']);
    expect(p.itemStates).toEqual(['unavailable', 'normal']);
    expect(t.itemStates).toEqual(['unavailable', 'normal']);
    // customer wording (once per order, then one notice per item)
    expect(p.slots['flags']).toContain('Swap or refund needed');
    expect(p.text.match(/Swap or refund needed/g)).toHaveLength(1);
    expect(p.slots['notices']).toContain('Sorry, Latte is unavailable. Choose a swap or a refund for it.');
    expect(p.slots['notices']).toContain("Choose within 5 min or we'll refund it.");
    await expect(phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' })).toBeVisible();
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Latte' })).toBeVisible();
    // barista wording
    expect(t.slots['flags'] ?? t.text).toContain('Swap or refund needed.');
    expect(t.text).toContain('Waiting for Sam (5 min left).');
    expect(t.text).toContain("Can't mark ready until Sam chooses a swap or refund.");
    await expect(tablet.getByRole('button', { name: `Mark ready, Order ${n}` })).toHaveAttribute('aria-disabled', 'true');
    // status unchanged on both
    expect(p.status).toBe('being_made');
    expect(t.status).toBe('being_made');
  });

  test('B6 + C5: the customer swaps; both devices show the swap with "Swapped from", Partly refunded and the refund; the flag and the Mark ready block go; the tablet marks the change', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await startAndMarkLatte(pair, stack);
    await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
    await phone.getByRole('link', { name: /^Americano/ }).click();
    await expect(phone.getByText("We'll refund the difference of $0.90.")).toBeVisible();
    await phone.getByRole('button', { name: 'Swap for Americano' }).click();
    await expect(phone.getByText("Thanks, we'll make Americano instead.")).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.flags).toEqual([]);
    expect(t.flags).toEqual([]);
    expect(p.itemStates).toEqual(['swapped', 'normal']);
    expect(t.itemStates).toEqual(['swapped', 'normal']);
    expect(p.text).toContain('1 x Americano');
    expect(p.text).toContain('Swapped from Latte');
    expect(t.text).toContain('Swapped from Latte');
    expect(p.money).toContain('Partly refunded');
    expect(t.money).toContain('Partly refunded');
    expect(p.money).toContain('Total refunded $0.90');
    expect(t.money).toContain('Total refunded $0.90');
    expect(t.text).toContain('Check this order');
    await expect(tablet.getByRole('button', { name: `Mark ready, Order ${n}` })).not.toHaveAttribute('aria-disabled', 'true');
    expect(t.text).not.toContain("Can't mark ready until");
    // nothing stale on the phone: no choice buttons, no notices
    await expect(phoneCard(phone, n).getByRole('button', { name: /Refund this item/ })).toHaveCount(0);
    expect(p.slots['notices']).toBeUndefined();
    await expectUsCopy(phone, tablet);
  });

  test('C5 with quantity 2: the swap keeps the quantity and the refund is the per-unit difference times 2, the same amount on both devices; then a refund of a quantity-2 item', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, {
      name: 'Sam',
      lines: [{ item: 'Latte', options: ['Oat milk'], quantity: 2 }, { item: 'Flat white', options: ['Oat milk'], quantity: 2 }],
    });
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Latte, whole item');
    await expect(phoneCard(phone, n)).toContainText('Sorry, Latte is unavailable.');
    await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
    await phone.getByRole('link', { name: /^Americano/ }).click();
    await expect(phone.getByText("We'll refund the difference of $1.80.")).toBeVisible(); // (3.80 - 2.90) x 2
    await phone.getByRole('button', { name: 'Swap for Americano' }).click();
    await expect(phone.getByText("Thanks, we'll make Americano instead.")).toBeVisible();
    const swapped = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(swapped.p.text).toContain('2 x Americano');
    expect(swapped.t.text).toContain('2 x Americano');
    expect(swapped.p.money).toContain('Total refunded $1.80');
    expect(swapped.t.money).toContain('Total refunded $1.80');
    // the other quantity-2 item: marked unavailable, then refunded by the customer: 2 x $3.70
    await tabletMarkUnavailable(tablet, 'Flat white', 'Flat white, whole item');
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Flat white' }).click();
    await expect(phone.getByText(/We've refunded \$\d+\.\d{2} for Flat white\./)).toBeVisible();
    const refunded = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(refunded.p.itemStates).toEqual(['swapped', 'item_refunded']);
    expect(refunded.t.itemStates).toEqual(['swapped', 'item_refunded']);
    expect(refunded.p.money).toBe(refunded.t.money);
    expect(refunded.p.money).toContain('Partly refunded');
  });

  test('B6 + C6: refunding one of two items: both show Item refunded and Partly refunded; the other item carries on to Ready', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await startAndMarkLatte(pair, stack);
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Latte' }).click();
    await expect(phone.getByText("We've refunded $3.80 for Latte.")).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.itemStates).toEqual(['item_refunded', 'normal']);
    expect(t.itemStates).toEqual(['item_refunded', 'normal']);
    expect(p.text).toContain('Item refunded');
    expect(t.text).toContain('Item refunded');
    expect(p.flags).toEqual([]);
    expect(p.status).toBe('being_made');
    expect(p.money).toContain('Partly refunded');
    expect(p.money).toContain('Total refunded $3.80');
    expect(t.text).toContain('Check this order');
    await tablet.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
    await expect(phoneCard(phone, n).getByText('Ready', { exact: true }).first()).toBeVisible();
    await tabletCloseDetail(tablet);
    await expectAgree(phone, tablet, n);
  });

  test('C6 last item: refunding the only item cancels the order as "All items unavailable" on both; the customer sees only the Canceled view', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Latte, whole item');
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Latte' }).click();
    await expect(phoneCard(phone, n).getByText('Canceled', { exact: true }).first()).toBeVisible();
    await tabletCloseDetail(tablet);
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('cancelled');
    expect(p.text).toContain('All items unavailable');
    expect(t.text).toContain('All items unavailable');
    expect(p.slots['description']).toBe("Sorry, nothing in this order was available. We've refunded $3.80.");
    expect(p.text).toContain('Refunded');
    expect(p.flags).toEqual([]);
    expect(t.flags).toEqual([]);
    expect(t.text).toContain('Check this order'); // C3 treatment
    // only the Canceled view: no separate "We've refunded $ for Latte" message
    expect(await pageText(phone)).not.toContain("We've refunded $3.80 for Latte.");
    expect(p.text).not.toContain('Canceled by you');
    expect(t.text).not.toContain('Canceled by customer');
  });

  test('S1 + 5.1 time left: {m} is whole minutes rounded up and follows the server clock on both devices; when the window ends the system refunds on both', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await startAndMarkLatte(pair, stack);
    await expect(phoneCard(phone, n)).toContainText("Choose within 5 min or we'll refund it.");
    await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
    await stack.advanceClock(61_000); // 3 min 59 s left: shows 4
    await expect(phoneCard(phone, n)).toContainText("Choose within 4 min or we'll refund it.");
    await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (4 min left)');
    await stack.advanceClock(3 * 60_000); // 59 s left: shows 1, never 0
    await expect(phoneCard(phone, n)).toContainText("Choose within 1 min or we'll refund it.");
    await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (1 min left)');
    expect(await pageText(phone)).not.toMatch(/Choose within 0 min/);
    expect(await pageText(tablet)).not.toMatch(/\(0 min left\)/);
    await stack.advanceClock(60_000); // the window ends
    await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.itemStates).toEqual(['item_refunded', 'normal']);
    expect(t.itemStates).toEqual(['item_refunded', 'normal']);
    expect(p.flags).toEqual([]);
    expect(t.flags).toEqual([]);
    expect(await pageText(phone)).toContain("We didn't hear back, so we've refunded $3.80 for Latte.");
    expect(t.text).toContain('Check this order');
    await expect(tablet.getByRole('button', { name: `Mark ready, Order ${n}` })).not.toHaveAttribute('aria-disabled', 'true');
  });

  test('5.1 two unavailable items: the flag shows once, each item has its own notice and window on the phone, the tablet counts the window that ends soonest', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await startAndMarkLatte(pair, stack);
    await stack.advanceClock(2 * 60_000); // the Latte window now has 3 min left
    await tabletMarkUnavailable(tablet, 'Banana bread'); // no options: the dialog only confirms
    await expect(phoneCard(phone, n)).toContainText('Sorry, Banana bread is unavailable.');
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.itemStates).toEqual(['unavailable', 'unavailable']);
    expect(t.itemStates).toEqual(['unavailable', 'unavailable']);
    expect(p.text.match(/Swap or refund needed/g), 'flag label once per order').toHaveLength(1);
    expect(p.slots['notices']).toContain('Sorry, Latte is unavailable. Choose a swap or a refund for it.');
    expect(p.slots['notices']).toContain('Sorry, Banana bread is unavailable. Choose a swap or a refund for it.');
    expect(p.slots['notices']).toContain("Choose within 3 min or we'll refund it.");
    expect(p.slots['notices']).toContain("Choose within 5 min or we'll refund it.");
    expect(t.text, 'the tablet counts the window ending soonest').toContain('Waiting for Sam (3 min left)');
    // refund the banana bread: the Latte window and flag remain on both
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Banana bread' }).click();
    await expect(tabletDetail(tablet, n)).toContainText('Item refunded');
    const after = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(after.p.flags).toEqual(['swap_or_refund_needed']);
    expect(after.t.flags).toEqual(['swap_or_refund_needed']);
    expect(after.p.itemStates).toEqual(['unavailable', 'item_refunded']);
  });

  test('2.4 / OQ 11: a swapped item marked unavailable again repeats the flow on both devices and keeps "Swapped from Latte"', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await startAndMarkLatte(pair, stack);
    await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
    await phone.getByRole('link', { name: /^Americano/ }).click();
    await phone.getByRole('button', { name: 'Swap for Americano' }).click();
    await expect(tabletDetail(tablet, n)).toContainText('Swapped from Latte');
    await tabletMarkUnavailable(tablet, 'Americano', 'Americano, whole item');
    await expect(phoneCard(phone, n)).toContainText('Sorry, Americano is unavailable.');
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.itemStates).toEqual(['unavailable', 'normal']);
    expect(t.itemStates).toEqual(['unavailable', 'normal']);
    expect(p.text).toContain('Swapped from Latte'); // "Swapped from" rule: stays, never chains
    expect(t.text).toContain('Swapped from Latte');
    expect(p.text).not.toMatch(/Swapped from Americano/);
    expect(p.flags).toEqual(['swap_or_refund_needed']);
    expect(p.slots['notices']).toContain("Choose within 5 min or we'll refund it.");
    // nobody answers: the system refunds what was actually paid for that item ($2.90)
    await stack.advanceClock(5 * 60_000 + 1000);
    await expect(phoneCard(phone, n)).toContainText('Item refunded');
    const end = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(end.p.itemStates).toEqual(['item_refunded', 'normal']);
    expect(end.p.text).toContain('Swapped from Latte');
    expect(end.p.money).toContain('Total refunded $3.80'); // $0.90 swap difference + $2.90 item refund
    expect(end.t.money).toContain('Total refunded $3.80');
  });

  test('5.8 crossed: the customer taps Refund while the choice window ends first; the phone says "We\'ve already refunded Latte." and the money is refunded once on both', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: TWO_ITEMS });
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
    await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
    phoneHold.holdOutgoing('customer_action');
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Latte' }).click();
    await expect.poll(() => phoneHold.heldOutgoing).toBe(1);
    await stack.advanceClock(5 * 60_000 + 1000); // the window ends first
    await expect(tabletDetail(tablet, n)).toContainText('Total refunded $3.80');
    phoneHold.releaseOutgoing();
    await expect(phone.getByText("We've already refunded Latte.", { exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.money).toContain('Total refunded $3.80');
    expect(t.money).toContain('Total refunded $3.80');
    expect(p.itemStates).toEqual(['item_refunded', 'normal']);
  });

  test('5.8 crossed with a system cancel: the customer chooses on the last item after the window ended and the order was canceled; the phone says so and shows the Canceled view', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam' });
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Latte, whole item');
    await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
    phoneHold.start();
    await stack.advanceClock(5 * 60_000 + 1000); // S1 refunds the last item: the order is canceled
    await tabletCloseDetail(tablet);
    await expect(tabletCard(tablet, n).getByText('All items unavailable', { exact: true })).toBeVisible();
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Latte' }).click(); // stale screen
    await expect(phone.getByText('This order was canceled before your change went through.', { exact: true })).toBeVisible();
    phoneHold.release();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('cancelled');
    expect(p.text).toContain('All items unavailable');
    expect(t.text).toContain('Check this order');
    expect(p.text.match(/Total refunded \$3\.80/g)).toHaveLength(1);
  });

  test('5.8 crossed: Mark ready on the wire while another change marks an item unavailable first; the barista is told why and no device shows the order as Ready', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const tabletHold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: TWO_ITEMS });
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await stack.advanceClock(11_000);
    tabletHold.holdOutgoing('barista_action');
    await tabletTap(tablet, 'Mark ready', n); // on the wire
    await expect.poll(() => tabletHold.heldOutgoing).toBe(1);
    // the Menu screen marks Latte unavailable (B8): this reaches the server first
    await tablet.getByRole('link', { name: 'Menu' }).first().click();
    await tablet.getByRole('button', { name: /^Mark unavailable.*Latte/ }).first().click();
    await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
    tabletHold.releaseOutgoing();
    await tablet.getByRole('link', { name: 'Back to orders' }).click();
    await expect(tabletCard(tablet, n)).toBeVisible();
    await expect(tablet.getByRole('alert').filter({ hasText: `Order ${n} changed before your tap went through. It's now Being made.` })).toBeVisible();
    await expect(tablet.getByRole('alert').filter({ hasText: "Can't mark ready until Sam chooses a swap or refund." })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('being_made');
    expect(t.status).toBe('being_made');
    expect(p.flags).toEqual(['swap_or_refund_needed']);
    expect(t.flags).toEqual(['swap_or_refund_needed']);
    expect(p.timestamps.some((s) => s.startsWith('Ready'))).toBe(false);
  });

  test('B6 under OQ 3 (menu effect): marking an option unavailable from one order also marks the same option on every other open order and on the phone menu, the same on both devices', async ({ stack, pair, browser }) => {
    const { phone, tablet } = pair;
    const other = await newPhone(browser);
    const guest = await newPhone(browser);
    try {
      await openTablet(tablet, stack);
      await openPhone(phone, stack);
      await openPhone(other.page, stack);
      await openPhone(guest.page, stack);
      const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
      const b = await placeOrder(other.page, { name: 'Ben', lines: [{ item: 'Flat white', options: ['Oat milk'] }, { item: 'Banana bread' }] });
      await expect(tabletCard(tablet, b)).toBeVisible();
      await tabletOpenDetail(tablet, a);
      await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
      await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
      await expect(tablet.getByRole('dialog')).toContainText(`Order ${b} (Ben)`); // T3 names the other affected order
      await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
      await expect(phoneCard(phone, a)).toContainText('Sorry, Latte is unavailable.');
      await expect(phoneCard(other.page, b)).toContainText('Sorry, Flat white is unavailable.');
      await tabletCloseDetail(tablet);
      const va = await expectAgree(phone, tablet, a);
      const vb = await expectAgree(other.page, tablet, b);
      expect(va.p.itemStates).toEqual(['unavailable']);
      expect(vb.p.itemStates).toEqual(['unavailable', 'normal']);
      expect(vb.t.itemStates).toEqual(['unavailable', 'normal']);
      expect(vb.p.flags).toEqual(['swap_or_refund_needed']);
      expect(vb.t.flags).toEqual(['swap_or_refund_needed']);
      // a customer starting a new order: the option is shown labelled "Unavailable" and can't be chosen
      await guest.page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      await expect(guest.page.getByRole('main')).toContainText('Oat milk');
      expect(await pageText(guest.page)).toMatch(/Oat milk[^]*Unavailable/);
      // its accessible name is "Oat milk, unavailable" (phone flow P2-2)
      const oat = guest.page.getByRole('main').getByLabel(/^Oat milk/);
      const disabled = (await oat.isDisabled({ timeout: 5000 })) || (await oat.getAttribute('aria-disabled', { timeout: 5000 })) === 'true';
      expect(disabled, 'the unavailable option cannot be chosen').toBe(true);
    } finally {
      await other.close();
      await guest.close();
    }
  });

  test('B8 + B9: the Menu screen changes the phone menu and cart at once, marks matching items in open orders on both devices, and Make available leaves open orders unchanged', async ({ stack, pair, browser }) => {
    const { phone, tablet } = pair;
    const shopper = await newPhone(browser);
    try {
      await openTablet(tablet, stack);
      await openPhone(phone, stack);
      await openPhone(shopper.page, stack);
      const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
      await expect(tabletCard(tablet, n)).toBeVisible();
      await tabletTap(tablet, 'Start making', n);
      // another customer has a Latte in the cart and has not paid
      await addToCart(shopper.page, { item: 'Latte', options: ['Oat milk'] });
      await shopper.page.getByRole('link', { name: 'Cart' }).click();
      await expect(shopper.page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
      // B8: the tablet marks Latte (whole menu item) unavailable
      await tablet.getByRole('link', { name: 'Menu' }).first().click();
      await tablet.getByRole('button', { name: /^Mark unavailable.*Latte/ }).first().click();
      await expect(tablet.getByRole('dialog')).toContainText(`Affects Order ${n} (Sam).`);
      await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
      // open order: item Unavailable, flag, notice: same on both
      await expect(phoneCard(phone, n)).toContainText('Sorry, Latte is unavailable. Choose a swap or a refund for it.');
      await tablet.getByRole('link', { name: 'Back to orders' }).click();
      const a = await expectAgree(phone, tablet, n);
      expect(a.p.itemStates).toEqual(['unavailable', 'normal']);
      expect(a.t.itemStates).toEqual(['unavailable', 'normal']);
      expect(a.p.flags).toEqual(['swap_or_refund_needed']);
      expect(a.t.flags).toEqual(['swap_or_refund_needed']);
      // phone cart: the matching item is marked Unavailable
      await expect(shopper.page.getByRole('main')).toContainText('Unavailable');
      // phone menu: Latte can't be added
      await shopper.page.goto(stack.phoneUrl);
      await expect(shopper.page.getByRole('link', { name: /^Latte/ })).toHaveCount(0);
      expect(await pageText(shopper.page)).toMatch(/Latte[^]*Unavailable/);
      // B9: Make available
      await tablet.getByRole('link', { name: 'Menu' }).first().click();
      await tablet.getByRole('button', { name: /^Make available.*Latte/ }).first().click();
      await shopper.page.reload();
      await expect(shopper.page.getByRole('link', { name: /^Latte/ })).toBeVisible();
      // open order unchanged: the item stays Unavailable, window carries on
      await tablet.getByRole('link', { name: 'Back to orders' }).click();
      const b = await expectAgree(phone, tablet, n);
      expect(b.p.itemStates).toEqual(['unavailable', 'normal']);
      expect(b.t.itemStates).toEqual(['unavailable', 'normal']);
      expect(b.p.flags).toEqual(['swap_or_refund_needed']);
    } finally {
      await shopper.close();
    }
  });
});
