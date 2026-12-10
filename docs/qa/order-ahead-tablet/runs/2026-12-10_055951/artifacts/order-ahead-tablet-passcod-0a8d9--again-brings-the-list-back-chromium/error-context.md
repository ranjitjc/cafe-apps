# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-5 and T0-16: a restart with a changed passcode signs the open tablet out (order screens gone, nothing sent), a restart with the same passcode does not, signing in again brings the list back
- Location: order-ahead-tablet/passcode.spec.ts:461:3

# Error details

```
Error: page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - status [ref=e6]:
        - generic [ref=e13]:
          - text: You're offline. Last updated
          - generic [ref=e14]: 10:00 AM
          - text: .
      - main [ref=e15]:
        - article [ref=e16]:
          - generic [ref=e17]:
            - heading "Order 1" [active] [level=1] [ref=e18]
            - paragraph [ref=e19]: for Sam
          - generic [ref=e20]:
            - generic [ref=e21]: Received
            - paragraph [ref=e27]: We've got your order. We'll start making it soon.
            - paragraph [ref=e28]: ASAP
            - paragraph [ref=e29]: Ready around 10:10 AM
            - paragraph [ref=e30]:
              - generic [ref=e31]: Placed 10:00 AM
          - list [ref=e32]:
            - listitem [ref=e33]:
              - generic [ref=e34]:
                - generic [ref=e35]:
                  - generic [ref=e36]: 1 x Latte
                  - generic [ref=e38]: Regular, Oat milk
                - generic [ref=e39]: $3.80
          - generic [ref=e40]:
            - paragraph [ref=e41]: Paid
            - paragraph [ref=e42]: Total $3.80
          - generic [ref=e43]:
            - button "Cancel order" [disabled] [ref=e44]
            - paragraph [ref=e47]: You can cancel once you're back online.
        - generic [ref=e48]:
          - generic [ref=e49]: This order is saved on this phone. Open 127.0.0.1:28791 again to find it.
          - button "Close message" [ref=e54]:
            - generic [ref=e55]: Close
    - status
  - generic: Back online.
```

# Test source

