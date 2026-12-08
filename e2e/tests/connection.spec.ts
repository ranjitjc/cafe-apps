/**
 * Connection loss and catch-up (§5.5): each app goes offline through the dev tools, the other
 * carries on, and the reconnect snapshot brings the first one back in line with the server.
 */
import { expect, test } from '../support/fixtures.ts';

// \s: the app's 12-hour time may separate AM/PM with a narrow no-break space (Intl, en-US).
const TIME = '\\d{1,2}:\\d{2}\\s[AP]M';

test.describe('offline and reconnect', () => {
  test('§5.5 phone offline: it says so, and on reconnect catches up with a full snapshot and matches the tablet', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder();
    await expect(tablet.cardIn('Received', n)).toBeVisible();

    await phone.dev('Drop me and refuse reconnects for 30 s');
    await expect(
      phone.page
        .getByRole('status')
        .filter({ hasText: new RegExp(`You're offline\\. Last updated ${TIME}\\s*\\.`) }),
    ).toBeVisible();
    // The order page says what it can't do meanwhile.
    await expect(phone.order(n).getByRole('button', { name: 'Cancel order' })).toBeDisabled();
    await expect(phone.order(n).getByText("You can cancel once you're back online.")).toBeVisible();
    // While the phone is away the order moves on twice and the clock runs.
    await tablet.tap('Start making', n);
    await tablet.dev('+10 s');
    await tablet.tap('Mark ready', n);
    await expect(tablet.cardIn('Ready', n)).toBeVisible();
    // The phone has not heard: it still shows what it last knew.
    await phone.expectStatus(n, 'Received');

    await tablet.dev('Restore connections');
    await phone.expectStatus(n, 'Ready', 'Your order is ready. Pick it up at the counter.');
    await expect(phone.page.getByRole('status').filter({ hasText: /You're offline/ })).toBeHidden();
    await expect(phone.order(n)).not.toContainText('Ready around');
    await expect(tablet.cardIn('Ready', n)).not.toContainText('Ready around');
    // And it is live again: the next change arrives without a reload.
    await tablet.tap('Mark picked up', n);
    await phone.expectStatus(n, 'Picked up');
  });

  test('§5.5 tablet offline: it says so, and on reconnect shows the cancel and the new order the phone made meanwhile', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const a = await phone.placeOrder({ name: 'Ann' });
    await expect(tablet.cardIn('Received', a)).toBeVisible();

    await tablet.dev('Drop tablets for 30 s');
    await expect(
      tablet.page.getByRole('status').filter({
        hasText: new RegExp(
          `Tablet offline\\. Last updated ${TIME}\\s*\\. Orders may be out of date\\.`,
        ),
      }),
    ).toBeVisible();
    // Actions are blocked with a reason while offline.
    await expect(tablet.action('Start making', a)).toBeDisabled();
    await expect(
      tablet.card(a).getByText("Can't be used while the tablet is offline."),
    ).toBeVisible();

    // Meanwhile the phone cancels A and places B.
    await phone.order(a).getByRole('button', { name: 'Cancel order' }).click();
    await phone.page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    await phone.expectStatus(a, 'Canceled');
    await phone.page.getByRole('link', { name: 'Back to menu' }).click();
    const b = await phone.placeOrder({ name: 'Ben', lines: [{ item: 'Banana bread' }] });
    // The tablet is stale: A still looks Received, B is unknown.
    await expect(tablet.card(b)).toBeHidden();

    await tablet.dev('Restore connections');
    await expect(
      tablet.page.getByRole('status').filter({ hasText: /Tablet offline/ }),
    ).toBeHidden();
    await expect(tablet.cardIn('Received', b)).toBeVisible();
    await expect(tablet.cardIn('Received', b).getByText('Just in', { exact: true })).toBeVisible();
    const cardA = tablet.card(a);
    await expect(cardA.getByText('Canceled by customer', { exact: true })).toBeVisible();
    await expect(cardA.getByText('Check this order', { exact: true })).toBeVisible();
    // And live again: the tablet's next action reaches the phone.
    await tablet.tap('Start making', b);
    await expect(phone.page.getByRole('heading', { name: `Order ${b}`, level: 1 })).toBeVisible();
    await phone.expectStatus(b, 'Being made');
  });
});
