# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/checkout.spec.ts >> Checkout outcomes, duplicates and failures (app) >> 5.6 Checking payment, the request never arrived: the phone says so, goes back to the cart (kept) and the tablet has no order; paying again makes exactly one
- Location: order-ahead/checkout.spec.ts:100:3

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('button', { name: 'Pay and place order' })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - banner [ref=e5]:
        - link "Back to menu" [ref=e6] [cursor=pointer]:
          - /url: /
          - generic [ref=e7]: Back
      - main [ref=e8]:
        - generic [active] [ref=e9]: We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again.
        - heading "Your cart" [level=1] [ref=e14]
        - list [ref=e16]:
          - listitem [ref=e17]:
            - generic [ref=e18]:
              - generic [ref=e19]: 1 x Banana bread
              - generic [ref=e22]: $3.00
            - generic [ref=e23]:
              - link "Change Banana bread" [ref=e24] [cursor=pointer]:
                - /url: /basket/1f92a530-cf93-4378-ad81-b4ee416084b1/edit
                - generic [ref=e25]: Change
              - button "Remove Banana bread" [ref=e26]:
                - generic [ref=e27]: Remove
        - paragraph [ref=e28]: Total $3.00
      - button "Choose pickup time" [ref=e31]
    - status
  - generic: Back online.
