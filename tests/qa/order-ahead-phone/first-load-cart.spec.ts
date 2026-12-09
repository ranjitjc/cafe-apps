import { test, expect } from '../lib/stack';
import { addLatte } from './helpers';

// Checkpoint 6 final re-check, new evidence: the same first-load clock problem as sync issue 1, for
// the cart. The cart is kept on the phone until it is paid for or the day ends.
// Sources:
//  - docs/ux/order-ahead-phone/flow.md F7 ("The cart is still there when they return, until the day
//    ends") and F42 (next day); section 3.3 "Exits" (no screen says something untrue)
//  - docs/ux/order-ahead/order-contract.md section 5.5 "Offline on first load"
// The phone picks the cart by the cafe's day. Before the first snapshot the phone only has its own
// clock, so a clock a day off the server's can make a saved cart look like another day's.

test.describe('Phone first load, saved cart (app)', () => {
  for (const skew of [
    { name: 'a day ahead of the server', days: 1 },
    { name: 'a day behind the server', days: -1 },
  ]) {
    test(`/basket with the server unreachable and the phone clock ${skew.name}: the saved cart is not reported as empty, and it shows once the server answers`, async ({ stack, browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
      const first = await ctx.newPage();
      await first.clock.install({ time: new Date(stack.startedAt) });
      await first.goto(stack.phoneUrl);
      await addLatte(first);
      await expect(first.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible();

      const second = await ctx.newPage();
      await second.clock.install({ time: new Date(Date.parse(stack.startedAt) + skew.days * 86_400_000) });
      await stack.dropConnections('all', 15_000);
      await second.goto(`${stack.phoneUrl}/basket`);
      await expect(second.getByRole('heading', { level: 1, name: 'Your cart' })).toBeVisible();
      await second.waitForTimeout(3000); // let the first connection attempts fail
      const text = await second.evaluate(() => document.body.innerText);
      expect.soft(text, 'while the server is unreachable the cart page does not say the cart is empty (flow F7)').not.toMatch(/empty/i);
      await expect(second.getByText(/Latte/).first(), 'the saved Latte is shown once the server answers').toBeVisible({ timeout: 45_000 });
      await ctx.close();
    });
  }
});
