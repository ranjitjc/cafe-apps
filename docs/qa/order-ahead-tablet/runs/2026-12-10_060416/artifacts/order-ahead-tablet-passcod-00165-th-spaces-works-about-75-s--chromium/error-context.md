# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s)
- Location: order-ahead-tablet/passcode.spec.ts:299:3

# Error details

```
Error: a tap on blocked Show orders changes nothing: the locked message stays (3.1 rule 2)

expect(locator).toBeVisible() failed

Locator: locator('[role=alert]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - a tap on blocked Show orders changes nothing: the locked message stays (3.1 rule 2) locator('[role=alert]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' }) with timeout 10000ms
  - waiting for locator('[role=alert]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' })

```

```yaml
- main:
  - form "Barista passcode":
    - heading "Barista passcode" [level=1]
    - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
    - text: Passcode
    - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
    - textbox "Passcode" [invalid]
    - button "Show passcode"
    - alert:
      - paragraph: Enter 6 to 8 digits, numbers only.
    - status
    - button "Show orders"
- status
```

```
Error: a tap on blocked Show orders: the countdown stays

expect(locator).toBeVisible() failed

Locator: getByText(/^Try again in \d+ s\.$/)
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - a tap on blocked Show orders: the countdown stays getByText(/^Try again in \d+ s\.$/) with timeout 10000ms
  - waiting for getByText(/^Try again in \d+ s\.$/)

```

```yaml
- main:
  - form "Barista passcode":
    - heading "Barista passcode" [level=1]
    - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
    - text: Passcode
    - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
    - textbox "Passcode" [invalid]
    - button "Show passcode"
    - alert:
      - paragraph: Enter 6 to 8 digits, numbers only.
    - status
    - button "Show orders"
- status
```

```
Error: a tap on blocked Show orders: the field stays blocked

expect(received).toBe(expected) // Object.is equality

Expected: "true"
Received: null
```

```
Error: a tap on blocked Show orders sends nothing and shows no validation message

expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1
```

```
Error: T0-10 at 390 px, 200% text: page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "Barista passcodeEnter the pass" | form.col-span-full.tablet-min:col-span-4.tablet-min:col-start-5 right=576 "Barista passcodeEnter the pass" | div.mb-5.grid.gap-2 right=576 "Barista passcodeEnter the pass" | h1#passcode-_r_0_-heading.text-heading.font-bold.text-text right=576 "Barista passcode" | p.text-body.text-text right=576 "Enter the passcode to use this" | div.mb-5 right=576 "Passcode6 to 8 digits. Ask the"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    186
```

```
Error: T0-11 Error banner with the locked message

expect(locator).toBeVisible() failed

Locator: locator('[tabindex="-1"]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - T0-11 Error banner with the locked message locator('[tabindex="-1"]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' }) with timeout 10000ms
  - waiting for locator('[tabindex="-1"]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' })

```

```yaml
- main:
  - form "Barista passcode":
    - heading "Barista passcode" [level=1]
    - paragraph: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
    - text: Passcode
    - paragraph: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
    - textbox "Passcode"
    - button "Show passcode"
    - alert
    - status
    - button "Show orders"
- status
```

# Test source

