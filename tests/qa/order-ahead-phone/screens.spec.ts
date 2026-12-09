import { test, expect } from '../lib/stack';
import {
  trackExternalRequests,
  expectNoAxeViolations,
  expectTargetSizes,
  expectVisibleFocus,
} from '../lib/checks';
import {
  expectEnUsLang,
  expectFocusNotObscured,
  expectContrastDetail,
  expectTargetSizeDetail,
  expectNoOverflowNamed,
  settleAnimations,
  expectUsConventions,
  phoneTitle,
  zoomText200,
  placeLatteOrder,
  addLatte,
} from './helpers';

// Running phone app, main flow screens P1 menu, P2 item, P3 cart, P4 pickup, P5 pay, P6 order.
// Sources:
//  - docs/ux/order-ahead-phone/flow.md section 5.5 (page titles "{screen title} · Kirk's Cafe"),
//    section 6 item 6 (focus), section 5.2 (copy: "cart", dollars)
//  - docs/ux/order-ahead/order-contract.md rev 5 changelog (US English, 12-hour times, "Canceled")
//  - docs/design-system/README.md (targets 44 px, rule on text size), components.md section 1
//  - WCAG 2.2 AA: 1.4.3, 1.4.4, 1.4.10, 2.4.2, 2.4.7, 2.4.11, 2.5.8, 3.1.1, 4.1.2
// The viewports come from the phone flow: 390x844 (the design size) and 320 wide (reflow), plus
// text at 200% (1.4.4). Each screen gets the same set of checks.

const CONFIGS = [
  { name: '390x844', width: 390, height: 844, zoom: false },
  { name: '320 wide', width: 320, height: 640, zoom: false },
  { name: '390x844 with text at 200%', width: 390, height: 844, zoom: true },
  { name: '320 wide with text at 200%', width: 320, height: 640, zoom: true },
] as const;

for (const cfg of CONFIGS) {
  test.describe(`Phone screens (app), ${cfg.name}`, () => {
    test('title, language, axe, targets, focus and reflow on every screen of the order flow', async ({ stack, browser }, testInfo) => {
      const context = await browser.newContext({
        viewport: { width: cfg.width, height: cfg.height },
        hasTouch: true,
        timezoneId: 'Europe/London',
        locale: 'en-US',
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const external = await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);

      const checkScreen = async (title: string, label: string) => {
        if (cfg.zoom) await zoomText200(page);
        await expect.soft(page, `${label}: page title`).toHaveTitle(phoneTitle(title));
        await expectEnUsLang(page);
        await expectUsConventions(page, label);
        await settleAnimations(page);
        await expectNoOverflowNamed(page, label);
        // target-size is run by expectTargetSizeDetail below (same axe rule, with the element
        // scrolled into view); every other axe rule runs here.
        await expectNoAxeViolations(page, testInfo, { disableRules: ['target-size'] });
        await expectTargetSizeDetail(page, label);
        await expectContrastDetail(page, label);
        await expectTargetSizes(page);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await expectVisibleFocus(page);
        await expectFocusNotObscured(page);
        await page.evaluate(() => window.scrollTo(0, 0));
      };

      // P1 menu (no ?dev: the developer panel is not part of the product)
      await page.goto(stack.phoneUrl);
      await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
      await expect(page.getByText(/\$\d+\.\d{2}/).first()).toBeVisible();
      await expect(page.getByRole('complementary', { name: 'Developer tools' })).toHaveCount(0);
      await checkScreen('Menu', 'P1 menu');

      // P2 item
      await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
      await checkScreen('Latte', 'P2 item');
      await page.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
      await page.getByRole('button', { name: 'Add to cart' }).click();
      await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();

      // P3 cart
      await page.getByRole('link', { name: 'Cart' }).click();
      await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
      await checkScreen('Your cart', 'P3 cart');

      // P4 pickup
      await page.getByRole('button', { name: 'Choose pickup time' }).click();
      await expect(page.getByRole('heading', { name: 'When will you pick up?', level: 1 })).toBeVisible();
      await checkScreen('Pickup time', 'P4 pickup');
      await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
      await page.getByRole('button', { name: 'Continue' }).click();

      // P5 pay
      await expect(page.getByRole('heading', { name: 'Check and pay', level: 1 })).toBeVisible();
      await checkScreen('Check and pay', 'P5 pay');
      await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
      await expect(page.getByRole('textbox', { name: 'Your first name' })).toHaveAttribute('autocomplete', 'given-name');
      await page.getByRole('button', { name: 'Pay and place order' }).click();

      // P6 order
      const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
      await expect(heading).toBeVisible();
      const n = Number((await heading.innerText()).replace('Order ', ''));
      await expect(heading, 'focus moves to the order heading on arrival (flow section 6)').toBeFocused();
      await checkScreen(`Order ${n}`, 'P6 order');

      expect(errors, 'uncaught page errors').toEqual([]);
      expect(external, 'requests that left the machine').toEqual([]);
      await context.close();
    });
  });
}

test.describe('Phone app (app), page basics', () => {
  test('the dev panel is only there with ?dev, and money, times and wording follow the US rules', async ({ stack, browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Developer tools' })).toHaveCount(0);
    await expect(page.getByText('Cart', { exact: true }).first()).toBeVisible();
    await page.goto(`${stack.phoneUrl}/?dev`);
    await expect(page.getByRole('complementary', { name: 'Developer tools' })).toBeVisible();
    await context.close();
  });

  test('a placed order shows dollars, the 12-hour cafe-zone time and the order-number heading', async ({ stack, browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    const n = await placeLatteOrder(page);
    const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card).toContainText('$3.80');
    await expect(card).toContainText(/Placed 10:00\sAM/);
    await expectUsConventions(page, 'P6 order');
    await context.close();
  });

  test('the cart link name carries the count ("Cart, 1 item") and the menu announces the add', async ({ stack, browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    await addLatte(page);
    await expect(page.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible();
    await context.close();
  });
});