```ts
  424 |     expect.soft(await page.getByText('Orders ready to start').count() + (await page.getByText(/Welcome|Success/i).count()), 'no success message').toBe(0);
  425 |     await settleAnimations(page);
  426 |     await expectNoAxeViolations(page, testInfo);
  427 | 
  428 |     const storage = await page.evaluate(() => ({
  429 |       token: localStorage.getItem('kirks.tablet.deviceToken'),
  430 |       local: JSON.stringify({ ...localStorage }),
  431 |       session: JSON.stringify({ ...sessionStorage }),
  432 |       cookies: document.cookie,
  433 |     }));
  434 |     expect.soft(storage.token, `a device token is kept under ${TOKEN_KEY}`).toBeTruthy();
  435 |     expectNoSecrets('browser storage', storage.local + storage.session + storage.cookies, [PASSCODE]);
  436 |     expectNoSecrets('the page console', t.console.join('\n'), [PASSCODE, storage.token ?? 'no-token']);
  437 |     expect.soft(storage.token ?? '', 'the token is not derived from the passcode').not.toContain(PASSCODE);
  438 | 
  439 |     // Reload: T0-1 (Show orders), no passcode step.
  440 |     await page.reload();
  441 |     await expect(submit(page), 'T0-1 after a reload').toBeVisible();
  442 |     expect.soft(await field(page).count(), 'no passcode field after a reload').toBe(0);
  443 |     await expect(page).toHaveTitle(ORDERS_TITLE);
  444 |     await submit(page).click();
  445 |     await expect(page.getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
  446 | 
  447 |     // A second browser has no token: it is asked.
  448 |     const other = await openTablet(browser, stackBuild);
  449 |     await other.page.goto(stackBuild.tabletUrl);
  450 |     await expect(heading(other.page), 'another browser is asked for the passcode').toBeVisible();
  451 |     expect.soft(await other.page.getByText(/Sam/).count(), 'no customer name before the passcode').toBe(0);
  452 |     await other.ctx.close();
  453 | 
  454 |     expectNoSecrets('the server log', pc.text, [PASSCODE, storage.token ?? 'no-token', 'deviceToken']);
  455 |     expect(t.errors, 'uncaught page errors').toEqual([]);
  456 |     expect(t.external, 'requests that left the machine').toEqual([]);
  457 |     await t.ctx.close();
  458 |     await phoneCtx.close();
  459 |   });
  460 | 
  461 |   test('T0-5 and T0-16: a restart with a changed passcode signs the open tablet out (order screens gone, nothing sent), a restart with the same passcode does not, signing in again brings the list back', async ({
  462 |     browser,
  463 |     stackBuild,
  464 |     pc,
  465 |   }, testInfo) => {
  466 |     test.setTimeout(180_000);
  467 |     await pc.start({ passcode: PASSCODE });
  468 |     runRaw('bootstrap', pc.wsUrl, { passcode: PASSCODE });
  469 |     const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  470 |     const phone = await phoneCtx.newPage();
  471 |     await phone.goto(stackBuild.phoneUrl);
  472 |     const n = await placeLatteOrder(phone, 'Sam');
  473 | 
  474 |     const t = await openTablet(browser, stackBuild);
  475 |     const { page } = t;
  476 |     await page.goto(stackBuild.tabletUrl);
  477 |     await type(page, PASSCODE);
  478 |     const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
  479 |     await expect(card).toBeVisible();
  480 | 
  481 |     // D: a restart with the same passcode revokes nothing.
  482 |     const connectsBefore = (pc.text.match(/tablet connected/g) ?? []).length;
  483 |     await pc.restart({ passcode: PASSCODE });
  484 |     await expect.poll(() => (pc.text.match(/tablet connected/g) ?? []).length, { timeout: 45_000, message: 'the tablet reconnects by itself' }).toBeGreaterThan(connectsBefore);
  485 |     await expect(card, 'the list is still there').toBeVisible();
  486 |     expect.soft(await heading(page).count(), 'a restart with the same passcode does not sign the tablet out').toBe(0);
  487 |     expect.soft(await page.getByText("You've been signed out.").count(), 'not signed out').toBe(0);
  488 | 
  489 |     // The passcode changes and the server restarts.
  490 |     await pc.restart({ passcode: OTHER_PASSCODE });
  491 |     const signedOut = page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
  492 |     await expect(signedOut, 'T0-5 appears on the open tablet').toBeVisible({ timeout: 60_000 });
  493 |     await expect(page, 'T0-5 title').toHaveTitle(TITLE);
  494 |     for (const line of [
  495 |       "You've been signed out.",
  496 |       'This tablet needs the passcode again. Enter it to continue.',
  497 |       "Anything you tapped just before this may not have gone through. Check the list once you're back in.",
  498 |       "If this tablet isn't back within 2 minutes, customers can't order ahead.",
  499 |     ]) {
  500 |       await expect.soft(page.getByText(line, { exact: true }), `T0-5 line: ${line}`).toBeVisible();
  501 |     }
  502 |     await expect(signedOut, 'T0-5: focus is on the message block').toBeFocused();
  503 |     const f = await signedOut.evaluate((el) => ({ role: el.getAttribute('role'), name: el.getAttribute('aria-label') ?? el.getAttribute('aria-labelledby'), live: el.getAttribute('aria-live') }));
  504 |     expect.soft(f.role, 'T0-5 no role (Focused mode)').toBeNull();
  505 |     expect.soft(f.name, 'T0-5 no accessible name').toBeNull();
  506 |     expect.soft(f.live, 'T0-5 not live').toBeNull();
  507 |     expect.soft(await page.locator('[role=alert]').filter({ hasText: /\S/ }).count(), 'T0-5 sends nothing to the alert slot').toBe(0);
  508 |     expect.soft(await page.locator('[role=status]').filter({ hasText: /\S/ }).count(), 'T0-5 sends nothing to the status slot').toBe(0);
  509 |     // The order screens are gone.
  510 |     expect.soft(await page.getByRole('article').count(), 'no order cards under the passcode step').toBe(0);
  511 |     expect.soft(await page.getByRole('link', { name: /Finished today|Menu/ }).count(), 'no navigation to order screens').toBe(0);
  512 |     const body = await page.evaluate(() => document.body.innerText);
  513 |     expect.soft(body, 'no customer name on the signed-out tablet').not.toContain('Sam');
  514 |     expect.soft(body, `no order number on the signed-out tablet`).not.toContain(`Order ${n}`);
  515 |     expect.soft(body, 'no offline banner or "Reconnecting…" for a sign-out (passcode.md 2.3 C.2)').not.toMatch(/Reconnecting…|Can't load orders|The tablet is offline/);
  516 |     expect.soft(await page.evaluate((k) => localStorage.getItem(k), TOKEN_KEY), 'the dead token is removed').toBeNull();
  517 |     await page.keyboard.press('Tab');
  518 |     await expect(field(page), 'T0-5: the next Tab reaches the field').toBeFocused();
  519 |     await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  520 |     await settleAnimations(page);
  521 |     await expectNoAxeViolations(page, testInfo);
  522 |     await expectContrastDetail(page, 'T0-5');
  523 |     await expectTargetSizes(page);
> 524 |     await page.setViewportSize({ width: 390, height: 844 });
      |                ^ Error: page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.
  525 |     await zoomText200(page);
  526 |     await expectNoOverflowNamed(page, 'T0-5 at 390 px, 200% text');
  527 |     await expectTargetSizes(page);
  528 |     await page.setViewportSize(TABLET);
  529 | 
  530 |     // A wrong try under T0-5: the banner stays, the message is below the field.
  531 |     await type(page, '000000');
  532 |     await expect(alertWith(page, "That passcode isn't right. 4 tries left.")).toBeVisible();
  533 |     await expect(page.getByText("You've been signed out."), 'T0-5 stays through a wrong entry').toBeVisible();
  534 |     await expect(field(page)).toBeFocused();
  535 | 
  536 |     // T0-16: the new passcode brings the list back as a reconnect.
  537 |     await type(page, OTHER_PASSCODE);
  538 |     await expect(card, 'the list is back after signing in again').toBeVisible({ timeout: 30_000 });
  539 |     expect.soft(await page.getByText("You've been signed out.").count(), 'T0-5 is gone after a correct passcode').toBe(0);
  540 |     await expect.soft(page.getByText(/^Back online\./), 'T0-16 "Back online."').toBeVisible({ timeout: 15_000 });
  541 |     expect.soft(await page.evaluate((k) => localStorage.getItem(k), TOKEN_KEY), 'a new token is kept').toBeTruthy();
  542 |     expectNoSecrets('the server log', pc.text, [PASSCODE, OTHER_PASSCODE, '000000']);
  543 |     expect(t.errors, 'uncaught page errors').toEqual([]);
  544 |     await t.ctx.close();
  545 |     await phoneCtx.close();
  546 |   });
  547 | 
  548 |   test('T0-17: signed out and locked out together shows one focused message (T0-5) and the lockout inline; opening already locked is static, not announced', async ({
  549 |     browser,
  550 |     stackBuild,
  551 |     pc,
  552 |   }, testInfo) => {
  553 |     test.setTimeout(120_000);
  554 |     await pc.start({ passcode: PASSCODE });
  555 |     const t = await openTablet(browser, stackBuild);
  556 |     const { page } = t;
  557 |     // A stale token in this tablet's storage (from before the passcode changed).
  558 |     await t.ctx.addInitScript(([k]) => {
  559 |       if (!localStorage.getItem(k!)) localStorage.setItem(k!, 'v1.AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB');
  560 |     }, [TOKEN_KEY]);
  561 |     await page.goto(stackBuild.tabletUrl);
  562 |     // T0-1 (a stored token), then the server refuses it: T0-5, at load.
  563 |     await expect(submit(page), 'a tablet with a stored token starts at T0-1').toBeVisible();
  564 |     expect.soft(await field(page).count(), 'no passcode field at T0-1').toBe(0);
  565 |     await submit(page).click();
  566 |     const signedOut = page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
  567 |     await expect(signedOut, 'T0-5 at load, after Show orders').toBeVisible();
  568 |     await expect(signedOut).toBeFocused();
  569 |     expect.soft(await page.getByRole('article').count(), 'no order screens').toBe(0);
  570 |     await expect(page).toHaveTitle(TITLE);
  571 | 
  572 |     // Five wrong tries under T0-5: lockout starts on screen, inline, focus in the field.
  573 |     for (const e of ['111111', '222222', '333333', '444444', '555555']) await type(page, e);
  574 |     await expect(alertWith(page, LOCKED), 'T0-17: the lockout starts inline in the alert slot').toBeVisible();
  575 |     await expect(page.getByText(/^Try again in \d+ s\.$/)).toBeVisible();
  576 |     await expect(page.getByText("You've been signed out."), 'T0-5 stays').toBeVisible();
  577 |     await expect(field(page), 'T0-17: focus is in the field after the fifth wrong try').toBeFocused();
  578 |     const shape = await page.evaluate(() => ({
  579 |       focusedBanners: [...document.querySelectorAll('[tabindex="-1"]')].filter((e) => /Too many wrong tries|signed out/.test(e.textContent ?? '')).map((e) => (e.textContent ?? '').slice(0, 30)),
  580 |     }));
  581 |     expect.soft(shape.focusedBanners.length, 'only one focused message block (T0-5), never a second banner').toBe(1);
  582 |     await settleAnimations(page);
  583 |     await expectNoAxeViolations(page, testInfo);
  584 |     await expectContrastDetail(page, 'T0-17');
  585 | 
  586 |     // Opening already locked, with a stale token (T0-17 on arrival): a new tablet with a stale token.
  587 |     const t2 = await openTablet(browser, stackBuild);
  588 |     await t2.ctx.addInitScript(([k]) => {
  589 |       if (!localStorage.getItem(k!)) localStorage.setItem(k!, 'v1.AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB');
  590 |     }, [TOKEN_KEY]);
  591 |     await t2.page.goto(stackBuild.tabletUrl);
  592 |     if ((await field(t2.page).count()) === 0) {
  593 |       await expect(submit(t2.page)).toBeVisible();
  594 |       await submit(t2.page).click();
  595 |     }
  596 |     const so2 = t2.page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
  597 |     await expect(so2, 'T0-17 on arrival: the signed-out message holds the focus').toBeVisible();
  598 |     await expect(so2).toBeFocused();
  599 |     const arrival = await t2.page.evaluate((locked) => {
  600 |       const el = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0];
  601 |       const f = document.querySelector('input') as HTMLInputElement;
  602 |       return {
  603 |         present: !!el,
  604 |         inAlert: !!el?.closest('[role=alert]'),
  605 |         inLive: !!el?.closest('[role=alert],[role=status],[aria-live]'),
  606 |         errorBanners: [...document.querySelectorAll('[tabindex="-1"]')].filter((e) => /Too many wrong tries/.test(e.textContent ?? '')).length,
  607 |         fieldBlocked: f?.getAttribute('aria-disabled'),
  608 |         desc: (f?.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' | '),
  609 |       };
  610 |     }, LOCKED);
  611 |     expect.soft(arrival.present, 'T0-17 on arrival shows the locked message').toBe(true);
  612 |     expect.soft(arrival.inLive, 'T0-17 on arrival the locked message is page content, not a live announcement').toBe(false);
  613 |     expect.soft(arrival.errorBanners, 'T0-17 on arrival there is no second focused Error banner').toBe(0);
  614 |     expect.soft(arrival.fieldBlocked, 'the field is blocked').toBe('true');
  615 |     expect.soft(arrival.desc, 'the blocked field is described by the locked message').toContain(LOCKED);
  616 |     await t2.ctx.close();
  617 |     await t.ctx.close();
  618 |   });
  619 | });
  620 | 
  621 | /* ------------------------------------------------------------------------------------------ */
  622 | 
  623 | test.describe('Barista passcode, server security (app)', () => {
  624 |   test('the barista role is unreachable without a valid token: no hello, bad tokens, customer sockets, dev messages, upgrade attempts', async ({ pc }) => {
```