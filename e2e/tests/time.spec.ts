/**
 * Rules the server runs on its clock, moved with the dev tools: S2 Running late, B7 Add 5 min,
 * S3 Pickup overdue, S4 closing sweep (and the S9 closing of ordering).
 */
import { expect, test } from '../support/fixtures.ts';

test.describe('time rules', () => {
  test('S2 + B7: Running late on both apps; Add 5 min moves the ready-by time, and the flag goes when it is no longer late', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder();
    await tablet.tap('Start making', n);
    await tablet.dev('+10 s');
    await expect(tablet.action('Undo', n)).toBeHidden();

    // Server clock 10:15, ready-by 10:10: Running late.
    await tablet.dev('+15 min');
    await expect(phone.order(n).getByText('Running late.', { exact: true })).toBeVisible();
    await expect(phone.order(n).getByText("We're working on it.", { exact: true })).toBeVisible();
    await expect(
      tablet.cardIn('Being made', n).getByText('Running late', { exact: true }),
    ).toBeVisible();
    await expect(tablet.action('Add 5 min', n)).toBeVisible();

    // First tap: ready-by 10:15, still not after the clock, so still late.
    await tablet.tap('Add 5 min', n);
    await expect(phone.order(n)).toContainText('Ready around 10:15 AM');
    await expect(tablet.cardIn('Being made', n)).toContainText('Ready around 10:15 AM');
    await expect(
      phone.page.getByText('Now ready around 10:15 AM', { exact: false }).first(),
    ).toBeAttached();
    await expect(phone.order(n).getByText('Running late.', { exact: true })).toBeVisible();

    // Second tap: ready-by 10:20; the flag clears on both and the button goes.
    await tablet.tap('Add 5 min', n);
    await expect(phone.order(n)).toContainText('Now ready around 10:20 AM.');
    await expect(tablet.cardIn('Being made', n)).toContainText('Now ready around 10:20 AM.');
    await expect(phone.order(n).getByText('Running late.', { exact: true })).toBeHidden();
    await expect(
      tablet.cardIn('Being made', n).getByText('Running late', { exact: true }),
    ).toBeHidden();
    await expect(tablet.action('Add 5 min', n)).toBeHidden();
  });

  test('S3: Pickup overdue 15 minutes after Ready; the tablet flags it and the phone says the order is waiting', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder();
    await tablet.tap('Start making', n);
    await tablet.tap('Mark ready', n);
    await phone.expectStatus(n, 'Ready');
    await tablet.dev('+10 s');
    await expect(tablet.cardIn('Ready', n).getByText('Pickup overdue')).toBeHidden();

    await tablet.dev('+15 min');
    await expect(
      tablet.cardIn('Ready', n).getByText('Pickup overdue', { exact: true }),
    ).toBeVisible();
    await expect(
      phone.order(n).getByText('Your order is waiting at the counter.', { exact: true }),
    ).toBeVisible();
    await phone.expectStatus(n, 'Ready');
    // Picking it up clears the flag everywhere.
    await tablet.tap('Mark picked up', n);
    await phone.expectStatus(n, 'Picked up');
    await expect(phone.order(n)).not.toContainText('waiting at the counter');
  });

  test('S4: the closing sweep cancels what was not made or not picked up, with the right reason on each app', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    // Order A is Ready and never picked up; order B is still Received.
    const a = await phone.placeOrder({ name: 'Ann' });
    await tablet.tap('Start making', a);
    await tablet.tap('Mark ready', a);
    await phone.expectStatus(a, 'Ready');
    await phone.page.goto(`${phone.url}/?dev`);
    const b = await phone.placeOrder({ name: 'Ben', lines: [{ item: 'Banana bread' }] });
    await expect(tablet.cardIn('Received', b)).toBeVisible();

    await tablet.dev('To closing');

    // Phone, order B (on screen): not made, refunded.
    await phone.expectStatus(b, 'Canceled');
    await expect(
      phone.order(b).getByText('Not made before closing', { exact: true }),
    ).toBeVisible();
    await expect(phone.order(b)).toContainText('Canceled 5:00 PM');
    await expect(phone.order(b)).toContainText('Total refunded $3.00');
    // Tablet: the sweep leaves nothing to check; both are in Finished today with their reasons.
    await expect(tablet.card(a)).toBeHidden();
    await expect(tablet.card(b)).toBeHidden();
    await tablet.page.getByRole('link', { name: 'Finished today' }).click();
    const finished = tablet.page.getByRole('main');
    await expect(finished.getByRole('article', { name: `Order ${a}`, exact: true })).toContainText(
      'Not picked up',
    );
    await expect(finished.getByRole('article', { name: `Order ${b}`, exact: true })).toContainText(
      'Not made before closing',
    );
    // Phone, order A, from Your orders: not picked up, not refunded.
    await phone.page.getByRole('link', { name: 'Back to menu' }).click();
    await phone.page.getByRole('link', { name: `View order ${a}` }).click();
    await phone.expectStatus(a, 'Canceled');
    await expect(phone.order(a).getByText('Not picked up', { exact: true })).toBeVisible();
    await expect(phone.order(a)).toContainText(
      "This order wasn't picked up before closing. If you need help, talk to us at the counter.",
    );
    await expect(phone.order(a)).not.toContainText('Total refunded');
    // Ordering is closed for new carts (S9).
    await phone.page.getByRole('link', { name: 'Back to menu' }).click();
    await expect(phone.page.getByRole('link', { name: `View order ${a}` })).toBeVisible();
  });

  test('S5 + S6 + S9: ordering pauses after 2 minutes without a tablet and resumes when it is back; closing ends ordering', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const menu = phone.page.getByRole('main');
    await expect(menu.getByText(/Ordering ahead is paused/)).toBeHidden();

    // The tablet goes away; 4 minutes later (server clock) ordering is paused for customers.
    await tablet.dev('Drop tablets for 30 s');
    await expect(
      tablet.page.getByRole('status').filter({ hasText: /Tablet offline/ }),
    ).toBeVisible();
    await phone.dev('+4 min');
    await expect(
      phone.page.getByText(
        'Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.',
        { exact: true },
      ),
    ).toBeVisible();

    // The tablet is back: it says so (and that customers can order), and the phone resumes.
    await tablet.dev('Restore connections');
    await expect(
      tablet.page.getByText('Back online. Customers can order again.').first(),
    ).toBeAttached();
    await expect(
      phone.page.getByText('Ordering ahead is back on. You can place your order now.', {
        exact: true,
      }),
    ).toBeVisible();
    await expect(menu.getByText(/Ordering ahead is paused/)).toBeHidden();

    // S9: at closing time ordering ends for everyone.
    await tablet.dev('To closing');
    await expect(
      phone.page.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\./).first(),
    ).toBeVisible();
  });
});
