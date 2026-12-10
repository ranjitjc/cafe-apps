# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s)
- Location: order-ahead-tablet/passcode.spec.ts:267:3

# Error details

```
Error: T0-10 the countdown is never in a live region

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: a tap on blocked Show orders changes nothing

expect(locator).toBeVisible() failed

Locator: locator('[role=alert]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - a tap on blocked Show orders changes nothing locator('[role=alert]').filter({ hasText: 'Too many wrong tries. Wait 1 minute, then try again.' }) with timeout 10000ms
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

# Test source

```ts
  225 |     }
  226 |     await settleAnimations(page);
  227 |     await expectNoAxeViolations(page, testInfo);
  228 |     await expectContrastDetail(page, 'T0-7');
  229 |     expect.soft(await field(page).evaluate((el) => el.getAttribute('aria-describedby')?.split(' ').some((id) => document.getElementById(id)?.textContent?.includes('Enter 6 to 8 digits'))), 'T0-7 message is in the field description').toBe(true);
  230 | 
  231 |     // T0-9: four wrong tries; the first wrong try after the invalid ones says 4 left.
  232 |     const entries = ['135790', '246813', '357924', '468035'];
  233 |     const expected = [
  234 |       "That passcode isn't right. 4 tries left.",
  235 |       "That passcode isn't right. 3 tries left.",
  236 |       "That passcode isn't right. 2 tries left.",
  237 |       "That passcode isn't right. 1 try left before a 1-minute wait.",
  238 |     ];
  239 |     for (let i = 0; i < 4; i++) {
  240 |       await type(page, entries[i]!);
  241 |       await expect(alertWith(page, expected[i]!), `T0-9 try ${i + 1}`).toBeVisible();
  242 |       expect.soft(await field(page).inputValue(), 'T0-9 the field is cleared').toBe('');
  243 |       expect.soft(await field(page).getAttribute('type'), 'T0-9 still masked').toBe('password');
  244 |       expect.soft(await field(page).getAttribute('aria-invalid'), 'T0-9 aria-invalid').toBe('true');
  245 |       await expect(field(page), 'T0-9 focus is in the field').toBeFocused();
  246 |       await expect(page, 'the title does not change with a message').toHaveTitle(TITLE);
  247 |       if (i === 0) {
  248 |         // The message stays while the barista types, and aria-invalid goes when the entry changes.
  249 |         await field(page).pressSequentially('1');
  250 |         await expect(alertWith(page, expected[0]!), 'T0-9: typing does not clear the tries-left message').toBeVisible();
  251 |         expect.soft(await field(page).getAttribute('aria-invalid'), 'aria-invalid is cleared when the entry changes (5.6)').not.toBe('true');
  252 |       }
  253 |     }
  254 |     await settleAnimations(page);
  255 |     await expectNoAxeViolations(page, testInfo);
  256 |     await expectContrastDetail(page, 'T0-9');
  257 |     await page.setViewportSize({ width: 390, height: 844 });
  258 |     await zoomText200(page);
  259 |     await expectNoOverflowNamed(page, 'T0-9 390 at 200% text');
  260 |     await expectTargetSizes(page);
  261 |     expect(t.errors, 'uncaught page errors').toEqual([]);
  262 |     expectNoSecrets('the page console', t.console.join('\n'), [PASSCODE, '135790', '246813']);
  263 |     expectNoSecrets('the server log', pc.text, [PASSCODE, '135790', '246813', '357924', '468035', '246801', 'deviceToken']);
  264 |     await t.ctx.close();
  265 |   });
  266 | 
  267 |   test('T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s)', async ({
  268 |     browser,
  269 |     stackBuild,
  270 |     pc,
  271 |   }, testInfo) => {
  272 |     test.setTimeout(240_000);
  273 |     await pc.start({ passcode: PASSCODE });
  274 |     const t = await openTablet(browser, stackBuild);
  275 |     const { page } = t;
  276 |     await page.goto(stackBuild.tabletUrl);
  277 |     await expect(heading(page)).toBeVisible();
  278 |     for (const e of ['111111', '222222', '333333', '444444']) await type(page, e);
  279 |     await expect(alertWith(page, "1 try left before a 1-minute wait.")).toBeVisible();
  280 |     await type(page, '555555');
  281 | 
  282 |     // T0-10: inline under the field, urgent live once, blocked controls described by the message, countdown is a sibling.
  283 |     await expect(alertWith(page, LOCKED), 'T0-10 message is in the alert slot').toBeVisible();
  284 |     const startedAt = Date.now();
  285 |     const count = page.getByText(/^Try again in \d+ s\.$/);
  286 |     await expect(count, 'T0-10 countdown').toBeVisible();
  287 |     await expect(field(page), 'T0-10 focus stays in the (blocked) field').toBeFocused();
  288 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-10 field aria-disabled').toBe('true');
  289 |     expect.soft(await field(page).evaluate((el: HTMLInputElement) => el.readOnly), 'T0-10 field read-only').toBe(true);
  290 |     expect.soft(await field(page).getAttribute('aria-invalid'), 'T0-10 the field is not marked invalid').not.toBe('true');
  291 |     expect.soft(await field(page).inputValue(), 'T0-10 the field is empty').toBe('');
  292 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-10 Show orders aria-disabled').toBe('true');
  293 |     const wiring = await page.evaluate((locked) => {
  294 |       const f = document.querySelector('input[type=password], input[name=passcode]') as HTMLInputElement;
  295 |       const b = [...document.querySelectorAll('button')].find((x) => /^Show orders/.test(x.textContent ?? ''))!;
  296 |       const text = (el: Element | null, attr: string) =>
  297 |         (el?.getAttribute(attr) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? '');
  298 |       const lockedEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0] ?? null;
  299 |       const countEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Try again in \d+ s\.$/.test((e.textContent ?? '').trim()))[0] ?? null;
  300 |       return {
  301 |         fieldDesc: text(f, 'aria-describedby'),
  302 |         buttonDesc: text(b, 'aria-describedby'),
  303 |         countInLive: !!countEl?.closest('[role=alert],[role=status],[aria-live]'),
  304 |         countRole: countEl?.getAttribute('role') ?? countEl?.parentElement?.getAttribute('role') ?? null,
  305 |         lockedInAlert: !!lockedEl?.closest('[role=alert]'),
  306 |       };
  307 |     }, LOCKED);
  308 |     expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 field is described by the locked message').toContain(LOCKED);
  309 |     expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 Show orders is described by the locked message').toContain(LOCKED);
  310 |     expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 the countdown is not in the field description').not.toMatch(/Try again in/);
  311 |     expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 the countdown is not in the button description').not.toMatch(/Try again in/);
  312 |     expect.soft(wiring.countInLive, 'T0-10 the countdown is never in a live region').toBe(false);
  313 |     expect.soft(wiring.lockedInAlert, 'T0-10 the locked message is in the urgent slot').toBe(true);
  314 |     // The countdown goes down, from the server's time.
  315 |     const first = Number((await count.innerText()).match(/\d+/)![0]);
  316 |     expect.soft(first, 'countdown starts near 60').toBeGreaterThan(50);
  317 |     await page.waitForTimeout(2200);
  318 |     const second = Number((await count.innerText()).match(/\d+/)![0]);
  319 |     expect.soft(second, 'countdown goes down').toBeLessThan(first);
  320 |     // Show/Hide still works while locked; a tap on blocked Show orders does nothing.
  321 |     await page.getByRole('button', { name: 'Show passcode' }).click();
  322 |     await expect(page.getByRole('button', { name: 'Hide passcode' })).toBeFocused();
  323 |     await page.getByRole('button', { name: 'Hide passcode' }).click();
  324 |     await submit(page).click();