```

# Test source

```ts
  17  | } from './helpers';
  18  | 
  19  | const DECLINED = "Your payment didn't go through. You haven't been charged. Check your details and try again.";
  20  | 
  21  | async function tabletOrderCount(tablet: import('@playwright/test').Page): Promise<number> {
  22  |   return tablet.getByRole('article', { name: /^Order \d+$/ }).count();
  23  | }
  24  | 
  25  | test.describe('Checkout outcomes, duplicates and failures (app)', () => {
  26  |   test('C2 + 5.6: a declined payment shows the locked message on the phone and nothing on the tablet; Try again creates exactly one order that both devices agree on', async ({ stack, pair }) => {
  27  |     const { phone, tablet } = pair;
  28  |     await openTablet(tablet, stack);
  29  |     await openPhone(phone, stack);
  30  |     await fillCheckout(phone, { name: 'Dee', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  31  |     await stack.failNextPayment();
  32  |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  33  |     await expect(phone.getByText(DECLINED, { exact: true })).toBeVisible();
  34  |     await expect(phone.getByRole('button', { name: 'Try again' })).toBeVisible();
  35  |     await expect(phone.getByRole('button', { name: 'Back to cart' })).toBeVisible();
  36  |     // the barista sees nothing: no card, the empty state, no "Dee"
  37  |     expect(await tabletOrderCount(tablet)).toBe(0);
  38  |     expect(await pageText(tablet)).toContain('No orders right now');
  39  |     expect(await pageText(tablet)).not.toContain('Dee');
  40  |     // Try again is a new attempt and succeeds (later charges succeed)
  41  |     await phone.getByRole('button', { name: 'Try again' }).click();
  42  |     const n = await phoneOrderNumber(phone);
  43  |     expect(n).toBe(1);
  44  |     await expect(tabletCard(tablet, n)).toBeVisible();
  45  |     expect(await tabletOrderCount(tablet)).toBe(1);
  46  |     await expectAgree(phone, tablet, n);
  47  |     await expectUsCopy(phone, tablet);
  48  |   });
  49  | 
  50  |   test('5.7 double tap and the same checkout sent twice on the wire: one order, one number, the next order is number 2 on both devices', async ({ stack, pair }) => {
  51  |     const { phone, tablet } = pair;
  52  |     const hold = await installHold(phone);
  53  |     await openTablet(tablet, stack);
  54  |     await openPhone(phone, stack);
  55  |     await fillCheckout(phone, { name: 'Dan', lines: [{ item: 'Banana bread' }] });
  56  |     hold.duplicateOutgoing('checkout');
  57  |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  58  |     const n = await phoneOrderNumber(phone);
  59  |     expect(n).toBe(1);
  60  |     await expect(tabletCard(tablet, n)).toBeVisible();
  61  |     await stack.advanceClock(1_000); // let any second order (a bug) show up
  62  |     expect(await tabletOrderCount(tablet)).toBe(1);
  63  |     const { p, t } = await expectAgree(phone, tablet, n);
  64  |     expect(p.money).toContain('Total $3.00');
  65  |     expect(p.text.match(/Total \$/g)).toHaveLength(1);
  66  |     expect(t.timestamps).toHaveLength(1);
  67  |     // the next customer order is number 2, not 3
  68  |     await phone.goto(stack.phoneUrl);
  69  |     await fillCheckout(phone, { name: 'Dan', lines: [{ item: 'Banana bread' }] });
  70  |     hold.duplicateOutgoing();
  71  |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  72  |     const k = await phoneOrderNumber(phone);
  73  |     expect(k).toBe(2);
  74  |     await expect(tabletCard(tablet, k)).toBeVisible();
  75  |     expect(await tabletOrderCount(tablet)).toBe(2);
  76  |   });
  77  | 
  78  |   test('5.6 Checking payment, payment had succeeded: the reply was lost; after reconnecting the phone ends on the one order (Received) and the tablet has exactly one', async ({ stack, pair }) => {
  79  |     const { phone, tablet } = pair;
  80  |     const hold = await installHold(phone);
  81  |     await openTablet(tablet, stack);
  82  |     await openPhone(phone, stack);
  83  |     await fillCheckout(phone, { name: 'Gus', lines: [{ item: 'Banana bread' }] });
  84  |     hold.start('checkout_result', 'order_updated');
  85  |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  86  |     await expect(tabletCard(tablet, 1)).toBeVisible(); // the server created the order
  87  |     await stack.dropConnections('customers', 60_000);
  88  |     hold.discard();
  89  |     await stack.restoreConnections();
  90  |     const n = await phoneOrderNumber(phone);
  91  |     expect(n).toBe(1);
  92  |     const { p, t } = await expectAgree(phone, tablet, n);
  93  |     expect(p.status).toBe('received');
  94  |     expect(t.status).toBe('received');
  95  |     expect(await tabletOrderCount(tablet)).toBe(1);
  96  |     // the phone never charged twice: Total once, on its one order
  97  |     expect(p.money).toContain('Total $3.00');
  98  |   });
  99  | 
  100 |   test('5.6 Checking payment, the request never arrived: the phone says so, goes back to the cart (kept) and the tablet has no order; paying again makes exactly one', async ({ stack, pair }) => {
  101 |     const { phone, tablet } = pair;
  102 |     const hold = await installHold(phone);
  103 |     await openTablet(tablet, stack);
  104 |     await openPhone(phone, stack);
  105 |     await fillCheckout(phone, { name: 'Hal', lines: [{ item: 'Banana bread' }] });
  106 |     hold.holdOutgoing('checkout');
  107 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  108 |     await expect.poll(() => hold.heldOutgoing).toBe(1);
  109 |     await stack.dropConnections('customers', 60_000);
  110 |     hold.discardOutgoing(); // the request was lost on the wire
  111 |     await stack.restoreConnections();
  112 |     await expect(
  113 |       phone.getByText("We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again.", { exact: true }),
  114 |     ).toBeVisible();
  115 |     expect(await tabletOrderCount(tablet)).toBe(0);
  116 |     expect(await pageText(tablet)).toContain('No orders right now');
> 117 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
      |                                                                      ^ Error: locator.click: Target page, context or browser has been closed
  118 |     const n = await phoneOrderNumber(phone);
  119 |     expect(n).toBe(1);
  120 |     await expect(tabletCard(tablet, n)).toBeVisible();
  121 |     expect(await tabletOrderCount(tablet)).toBe(1);
  122 |     await expectAgree(phone, tablet, n);
  123 |   });
  124 | 
  125 |   test('5.6 Checking payment, payment was tried and declined: the phone ends on Payment failed with the locked message and the tablet has no order', async ({ stack, pair }) => {
  126 |     const { phone, tablet } = pair;
  127 |     const hold = await installHold(phone);
  128 |     await openTablet(tablet, stack);
  129 |     await openPhone(phone, stack);
  130 |     await fillCheckout(phone, { name: 'Ivy', lines: [{ item: 'Banana bread' }] });
  131 |     await stack.failNextPayment();
  132 |     hold.start('checkout_result');
  133 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  134 |     await expect.poll(() => hold.held).toBeGreaterThan(0); // the decline was sent and held
  135 |     await stack.dropConnections('customers', 60_000);
  136 |     hold.discard();
  137 |     await stack.restoreConnections();
  138 |     await expect(phone.getByText(DECLINED, { exact: true })).toBeVisible();
  139 |     expect(await tabletOrderCount(tablet)).toBe(0);
  140 |     await phone.getByRole('button', { name: 'Try again' }).click();
  141 |     const n = await phoneOrderNumber(phone);
  142 |     await expect(tabletCard(tablet, n)).toBeVisible();
  143 |     expect(await tabletOrderCount(tablet)).toBe(1);
  144 |   });
  145 | });
  146 | 
```