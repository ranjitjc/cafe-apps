/**
 * Copy checks on both apps against the contract's wording (US conventions, rev 5): dollars, "cart"
 * (never "basket"), "Canceled" (never "Cancelled"), and 12-hour times in the cafe's zone. The
 * browser runs in Europe/London, so a 24-hour or London time would show up here.
 */
import { expect, test } from '../support/fixtures.ts';

const TIME_24H = /(?<!\d)(1[3-9]|2[0-3]):\d{2}(?!\s?[AP]M)/;
const TIME_12H = /\d{1,2}:\d{2}\s(AM|PM)/;

test.describe('copy', () => {
  test('US wording on every phone screen of an order, and "Canceled" on both apps', async ({
    cafe: { phone, tablet },
  }) => {
    await tablet.open();
    await phone.open();
    const menu = phone.page.getByRole('main');
    await expect(menu).toContainText('from $3.40');
    await expect(menu).toContainText('$2.50');
    await expect(phone.page.getByRole('link', { name: 'Cart' })).toBeVisible();

    await phone.addToCart({ item: 'Latte', options: ['Oat milk'] });
    await phone.page.getByRole('link', { name: 'Cart' }).click();
    await expect(phone.page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
    await expect(phone.page.getByRole('main')).toContainText('Total $3.80');
    await phone.page.getByRole('button', { name: 'Choose pickup time' }).click();
    await phone.page
      .getByRole('radio', { name: 'Later today', exact: true })
      .check({ force: true });
    // Pickup slots are 12-hour, cafe zone: the clock is 10:00 AM there (3:00 PM in London).
    const pickup = phone.page.getByRole('main');
    await expect(pickup).toContainText(TIME_12H);
    await expect(pickup).not.toContainText(TIME_24H);
    // The first slot is 30 minutes on: 10:30 AM in the cafe's zone (a London render would say 3:30 PM).
    await expect(pickup).toContainText(/Pickup time10:30\sAM10:45\sAM/);

    // Back to the cart to place an ASAP order and cancel it.
    await phone.page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
    await phone.page.getByRole('button', { name: 'Continue' }).click();
    await phone.page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
    await expect(phone.page.getByRole('main')).toContainText('Total $3.80');
    await phone.page.getByRole('button', { name: 'Pay and place order' }).click();
    const n = await phone.orderNumber();
    await expect(phone.order(n)).toContainText(TIME_12H);
    await expect(tablet.cardIn('Received', n)).toContainText(TIME_12H);
    await expect(tablet.page.getByRole('banner')).toContainText(/Orders\s*10:00\sAM/);

    await phone.order(n).getByRole('button', { name: 'Cancel order' }).click();
    await phone.page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    await expect(phone.order(n).getByText('Canceled', { exact: true })).toBeVisible();
    await expect(tablet.card(n).getByText('Canceled', { exact: true })).toBeVisible();
    for (const page of [phone.page, tablet.page]) {
      const text = await page.getByRole('main').innerText();
      expect(text).not.toMatch(/Cancelled|basket|£|colour/i);
      expect(text).not.toMatch(TIME_24H);
    }
  });
});
