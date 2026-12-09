# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/time-and-pause.spec.ts >> Ordering paused and resumed (app) >> R3 + R4: a checkout crossed with an unavailable item or a pickup time that has gone is refused with the exact message, no order, and the cart marked
- Location: order-ahead/time-and-pause.spec.ts:312:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "No orders right now"
Received string:    "Back to orders Menu Mark anything you can't make right now. Customers can't order it until you make it available again. Making something available again doesn't change open orders. Latte Unavailable Make available Regular Mark unavailable Large Mark unavailable Whole milk Mark unavailable 2% milk Mark unavailable Oat milk Mark unavailable Soy milk Mark unavailable Extra shot Mark unavailable Vanilla syrup Mark unavailable Flat white Mark unavailable Regular Mark unavailable Large Mark unavailable Whole milk Mark unavailable 2% milk Mark unavailable Oat milk Mark unavailable Soy milk Mark unavailable Extra shot Mark unavailable Vanilla syrup Mark unavailable Cappuccino Mark unavailable Regular Mark unavailable Large Mark unavailable Whole milk Mark unavailable 2% milk Mark unavailable Oat milk Mark unavailable Soy milk Mark unavailable Extra shot Mark unavailable Vanilla syrup Mark unavailable Americano Mark unavailable Regular Mark unavailable Large Mark unavailable Whole milk Mark unavailable 2% milk Mark unavailable Oat milk Mark unavailable Soy milk Mark unavailable Extra shot Mark unavailable Vanilla syrup Mark unavailable Iced caramel oat-milk macchiato with cold foam Mark unavailable Regular Mark unavailable Large Mark unavailable Extra shot Mark unavailable Vanilla syrup Mark unavailable English breakfast tea Mark unavailable Hot chocolate Mark unavailable Regular Mark unavailable Large Mark unavailable Whole milk Mark unavailable 2% milk Mark unavailable Oat milk Mark unavailable Soy milk Mark unavailable Almond croissant Mark unavailable Grilled ham and cheese Mark unavailable Banana bread Mark unavailable Latte is unavailable. Customers can't order it."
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
        - generic [active] [ref=e9]: Sorry, Latte isn't available anymore. You haven't been charged. Remove it or change it, then try again.
        - heading "Your cart" [level=1] [ref=e14]
        - list [ref=e16]:
          - listitem [ref=e17]:
            - generic [ref=e18]:
              - generic [ref=e19]:
                - generic [ref=e20]:
                  - generic [ref=e21]: 1 x Latte
                  - generic [ref=e22]: Unavailable
                - generic [ref=e27]: Regular, Oat milk
              - generic [ref=e28]: $3.80
            - generic [ref=e29]:
              - link "Change Latte" [ref=e30] [cursor=pointer]:
                - /url: /basket/ea3f12b0-0091-4bad-a2a4-6be9bf0c6452/edit
                - generic [ref=e31]: Change
              - button "Remove Latte" [ref=e32]:
                - generic [ref=e33]: Remove
        - paragraph [ref=e34]: Total $3.80
      - generic [ref=e36]:
        - button "Choose pickup time" [disabled] [ref=e37]
        - paragraph [ref=e39]: Remove or change the items marked Unavailable to continue.
    - status
  - generic: Paying… Latte in your cart is unavailable.