> 325 |     await expect(alertWith(page, LOCKED), 'a tap on blocked Show orders changes nothing').toBeVisible();
      |                                                                                           ^ Error: a tap on blocked Show orders changes nothing
  326 |     // Tab reaches the blocked field and the buttons (they stay focusable).
  327 |     await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  328 |     await settleAnimations(page);
  329 |     await expectNoAxeViolations(page, testInfo);
  330 |     await expectContrastDetail(page, 'T0-10');
  331 |     await expectTargetSizes(page);
  332 |     await page.setViewportSize({ width: 390, height: 844 });
  333 |     await zoomText200(page);
  334 |     await expectNoOverflowNamed(page, 'T0-10 at 390 px, 200% text');
  335 |     await page.setViewportSize(TABLET);
  336 | 
  337 |     // The right passcode while locked is refused too (no oracle), seen on the same screen is covered by the raw checks.
  338 | 
  339 |     // T0-11: reload during the lockout.
  340 |     await page.reload();
  341 |     await expect(page).toHaveTitle(TITLE);
  342 |     const banner = page.locator('[tabindex="-1"]').filter({ hasText: LOCKED });
  343 |     await expect(banner, 'T0-11 Error banner with the locked message').toBeVisible();
  344 |     await expect(banner).toBeFocused();
  345 |     const bannerFacts = await banner.evaluate((el) => ({
  346 |       role: el.getAttribute('role'),
  347 |       live: el.getAttribute('aria-live'),
  348 |       label: el.getAttribute('aria-label') ?? el.getAttribute('aria-labelledby'),
  349 |       countdown: /Try again in \d+ s\./.test(el.textContent ?? ''),
  350 |       alertSlotText: [...document.querySelectorAll('[role=alert]')].map((a) => (a.textContent ?? '').trim()).filter(Boolean),
  351 |     }));
  352 |     expect.soft(bannerFacts.role, 'T0-11 banner has no role (Focused mode)').toBeNull();
  353 |     expect.soft(bannerFacts.live, 'T0-11 banner is not a live region').toBeNull();
  354 |     expect.soft(bannerFacts.label, 'T0-11 banner has no accessible name').toBeNull();
  355 |     expect.soft(bannerFacts.countdown, 'T0-11 the countdown is in the banner').toBe(true);
  356 |     expect.soft(bannerFacts.alertSlotText, 'T0-11 nothing is also sent to the alert slot').toEqual([]);
  357 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-11 field blocked').toBe('true');
  358 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-11 Show orders blocked').toBe('true');
  359 |     await page.keyboard.press('Tab');
  360 |     await expect(field(page), 'T0-11 next Tab reaches the blocked field').toBeFocused();
  361 |     await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  362 |     await settleAnimations(page);
  363 |     await expectNoAxeViolations(page, testInfo);
  364 |     await expectContrastDetail(page, 'T0-11');
  365 |     await page.setViewportSize({ width: 390, height: 844 });
  366 |     await zoomText200(page);
  367 |     await expectNoOverflowNamed(page, 'T0-11 at 390 px, 200% text');
  368 |     await page.setViewportSize(TABLET);
  369 | 
  370 |     // T0-12: when the countdown ends the banner goes, focus moves to the field, one polite line.
  371 |     const waited = Date.now() - startedAt;
  372 |     await expect(page.locator('[role=status]').filter({ hasText: 'You can try again now.' }), `T0-12 after about ${Math.round(waited / 1000)} s`).toBeVisible({ timeout: 90_000 });
  373 |     await expect(banner, 'T0-12 the banner is removed').toHaveCount(0);
  374 |     await expect(field(page), 'T0-12 focus moves to the now-usable field').toBeFocused();
  375 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-12 field usable').not.toBe('true');
  376 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-12 Show orders usable').not.toBe('true');
  377 |     expect.soft(Date.now() - startedAt, 'the lockout lasts about a minute').toBeGreaterThan(50_000);
  378 |     await field(page).pressSequentially('1');
  379 |     await expect(page.getByText('You can try again now.'), 'T0-12 goes on the first keystroke').toHaveCount(0);
  380 |     // five tries again
  381 |     await field(page).fill('');
  382 |     await type(page, '666666');
  383 |     await expect(alertWith(page, "That passcode isn't right. 4 tries left."), 'tries start again from 5').toBeVisible();
  384 |     // The passcode with spaces in it works (a paste may carry them).
  385 |     await type(page, '482 915');
  386 |     await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  387 |     expect(t.errors, 'uncaught page errors').toEqual([]);
  388 |     expectNoSecrets('the server log', pc.text, [PASSCODE, '111111', '222222', '333333', '444444', '555555', '666666']);
  389 |     await t.ctx.close();
  390 |   });
  391 | 
  392 |   test('T0-15 and persistence: a correct passcode opens the order list, the token stays in the tablet across reloads, the passcode is never stored or logged; a second browser is asked again; the phone is untouched', async ({
  393 |     browser,
  394 |     stackBuild,
  395 |     pc,
  396 |   }, testInfo) => {
  397 |     await pc.start({ passcode: PASSCODE });
  398 |     const boot = runRaw('bootstrap', pc.wsUrl, { passcode: PASSCODE });
  399 |     expect(boot.reply?.ok ?? true, 'the dev clock could be moved with a token').toBe(true);
  400 | 
  401 |     // The phone: no passcode anywhere, orders work, ?dev has no panel.
  402 |     const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  403 |     const phone = await phoneCtx.newPage();
  404 |     await phone.goto(stackBuild.phoneUrl);
  405 |     expect.soft(await phone.getByText(/passcode/i).count(), 'the phone never mentions a passcode').toBe(0);
  406 |     const n = await placeLatteOrder(phone);
  407 |     await expectNoAxeViolations(phone, testInfo);
  408 |     const phoneDev = await phoneCtx.newPage();
  409 |     await phoneDev.goto(`${stackBuild.phoneUrl}/?dev`);
  410 |     await expect(phoneDev.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  411 |     expect.soft(await phoneDev.getByRole('complementary', { name: /dev/i }).count(), 'the phone has no dev panel while a passcode is set (passcode.md 7.9)').toBe(0);
  412 |     await phoneDev.close();
  413 | 
  414 |     const t = await openTablet(browser, stackBuild);
  415 |     const { page } = t;
  416 |     await page.goto(stackBuild.tabletUrl);
  417 |     await expect(heading(page)).toBeVisible();
  418 |     await type(page, PASSCODE);
  419 |     await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  420 |     await expect(page, 'T0-15 title').toHaveTitle(ORDERS_TITLE);
  421 |     await expect(page.getByRole('article', { name: `Order ${n}`, exact: true }), 'the tablet now sees the phone order').toBeVisible();
  422 |     expect.soft(await page.getByText('Barista passcode').count(), 'the passcode step is gone').toBe(0);
  423 |     await expect(page.getByRole('heading', { level: 1, name: 'Orders' }), 'T0-15 focus goes to the page heading like the T0 to T1 move').toBeFocused();
  424 |     expect.soft(await page.getByText('Orders ready to start').count() + (await page.getByText(/Welcome|Success/i).count()), 'no success message').toBe(0);
  425 |     await settleAnimations(page);
```