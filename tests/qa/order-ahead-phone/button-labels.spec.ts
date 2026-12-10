import type { Page } from '@playwright/test';
import { test, expect } from '../lib/stack';
import { addLatte, expectNoOverflowNamed, placeLatteOrder, settleAnimations, zoomText200 } from './helpers';
import { expectBreaksBetweenWordsOnly, labelOf, letterLines } from './labels';

// Closeout re-check (Checkpoint 6): labels wrap between words only.
// Sources:
//  - docs/design-system/components.md section 1 (Button: a label wraps between words only; a
//    button drops to its own line before a word breaks; `overflow-wrap: anywhere` and `break-all`
//    are banned on labels), section 9 (Banner actions), section 8 (a badge label wraps between
//    words only; when the longest word doesn't fit beside the icon, the label drops under the icon)
//    -- design system 0.6.9 and 0.6.10
//  - docs/build/order-ahead.md section 12.10 (Build's measurements)
//  - docs/ux/order-ahead-phone/flow.md: P1-7 "Can't load the menu. You're offline." with "Try again",
//    P1-8, P6-N9 (banner with "Close"), P6-1 "Received"
//  - docs/design-system/README.md line 61 (320 px wide and 200% text without horizontal scrolling)
// The check measures every letter of the label with a Range, so a break inside a word is found
// whatever the word is.

const SIZES = [
  { name: '320 wide', width: 320, height: 640 },
  { name: '390 wide', width: 390, height: 844 },
] as const;

const CTX = { hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;

/** Passes every server message through, except while held (the phone never gets its snapshot). */
async function holdServer(page: Page) {
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((m) => server.send(m));
    server.onMessage(() => {
      /* held for good */
    });
  });
}

for (const size of SIZES) {
  test.describe(`Button labels at 200% text (app), ${size.name}`, () => {
    for (const failure of [
      { id: 'P1-7', text: "Can't load the menu. You're offline." },
      { id: 'P1-8', text: "We can't take orders right now. Please try again in a few minutes." },
    ]) {
      test(`${failure.id} menu first-load message: "Try again" breaks between words only, no sideways scroll`, async ({ stack, browser }) => {
        const ctx = await browser.newContext({ ...CTX, viewport: { width: size.width, height: size.height } });
        const page = await ctx.newPage();
        if (failure.id === 'P1-8') {
          await stack.dropConnections('all', 40_000);
          await page.goto(stack.phoneUrl);
        } else {
          await holdServer(page);
          await page.goto(stack.phoneUrl);
          await ctx.setOffline(true);
        }
        await expect(page.getByText(failure.text, { exact: true }).first(), `${failure.id} message`).toBeVisible({ timeout: 30_000 });
        await zoomText200(page);
        await settleAnimations(page);
        await expectNoOverflowNamed(page, `${failure.id} at ${size.name}, 200% text`);
        const button = page.getByRole('button', { name: 'Try again' }).first();
        await expectBreaksBetweenWordsOnly(page, labelOf(button), button, `${failure.id} "Try again" at ${size.name}`);
        await ctx.close();
      });
    }

    test('P6-N9 banner: "Close" breaks between words only, no sideways scroll', async ({ stack, browser }) => {
      const ctx = await browser.newContext({ ...CTX, viewport: { width: size.width, height: size.height } });
      const page = await ctx.newPage();
      await page.goto(stack.phoneUrl);
      await placeLatteOrder(page);
      await expect(page.getByText(/This order is saved on this phone/)).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      await expectNoOverflowNamed(page, `P6-N9 at ${size.name}, 200% text`);
      const banner = page.locator('[data-part="banner"]').filter({ hasText: 'saved on this phone' });
      const close = banner.getByRole('button', { name: /Close/ });
      await expectBreaksBetweenWordsOnly(page, labelOf(close), close, `P6-N9 "Close" at ${size.name}`);
      await ctx.close();
    });

    test('Status badge "Received" never splits inside the word, on the order page and in "Your orders"', async ({ stack, browser }, testInfo) => {
      const ctx = await browser.newContext({ ...CTX, viewport: { width: size.width, height: size.height } });
      const page = await ctx.newPage();
      await page.goto(stack.phoneUrl);
      const n = await placeLatteOrder(page);
      // order page
      await zoomText200(page);
      await settleAnimations(page);
      const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
      const badges = card.getByText('Received', { exact: true });
      expect(await badges.count(), 'the order page shows the Received badge').toBeGreaterThan(0);
      for (let i = 0; i < (await badges.count()); i++) {
        const r = await letterLines(badges.nth(i));
        testInfo.annotations.push({ type: 'badge lines (order page)', description: JSON.stringify(r.lines) });
        expect.soft(r.letters, 'letters measured').toBe(8);
        expect.soft(r.midWord, `order page badge split: ${JSON.stringify(r.lines)}`).toEqual([]);
      }
      await expectNoOverflowNamed(page, `order page at ${size.name}, 200% text`);
      // "Your orders" on the menu (P7)
      await page.goto(stack.phoneUrl);
      await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
      await expect(page.getByText(`Order ${n}`).first()).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      const panel = page.getByText('Received', { exact: true });
      expect(await panel.count(), '"Your orders" shows the Received badge').toBeGreaterThan(0);
      for (let i = 0; i < (await panel.count()); i++) {
        const r = await letterLines(panel.nth(i));
        testInfo.annotations.push({ type: 'badge lines (Your orders)', description: JSON.stringify(r.lines) });
        expect.soft(r.letters, 'letters measured').toBe(8);
        expect.soft(r.midWord, `Your orders badge split: ${JSON.stringify(r.lines)}`).toEqual([]);
      }
      await expectNoOverflowNamed(page, `Your orders at ${size.name}, 200% text`);
      await testInfo.attach(`your orders ${size.name}`, { body: await page.screenshot(), contentType: 'image/png' });
      await ctx.close();
    });
  });
}

// Keep the helper import used even if a later edit removes the Latte flow above.
export const _addLatte = addLatte;