```

# Test source

```ts
  230 |       await expect(shopper.page.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\. You haven't been charged\. Your cart is saved\./)).toBeVisible();
  231 |       // back in the cart, nothing created: the tablet still has only order n
  232 |       await expect(shopper.page.getByRole('heading', { name: /Order \d+/, level: 1 })).toHaveCount(0);
  233 |       await expect(tabletCard(tablet, n)).toBeVisible();
  234 |       expect(await pageText(tablet)).not.toContain('Late');
  235 |       // existing order unaffected on both
  236 |       const { p, t } = await expectAgree(phone, tablet, n);
  237 |       expect(p.status).toBe('received');
  238 |       expect(t.status).toBe('received');
  239 |       // menu closed message on the phone for everyone (S9)
  240 |       await openPhone(phone, stack);
  241 |       await expect(phone.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\./).first()).toBeVisible();
  242 |       // the next opening time: ordering is possible again
  243 |       await stack.advanceClock(15 * 3600_000); // about 7:31 AM next day... first the sweep ran at 5:00 PM
  244 |       await openPhone(phone, stack);
  245 |       await expect(phone.getByText(/We're closed/)).toHaveCount(0);
  246 |     } finally {
  247 |       await shopper.close();
  248 |     }
  249 |   });
  250 | });
  251 | 
  252 | test.describe('Ordering paused and resumed (app)', () => {
  253 |   test('S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again', async ({ stack, pair }) => {
  254 |     const { phone, tablet } = pair;
  255 |     await openTablet(tablet, stack);
  256 |     await openPhone(phone, stack);
  257 |     await addToCart(phone, { item: 'Banana bread' });
  258 |     await phone.getByRole('link', { name: 'Cart' }).click();
  259 |     await stack.dropConnections('baristas', 60_000);
  260 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline\. Last updated \d{1,2}:\d{2}\sAM\. Orders may be out of date\./ })).toBeVisible();
  261 |     await advanceAsCustomer(stack, 3 * 60_000);
  262 |     await expect(phone.getByText("Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.", { exact: true })).toBeVisible();
  263 |     // Pay and place order can't be used while paused (it is blocked on screen)
  264 |     await phone.getByRole('button', { name: 'Choose pickup time' }).click();
  265 |     await phone.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  266 |     await phone.getByRole('button', { name: 'Continue' }).click();
  267 |     await phone.getByRole('textbox', { name: 'Your first name' }).fill('Pia');
  268 |     await expect(phone.getByRole('button', { name: 'Pay and place order' })).toHaveAttribute('aria-disabled', 'true');
  269 |     // S6: the tablet is back
  270 |     await stack.restoreConnections();
  271 |     await expect(phone.getByText('Ordering ahead is back on. You can place your order now.', { exact: true })).toBeVisible();
  272 |     await expect(tablet.getByText('Back online. Customers can order again.').first()).toBeAttached();
  273 |     await expect(phone.getByRole('button', { name: 'Pay and place order' })).not.toHaveAttribute('aria-disabled', 'true');
  274 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  275 |     const heading = phone.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  276 |     await expect(heading).toBeVisible();
  277 |     const n = Number((await heading.innerText()).replace('Order ', ''));
  278 |     await expect(tabletCard(tablet, n)).toBeVisible();
  279 |     await expectAgree(phone, tablet, n);
  280 |   });
  281 | 
  282 |   test('R2: a checkout that reaches the server during a pause is refused with the R2 message, not charged, and the tablet never sees an order', async ({ stack, pair }) => {
  283 |     const { phone, tablet } = pair;
  284 |     const hold = await installHold(phone);
  285 |     await openTablet(tablet, stack);
  286 |     await openPhone(phone, stack);
  287 |     await fillCheckout(phone, { name: 'Pia', lines: [{ item: 'Banana bread' }] });
  288 |     hold.holdOutgoing('checkout');
  289 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  290 |     await expect.poll(() => hold.heldOutgoing).toBe(1);
  291 |     await stack.dropConnections('baristas', 60_000);
  292 |     await advanceAsCustomer(stack, 3 * 60_000);
  293 |     hold.releaseOutgoing();
  294 |     await expect(phone.getByText("Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes.", { exact: true })).toBeVisible();
  295 |     await stack.restoreConnections();
  296 |     await expect(tablet.getByText('Back online. Customers can order again.').first()).toBeAttached();
  297 |     expect(await pageText(tablet)).toContain('No orders right now');
  298 |     await expect(phone.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toHaveCount(0);
  299 |   });
  300 | 
  301 |   test('S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can\'t order ahead until the tablet is back online."', async ({ stack, pair }) => {
  302 |     test.setTimeout(240_000);
  303 |     const { tablet } = pair;
  304 |     await openTablet(tablet, stack);
  305 |     await stack.dropConnections('baristas', 170_000);
  306 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
  307 |     await expect(tablet.getByText("Customers can't order ahead until the tablet is back online.").first()).toBeVisible({ timeout: 150_000 });
  308 |     await stack.restoreConnections();
  309 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden();
  310 |   });
  311 | 
  312 |   test('R3 + R4: a checkout crossed with an unavailable item or a pickup time that has gone is refused with the exact message, no order, and the cart marked', async ({ stack, pair, browser }) => {
  313 |     const { phone, tablet } = pair;
  314 |     const hold = await installHold(phone);
  315 |     await openTablet(tablet, stack);
  316 |     await openPhone(phone, stack);
  317 |     // R3: Latte is marked unavailable on the tablet's Menu screen while the checkout is on the wire
  318 |     await fillCheckout(phone, { name: 'Rae', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  319 |     hold.holdOutgoing('checkout');
  320 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  321 |     await expect.poll(() => hold.heldOutgoing).toBe(1);
  322 |     await tablet.getByRole('link', { name: 'Menu' }).first().click();
  323 |     await tablet.getByRole('button', { name: /^Mark unavailable.*Latte/ }).first().click();
  324 |     await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  325 |     await expect(tablet.getByRole('button', { name: /^Make available.*Latte/ }).first()).toBeVisible();
  326 |     hold.releaseOutgoing();
  327 |     await expect(phone.getByText("Sorry, Latte isn't available anymore. You haven't been charged. Remove it or change it, then try again.", { exact: true })).toBeVisible();
  328 |     await expect(phone.getByRole('main')).toContainText('Unavailable');
  329 |     await tablet.getByRole('link', { name: 'Back to orders' }).click();
> 330 |     expect(await pageText(tablet)).toContain('No orders right now');
      |                                    ^ Error: expect(received).toContain(expected) // indexOf
  331 |     // R4: a Later today slot becomes too soon while the checkout is on the wire
  332 |     const second = await newPhone(browser);
  333 |     try {
  334 |       const hold2 = await installHold(second.page);
  335 |       await openPhone(second.page, stack);
  336 |       await fillCheckout(second.page, { name: 'Rae', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
  337 |       hold2.holdOutgoing('checkout');
  338 |       await second.page.getByRole('button', { name: 'Pay and place order' }).click();
  339 |       await expect.poll(() => hold2.heldOutgoing).toBe(1);
  340 |       await stack.advanceClock(20 * 60_000); // 10:20: 10:30 is less than 15 minutes away
  341 |       hold2.releaseOutgoing();
  342 |       await expect(second.page.getByText(/10:30\sAM isn't available anymore\. Choose another pickup time\. You haven't been charged\./)).toBeVisible();
  343 |       expect(await pageText(tablet)).toContain('No orders right now');
  344 |     } finally {
  345 |       await second.close();
  346 |     }
  347 |   });
  348 | 
  349 |   test('C4/5.8 customer cancel on a stale screen after the order is Ready is refused and both devices agree', async ({ stack, pair }) => {
  350 |     const { phone, tablet } = pair;
  351 |     const hold = await installHold(phone);
  352 |     const n = await pairPlaceAndOpen(pair, stack);
  353 |     hold.start();
  354 |     await tabletTap(tablet, 'Start making', n);
  355 |     await tabletTap(tablet, 'Mark ready', n);
  356 |     await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  357 |     await phoneCancelOrder(phone, n);
  358 |     await expect(phone.getByText("We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter.", { exact: true })).toBeVisible();
  359 |     hold.release();
  360 |     const { p, t } = await expectAgree(phone, tablet, n);
  361 |     expect(p.status).toBe('ready');
  362 |     expect(t.status).toBe('ready');
  363 |   });
  364 | });
  365 | 
```