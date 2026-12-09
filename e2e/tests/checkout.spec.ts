/**
 * Checkout: a double tap or a double send makes one order (§5.7, checkout key), and a declined
 * payment is not an order and can be retried (C2, §5.6).
 */
import { expect, test } from '../support/fixtures.ts';

test.describe('checkout', () => {
  test('§5.7: a double tap on Pay places one order', async ({ cafe: { phone, tablet } }) => {
    await tablet.open();
    await phone.open();
    await phone.goToCart([{ item: 'Latte' }]);
    await phone.chooseAndPay({ name: 'Sam' }, 2);
    const n = await phone.orderNumber();
    expect(n).toBe(1);
    await expect(tablet.cardIn('Received', n)).toBeVisible();
    // A hidden second order would have taken number 2: the next order is number 2, and the board
    // holds exactly the orders placed.
    await phone.page.goto(`${phone.url}/?dev`);
    const second = await phone.placeOrder({ name: 'Sam' });
    expect(second).toBe(2);
    await expect(tablet.cardIn('Received', 2)).toBeVisible();
    await expect(tablet.page.getByRole('article')).toHaveCount(2);
  });

  test('§5.7: the same checkout sent twice on the wire (same request, same key) is one order', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    phone.hold.duplicateCheckouts = true;
    const n = await phone.placeOrder({ name: 'Sam' });
    expect(n).toBe(1);
    await expect(tablet.cardIn('Received', 1)).toBeVisible();
    phone.hold.duplicateCheckouts = false;
    await phone.page.goto(`${phone.url}/?dev`);
    expect(await phone.placeOrder({ name: 'Sam' })).toBe(2);
    await expect(tablet.page.getByRole('article')).toHaveCount(2);
  });

  test('C2: a declined payment places no order and shows nothing on the tablet; Try again then succeeds', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    await phone.dev('Fail the next payment');
    await phone.goToCart([{ item: 'Latte' }]);
    await phone.chooseAndPay({ name: 'Sam' });
    await expect(
      phone.page.getByText(
        "Your payment didn't go through. You haven't been charged. Check your details and try again.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(tablet.page.getByRole('article')).toHaveCount(0);

    await phone.page.getByRole('button', { name: 'Try again' }).click();
    const n = await phone.orderNumber();
    expect(n).toBe(1); // the failed attempt did not use a number
    await phone.expectStatus(n, 'Received');
    await expect(tablet.cardIn('Received', n)).toBeVisible();
    await expect(tablet.page.getByRole('article')).toHaveCount(1);
  });
});
