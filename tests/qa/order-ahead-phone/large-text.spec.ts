import { test, expect } from '../lib/stack';
import { trackExternalRequests } from '../lib/checks';
import type { Page } from '@playwright/test';
import { pairPlaceAndOpen, pageText } from '../order-ahead/helpers';
import { addLatte, expectNoOverflowNamed, settleAnimations, zoomText200 } from './helpers';

// Checkpoint 6 final re-check: rows that wrap at 200% text, and the phone's first load with a clock
// a day off the server's.
// Sources:
//  - docs/design-system/README.md line 61 (320 px wide and 200% text without horizontal scrolling)
//    and line 211 (nothing cut off at 200% text); WCAG 1.4.4, 1.4.10, 2.4.11
//  - docs/design-system/components.md section 9 "Banner layout and large text" (the action row wraps
//    under the message), section 3 "Option row layout and large text", section 6 "Other rows with a
//    trailing part" (cart item row)
//  - docs/qa/order-ahead/reviews/2026-12-08_code-review-rerun.md issues 10 and 11, and
//    2026-12-08-sync-check.md issue 1
//  - docs/ux/order-ahead/order-contract.md section 5.5 "Offline on first load"; phone flow P6-0a,
//    P6-0b, P6-0c

const SIZES = [
  { name: '390 wide', width: 390, height: 844 },
  { name: '320 wide', width: 320, height: 640 },
] as const;

/** Names every visible control and every price whose box leaves the viewport sideways. */
async function sidewaysCulprits(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    const sel = 'button, a[href], input:not(.sr-only), select, [data-part="option-row"]';
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (b.left < -0.5 || b.right > vw + 0.5)
        out.push(`${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" left=${Math.round(b.left)} right=${Math.round(b.right)} (viewport ${vw})`);
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!/\$\d/.test(n.textContent ?? '')) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      if (b.width && (b.left < -0.5 || b.right > vw + 0.5))
        out.push(`price text "${(n.textContent ?? '').trim().slice(0, 20)}" left=${Math.round(b.left)} right=${Math.round(b.right)}`);
    }
    return out;
  });
}

