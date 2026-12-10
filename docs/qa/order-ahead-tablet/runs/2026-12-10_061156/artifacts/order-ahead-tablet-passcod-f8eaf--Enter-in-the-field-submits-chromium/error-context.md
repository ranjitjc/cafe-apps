# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits
- Location: order-ahead-tablet/passcode.spec.ts:267:3

# Error details

```
Error: the same invalid message submitted 3 times is set into the alert slot 3 times (so it is announced each time, WCAG 4.1.3)

expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 3
Received:    1
```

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
  271 |   }, testInfo) => {
  272 |     await pc.start({ passcode: PASSCODE });
  273 |     const t = await openTablet(browser, stackBuild);
  274 |     const { page } = t;
  275 |     await page.goto(stackBuild.tabletUrl);
  276 |     await expect(heading(page)).toBeVisible();
  277 |     const seen: string[] = [];
  278 |     const announced: string[] = [];
  279 |     // Count text insertions into the alert slot: a repeated message must be set again to be read again (passcode.md T0-7, DS T0-7 note).
  280 |     await page.evaluate(() => {
  281 |       (window as any).__alertInserts = 0;
  282 |       new MutationObserver((ms) => {
  283 |         for (const m of ms) {
  284 |           const inAlert = (n: Node | null) => !!(n && (n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest('[role=alert]'));
  285 |           if (!inAlert(m.target)) continue;
  286 |           if ([...m.addedNodes].some((n) => (n.textContent ?? '').trim()) || (m.type === 'characterData' && (m.target.textContent ?? '').trim())) (window as any).__alertInserts++;
  287 |         }
  288 |       }).observe(document.body, { childList: true, subtree: true, characterData: true });
  289 |     });
  290 |     for (let i = 1; i <= 3; i++) {
  291 |       await field(page).fill('12345');
  292 |       await submit(page).click();
  293 |       await expect(alertWith(page, 'Enter 6 to 8 digits, numbers only.')).toBeVisible();
  294 |       await page.waitForTimeout(600);
  295 |       const f = await focusInfo(page);
  296 |       seen.push(`submit ${i}: focus on ${f.isField ? 'the passcode field' : `${f.tag} "${f.text}"`}`);
  297 |       announced.push(`after submit ${i}: ${await page.evaluate(() => (window as any).__alertInserts)} text insertions into the alert slot so far`);
  298 |     }
  299 |     testInfo.annotations.push({ type: 'alert slot writes', description: announced.join('; ') });
  300 |     const inserts = await page.evaluate(() => (window as any).__alertInserts as number);
  301 |     expect.soft(inserts, 'the same invalid message submitted 3 times is set into the alert slot 3 times (so it is announced each time, WCAG 4.1.3)').toBeGreaterThanOrEqual(3);
> 302 |     expect.soft(seen, 'focus after each tap on Show orders with an invalid entry').toEqual([
      |                                                                                    ^ Error: focus after each tap on Show orders with an invalid entry
  303 |       'submit 1: focus on the passcode field',
  304 |       'submit 2: focus on the passcode field',
  305 |       'submit 3: focus on the passcode field',
  306 |     ]);
  307 |     // Enter in the field submits (no custom key handling).
  308 |     await field(page).fill('135790');
  309 |     await field(page).press('Enter');
  310 |     await expect(alertWith(page, "That passcode isn't right. 4 tries left.")).toBeVisible();
  311 |     await expect.soft(field(page), 'focus stays in the field after Enter').toBeFocused();
  312 |     await t.ctx.close();
  313 |   });
  314 | 
  315 |   test('T0-10 and T0-11: a tap (or Enter) on the blocked "Show orders" changes nothing; the lockout message, countdown and blocked controls stay until the countdown ends (passcode.md 3.1 rule 2, accessibility note 7)', async ({
  316 |     browser,
  317 |     stackBuild,
  318 |     pc,
  319 |   }) => {
  320 |     await pc.start({ passcode: PASSCODE });
  321 |     const t = await openTablet(browser, stackBuild);
  322 |     const { page } = t;
  323 |     await page.goto(stackBuild.tabletUrl);
  324 |     await expect(heading(page)).toBeVisible();
  325 |     for (const e of ['111111', '222222', '333333', '444444', '555555']) await type(page, e);
  326 |     await expect(alertWith(page, LOCKED), 'T0-10 started').toBeVisible();
  327 |     const state = async () => ({
  328 |       lockedShown: await alertWith(page, LOCKED).count(),
  329 |       countdown: await page.getByText(/^Try again in \d+ s\.$/).count(),
  330 |       fieldBlocked: await field(page).getAttribute('aria-disabled'),
  331 |       buttonBlocked: await submit(page).getAttribute('aria-disabled'),
  332 |       invalidMessage: await page.getByText('Enter 6 to 8 digits, numbers only.').count(),
  333 |     });
  334 |     const before = await state();
  335 |     expect.soft(before, 'T0-10 as it starts').toEqual({ lockedShown: 1, countdown: 1, fieldBlocked: 'true', buttonBlocked: 'true', invalidMessage: 0 });
  336 |     // Playwright treats aria-disabled as disabled and would wait for the lockout to end before clicking:
  337 |     // force the tap, as a finger would. (A first version of this check did not, waited out the
  338 |     // lockout and clicked an enabled button: that was the check's mistake, not the app's.)
  339 |     await submit(page).click({ force: true });
  340 |     await page.waitForTimeout(700);
  341 |     expect.soft(await state(), 'T0-10 after a tap on the blocked Show orders').toEqual(before);
  342 |     await field(page).evaluate((el) => (el as HTMLInputElement).focus());
  343 |     await page.keyboard.press('Enter');
  344 |     await page.waitForTimeout(700);
  345 |     expect.soft(await state(), 'T0-10 after Enter in the blocked field').toEqual(before);
  346 |     await t.ctx.close();
  347 |   });
  348 | 
  349 |   test('T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s)', async ({
  350 |     browser,
  351 |     stackBuild,
  352 |     pc,
  353 |   }, testInfo) => {
  354 |     test.setTimeout(240_000);
  355 |     await pc.start({ passcode: PASSCODE });
  356 |     const t = await openTablet(browser, stackBuild);
  357 |     const { page } = t;
  358 |     await page.goto(stackBuild.tabletUrl);
  359 |     await expect(heading(page)).toBeVisible();
  360 |     for (const e of ['111111', '222222', '333333', '444444']) await type(page, e);
  361 |     await expect(alertWith(page, "1 try left before a 1-minute wait.")).toBeVisible();
  362 |     await type(page, '555555');
  363 | 
  364 |     // T0-10: inline under the field, urgent live once, blocked controls described by the message, countdown is a sibling.
  365 |     await expect(alertWith(page, LOCKED), 'T0-10 message is in the alert slot').toBeVisible();
  366 |     const startedAt = Date.now();
  367 |     const count = page.getByText(/^Try again in \d+ s\.$/);
  368 |     await expect(count, 'T0-10 countdown').toBeVisible();
  369 |     await expect(field(page), 'T0-10 focus stays in the (blocked) field').toBeFocused();
  370 |     expect.soft(await field(page).getAttribute('aria-disabled'), 'T0-10 field aria-disabled').toBe('true');
  371 |     expect.soft(await field(page).evaluate((el: HTMLInputElement) => el.readOnly), 'T0-10 field read-only').toBe(true);
  372 |     expect.soft(await field(page).getAttribute('aria-invalid'), 'T0-10 the field is not marked invalid').not.toBe('true');
  373 |     expect.soft(await field(page).inputValue(), 'T0-10 the field is empty').toBe('');
  374 |     expect.soft(await submit(page).getAttribute('aria-disabled'), 'T0-10 Show orders aria-disabled').toBe('true');
  375 |     const wiring = await page.evaluate((locked) => {
  376 |       const f = document.querySelector('input[type=password], input[name=passcode]') as HTMLInputElement;
  377 |       const b = [...document.querySelectorAll('button')].find((x) => /^Show orders/.test(x.textContent ?? ''))!;
  378 |       const text = (el: Element | null, attr: string) =>
  379 |         (el?.getAttribute(attr) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? '');
  380 |       const lockedEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0] ?? null;
  381 |       const countEl = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Try again in \d+ s\.$/.test((e.textContent ?? '').trim()))[0] ?? null;
  382 |       return {
  383 |         fieldDesc: text(f, 'aria-describedby'),
  384 |         buttonDesc: text(b, 'aria-describedby'),
  385 |         // role=timer may carry aria-live="off": that is not a live region.
  386 |         countInLive: !!countEl?.closest('[role=alert],[role=status],[aria-live]:not([aria-live=off])'),
  387 |         countRole: countEl?.getAttribute('role') ?? countEl?.parentElement?.getAttribute('role') ?? null,
  388 |         lockedInAlert: !!lockedEl?.closest('[role=alert]'),
  389 |       };
  390 |     }, LOCKED);
  391 |     expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 field is described by the locked message').toContain(LOCKED);
  392 |     expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 Show orders is described by the locked message').toContain(LOCKED);
  393 |     expect.soft(wiring.fieldDesc.join(' | '), 'T0-10 the countdown is not in the field description').not.toMatch(/Try again in/);
  394 |     expect.soft(wiring.buttonDesc.join(' | '), 'T0-10 the countdown is not in the button description').not.toMatch(/Try again in/);
  395 |     expect.soft(wiring.countInLive, 'T0-10 the countdown is never in a live region').toBe(false);
  396 |     expect.soft(wiring.lockedInAlert, 'T0-10 the locked message is in the urgent slot').toBe(true);
  397 |     // The countdown goes down, from the server's time.
  398 |     const first = Number((await count.innerText()).match(/\d+/)![0]);
  399 |     expect.soft(first, 'countdown starts near 60').toBeGreaterThan(50);
  400 |     await page.waitForTimeout(2200);
  401 |     const second = Number((await count.innerText()).match(/\d+/)![0]);
  402 |     expect.soft(second, 'countdown goes down').toBeLessThan(first);
```