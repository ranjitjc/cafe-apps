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
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('link', { name: 'Back to menu' })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e4]:
      - article [ref=e5]:
        - generic [ref=e6]:
          - heading "Order 1" [active] [level=1] [ref=e7]
          - paragraph [ref=e8]: for Sam
        - generic [ref=e9]:
          - generic [ref=e10]: Ready
          - paragraph [ref=e18]: Your order is ready. Pick it up at the counter.
          - paragraph [ref=e19]: ASAP
          - paragraph [ref=e20]:
            - generic [ref=e21]: Placed 10:00 AM
            - generic [ref=e22]: Ready 10:00 AM
        - list [ref=e23]:
          - listitem [ref=e24]:
            - generic [ref=e25]:
              - generic [ref=e26]:
                - generic [ref=e27]: 1 x Latte
                - generic [ref=e29]: Regular, Oat milk
              - generic [ref=e30]: $3.80
        - generic [ref=e31]:
          - paragraph [ref=e32]: Paid
          - paragraph [ref=e33]: Total $3.80
      - generic [ref=e34]:
        - generic [ref=e37]: This order is saved on this phone. Open 127.0.0.1:51976 again to find it.
        - button "Close message" [ref=e39]:
          - generic [ref=e43]: Close
    - status
  - generic:
    - generic [ref=e44]: Paying… Order 1, Being made.
    - generic [ref=e45]: Order 1, Ready.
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
  14 |   log('PHONE MENU: ' + norm(await phone.locator('body').innerText()));
  15 |   const n = await placeOrder(phone, {});
  16 |   await expect(tabletCard(tablet, n)).toBeVisible();
  17 |   await tabletTap(tablet, 'Start making', n);
  18 |   await tabletTap(tablet, 'Mark ready', n);
  19 |   await expect(phoneCard(phone, n).getByText('Ready', { exact: true }).first()).toBeVisible();
  20 |   log('PHONE READY (pre-confirm): ' + norm(await phone.locator('body').innerText()));
  21 |   log('PHONE alerts: ' + (await phone.getByRole('alert').allInnerTexts()).join(' | ') + ' STATUS: ' + (await phone.getByRole('status').allInnerTexts()).join(' | '));
  22 |   await stack.advanceClock(11_000);
  23 |   await expect(tablet.getByRole('button', { name: `Undo, Order ${n}` })).toHaveCount(0);
  24 |   log('PHONE READY (post-confirm): ' + norm(await phone.locator('body').innerText()));
  25 |   log('PHONE alerts: ' + (await phone.getByRole('alert').allInnerTexts()).join(' | ') + ' STATUS: ' + (await phone.getByRole('status').allInnerTexts()).join(' | '));
  26 |   log('PHONE READY card html: ' + (await phoneCard(phone, n).innerHTML()).replace(/<svg.*?<\/svg>/g, '').slice(0, 3000));
  27 |   log('TABLET READY card html: ' + (await tabletCard(tablet, n).innerHTML()).replace(/<svg.*?<\/svg>/g, '').slice(0, 3000));
  28 |   // second order, scheduled
> 29 |   await phone.getByRole('link', { name: 'Back to menu' }).click();
     |                                                           ^ Error: locator.click: Target page, context or browser has been closed
  30 |   await fillCheckout(phone, { pickup: 'Later today', lines: [{ item: 'Banana bread' }], name: 'Zed' });
  31 |   log('PHONE SLOTS PAGE: ' + norm(await phone.locator('body').innerText()));
  32 |   log('PHONE radios: ' + (await phone.getByRole('radio').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).labels?.[0]?.innerText ?? e.getAttribute('aria-label')))).join(' | '));
  33 |   await phone.getByRole('button', { name: 'Pay and place order' }).click();
  34 |   const m = await (async () => { const h = phone.getByRole('heading', { name: /^Order \d+$/, level: 1 }); await expect(h).toBeVisible(); return Number((await h.innerText()).replace('Order ', '')); })();
  35 |   log('PHONE SCHEDULED: ' + norm(await phoneCard(phone, m).innerText()));
  36 |   log('TABLET BOARD: ' + norm(await tablet.locator('body').innerText()));
  37 |   // menu screen
  38 |   log('TABLET LINKS: ' + (await tablet.getByRole('link').allInnerTexts()).join(' | '));
  39 |   await tablet.getByRole('link', { name: 'Menu' }).first().click({ timeout: 3000 }).catch((e) => log('no Menu link ' + e));
  40 |   log('TABLET MENU: ' + norm(await tablet.locator('body').innerText()));
  41 |   log('TABLET MENU buttons: ' + (await tablet.getByRole('button').allInnerTexts()).join(' | '));
  42 | });
  43 | 
```