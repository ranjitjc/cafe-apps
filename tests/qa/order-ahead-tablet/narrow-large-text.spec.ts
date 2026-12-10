import { test, expect } from '../lib/stack';
import { expectNoOverflowNamed, placeLatteOrder, settleAnimations, zoomText200 } from '../order-ahead-phone/helpers';

// Re-check 2026-12-10, task 3: the overflow class of passcode issue 1 (a layout that only fits when text is
// at 100%) on the other tablet screens, at a 390 px wide window with text at 100% and at 200%.
// Sources:
//  - WCAG 2.2 1.4.10 Reflow (320 CSS px wide, no sideways scroll) and 1.4.4 Resize text
//  - docs/ux/order-ahead-tablet/passcode.md section 5.10 and docs/design-system/features/order-ahead-tablet-passcode.md
//    ("the large-text checks start at 390 px") apply to the passcode step. For the other tablet screens
//    no document names a 390 px width; this spec records what happens and the review decides what it means.
// Screens: T0-1 start (StartScreen), T1 orders, T2 order detail, T3 dialog, T4 Finished today, T5 Menu, T6 dialog.

for (const zoom of [false, true]) {
  // KNOWN FAILING: these screens are not part of the passcode work and are not changed by branch
  // claude/order-ahead-passcode. The passcode step's own 390 px / 200% checks live in passcode.spec.ts and
  // passcode-design.spec.ts and stay in the normal suite. The checks here are kept honest (not skipped, not
  // weakened) and are tracked for a follow-up branch. Run the rest without them:
  //   npm --prefix tests/qa run qa -- order-ahead-tablet --grep-invert "KNOWN FAILING"
  // or only them:  ... --grep "KNOWN FAILING"
  test.describe(`KNOWN FAILING, pre-existing, follow-up branch: non-passcode tablet screens (T0-1, T1 to T6) at 390 px wide, text ${zoom ? '200%' : '100%'} (app)`, () => {
    test('no sideways scroll on T0 to T6', async ({ stack, browser }, testInfo) => {
      // Run 2026-12-10_064521: the 200% case hit 120 s before T6 (the helper scans every element of a wide page); 240 s.
      test.setTimeout(240_000);
      const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
      const phone = await phoneCtx.newPage();
      await phone.goto(stack.phoneUrl);
      const n = await placeLatteOrder(phone);

      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await ctx.newPage();
      const widths: string[] = [];
      const check = async (label: string) => {
        if (zoom) await zoomText200(page);
        await settleAnimations(page);
        const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        widths.push(`${label}: scrollWidth ${w.sw} / ${w.cw}`);
        await expectNoOverflowNamed(page, `${label} (390 px, text ${zoom ? '200%' : '100%'})`);
        await page.evaluate(() => window.scrollTo(0, 0));
      };

      await page.goto(stack.tabletUrl);
      await expect(page.getByRole('button', { name: 'Show orders' })).toBeVisible();
      await check('T0-1 start');
      await page.getByRole('button', { name: 'Show orders' }).click();
      // The app asks for full screen after the tap; leave it so the window keeps its size.
      await page.evaluate(() => document.fullscreenElement && document.exitFullscreen?.()).catch(() => {});
      const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
      await expect(card).toBeVisible();
      await check('T1 orders');
      await card.getByRole('link', { name: `Order ${n}`, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n}, `) })).toBeVisible();
      await check('T2 detail');
      await page.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
      const dialog = page.getByRole('dialog', { name: "What can't you make?" });
      await expect(dialog).toBeVisible();
      await check('T3 dialog');
      await page.keyboard.press('Escape');
      await page.getByRole('link', { name: 'Close', exact: true }).click();
      await page.getByRole('link', { name: 'Finished today' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Finished today' })).toBeVisible();
      await check('T4 finished today');
      await page.getByRole('link', { name: 'Back to orders' }).click();
      await page.getByRole('link', { name: /^Menu/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Menu' })).toBeVisible();
      await check('T5 menu');
      await page.getByRole('button', { name: /^Mark unavailable, / }).first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await check('T6 dialog');
      testInfo.annotations.push({ type: 'widths', description: widths.join('; ') });
      await ctx.close();
      await phoneCtx.close();
    });

    // Short path to T6 only, so the T6 result does not depend on the long walk above finishing in time
    // (run 2026-12-10_081816: the 200% walk hit its 240 s limit before T6 while another run shared the machine).
    test('no sideways scroll on T6 (Menu dialog) reached directly', async ({ stack, browser }) => {
      test.setTimeout(240_000);
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
      const page = await ctx.newPage();
      await page.goto(stack.tabletUrl);
      await page.getByRole('button', { name: 'Show orders' }).click();
      await page.evaluate(() => document.fullscreenElement && document.exitFullscreen?.()).catch(() => {});
      await page.getByRole('link', { name: /^Menu/ }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Menu' })).toBeVisible();
      await page.getByRole('button', { name: /^Mark unavailable, / }).first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      if (zoom) await zoomText200(page);
      await settleAnimations(page);
      await expectNoOverflowNamed(page, `T6 dialog, direct (390 px, text ${zoom ? '200%' : '100%'})`);
      await ctx.close();
    });
  });
}
