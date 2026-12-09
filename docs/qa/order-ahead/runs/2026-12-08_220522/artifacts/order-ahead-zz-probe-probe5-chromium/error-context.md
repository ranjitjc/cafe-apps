# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/zz-probe.spec.ts >> probe5
- Location: order-ahead/zz-probe.spec.ts:8:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('link', { name: 'Close' })
    - locator resolved to <a href="/" data-variant="secondary" class="inline-flex items-center justify-center gap-2 min-h-control-height min-w-target-min px-4 rounded-md text-label font-semibold text-center focus-ring transition-colors-fast bg-surface text-action-primary border-control border-action-primary hover:bg-action-primary-subtle active:bg-action-primary-subtle active:border-action-primary-active  ">…</a>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is inert
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is inert
    - retrying click action
      - waiting 100ms
    112 × waiting for element to be visible, enabled and stable
        - element is inert
      - retrying click action
        - waiting 500ms
    - waiting for element to be visible, enabled and stable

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
          - generic [ref=e10]: Being made
          - paragraph [ref=e15]: Your order is being made now.
          - paragraph [ref=e16]: ASAP
          - paragraph [ref=e17]: Ready around 10:10 AM
          - paragraph [ref=e18]:
            - generic [ref=e19]: Placed 10:00 AM
        - list [ref=e20]:
          - listitem [ref=e21]:
            - generic [ref=e22]:
              - generic [ref=e23]:
                - generic [ref=e24]: 1 x Latte
                - generic [ref=e26]: Regular, Oat milk
              - generic [ref=e27]: $3.80
          - listitem [ref=e28]:
            - generic [ref=e29]:
              - generic [ref=e30]: 1 x Banana bread
              - generic [ref=e33]: $3.00
        - generic [ref=e34]:
          - paragraph [ref=e35]: Paid
          - paragraph [ref=e36]: Total $6.80
      - generic [ref=e37]:
        - generic [ref=e40]: This order is saved on this phone. Open 127.0.0.1:54259 again to find it.
        - button "Close message" [ref=e42]:
          - generic [ref=e46]: Close
    - status
  - generic: Paying… Order 1, Being made.
```

# Test source

```ts
  1  | // Scratch file from exploring the apps' markup (QA cannot delete files; the Chief of Staff may delete it).
  2  | import { appendFileSync, writeFileSync } from 'node:fs';
  3  | import { test } from '../lib/stack';
  4  | import { openPhone, openTablet, placeOrder, tabletTap, tabletOpenDetail, tabletMarkUnavailable, norm } from './helpers';
  5  | 
  6  | const OUT = '/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/probe5.txt';
  7  | 
  8  | test('probe5', async ({ stack, pair }) => {
  9  |   writeFileSync(OUT, '');
  10 |   const log = (s: string) => appendFileSync(OUT, s + '\n');
  11 |   const { phone, tablet } = pair;
  12 |   await openTablet(tablet, stack);
  13 |   await openPhone(phone, stack);
  14 |   const n = await placeOrder(phone, { lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  15 |   await tabletTap(tablet, 'Start making', n);
  16 |   await tabletOpenDetail(tablet, n);
  17 |   log('BUTTONS: ' + (await tablet.getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? e.textContent))).join(' | '));
  18 |   await tablet.getByRole('button', { name: /Mark unavailable.*Banana/ }).click();
  19 |   log('DIALOG: ' + norm(await tablet.getByRole('dialog').innerText()));
  20 |   log('DIALOG name: ' + (await tablet.getByRole('dialog').getAttribute('aria-label')));
  21 |   await tablet.getByRole('dialog').getByRole('button').evaluateAll((els) => els.map((e) => e.textContent)).then((x) => log('DBUTTONS ' + x.join(' | ')));
> 22 |   await tablet.getByRole('link', { name: 'Close' }).click();
     |                                                     ^ Error: locator.click: Target page, context or browser has been closed
  23 | });
  24 | 
```