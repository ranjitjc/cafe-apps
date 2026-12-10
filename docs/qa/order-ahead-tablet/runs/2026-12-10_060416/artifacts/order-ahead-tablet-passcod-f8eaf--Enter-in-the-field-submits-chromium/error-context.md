# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits
- Location: order-ahead-tablet/passcode.spec.ts:267:3

# Error details

```
Error: focus after each tap on Show orders with an invalid entry

expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 2

  Array [
    "submit 1: focus on the passcode field",
-   "submit 2: focus on the passcode field",
-   "submit 3: focus on the passcode field",
+   "submit 2: focus on button \"Show orders\"",
+   "submit 3: focus on button \"Show orders\"",
  ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - main [ref=e3]:
    - form "Barista passcode" [ref=e5]:
      - generic [ref=e6]:
        - heading "Barista passcode" [level=1] [ref=e7]
        - paragraph [ref=e8]: Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.
      - generic [ref=e9]:
        - generic [ref=e10]:
          - generic [ref=e11]: Passcode
          - paragraph [ref=e12]: 6 to 8 digits. Ask the cafe owner or manager if you don't have it.
          - generic [ref=e13]:
            - textbox "Passcode" [active] [invalid] [ref=e14]
            - button "Show passcode" [ref=e15]
          - alert [ref=e18]:
            - paragraph [ref=e19]:
              - generic [ref=e24]: That passcode isn't right. 4 tries left.
        - status
      - button "Show orders" [ref=e25]
  - status
```

# Test source

```ts
  186 |       const box = await page.getByRole('button', { name }).boundingBox();
  187 |       expect.soft(box && box.x >= 0 && box.x + box.width <= 390, `"${name}" stays inside 390 px at 200% text`).toBe(true);
  188 |     }
  189 |     expect(t.errors, 'uncaught page errors').toEqual([]);
  190 |     expect(t.external, 'requests that left the machine').toEqual([]);
  191 |     await t.ctx.close();
  192 |   });
  193 | 
  194 |   test('T0-6, T0-7, T0-9: show/hide, invalid entries (not counted, kept, a 9+ digit paste is not cut), wrong tries count down 4, 3, 2, 1', async ({
  195 |     browser,
  196 |     stackBuild,
  197 |     pc,
  198 |   }, testInfo) => {
  199 |     await pc.start({ passcode: PASSCODE });
  200 |     const t = await openTablet(browser, stackBuild);
  201 |     const { page } = t;
  202 |     await page.goto(stackBuild.tabletUrl);
  203 |     await expect(heading(page)).toBeVisible();
  204 |     await expect(field(page)).toBeFocused();
  205 | 
  206 |     // T0-6: show and hide keep focus on the toggle; same field.
  207 |     await field(page).fill('246801');
  208 |     await page.getByRole('button', { name: 'Show passcode' }).click();
  209 |     await expect(page.getByRole('button', { name: 'Hide passcode' }), 'the toggle text changes').toBeFocused();
  210 |     expect.soft(await field(page).getAttribute('type'), 'digits shown').toBe('text');
  211 |     expect.soft(await field(page).inputValue(), 'the digits are kept').toBe('246801');
  212 |     await page.getByRole('button', { name: 'Hide passcode' }).click();
  213 |     await expect(page.getByRole('button', { name: 'Show passcode' })).toBeFocused();
  214 |     expect.soft(await field(page).getAttribute('type'), 'masked again').toBe('password');
  215 |     expect.soft(await page.locator('[aria-pressed]').count(), 'no aria-pressed').toBe(0);
  216 | 
  217 |     // T0-7: invalid entries. Nothing counts as a try, the entry is kept, a message is in the alert.
  218 |     for (const [entry, why] of [['12345', '5 digits'], ['1234567890', '10 digits pasted'], ['abc123', 'a letter'], ['12-3456', 'a dash']] as const) {
  219 |       await type(page, entry);
  220 |       await expect(alertWith(page, 'Enter 6 to 8 digits, numbers only.'), `T0-7 for ${why}`).toBeVisible();
  221 |       expect.soft(await field(page).inputValue(), `T0-7 keeps the entry (${why})`).toBe(entry);
  222 |       expect.soft(await field(page).getAttribute('aria-invalid'), `T0-7 aria-invalid (${why})`).toBe('true');
  223 |       await expect.soft(field(page), `T0-7 focus is in the field after the tap on the button (${why})`).toBeFocused();
  224 |       expect.soft(await page.getByText(/tries? left/).count(), `${why} is not counted as a try`).toBe(0);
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
  267 |   test('T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits', async ({
  268 |     browser,
  269 |     stackBuild,
  270 |     pc,
  271 |   }) => {
  272 |     await pc.start({ passcode: PASSCODE });
  273 |     const t = await openTablet(browser, stackBuild);
  274 |     const { page } = t;
  275 |     await page.goto(stackBuild.tabletUrl);
  276 |     await expect(heading(page)).toBeVisible();
  277 |     const seen: string[] = [];
  278 |     for (let i = 1; i <= 3; i++) {
  279 |       await field(page).fill('12345');
  280 |       await submit(page).click();
  281 |       await expect(alertWith(page, 'Enter 6 to 8 digits, numbers only.')).toBeVisible();
  282 |       await page.waitForTimeout(600);
  283 |       const f = await focusInfo(page);
  284 |       seen.push(`submit ${i}: focus on ${f.isField ? 'the passcode field' : `${f.tag} "${f.text}"`}`);
  285 |     }
> 286 |     expect.soft(seen, 'focus after each tap on Show orders with an invalid entry').toEqual([
      |                                                                                    ^ Error: focus after each tap on Show orders with an invalid entry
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
  380 |     await expect(banner, 'T0-11 Error banner with the locked message').toBeVisible();
  381 |     await expect(banner).toBeFocused();
  382 |     const bannerFacts = await banner.evaluate((el) => ({
  383 |       role: el.getAttribute('role'),
  384 |       live: el.getAttribute('aria-live'),
  385 |       label: el.getAttribute('aria-label') ?? el.getAttribute('aria-labelledby'),
  386 |       countdown: /Try again in \d+ s\./.test(el.textContent ?? ''),
```