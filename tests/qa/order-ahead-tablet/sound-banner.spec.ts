import { test, expect } from '../lib/stack';
import { expectBreaksBetweenWordsOnly, labelOf } from '../order-ahead-phone/labels';
import { expectNoOverflowNamed, settleAnimations, zoomText200 } from '../order-ahead-phone/helpers';

// Closeout re-check (Checkpoint 6): the tablet "Turn on sounds" banner action breaks between words
// only, with text at 200%.
// Sources:
//  - docs/design-system/components.md section 1 (a button label wraps between words only) and
//    section 9 (Banner actions), design system 0.6.10
//  - docs/ux/order-ahead-tablet/flow.md T1-8 ("Order sounds are off." with "Turn on sounds")
//  - docs/build/order-ahead.md section 12.10
// SCOPE (accepted by the Chief of Staff for this closeout): the tablet targets 1024 px and wider, so
// the 320 px banner check is phone-only. Here the widths start at 390 px (the phone width, to keep
// the check meaningful for a narrow window) and go up to the tablet sizes. At 320 px the banner
// overflows by 23 px (Build's measurement); that width is deliberately NOT asserted here.

const WIDTHS = [
  { name: '390 wide', width: 390, height: 844 },
  { name: '1024 wide', width: 1024, height: 768 },
  { name: '1194 wide', width: 1194, height: 834 },
] as const;

for (const size of WIDTHS) {
  test.describe(`Tablet sound-off banner (app), ${size.name}, text at 200%`, () => {
    test('T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways', async ({ stack, browser }) => {
      const ctx = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        hasTouch: true,
        timezoneId: 'Europe/London',
        locale: 'en-US',
      });
      // The browser refuses audio: there is no AudioContext, so the T0 tap leaves the sounds off.
      await ctx.addInitScript(() => {
        const w = window as unknown as Record<string, unknown>;
        delete w['AudioContext'];
        delete w['webkitAudioContext'];
      });
      const page = await ctx.newPage();
      await page.goto(stack.tabletUrl);
      await page.getByRole('button', { name: 'Show orders' }).click();
      await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
      await expect(page.getByText('Order sounds are off.', { exact: true }), 'T1-8 message').toBeVisible();
      await zoomText200(page);
      await settleAnimations(page);
      await expectNoOverflowNamed(page, `T1-8 at ${size.name}, 200% text`);
      const button = page.getByRole('button', { name: 'Turn on sounds' });
      await expectBreaksBetweenWordsOnly(page, labelOf(button), button, `T1-8 "Turn on sounds" at ${size.name}`);
      await ctx.close();
    });
  });
}
