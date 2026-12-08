/**
 * Customer cancel (C3, C4) and the system cancels that follow from it (S7 refund wording).
 */
import { expect, test } from '../support/fixtures.ts';

test.describe('cancel', () => {
  test('C3: the customer cancels while Received; both apps say Canceled, with the right reason and refund', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder({ name: 'Sam' });
    await expect(tablet.cardIn('Received', n)).toBeVisible();

    await phone.order(n).getByRole('button', { name: 'Cancel order' }).click();
    const dialog = phone.page.getByRole('dialog', {
      name: `Cancel order ${n}? We'll refund $3.80.`,
    });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel order' }).click();

    // Phone: customer wording.
    await phone.expectStatus(n, 'Canceled', "You canceled this order. We've refunded $3.80.");
    await expect(phone.order(n).getByText('Canceled by you', { exact: true })).toBeVisible();
    await expect(phone.order(n).getByText('Refunded', { exact: true })).toBeVisible();
    // Tablet: barista wording; the card stays, marked, until "Got it".
    const card = tablet.card(n);
    await expect(card.getByText('Canceled', { exact: true })).toBeVisible();
    await expect(card.getByText('Canceled by customer', { exact: true })).toBeVisible();
    await expect(card.getByText('Check this order', { exact: true })).toBeVisible();
    await expect(tablet.page.getByText('1 order to check', { exact: true })).toBeVisible();
    // Neither app offers anything more on this order.
    await expect(phone.order(n).getByRole('button', { name: 'Cancel order' })).toBeHidden();
    await expect(tablet.action('Start making', n)).toBeHidden();

    await tablet.tap('Got it', n);
    await expect(tablet.card(n)).toBeHidden();
    await phone.expectStatus(n, 'Canceled');
    await tablet.page.getByRole('link', { name: 'Finished today' }).click();
    await expect(tablet.page.getByRole('main')).toContainText(`Order ${n}`);
  });

  test('C4: a cancel that reaches the server after Start making is refused as too late, and both apps agree it is Being made', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder();
    await expect(tablet.cardIn('Received', n)).toBeVisible();

    // The phone has not heard yet that the barista started: hold its updates, then act.
    phone.hold.start();
    await tablet.tap('Start making', n);
    await expect(tablet.cardIn('Being made', n)).toBeVisible();
    await expect.poll(() => phone.hold.heldCount).toBeGreaterThan(0);
    await phone.expectStatus(n, 'Received');

    await phone.order(n).getByRole('button', { name: 'Cancel order' }).click();
    await phone.page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();

    await expect(
      phone.page.getByText(
        "We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter.",
        { exact: true },
      ),
    ).toBeVisible();
    // The refusal brought the current order with it: Being made on the phone, no Cancel order.
    await phone.expectStatus(n, 'Being made');
    await expect(phone.order(n).getByRole('button', { name: 'Cancel order' })).toBeHidden();
    // The tablet never saw a cancel.
    await expect(tablet.cardIn('Being made', n)).toBeVisible();
    await expect(tablet.card(n).getByText('Check this order')).toBeHidden();
    phone.hold.release();
    await phone.expectStatus(n, 'Being made');
  });
});