```ts
  280 |       await submit(page).click();
  281 |       await expect(alertWith(page, 'Enter 6 to 8 digits, numbers only.')).toBeVisible();
  282 |       await page.waitForTimeout(600);
  283 |       const f = await focusInfo(page);
  284 |       seen.push(`submit ${i}: focus on ${f.isField ? 'the passcode field' : `${f.tag} "${f.text}"`}`);
  285 |     }
  286 |     expect.soft(seen, 'focus after each tap on Show orders with an invalid entry').toEqual([
  287 |       'submit 1: focus on the passcode field',
  288 |       'submit 2: focus on the passcode field',
  289 |       'submit 3: focus on the passcode field',
  290 |     ]);
  291 |     // Enter in the field submits (no custom key handling).
  292 |     await field(page).fill('135790');
  293 |     await field(page).press('Enter');
  294 |     await expect(alertWith(page, "That passcode isn't right. 4 tries left.")).toBeVisible();
  295 |     await expect.soft(field(page), 'focus stays in the field after Enter').toBeFocused();
  296 |     await t.ctx.close();
  297 |   });
  298 | 
  299 |   test('T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s)', async ({
  300 |     browser,
  301 |     stackBuild,
  302 |     pc,
  303 |   }, testInfo) => {
  304 |     test.setTimeout(240_000);
  305 |     await pc.start({ passcode: PASSCODE });
  306 |     const t = await openTablet(browser, stackBuild);
  307 |     const { page } = t;
  308 |     await page.goto(stackBuild.tabletUrl);
  309 |     await expect(heading(page)).toBeVisible();
  310 |     for (const e of ['111111', '222222', '333333', '444444']) await type(page, e);
  311 |     await expect(alertWith(page, "1 try left before a 1-minute wait.")).toBeVisible();
  312 |     await type(page, '555555');
  313 | 
  314 |     // T0-10: inline under the field, urgent live once, blocked controls described by the message, countdown is a sibling.
  315 |     await expect(alertWith(page, LOCKED), 'T0-10 message is in the alert slot').toBeVisible();
  316 |     const startedAt = Date.now();
  317 |     const count = page.getByText(/^Try again in \d+ s\.$/);
  318 |     await expect(count, 'T0-10 countdown').toBeVisible();
  319 |     await expect(field(page), 'T0-10 focus stays in the (blocked) field').toBeFocused();
  320 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-10 field aria-disabled').toBe('true');
  321 |     expect.soft(await field(page).evaluate((el: HTMLInputElement) => el.readOnly), 'T0-10 field read-only').toBe(true);
  322 |     expect.soft(await field(page).getAttribute('aria-invalid'), 'T0-10 the field is not marked invalid').not.toBe('true');
  323 |     expect.soft(await field(page).inputValue(), 'T0-10 the field is empty').toBe('');
  324 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-10 Show orders aria-disabled').toBe('true');
  325 |     const wiring = await page.evaluate((locked) => {
  326 |       const f = document.querySelector('input[type=password], input[name=passcode]') as HTMLInputElement;
  327 |       const b = [...document.querySelectorAll('button')].find((x) => /^Show orders/.test(x.textContent ?? ''))!;
  328 |       const text = (el: Element | null, attr: string) =>
  329 |         (el?.getAttribute(attr) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? '');
  330 |       const lockedEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0] ?? null;
  331 |       const countEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Try again in \d+ s\.$/.test((e.textContent ?? '').trim()))[0] ?? null;
  332 |       return {
  333 |         fieldDesc: text(f, 'aria-describedby'),
  334 |         buttonDesc: text(b, 'aria-describedby'),
  335 |         // role=timer may carry aria-live="off": that is not a live region.
  336 |         countInLive: !!countEl?.closest('[role=alert],[role=status],[aria-live]:not([aria-live=off])'),
  337 |         countRole: countEl?.getAttribute('role') ?? countEl?.parentElement?.getAttribute('role') ?? null,
  338 |         lockedInAlert: !!lockedEl?.closest('[role=alert]'),
  339 |       };
  340 |     }, LOCKED);
  341 |     expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 field is described by the locked message').toContain(LOCKED);
  342 |     expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 Show orders is described by the locked message').toContain(LOCKED);
  343 |     expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 the countdown is not in the field description').not.toMatch(/Try again in/);
  344 |     expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 the countdown is not in the button description').not.toMatch(/Try again in/);
  345 |     expect.soft(wiring.countInLive, 'T0-10 the countdown is never in a live region').toBe(false);
  346 |     expect.soft(wiring.lockedInAlert, 'T0-10 the locked message is in the urgent slot').toBe(true);
  347 |     // The countdown goes down, from the server's time.
  348 |     const first = Number((await count.innerText()).match(/\d+/)![0]);
  349 |     expect.soft(first, 'countdown starts near 60').toBeGreaterThan(50);
  350 |     await page.waitForTimeout(2200);
  351 |     const second = Number((await count.innerText()).match(/\d+/)![0]);
  352 |     expect.soft(second, 'countdown goes down').toBeLessThan(first);
  353 |     // Show/Hide still works while locked; a tap on blocked Show orders does nothing.
  354 |     await page.getByRole('button', { name: 'Show passcode' }).click();
  355 |     await expect(page.getByRole('button', { name: 'Hide passcode' })).toBeFocused();
  356 |     await page.getByRole('button', { name: 'Hide passcode' }).click();
  357 |     await expect.soft(alertWith(page, LOCKED), 'after Show/Hide the lockout message is still there').toBeVisible();
  358 |     await submit(page).click();
  359 |     await expect.soft(alertWith(page, LOCKED), 'a tap on blocked Show orders changes nothing: the locked message stays (3.1 rule 2)').toBeVisible();
  360 |     await expect.soft(count, 'a tap on blocked Show orders: the countdown stays').toBeVisible();
  361 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'a tap on blocked Show orders: the field stays blocked').toBe('true');
  362 |     expect.soft(await page.getByText('Enter 6 to 8 digits, numbers only.').count(), 'a tap on blocked Show orders sends nothing and shows no validation message').toBe(0);
  363 |     // Tab reaches the blocked field and the buttons (they stay focusable).
  364 |     await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  365 |     await settleAnimations(page);
  366 |     await expectNoAxeViolations(page, testInfo);
  367 |     await expectContrastDetail(page, 'T0-10');
  368 |     await expectTargetSizes(page);
  369 |     await page.setViewportSize({ width: 390, height: 844 });
  370 |     await zoomText200(page);
  371 |     await expectNoOverflowNamed(page, 'T0-10 at 390 px, 200% text');
  372 |     await page.setViewportSize(TABLET);
  373 | 
  374 |     // The right passcode while locked is refused too (no oracle), seen on the same screen is covered by the raw checks.
  375 | 
  376 |     // T0-11: reload during the lockout.
  377 |     await page.reload();
  378 |     await expect(page).toHaveTitle(TITLE);
  379 |     const banner = page.locator('[tabindex="-1"]').filter({ hasText: LOCKED });
> 380 |     await expect(banner, 'T0-11 Error banner with the locked message').toBeVisible();
      |                                                                        ^ Error: T0-11 Error banner with the locked message
  381 |     await expect(banner).toBeFocused();
  382 |     const bannerFacts = await banner.evaluate((el) => ({
  383 |       role: el.getAttribute('role'),
  384 |       live: el.getAttribute('aria-live'),
  385 |       label: el.getAttribute('aria-label') ?? el.getAttribute('aria-labelledby'),
  386 |       countdown: /Try again in \d+ s\./.test(el.textContent ?? ''),
  387 |       alertSlotText: [...document.querySelectorAll('[role=alert]')].map((a) => (a.textContent ?? '').trim()).filter(Boolean),
  388 |     }));
  389 |     expect.soft(bannerFacts.role, 'T0-11 banner has no role (Focused mode)').toBeNull();
  390 |     expect.soft(bannerFacts.live, 'T0-11 banner is not a live region').toBeNull();
  391 |     expect.soft(bannerFacts.label, 'T0-11 banner has no accessible name').toBeNull();
  392 |     expect.soft(bannerFacts.countdown, 'T0-11 the countdown is in the banner').toBe(true);
  393 |     expect.soft(bannerFacts.alertSlotText, 'T0-11 nothing is also sent to the alert slot').toEqual([]);
  394 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-11 field blocked').toBe('true');
  395 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-11 Show orders blocked').toBe('true');
  396 |     await page.keyboard.press('Tab');
  397 |     await expect(field(page), 'T0-11 next Tab reaches the blocked field').toBeFocused();
  398 |     await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  399 |     await settleAnimations(page);
  400 |     await expectNoAxeViolations(page, testInfo);
  401 |     await expectContrastDetail(page, 'T0-11');
  402 |     await page.setViewportSize({ width: 390, height: 844 });
  403 |     await zoomText200(page);
  404 |     await expectNoOverflowNamed(page, 'T0-11 at 390 px, 200% text');
  405 |     await page.setViewportSize(TABLET);
  406 | 
  407 |     // T0-12: when the countdown ends the banner goes, focus moves to the field, one polite line.
  408 |     const waited = Date.now() - startedAt;
  409 |     await expect(page.locator('[role=status]').filter({ hasText: 'You can try again now.' }), `T0-12 after about ${Math.round(waited / 1000)} s`).toBeVisible({ timeout: 90_000 });
  410 |     await expect(banner, 'T0-12 the banner is removed').toHaveCount(0);
  411 |     await expect(field(page), 'T0-12 focus moves to the now-usable field').toBeFocused();
  412 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-12 field usable').not.toBe('true');
  413 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-12 Show orders usable').not.toBe('true');
  414 |     expect.soft(Date.now() - startedAt, 'the lockout lasts about a minute').toBeGreaterThan(50_000);
  415 |     await field(page).pressSequentially('1');
  416 |     await expect(page.getByText('You can try again now.'), 'T0-12 goes on the first keystroke').toHaveCount(0);
  417 |     // five tries again
  418 |     await field(page).fill('');
  419 |     await type(page, '666666');
  420 |     await expect(alertWith(page, "That passcode isn't right. 4 tries left."), 'tries start again from 5').toBeVisible();
  421 |     // The passcode with spaces in it works (a paste may carry them).
  422 |     await type(page, '482 915');
  423 |     await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  424 |     expect(t.errors, 'uncaught page errors').toEqual([]);
  425 |     expectNoSecrets('the server log', pc.text, [PASSCODE, '111111', '222222', '333333', '444444', '555555', '666666']);
  426 |     await t.ctx.close();
  427 |   });
  428 | 
  429 |   test('T0-15 and persistence: a correct passcode opens the order list, the token stays in the tablet across reloads, the passcode is never stored or logged; a second browser is asked again; the phone is untouched', async ({
  430 |     browser,
  431 |     stackBuild,
  432 |     pc,
  433 |   }, testInfo) => {
  434 |     await pc.start({ passcode: PASSCODE });
  435 |     const boot = runRaw('bootstrap', pc.wsUrl, { passcode: PASSCODE });
  436 |     expect(boot.reply?.ok ?? true, 'the dev clock could be moved with a token').toBe(true);
  437 | 
  438 |     // The phone: no passcode anywhere, orders work, ?dev has no panel.
  439 |     const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  440 |     const phone = await phoneCtx.newPage();
  441 |     await phone.goto(stackBuild.phoneUrl);
  442 |     expect.soft(await phone.getByText(/passcode/i).count(), 'the phone never mentions a passcode').toBe(0);
  443 |     const n = await placeLatteOrder(phone);
  444 |     await settleAnimations(phone);
  445 |     await expectNoAxeViolations(phone, testInfo);
  446 |     const phoneDev = await phoneCtx.newPage();
  447 |     await phoneDev.goto(`${stackBuild.phoneUrl}/?dev`);
  448 |     await expect(phoneDev.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  449 |     expect.soft(await phoneDev.getByRole('complementary', { name: /dev/i }).count(), 'the phone has no dev panel while a passcode is set (passcode.md 7.9)').toBe(0);
  450 |     await phoneDev.close();
  451 | 
  452 |     const t = await openTablet(browser, stackBuild);
  453 |     const { page } = t;
  454 |     await page.goto(stackBuild.tabletUrl);
  455 |     await expect(heading(page)).toBeVisible();
  456 |     await type(page, PASSCODE);
  457 |     await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  458 |     await expect(page, 'T0-15 title').toHaveTitle(ORDERS_TITLE);
  459 |     await expect(page.getByRole('article', { name: `Order ${n}`, exact: true }), 'the tablet now sees the phone order').toBeVisible();
  460 |     expect.soft(await page.getByText('Barista passcode').count(), 'the passcode step is gone').toBe(0);
  461 |     await expect(page.getByRole('heading', { level: 1, name: 'Orders' }), 'T0-15 focus goes to the page heading like the T0 to T1 move').toBeFocused();
  462 |     expect.soft(await page.getByText('Orders ready to start').count() + (await page.getByText(/Welcome|Success/i).count()), 'no success message').toBe(0);
  463 |     await settleAnimations(page);
  464 |     await expectNoAxeViolations(page, testInfo);
  465 | 
  466 |     const storage = await page.evaluate(() => ({
  467 |       token: localStorage.getItem('kirks.tablet.deviceToken'),
  468 |       local: JSON.stringify({ ...localStorage }),
  469 |       session: JSON.stringify({ ...sessionStorage }),
  470 |       cookies: document.cookie,
  471 |     }));
  472 |     expect.soft(storage.token, `a device token is kept under ${TOKEN_KEY}`).toBeTruthy();
  473 |     expectNoSecrets('browser storage', storage.local + storage.session + storage.cookies, [PASSCODE]);
  474 |     expectNoSecrets('the page console', t.console.join('\n'), [PASSCODE, storage.token ?? 'no-token']);
  475 |     expect.soft(storage.token ?? '', 'the token is not derived from the passcode').not.toContain(PASSCODE);
  476 | 
  477 |     // Reload: T0-1 (Show orders), no passcode step.
  478 |     await page.reload();
  479 |     await expect(submit(page), 'T0-1 after a reload').toBeVisible();
  480 |     expect.soft(await field(page).count(), 'no passcode field after a reload').toBe(0);
```