/**
 * Happy path and Undo through the real server. Contract rows covered are in each test's name:
 * C1 (order placed), B1 to B5 (barista actions and their Undo), S10 (ready confirmed).
 * Both apps are checked after every step: what the phone says and where the tablet shows the order.
 */
import { expect, test } from '../support/fixtures.ts';

test.describe('lifecycle', () => {
  test('C1 + B1 + B3 + S10 + B5: place, start, ready, ready confirmed, picked up; phone and tablet agree at every step', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();

    // C1: the phone places the order; the tablet shows it in Received with "Just in".
    const n = await phone.placeOrder({ name: 'Sam' });
    await phone.expectStatus(n, 'Received', "We've got your order. We'll start making it soon.");
    await expect(tablet.cardIn('Received', n)).toBeVisible();
    await expect(tablet.cardIn('Received', n).getByText('Just in', { exact: true })).toBeVisible();
    // Copy: dollars, 12-hour times in the cafe zone (the browser runs in London), same on both.
    await expect(phone.order(n)).toContainText('Total $3.80');
    await expect(phone.order(n)).toContainText('Ready around 10:10 AM');
    await expect(phone.order(n)).toContainText('Placed 10:00 AM');
    await expect(tablet.cardIn('Received', n)).toContainText('Ready around 10:10 AM');
    await expect(tablet.cardIn('Received', n)).toContainText('Placed 10:00 AM');

    // B1: Start making. The customer can no longer cancel.
    await tablet.tap('Start making', n);
    await expect(tablet.cardIn('Being made', n)).toBeVisible();
    await phone.expectStatus(n, 'Being made', 'Your order is being made now.');
    await expect(phone.order(n).getByRole('button', { name: 'Cancel order' })).toBeHidden();

    // B3: Mark ready. The phone says Ready at once and drops the ready-by line.
    await tablet.tap('Mark ready', n);
    await expect(tablet.cardIn('Ready', n)).toBeVisible();
    await phone.expectStatus(n, 'Ready', 'Your order is ready. Pick it up at the counter.');
    await expect(phone.order(n)).not.toContainText('Ready around');

    // S10: when the Undo window ends, the order stays Ready on both and Undo goes.
    await expect(tablet.action('Undo', n)).toBeVisible();
    await tablet.dev('+10 s');
    await expect(tablet.action('Undo', n)).toBeHidden();
    await phone.expectStatus(n, 'Ready');
    await expect(tablet.cardIn('Ready', n)).toBeVisible();

    // B5: Mark picked up. The order leaves the board; the phone shows Picked up.
    await tablet.tap('Mark picked up', n);
    await expect(tablet.card(n)).toBeHidden();
    await phone.expectStatus(n, 'Picked up', "You've picked up this order. Enjoy!");
    await tablet.page.getByRole('link', { name: 'Finished today' }).click();
    await expect(tablet.page.getByRole('main')).toContainText(`Order ${n}`);
  });

  test('B2: Undo Start making puts the order back to Received on both, and cancel is offered again', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder();
    await tablet.tap('Start making', n);
    await phone.expectStatus(n, 'Being made');
    await expect(phone.order(n).getByRole('button', { name: 'Cancel order' })).toBeHidden();

    await tablet.tap('Undo', n);
    await expect(tablet.cardIn('Received', n)).toBeVisible();
    await phone.expectStatus(n, 'Received', "We've got your order. We'll start making it soon.");
    await expect(phone.order(n).getByRole('button', { name: 'Cancel order' })).toBeVisible();
    await expect(phone.order(n)).toContainText('Ready around 10:10 AM');
    await expect(tablet.cardIn('Received', n)).toContainText('Ready around 10:10 AM');
  });

  test('B2 + B3 + B4: the Undo window on Start making ends after 10 s; Undo Mark ready brings the ready-by line back', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder();
    await tablet.tap('Start making', n);
    await expect(tablet.action('Undo', n)).toBeVisible();
    await tablet.dev('+10 s');
    // Window over: no Undo, Mark ready is the action.
    await expect(tablet.action('Undo', n)).toBeHidden();
    await expect(tablet.action('Mark ready', n)).toBeVisible();

    await tablet.tap('Mark ready', n);
    await phone.expectStatus(n, 'Ready');
    await expect(phone.order(n)).not.toContainText('Ready around');
    await expect(tablet.cardIn('Ready', n)).not.toContainText('Ready around');

    // B4: Undo inside its window: Being made again, ready-by line back, on both.
    await tablet.tap('Undo', n);
    await expect(tablet.cardIn('Being made', n)).toBeVisible();
    await phone.expectStatus(n, 'Being made', 'Your order is being made now.');
    await expect(phone.order(n)).toContainText('Ready around 10:10 AM');
    await expect(tablet.cardIn('Being made', n)).toContainText('Ready around 10:10 AM');
    // The window of the first Undo does not come back.
    await expect(tablet.action('Undo', n)).toBeHidden();
  });
});
