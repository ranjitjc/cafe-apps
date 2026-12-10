# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/first-load-cart.spec.ts >> Phone first load, saved cart (app) >> /basket with the server unreachable and the phone clock a day ahead of the server: the saved cart is not reported as empty, and it shows once the server answers
- Location: order-ahead-phone/first-load-cart.spec.ts:18:5

# Error details

```
Error: while the server is unreachable the cart page does not say the cart is empty (flow F7)

expect(received).not.toMatch(expected)

Expected pattern: not /empty/i
Received string:      "Back
Your cart

Your cart is empty.

Add something from the menu to get started.

Back to menu"
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - main [ref=e4]:
        - heading "Menu" [level=1] [ref=e5]
        - region "Coffee" [ref=e6]:
          - heading "Coffee" [level=2] [ref=e7]
          - list [ref=e8]:
            - listitem [ref=e9]:
              - link "Latte from $3.40" [active] [ref=e10] [cursor=pointer]:
                - /url: /item/latte
                - generic [ref=e11]:
                  - generic [ref=e12]: Latte
                  - generic [ref=e14]: from $3.40
            - listitem [ref=e18]:
              - link "Flat white from $3.30" [ref=e19] [cursor=pointer]:
                - /url: /item/flat_white
                - generic [ref=e20]:
                  - generic [ref=e21]: Flat white
                  - generic [ref=e23]: from $3.30
            - listitem [ref=e27]:
              - link "Cappuccino from $3.40" [ref=e28] [cursor=pointer]:
                - /url: /item/cappuccino
                - generic [ref=e29]:
                  - generic [ref=e30]: Cappuccino
                  - generic [ref=e32]: from $3.40
            - listitem [ref=e36]:
              - link "Americano from $2.90" [ref=e37] [cursor=pointer]:
                - /url: /item/americano
                - generic [ref=e38]:
                  - generic [ref=e39]: Americano
                  - generic [ref=e41]: from $2.90
            - listitem [ref=e45]:
              - link "Iced caramel oat-milk macchiato with cold foam from $4.60" [ref=e46] [cursor=pointer]:
                - /url: /item/iced_macchiato
                - generic [ref=e47]:
                  - generic [ref=e48]: Iced caramel oat-milk macchiato with cold foam
                  - generic [ref=e50]: from $4.60
        - region "Tea and more" [ref=e54]:
          - heading "Tea and more" [level=2] [ref=e55]
          - list [ref=e56]:
            - listitem [ref=e57]:
              - link "English breakfast tea $2.50" [ref=e58] [cursor=pointer]:
                - /url: /item/tea
                - generic [ref=e59]: English breakfast tea
                - generic [ref=e62]: $2.50
            - listitem [ref=e66]:
              - link "Hot chocolate from $3.20" [ref=e67] [cursor=pointer]:
                - /url: /item/hot_chocolate
                - generic [ref=e68]:
                  - generic [ref=e69]: Hot chocolate
                  - generic [ref=e71]: from $3.20
        - region "Food" [ref=e75]:
          - heading "Food" [level=2] [ref=e76]
          - list [ref=e77]:
            - listitem [ref=e78]:
              - link "Almond croissant $3.20" [ref=e79] [cursor=pointer]:
                - /url: /item/almond_croissant
                - generic [ref=e80]: Almond croissant
                - generic [ref=e83]: $3.20
            - listitem [ref=e87]:
              - link "Grilled ham and cheese $5.50" [ref=e88] [cursor=pointer]:
                - /url: /item/toastie
                - generic [ref=e89]: Grilled ham and cheese
                - generic [ref=e92]: $5.50
            - listitem [ref=e96]:
              - link "Banana bread $3.00" [ref=e97] [cursor=pointer]:
                - /url: /item/banana_bread
                - generic [ref=e98]: Banana bread
                - generic [ref=e101]: $3.00
      - link "Cart, 1 item" [ref=e107] [cursor=pointer]:
        - /url: /basket
        - generic [ref=e108]: Cart (1)
    - status
  - generic: Back online.
```

# Test source

```ts
  1  | import { test, expect } from '../lib/stack';
  2  | import { addLatte } from './helpers';
  3  | 
  4  | // Checkpoint 6 final re-check, new evidence: the same first-load clock problem as sync issue 1, for
  5  | // the cart. The cart is kept on the phone until it is paid for or the day ends.
  6  | // Sources:
  7  | //  - docs/ux/order-ahead-phone/flow.md F7 ("The cart is still there when they return, until the day
  8  | //    ends") and F42 (next day); section 3.3 "Exits" (no screen says something untrue)
  9  | //  - docs/ux/order-ahead/order-contract.md section 5.5 "Offline on first load"
  10 | // The phone picks the cart by the cafe's day. Before the first snapshot the phone only has its own
  11 | // clock, so a clock a day off the server's can make a saved cart look like another day's.
  12 | 
  13 | test.describe('Phone first load, saved cart (app)', () => {
  14 |   for (const skew of [
  15 |     { name: 'a day ahead of the server', days: 1 },
  16 |     { name: 'a day behind the server', days: -1 },
  17 |   ]) {
  18 |     test(`/basket with the server unreachable and the phone clock ${skew.name}: the saved cart is not reported as empty, and it shows once the server answers`, async ({ stack, browser }) => {
  19 |       const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  20 |       const first = await ctx.newPage();
  21 |       await first.clock.install({ time: new Date(stack.startedAt) });
  22 |       await first.goto(stack.phoneUrl);
  23 |       await addLatte(first);
  24 |       await expect(first.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible();
  25 | 
  26 |       const second = await ctx.newPage();
  27 |       await second.clock.install({ time: new Date(Date.parse(stack.startedAt) + skew.days * 86_400_000) });
  28 |       await stack.dropConnections('all', 15_000);
  29 |       await second.goto(`${stack.phoneUrl}/basket`);
  30 |       await expect(second.getByRole('heading', { level: 1, name: 'Your cart' })).toBeVisible();
  31 |       await second.waitForTimeout(3000); // let the first connection attempts fail
  32 |       const text = await second.evaluate(() => document.body.innerText);
> 33 |       expect.soft(text, 'while the server is unreachable the cart page does not say the cart is empty (flow F7)').not.toMatch(/empty/i);
     |                                                                                                                       ^ Error: while the server is unreachable the cart page does not say the cart is empty (flow F7)
  34 |       await expect(second.getByText(/Latte/).first(), 'the saved Latte is shown once the server answers').toBeVisible({ timeout: 45_000 });
  35 |       await ctx.close();
  36 |     });
  37 |   }
  38 | });
  39 | 
```