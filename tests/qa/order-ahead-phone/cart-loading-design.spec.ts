import { test, expect } from '@playwright/test';
import { designUrl, trackExternalRequests, expectNoAxeViolations } from '../lib/checks';

// Closeout re-check (Checkpoint 6): the HTML design frames for P3-12, P3-12a and P3-12b.
// Sources:
//  - docs/ux/order-ahead-phone/flow.md section 4.4 rows P3-12, P3-12a, P3-12b (copy, what the customer sees)
//  - docs/ui/order-ahead-phone/index.html (links the three frames), docs/ui/order-ahead-phone/p3-basket.html
//  - docs/design-system/components.md section 1 (blocked control), section 9 (banner), section 14

const FRAMES = [
  { id: 'f-p3-12', copy: ['Loading your cart…', 'You can choose a pickup time once your cart has loaded.', 'Choose pickup time'] },
  { id: 'f-p3-12a', copy: ["Can't load your cart. You're offline.", 'Try again', 'You can choose a pickup time once your cart has loaded.', 'Choose pickup time'] },
  { id: 'f-p3-12b', copy: ["Can't load your cart right now. We'll keep trying.", 'Try again', 'You can choose a pickup time once your cart has loaded.', 'Choose pickup time'] },
];

test.describe('Cart P3-12 frames (design)', () => {
  test('each frame exists, carries the copy deck text word for word, shows no list, price, total or "empty", and loads nothing from the network', async ({ page }) => {
    const external = await trackExternalRequests(page);
    await page.goto(designUrl('order-ahead-phone', 'p3-basket'));
    for (const frame of FRAMES) {
      // QA fix (run 2026-12-09_0745): the id sits on the frame's <h3>; the frame is the <article>
      // that the heading labels (aria-labelledby), which holds the phone screen.
      const article = page.locator(`article:has(> h3#${frame.id})`);
      await expect(article, `${frame.id} exists`).toHaveCount(1);
      // the phone screen only, not the frame's notes (which may talk about "total" and "price")
      const el = article.locator('.phone').first();
      const text = (await el.innerText()).replace(/[\s ]+/g, ' ');
      for (const piece of frame.copy) expect.soft(text, `${frame.id} says "${piece}"`).toContain(piece);
      expect.soft(text, `${frame.id}: never "Your cart is empty."`).not.toContain('Your cart is empty.');
      expect.soft(text, `${frame.id}: no total`).not.toMatch(/\bTotal\b/);
      expect.soft(text, `${frame.id}: no price`).not.toMatch(/\$\d/);
      expect.soft(text, `${frame.id}: no "Last updated"`).not.toContain('Last updated');
    }
    expect(external, 'design loads nothing from the network').toEqual([]);
  });

  test('the pickup button is marked as blocked and described by the reason in each frame', async ({ page }) => {
    await page.goto(designUrl('order-ahead-phone', 'p3-basket'));
    for (const frame of FRAMES) {
      const button = page
        .locator(`article:has(> h3#${frame.id})`)
        .getByRole('button', { name: 'Choose pickup time' });
      await expect.soft(button, `${frame.id}: aria-disabled`).toHaveAttribute('aria-disabled', 'true');
      await expect
        .soft(button, `${frame.id}: described by the reason`)
        .toHaveAccessibleDescription('You can choose a pickup time once your cart has loaded.');
    }
  });

  test('accessibility of the page (axe, WCAG 2.2 AA)', async ({ page }, testInfo) => {
    await page.goto(designUrl('order-ahead-phone', 'p3-basket'));
    await expectNoAxeViolations(page, testInfo);
  });
});
