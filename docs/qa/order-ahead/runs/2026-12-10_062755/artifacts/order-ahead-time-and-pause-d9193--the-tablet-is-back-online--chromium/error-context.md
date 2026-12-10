# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/time-and-pause.spec.ts >> Ordering paused and resumed (app) >> S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can't order ahead until the tablet is back online."
- Location: order-ahead/time-and-pause.spec.ts:308:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('status').filter({ hasText: /Tablet offline/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('status').filter({ hasText: /Tablet offline/ }) with timeout 10000ms
  - waiting for getByRole('status').filter({ hasText: /Tablet offline/ })

```

```yaml
- banner:
  - heading "Orders" [level=1]
  - paragraph: 6:30 AM
- main:
  - status:
    - paragraph: Can't load orders. The tablet is offline.
    - paragraph: Trying again automatically. If this keeps happening, check the tablet's Wi-Fi.
- status
```

# Test source

```ts
  213 | 
  214 |   test('S9 + R1: ordering hours end 30 minutes before closing and start at opening; the phone shows the closed message and Pay is blocked; the open order is unaffected on both devices; a checkout already on the wire is refused with R1 and creates no order', async ({ stack, pair }) => {
  215 |     const { phone, tablet } = pair;
  216 |     const shopper = await newPhone(pair.phone.context().browser()!);
  217 |     try {
  218 |       const hold = await installHold(shopper.page);
  219 |       await openTablet(tablet, stack);
  220 |       await openPhone(phone, stack);
  221 |       await openPhone(shopper.page, stack);
  222 |       const n = await placeOrder(phone, { name: 'Sam' });
  223 |       await expect(tabletCard(tablet, n)).toBeVisible();
  224 |       await fillCheckout(shopper.page, { name: 'Late', lines: [{ item: 'Banana bread' }] });
  225 |       hold.holdOutgoing('checkout');
  226 |       await shopper.page.getByRole('button', { name: 'Pay and place order' }).click();
  227 |       await expect.poll(() => hold.heldOutgoing).toBe(1);
  228 |       await stack.advanceClock(6 * 3600_000 + 31 * 60_000); // 4:31 PM: ordering has ended
  229 |       hold.releaseOutgoing();
  230 |       await expect(shopper.page.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\. You haven't been charged\. Your cart is saved\./)).toBeVisible();
  231 |       // back in the cart; Pay and place order can't be used while closed (P5-8), with its reason
  232 |       await shopper.page.getByRole('button', { name: 'Choose pickup time' }).click();
  233 |       await shopper.page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  234 |       await shopper.page.getByRole('button', { name: 'Continue' }).click();
  235 |       await shopper.page.getByRole('textbox', { name: 'Your first name' }).fill('Late');
  236 |       await expect(shopper.page.getByRole('button', { name: 'Pay and place order' })).toHaveAttribute('aria-disabled', 'true');
  237 |       await expect(shopper.page.getByText(/You can pay when ordering ahead opens at 7:30\sAM\./)).toBeVisible();
  238 |       // nothing created: the tablet still has only order n
  239 |       await expect(shopper.page.getByRole('heading', { name: /Order \d+/, level: 1 })).toHaveCount(0);
  240 |       await expect(tabletCard(tablet, n)).toBeVisible();
  241 |       expect(await pageText(tablet)).not.toContain('Late');
  242 |       // existing order unaffected on both
  243 |       const { p, t } = await expectAgree(phone, tablet, n);
  244 |       expect(p.status).toBe('received');
  245 |       expect(t.status).toBe('received');
  246 |       // menu closed message on the phone for everyone (S9)
  247 |       await openPhone(phone, stack);
  248 |       await expect(phone.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\./).first()).toBeVisible();
  249 |       // the next opening time: ordering is possible again
  250 |       await stack.advanceClock(15 * 3600_000); // about 7:31 AM next day... first the sweep ran at 5:00 PM
  251 |       await openPhone(phone, stack);
  252 |       await expect(phone.getByText(/We're closed/)).toHaveCount(0);
  253 |     } finally {
  254 |       await shopper.close();
  255 |     }
  256 |   });
  257 | });
  258 | 
  259 | test.describe('Ordering paused and resumed (app)', () => {
  260 |   test('S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again', async ({ stack, pair }) => {
  261 |     const { phone, tablet } = pair;
  262 |     await openTablet(tablet, stack);
  263 |     await openPhone(phone, stack);
  264 |     await addToCart(phone, { item: 'Banana bread' });
  265 |     await phone.getByRole('link', { name: 'Cart' }).click();
  266 |     await stack.dropConnections('baristas', 60_000);
  267 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline\. Last updated \d{1,2}:\d{2}\sAM\. Orders may be out of date\./ })).toBeVisible();
  268 |     await advanceAsCustomer(stack, 3 * 60_000);
  269 |     await expect(phone.getByText("Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.", { exact: true })).toBeVisible();
  270 |     // Pay and place order can't be used while paused (it is blocked on screen)
  271 |     await phone.getByRole('button', { name: 'Choose pickup time' }).click();
  272 |     await phone.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  273 |     await phone.getByRole('button', { name: 'Continue' }).click();
  274 |     await phone.getByRole('textbox', { name: 'Your first name' }).fill('Pia');
  275 |     await expect(phone.getByRole('button', { name: 'Pay and place order' })).toHaveAttribute('aria-disabled', 'true');
  276 |     // S6: the tablet is back
  277 |     await stack.restoreConnections();
  278 |     await expect(phone.getByText('Ordering ahead is back on. You can place your order now.', { exact: true })).toBeVisible();
  279 |     await expect(tablet.getByText('Back online. Customers can order again.').first()).toBeAttached();
  280 |     await expect(phone.getByRole('button', { name: 'Pay and place order' })).not.toHaveAttribute('aria-disabled', 'true');
  281 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  282 |     const heading = phone.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  283 |     await expect(heading).toBeVisible();
  284 |     const n = Number((await heading.innerText()).replace('Order ', ''));
  285 |     await expect(tabletCard(tablet, n)).toBeVisible();
  286 |     await expectAgree(phone, tablet, n);
  287 |   });
  288 | 
  289 |   test('R2: a checkout that reaches the server during a pause is refused with the R2 message, not charged, and the tablet never sees an order', async ({ stack, pair }) => {
  290 |     const { phone, tablet } = pair;
  291 |     const hold = await installHold(phone);
  292 |     await openTablet(tablet, stack);
  293 |     await openPhone(phone, stack);
  294 |     await fillCheckout(phone, { name: 'Pia', lines: [{ item: 'Banana bread' }] });
  295 |     hold.holdOutgoing('checkout');
  296 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  297 |     await expect.poll(() => hold.heldOutgoing).toBe(1);
  298 |     await stack.dropConnections('baristas', 60_000);
  299 |     await advanceAsCustomer(stack, 3 * 60_000);
  300 |     hold.releaseOutgoing();
  301 |     await expect(phone.getByText("Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes.", { exact: true })).toBeVisible();
  302 |     await stack.restoreConnections();
  303 |     await expect(tablet.getByText('Back online. Customers can order again.').first()).toBeAttached();
  304 |     expect(await pageText(tablet)).toContain('No orders right now');
  305 |     await expect(phone.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toHaveCount(0);
  306 |   });
  307 | 
  308 |   test('S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can\'t order ahead until the tablet is back online."', async ({ stack, pair }) => {
  309 |     test.setTimeout(240_000);
  310 |     const { tablet } = pair;
  311 |     await openTablet(tablet, stack);
  312 |     await stack.dropConnections('baristas', 170_000);
> 313 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
      |                                                                                    ^ Error: expect(locator).toBeVisible() failed
  314 |     await expect(tablet.getByText("Customers can't order ahead until the tablet is back online.").first()).toBeVisible({ timeout: 150_000 });
  315 |     await stack.restoreConnections();
  316 |     await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden();
  317 |   });
  318 | 
  319 |   test('R3 + R4: a checkout crossed with an unavailable item or a pickup time that has gone is refused with the exact message, no order, and the cart marked', async ({ stack, pair, browser }) => {
  320 |     const { phone, tablet } = pair;
  321 |     const hold = await installHold(phone);
  322 |     await openTablet(tablet, stack);
  323 |     await openPhone(phone, stack);
  324 |     // R3: Latte is marked unavailable on the tablet's Menu screen while the checkout is on the wire
  325 |     await fillCheckout(phone, { name: 'Rae', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  326 |     hold.holdOutgoing('checkout');
  327 |     await phone.getByRole('button', { name: 'Pay and place order' }).click();
  328 |     await expect.poll(() => hold.heldOutgoing).toBe(1);
  329 |     await tablet.getByRole('link', { name: 'Menu' }).first().click();
  330 |     await tablet.getByRole('button', { name: /^Mark unavailable.*Latte/ }).first().click();
  331 |     await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  332 |     await expect(tablet.getByRole('button', { name: /^Make available.*Latte/ }).first()).toBeVisible();
  333 |     hold.releaseOutgoing();
  334 |     await expect(phone.getByText("Sorry, Latte isn't available anymore. You haven't been charged. Remove it or change it, then try again.", { exact: true })).toBeVisible();
  335 |     await expect(phone.getByRole('main')).toContainText('Unavailable');
  336 |     await tablet.getByRole('link', { name: 'Back to orders' }).click();
  337 |     await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  338 |     expect(await pageText(tablet)).toContain('No orders right now');
  339 |     // R4: a Later today slot becomes too soon while the checkout is on the wire
  340 |     const second = await newPhone(browser);
  341 |     try {
  342 |       const hold2 = await installHold(second.page);
  343 |       await openPhone(second.page, stack);
  344 |       await fillCheckout(second.page, { name: 'Rae', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
  345 |       hold2.holdOutgoing('checkout');
  346 |       await second.page.getByRole('button', { name: 'Pay and place order' }).click();
  347 |       await expect.poll(() => hold2.heldOutgoing).toBe(1);
  348 |       await stack.advanceClock(20 * 60_000); // 10:20: 10:30 is less than 15 minutes away
  349 |       hold2.releaseOutgoing();
  350 |       await expect(second.page.getByText(/10:30\sAM isn't available anymore\. Choose another pickup time\. You haven't been charged\./)).toBeVisible();
  351 |       expect(await pageText(tablet)).toContain('No orders right now');
  352 |     } finally {
  353 |       await second.close();
  354 |     }
  355 |   });
  356 | 
  357 |   test('C4/5.8 customer cancel on a stale screen after the order is Ready is refused and both devices agree', async ({ stack, pair }) => {
  358 |     const { phone, tablet } = pair;
  359 |     const hold = await installHold(phone);
  360 |     const n = await pairPlaceAndOpen(pair, stack);
  361 |     hold.start();
  362 |     await tabletTap(tablet, 'Start making', n);
  363 |     await tabletTap(tablet, 'Mark ready', n);
  364 |     await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  365 |     await phoneCancelOrder(phone, n);
  366 |     await expect(phone.getByText("We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter.", { exact: true })).toBeVisible();
  367 |     hold.release();
  368 |     const { p, t } = await expectAgree(phone, tablet, n);
  369 |     expect(p.status).toBe('ready');
  370 |     expect(t.status).toBe('ready');
  371 |   });
  372 | });
  373 | 
```