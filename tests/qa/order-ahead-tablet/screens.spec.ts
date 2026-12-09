import type { Page } from '@playwright/test';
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
  expectNoOverflowNamed,
  settleAnimations,
  expectUsConventions,
  placeLatteOrder,
  zoomText200,
  SEP,
} from '../order-ahead-phone/helpers';

// Running tablet app, screens T0 start, T1 orders, T2 order detail, T3 mark-unavailable dialog,
// T4 Finished today, T5 Menu, T6 Menu dialog.
// Sources:
//  - docs/ux/order-ahead-tablet/flow.md section 4.5 (page titles "{screen title} · Kirk's Cafe
//    counter"), section 2.15 (focus rules 1 to 5), state inventory T0 to T6
//  - docs/ux/order-ahead/order-contract.md rev 5 (US English, 12-hour times, "Canceled")
//  - docs/design-system/README.md (targets 44 px), patterns.md section 1 (TabletPage, sticky header)
//  - docs/build/order-ahead-tablet.md section 2 (code layout), section 5 (accessibility)
//  - WCAG 2.2 AA: 1.4.3, 1.4.4, 1.4.10, 2.4.2, 2.4.3, 2.4.7, 2.4.11, 2.5.8, 3.1.1, 4.1.2
// Viewports from the tablet flow: 1194x834 (design size), 1024 and 1366 wide (breakpoint and
// large tablet), and text at 200% (WCAG 1.4.4).

export const APP = "Kirk's Cafe counter";
export const tabletTitle = (screen: string) => `${screen}${SEP}${APP}`;

const CONFIGS = [
  { name: '1194x834', width: 1194, height: 834, zoom: false },
  { name: '1024x768', width: 1024, height: 768, zoom: false },
  { name: '1366x1024', width: 1366, height: 1024, zoom: false },
  { name: '1194x834 with text at 200%', width: 1194, height: 834, zoom: true },
  { name: '1024x768 with text at 200%', width: 1024, height: 768, zoom: true },
] as const;

for (const cfg of CONFIGS) {
  test.describe(`Tablet screens (app), ${cfg.name}`, () => {
    test('title, language, axe, targets, focus and reflow on T0 to T6', async ({ stack, browser }, testInfo) => {
      const phoneCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        timezoneId: 'Europe/London',
        locale: 'en-US',
      });
      const phone = await phoneCtx.newPage();
      await phone.goto(stack.phoneUrl);
      const n = await placeLatteOrder(phone);

      const ctx = await browser.newContext({
        viewport: { width: cfg.width, height: cfg.height },
        hasTouch: true,
        timezoneId: 'Europe/London',
        locale: 'en-US',
      });
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const external = await trackExternalRequests(page, [stack.tabletUrl, stack.serverUrl]);

      const checkScreen = async (title: string, label: string) => {
        if (cfg.zoom) await zoomText200(page);
        await expect.soft(page, `${label}: page title`).toHaveTitle(title);
        await expectEnUsLang(page);
        await expectUsConventions(page, label);
        await settleAnimations(page);
        await expectNoOverflowNamed(page, label);
        await expectNoAxeViolations(page, testInfo);
        await expectContrastDetail(page, label);
        await expectTargetSizes(page);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await expectVisibleFocus(page);
        await expectFocusNotObscured(page);
        await page.evaluate(() => window.scrollTo(0, 0));
      };

      // T0
      await page.goto(stack.tabletUrl);
      await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
      await expect(page.getByRole('complementary', { name: 'Dev tools' })).toHaveCount(0);
      await expect(page.locator('html')).toHaveAttribute('data-device', 'tablet');
      await checkScreen(tabletTitle('Orders'), 'T0 start');

      // T1
      await page.getByRole('button', { name: 'Show orders' }).click();
      await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
      const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
      await expect(card).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Orders', level: 1 }), 'focus goes to the page heading on open (rule 1)').toBeFocused();
      await expect(card).toContainText(/Ready around 10:\d\d\sAM/);
      await checkScreen(tabletTitle('Orders'), 'T1 orders');

      // T2
      await card.getByRole('link', { name: `Order ${n}`, exact: true }).click();
      const h1 = page.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n}, `) });
      await expect(h1).toBeVisible();
      await expect(h1, 'T2 focuses its heading').toBeFocused();
      await checkScreen(tabletTitle(`Order ${n}, Sam`), 'T2 detail');

      // T3
      await page.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
      const dialog = page.getByRole('dialog', { name: "What can't you make?" });
      await expect(dialog).toBeVisible();
      expect.soft(await dialog.getAttribute('aria-modal'), 'T3 is modal').toBe('true');
      await expect.soft(page, 'a dialog does not change the page title').toHaveTitle(tabletTitle(`Order ${n}, Sam`));
      await settleAnimations(page);
      await expectNoAxeViolations(page, testInfo);
      await expectContrastDetail(page, 'T3 dialog');
      await expectTargetSizes(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('button', { name: 'Mark unavailable, Latte' }), 'focus returns to the trigger').toBeFocused();

      // back to T1, then T4
      await page.getByRole('link', { name: 'Close', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
      await page.getByRole('link', { name: 'Finished today' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Finished today' })).toBeVisible();
      await checkScreen(tabletTitle('Finished today'), 'T4 finished today');
      await expect(page.getByText('No finished orders yet today.')).toBeVisible();

      // T5, T6
      await page.getByRole('link', { name: 'Back to orders' }).click();
      await page.getByRole('link', { name: /^Menu/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Menu' })).toBeVisible();
      await checkScreen(tabletTitle('Menu'), 'T5 menu');
      await page.getByRole('button', { name: /^Mark unavailable, / }).first().click();
      const t6 = page.getByRole('dialog');
      await expect(t6).toBeVisible();
      await settleAnimations(page);
      await expectNoAxeViolations(page, testInfo);
      await expectContrastDetail(page, 'T6 dialog');
      await expectTargetSizes(page);
      await page.keyboard.press('Escape');
      await expect(t6).toBeHidden();

      expect(errors, 'uncaught page errors').toEqual([]);
      expect(external, 'requests that left the machine').toEqual([]);
      await ctx.close();
      await phoneCtx.close();
    });
  });
}

export async function openTablet(page: Page, url: string) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Show orders' }).click();
  await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
}
