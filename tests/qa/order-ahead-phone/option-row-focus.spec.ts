import { test, expect } from '../lib/stack';
import { settleAnimations, zoomText200 } from './helpers';

// Closeout re-check (Checkpoint 6), issue N2: the top edge of a keyboard-focused P2 option row is
// clear of the sticky header, at 320 and 390 px wide with text at 200%.
// Sources:
//  - docs/design-system/components.md section 3 "Focus scrolls the whole row into view" (0.6.8): the
//    whole row, not the hidden input, is scrolled into view; a row taller than the clear area aligns
//    its top edge to the clear edge
//  - docs/design-system/patterns.md section 1 (sticky parts measured for scroll padding)
//  - WCAG 2.4.11 Focus Not Obscured (Minimum), and the stricter design-system intent
//  - docs/qa/order-ahead/reviews/2026-12-09-checkpoint-6-final.md issue N2

const SIZES = [
  { name: '320 wide', width: 320, height: 640 },
  { name: '390 wide', width: 390, height: 844 },
  // Short window: a wrapped row can be taller than the clear area between the header and the
  // bottom bar, which is the case components.md section 3 covers ("aligns its top edge to the clear edge").
  { name: '320 wide, 360 tall', width: 320, height: 360 },
] as const;

for (const size of SIZES) {
  test.describe(`P2 option rows, keyboard focus (app), ${size.name}, text at 200%`, () => {
    for (const direction of ['Tab', 'Shift+Tab'] as const) {
      test(`${direction} through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge`, async ({ stack, browser }, testInfo) => {
        const ctx = await browser.newContext({
          viewport: { width: size.width, height: size.height },
          hasTouch: true,
          timezoneId: 'Europe/London',
          locale: 'en-US',
        });
        const page = await ctx.newPage();
        await page.goto(stack.phoneUrl);
        await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
        await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
        await zoomText200(page);
        await settleAnimations(page);

        const probe = () =>
          page.evaluate(() => {
            const a = document.activeElement as HTMLElement | null;
            if (!a || a === document.body) return null;
            if (a.closest('[data-part="sticky-top"]')) return null;
            const row = a.closest('[data-part="option-row"]') as HTMLElement | null;
            if (!row) return { kind: 'other' as const };
            const b = row.getBoundingClientRect();
            const sticky = document.querySelector('[data-part="sticky-top"]')?.getBoundingClientRect().bottom ?? 0;
            const name = (row.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30);
            return {
              kind: 'row' as const,
              name,
              rowTop: Math.round(b.top * 10) / 10,
              rowBottom: Math.round(b.bottom * 10) / 10,
              rowHeight: Math.round(b.height),
              stickyBottom: Math.round(sticky * 10) / 10,
              viewportHeight: innerHeight,
              focusVisible: (a as HTMLInputElement).matches(':focus-visible'),
            };
          });

        // Go to the end first when walking backwards.
        if (direction === 'Shift+Tab') {
          for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
        }
        const report: string[] = [];
        const hiddenTops: string[] = [];
        let rowsSeen = 0;
        for (let i = 0; i < 40; i++) {
          await page.keyboard.press(direction);
          await page.waitForTimeout(40);
          const r = await probe();
          if (!r || r.kind !== 'row') continue;
          rowsSeen++;
          report.push(`${r.name}: row ${r.rowHeight}px, top ${r.rowTop}, header bottom ${r.stickyBottom}`);
          expect.soft(r.focusVisible, `"${r.name}" matches :focus-visible when reached by keyboard`).toBe(true);
          // the top edge must not be under the header (1 px tolerance for rounding)
          if (r.rowTop < r.stickyBottom - 1) hiddenTops.push(`${r.name} (top ${r.rowTop} < header bottom ${r.stickyBottom}, row ${r.rowHeight}px, ${direction})`);
        }
        testInfo.annotations.push({ type: `${direction} stops`, description: report.join(' | ') });
        expect(rowsSeen, 'the Latte page has several option rows reached by keyboard').toBeGreaterThan(3);
        expect.soft(hiddenTops, 'the top edge (and ring) of every focused row is clear of the sticky header').toEqual([]);
        await ctx.close();
      });
    }
  });
}