for (const size of SIZES) {
  test.describe(`Phone rows at 200% text (app), ${size.name}`, () => {
    test('P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen', async ({ stack, browser }) => {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await context.newPage();
      await page.goto(stack.phoneUrl);
      await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      await expectNoOverflowNamed(page, `P2 at ${size.name}, 200% text`);
      expect.soft(await sidewaysCulprits(page), 'P2: controls and prices inside the viewport').toEqual([]);
      const rows = page.locator('[data-part="option-row"]');
      expect(await rows.count(), 'P2 has option rows').toBeGreaterThan(3);
      // the checked radio shows its dot (the indicator class must exist in the stylesheet)
      const dot = page.locator('[data-part="radio-dot"]').first();
      const box = await dot.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height, display: getComputedStyle(el).display };
      });
      expect.soft(box.display, 'the checked radio dot is displayed').not.toBe('none');
      expect.soft(box.w, 'the checked radio dot has a size').toBeGreaterThan(3);
      await context.close();
    });

    test('P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden)', async ({ stack, browser }, testInfo) => {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await context.newPage();
      await page.goto(stack.phoneUrl);
      await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      const report: string[] = [];
      const entirelyHidden: string[] = [];
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        const r = await page.evaluate(() => {
          const a = document.activeElement as HTMLElement | null;
          if (!a || a === document.body) return null;
          // QA fix (run 062604): the "Back to menu" link lives inside the sticky header itself; it
          // cannot be behind it. Only content below the header is measured.
          if (a.closest('[data-part="sticky-top"]')) return null;
          const row = (a instanceof HTMLInputElement && a.closest('label')) || a;
          const b = row.getBoundingClientRect();
          const sticky = document.querySelector('[data-part="sticky-top"]')?.getBoundingClientRect().bottom ?? 0;
          const hidden = Math.max(0, Math.min(b.bottom, sticky) - Math.max(b.top, 0));
          const name = (a.getAttribute('aria-label') ?? row.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28);
          return { name, tag: a.tagName, rowH: Math.round(b.height), hiddenPx: Math.round(hidden), visibleBelow: Math.round(b.bottom - Math.max(sticky, b.top)) };
        });
        if (!r) continue;
        report.push(`${r.tag} "${r.name}": row ${r.rowH}px, ${r.hiddenPx}px under the sticky header, ${r.visibleBelow}px visible`);
        if (r.visibleBelow <= 0) entirelyHidden.push(`${r.tag} "${r.name}"`);
      }
      testInfo.annotations.push({ type: 'focus under the sticky header', description: report.join(' | ') });
      expect.soft(entirelyHidden, 'a focused row is never entirely behind the sticky header (WCAG 2.4.11)').toEqual([]);
      await context.close();
    });

    test('P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6)', async ({ stack, browser }) => {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await context.newPage();
      await page.goto(stack.phoneUrl);
      await addLatte(page);
      await page.getByRole('link', { name: /^Banana bread/ }).click();
      await page.getByRole('button', { name: 'Add to cart' }).click();
      await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
      await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
      await page.getByRole('main').getByLabel('Large', { exact: false }).first().check({ force: true }).catch(() => {});
      await page.getByRole('button', { name: 'Add to cart' }).click();
      await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
      await page.getByRole('link', { name: /^Cart/ }).click();
      await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      await expectNoOverflowNamed(page, `P3 cart at ${size.name}, 200% text`);
      expect.soft(await sidewaysCulprits(page), 'P3: controls and prices inside the viewport').toEqual([]);
      await context.close();
    });

    test('P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10)', async ({ stack, browser }) => {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await context.newPage();
      const external = await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);
      await page.goto(stack.phoneUrl);
      await addLatte(page);
      await page.getByRole('link', { name: 'Cart' }).click();
      await page.getByRole('button', { name: 'Choose pickup time' }).click();
      await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
      await page.getByRole('button', { name: 'Continue' }).click();
      await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
      await page.getByRole('button', { name: 'Pay and place order' }).click();
      await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toBeVisible();
      const note = page.getByText(/This order is saved on this phone/);
      await expect(note).toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      const banner = page.locator('[data-part="banner"]').filter({ hasText: 'saved on this phone' });
      const close = banner.getByRole('button', { name: /Close/ });
      await expect(close).toBeVisible();
      const geo = await banner.evaluate((el) => {
        const vw = document.documentElement.clientWidth;
        const b = el.getBoundingClientRect();
        const btn = el.querySelector('button')!.getBoundingClientRect();
        const text = [...el.querySelectorAll('p, span, div')].filter((n) => /saved on this phone/.test(n.textContent ?? '')).pop()!.getBoundingClientRect();
        return { vw, bannerRight: b.right, btnLeft: btn.left, btnRight: btn.right, btnTop: btn.top, textBottom: text.bottom, textWidth: text.width };
      });
      expect.soft(geo.btnLeft, 'Close starts on screen').toBeGreaterThanOrEqual(0);
      expect.soft(geo.btnRight, `Close ends on screen (viewport ${geo.vw})`).toBeLessThanOrEqual(geo.vw + 0.5);
      expect.soft(geo.bannerRight, 'the banner ends inside the viewport').toBeLessThanOrEqual(geo.vw + 0.5);
      // QA fix (run 062604): I had asserted the message is wider than 40% of the screen. That number is my
      // own, not a requirement; at 320 px with text at 200% the page margin, card padding and icon (all in
      // rem) leave about 124 px. Recorded as evidence only.
      test.info().annotations.push({ type: 'banner message width', description: `${Math.round(geo.textWidth)} px at ${size.name}; Close top ${Math.round(geo.btnTop)} px, message bottom ${Math.round(geo.textBottom)} px` });
      await test.info().attach('banner at 200% text', { body: await page.screenshot(), contentType: 'image/png' });
      await expectNoOverflowNamed(page, `P6 order with the saved-order banner at ${size.name}, 200% text`);
      await close.click();
      await expect(banner).toHaveCount(0);
      await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 }), 'focus returns to the Order heading after Close (flow section 6)').toBeFocused();
      expect(external, 'requests that left the machine').toEqual([]);
      await context.close();
    });
  });
}

// First load with the server unreachable and the phone's own date a day off the server's.
// Source: contract 5.5 "Offline on first load"; phone flow P6-0b ("Server error or timeout on first
// load (the phone has a connection)"). Cause of sync issue 1: the phone decided which saved orders
// are "today's" from its own clock before the first snapshot.
for (const skew of [
  { name: 'a day ahead of the server', days: 1 },
  { name: 'a day behind the server', days: -1 },
  { name: 'two days ahead of the server', days: 2 },
]) {
  test.describe('Phone first load (app)', () => {
    test(`order page, server unreachable, phone clock ${skew.name}: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own`, async ({ stack, pair }) => {
      const { phone, tablet } = pair;
      await phone.clock.install({ time: new Date(Date.parse(stack.startedAt) + skew.days * 86_400_000) });
      const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
      await stack.dropConnections('all', 15_000);
      await phone.reload();
      await expect(
        phone.getByText("Can't load your order right now. We'll keep trying.").first(),
        `P6-0b (it shows: ${(await pageText(phone)).slice(0, 140)})`,
      ).toBeVisible({ timeout: 15_000 });
      expect(await pageText(phone)).not.toContain("We can't find this order");
      await expect(phone.getByRole('heading', { name: `Order ${n}`, level: 1 }), 'the order number heading is kept').toBeVisible();
      await expect(phone.getByRole('article', { name: `Order ${n}`, exact: true }), 'the order returns without any tap').toBeVisible({ timeout: 45_000 });
      void tablet;
    });
  });
}

test.describe('Phone first load (app), order not on this phone', () => {
  test('P6-0c: an order id this phone never saved says "We can\'t find this order" once the server has answered', async ({ stack, browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
    const page = await context.newPage();
    await page.goto(`${stack.phoneUrl}/order/not-an-order-of-this-phone`);
    await expect(page.getByRole('heading', { level: 1, name: /^We can't find this order\./ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to menu' })).toBeVisible();
    await context.close();
  });
});
