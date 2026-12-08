/**
 * Unavailable items: B6 (mark unavailable from an order), C5 (swap), C6 (refund), S1 (the choice
 * window), OC-36 and OC-48 wording (Mark ready blocked until the customer chooses).
 */
import { expect, test } from '../support/fixtures.ts';

const TWO_ITEMS = [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }];

test.describe('unavailable items', () => {
  test('B6 + C5: the tablet marks the latte unavailable, the phone swaps it, the tablet reacts and Mark ready opens up', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder({ name: 'Sam', lines: TWO_ITEMS });
    await tablet.tap('Start making', n);
    await phone.expectStatus(n, 'Being made');

    await tablet.openDetail(n);
    await tablet.markUnavailableFromDetail('Latte', 'Oat milk only');

    // Tablet: flag, reason, and Mark ready blocked (OC-36 / OC-48 wording).
    const detail = tablet.page.getByRole('article', { name: `Order ${n}, Sam` });
    await expect(detail).toContainText('Swap or refund needed.');
    await expect(detail).toContainText('Waiting for Sam');
    await expect(
      detail.getByText("Can't mark ready until Sam chooses a swap or refund."),
    ).toBeVisible();
    await expect(tablet.detailAction('Mark ready', n)).toHaveAttribute('aria-disabled', 'true');
    await expect(
      tablet.page.getByText("Oat milk is unavailable. Customers can't choose it."),
    ).toBeVisible();
    // Phone: the choice, with the 5-minute window.
    const card = phone.order(n);
    await expect(card).toContainText('Swap or refund needed');
    await expect(card).toContainText(
      'Sorry, Latte is unavailable. Choose a swap or a refund for it.',
    );
    await expect(card).toContainText("Choose within 5 min or we'll refund it.");
    await expect(card.getByRole('button', { name: 'Refund this item, Latte' })).toBeVisible();

    // The customer swaps for an Americano ($0.90 less).
    await card.getByRole('link', { name: 'Choose a swap for Latte' }).click();
    await phone.page.getByRole('link', { name: /^Americano/ }).click();
    await expect(phone.page.getByText("We'll refund the difference of $0.90.")).toBeVisible();
    await phone.page.getByRole('button', { name: 'Swap for Americano' }).click();

    await expect(phone.page.getByText("Thanks, we'll make Americano instead.")).toBeVisible();
    await expect(card).toContainText('Swapped from Latte');
    await expect(card).toContainText('1 x Americano');
    await expect(card).toContainText('Partly refunded');
    await expect(card).toContainText('Total refunded $0.90');
    // Tablet reacts: swap shown, change to check, Mark ready allowed again.
    await expect(detail).toContainText('Swapped from Latte');
    await expect(detail).toContainText('1 x Americano');
    await expect(detail).toContainText('Total refunded $0.90');
    await expect(detail.getByText('Check this order', { exact: true })).toBeVisible();
    await expect(tablet.detailAction('Mark ready', n)).not.toHaveAttribute('aria-disabled', 'true');
    await expect(detail.getByText("Can't mark ready until", { exact: false })).toBeHidden();

    await tablet.closeDetail();
    await tablet.tap('Got it', n);
    await tablet.tap('Mark ready', n);
    await expect(tablet.cardIn('Ready', n)).toBeVisible();
    await phone.expectStatus(n, 'Ready');
  });

  test('B6 + C6: the customer refunds the unavailable item; the tablet reacts and the rest of the order goes on', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder({ name: 'Sam', lines: TWO_ITEMS });
    await tablet.tap('Start making', n);
    await tablet.openDetail(n);
    await tablet.markUnavailableFromDetail('Latte', 'Oat milk only');
    const detail = tablet.page.getByRole('article', { name: `Order ${n}, Sam` });
    await expect(tablet.detailAction('Mark ready', n)).toHaveAttribute('aria-disabled', 'true');

    const card = phone.order(n);
    await card.getByRole('button', { name: 'Refund this item, Latte' }).click();
    await expect(phone.page.getByText("We've refunded $3.80 for Latte.")).toBeVisible();
    await expect(card).toContainText('Partly refunded');
    await expect(card).toContainText('Total refunded $3.80');
    await phone.expectStatus(n, 'Being made');

    await expect(detail).toContainText('Total refunded $3.80');
    await expect(detail).toContainText('Partly refunded');
    await expect(tablet.detailAction('Mark ready', n)).not.toHaveAttribute('aria-disabled', 'true');
    await tablet.detailAction('Mark ready', n).click();
    await phone.expectStatus(n, 'Ready');
  });

  test('B6 + C6: refunding the last item cancels the order as All items unavailable on both apps', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder({ name: 'Sam' });
    await tablet.tap('Start making', n);
    await tablet.openDetail(n);
    await tablet.markUnavailableFromDetail('Latte', 'Latte, whole item');
    await phone.order(n).getByRole('button', { name: 'Refund this item, Latte' }).click();

    await phone.expectStatus(n, 'Canceled');
    await expect(phone.order(n).getByText('All items unavailable', { exact: true })).toBeVisible();
    await expect(phone.order(n)).toContainText('Total refunded $3.80');
    await tablet.closeDetail();
    const card = tablet.card(n);
    await expect(card.getByText('Canceled', { exact: true })).toBeVisible();
    await expect(card.getByText('All items unavailable', { exact: true })).toBeVisible();
    await expect(card.getByText('Check this order', { exact: true })).toBeVisible();
  });

  test('S1: when the 5-minute choice window ends the item is refunded by the system on both apps', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const n = await phone.placeOrder({ name: 'Sam', lines: TWO_ITEMS });
    await tablet.tap('Start making', n);
    await tablet.openDetail(n);
    await tablet.markUnavailableFromDetail('Latte', 'Oat milk only');
    await expect(phone.order(n)).toContainText("Choose within 5 min or we'll refund it.");

    await tablet.dev('+5 min');
    const card = phone.order(n);
    await expect(card).toContainText('Total refunded $3.80');
    await expect(card.getByRole('button', { name: 'Refund this item, Latte' })).toBeHidden();
    const detail = tablet.page.getByRole('article', { name: `Order ${n}, Sam` });
    await expect(detail).toContainText('Total refunded $3.80');
    await expect(tablet.detailAction('Mark ready', n)).not.toHaveAttribute('aria-disabled', 'true');
  });
});
