# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/zz-probe.spec.ts >> probe2
- Location: order-ahead/zz-probe.spec.ts:7:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.innerText: Target page, context or browser has been closed
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - main [ref=e4]:
      - heading "Menu" [level=1] [ref=e5]
      - region "Coffee" [ref=e6]:
        - heading "Coffee" [level=2] [ref=e7]
        - list [ref=e8]:
          - listitem [ref=e9]:
            - link "Latte from $3.40" [ref=e10] [cursor=pointer]:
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
    - link "Cart" [ref=e107] [cursor=pointer]:
      - /url: /basket
  - status
```

# Test source

```ts
  1  | import { appendFileSync, writeFileSync } from 'node:fs';
  2  | import { test, expect } from '../lib/stack';
  3  | import { openPhone, openTablet, placeOrder, phoneCard, tabletCard, tabletTap, norm, fillCheckout } from './helpers';
  4  | 
  5  | const OUT = '/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/probe2.txt';
  6  | 
  7  | test('probe2', async ({ stack, pair }) => {
  8  |   writeFileSync(OUT, '');
  9  |   const log = (s: string) => appendFileSync(OUT, s + '\n');
  10 |   const { phone, tablet } = pair;
  11 |   await openTablet(tablet, stack);
  12 |   await openPhone(phone, stack);
  13 |   log('TABLET BOARD EMPTY: ' + norm(await tablet.locator('body').innerText()));
  14 |   log('TABLET NAV HTML: ' + (await tablet.locator('nav').first().innerHTML().catch(() => 'none')).slice(0, 1500));
> 15 |   log('PHONE MENU: ' + norm(await phone.locator('body').innerText()));
     |                                                         ^ Error: locator.innerText: Target page, context or browser has been closed
  16 |   const n = await placeOrder(phone, {});
  17 |   await expect(tabletCard(tablet, n)).toBeVisible();
  18 |   await tabletTap(tablet, 'Start making', n);
  19 |   await tabletTap(tablet, 'Mark ready', n);
  20 |   await expect(phoneCard(phone, n).getByText('Ready', { exact: true }).first()).toBeVisible();
  21 |   log('PHONE READY (pre-confirm): ' + norm(await phone.locator('body').innerText()));
  22 |   log('PHONE alerts: ' + (await phone.getByRole('alert').allInnerTexts()).join(' | ') + ' STATUS: ' + (await phone.getByRole('status').allInnerTexts()).join(' | '));
  23 |   await stack.advanceClock(11_000);
  24 |   await expect(tablet.getByRole('button', { name: `Undo, Order ${n}` })).toHaveCount(0);
  25 |   log('PHONE READY (post-confirm): ' + norm(await phone.locator('body').innerText()));
  26 |   log('PHONE alerts: ' + (await phone.getByRole('alert').allInnerTexts()).join(' | ') + ' STATUS: ' + (await phone.getByRole('status').allInnerTexts()).join(' | '));
  27 |   log('PHONE READY card html: ' + (await phoneCard(phone, n).innerHTML()).replace(/<svg.*?<\/svg>/g, '').slice(0, 3000));
  28 |   log('TABLET READY card html: ' + (await tabletCard(tablet, n).innerHTML()).replace(/<svg.*?<\/svg>/g, '').slice(0, 3000));
  29 |   // second order, scheduled
  30 |   await phone.getByRole('link', { name: 'Back to menu' }).click();
  31 |   await fillCheckout(phone, { pickup: 'Later today', lines: [{ item: 'Banana bread' }], name: 'Zed' });
  32 |   log('PHONE SLOTS PAGE: ' + norm(await phone.locator('body').innerText()));
  33 |   log('PHONE radios: ' + (await phone.getByRole('radio').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).labels?.[0]?.innerText ?? e.getAttribute('aria-label')))).join(' | '));
  34 |   await phone.getByRole('button', { name: 'Pay and place order' }).click();
  35 |   const m = await (async () => { const h = phone.getByRole('heading', { name: /^Order \d+$/, level: 1 }); await expect(h).toBeVisible(); return Number((await h.innerText()).replace('Order ', '')); })();
  36 |   log('PHONE SCHEDULED: ' + norm(await phoneCard(phone, m).innerText()));
  37 |   log('TABLET BOARD: ' + norm(await tablet.locator('body').innerText()));
  38 |   // menu screen
  39 |   await tablet.getByRole('link', { name: 'Menu' }).first().click().catch((e) => log('no Menu link ' + e));
  40 |   log('TABLET MENU: ' + norm(await tablet.locator('body').innerText()));
  41 |   log('TABLET MENU buttons: ' + (await tablet.getByRole('button').allInnerTexts()).join(' | '));
  42 | });
  43 | 
```