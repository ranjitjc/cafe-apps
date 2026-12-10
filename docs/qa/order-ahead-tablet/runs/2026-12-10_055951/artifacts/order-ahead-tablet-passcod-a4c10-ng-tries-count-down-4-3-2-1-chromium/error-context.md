# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-6, T0-7, T0-9: show/hide, invalid entries (not counted, kept, a 9+ digit paste is not cut), wrong tries count down 4, 3, 2, 1
- Location: order-ahead-tablet/passcode.spec.ts:194:3

# Error details

```
Error: T0-7 focus is in the field after the tap on the button (10 digits pasted)

expect(locator).toBeFocused() failed

Locator:  getByLabel('Passcode', { exact: true })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - T0-7 focus is in the field after the tap on the button (10 digits pasted) getByLabel('Passcode', { exact: true }) with timeout 10000ms
  - waiting for getByLabel('Passcode', { exact: true })
    24 × locator resolved to <input type="password" name="passcode" pattern="[0-9]*" enterkeyhint="go" spellcheck="false" value="1234567890" inputmode="numeric" aria-invalid="true" autocapitalize="off" id="passcode-_r_0_-field" autocomplete="current-password" aria-describedby="passcode-_r_0_-field-hint passcode-_r_0_-field-message" class="secret-field min-h-control-height px-4 rounded-md border-control text-body focus-ring bg-surface text-text border-error-strong font-numeric"/>
       - unexpected value "inactive"

```

```yaml
- textbox "Passcode" [invalid]: "1234567890"
```

# Test source

```ts
  123 | 
  124 |     // The server comes up with a passcode: the tablet retries on its own and shows the step.
  125 |     await pc.start({ passcode: PASSCODE });
  126 |     await expect(heading(page)).toBeVisible({ timeout: 30_000 });
  127 | 
  128 |     // T0-4
  129 |     await expect(page, 'T0-4 title').toHaveTitle(TITLE);
  130 |     expect.soft(await page.evaluate(() => document.documentElement.lang), '<html lang>').toBe('en-US');
  131 |     await expect(field(page), 'T0-4: focus is on the passcode field').toBeFocused();
  132 |     await expect(page.getByText('Enter the passcode to use this tablet. Tap Show orders so it can play order sounds.')).toBeVisible();
  133 |     await expect(page.getByText("6 to 8 digits. Ask the cafe owner or manager if you don't have it.")).toBeVisible();
  134 |     const attrs = await field(page).evaluate((el: HTMLInputElement) => ({
  135 |       type: el.type, value: el.value, inputmode: el.getAttribute('inputmode'), pattern: el.getAttribute('pattern'),
  136 |       enterkeyhint: el.getAttribute('enterkeyhint'), autocomplete: el.getAttribute('autocomplete'),
  137 |       autocapitalize: el.getAttribute('autocapitalize'), spellcheck: el.getAttribute('spellcheck'), maxlength: el.getAttribute('maxlength'),
  138 |       invalid: el.getAttribute('aria-invalid'),
  139 |       described: (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent?.trim() ?? `(missing ${id})`),
  140 |     }));
  141 |     expect.soft(attrs.type, 'masked by default').toBe('password');
  142 |     expect.soft(attrs.value, 'empty').toBe('');
  143 |     expect.soft(attrs.inputmode, 'inputmode').toBe('numeric');
  144 |     expect.soft(attrs.pattern, 'pattern').toBe('[0-9]*');
  145 |     expect.soft(attrs.enterkeyhint, 'enterkeyhint').toBe('go');
  146 |     expect.soft(attrs.autocomplete, 'autocomplete (passcode.md 5.2)').toBe('current-password');
  147 |     expect.soft(attrs.autocapitalize, 'autocapitalize').toBe('off');
  148 |     expect.soft(attrs.spellcheck, 'spellcheck').toBe('false');
  149 |     expect.soft(attrs.maxlength, 'no maxlength (a long paste is never cut)').toBeNull();
  150 |     expect.soft(attrs.invalid, 'no aria-invalid before a submit').toBeNull();
  151 |     expect.soft(attrs.described.join(' | '), 'hint is linked with aria-describedby').toContain("6 to 8 digits.");
  152 |     expect.soft(attrs.described.some((d) => d.startsWith('(missing')), 'aria-describedby ids exist').toBe(false);
  153 |     // Announcement structure: the urgent slot is in the page and empty; the status slot too.
  154 |     const slots = await page.evaluate(() => ({
  155 |       alerts: [...document.querySelectorAll('[role=alert]')].map((a) => (a.textContent ?? '').trim()),
  156 |       statuses: [...document.querySelectorAll('[role=status]')].map((a) => (a.textContent ?? '').trim()),
  157 |       ariaPressed: document.querySelectorAll('[aria-pressed]').length,
  158 |     }));
  159 |     expect.soft(slots.alerts.length, 'one role=alert slot is in the page before any message').toBeGreaterThanOrEqual(1);
  160 |     expect.soft(slots.alerts.filter(Boolean), 'T0-4: the alert slot is empty on arrival').toEqual([]);
  161 |     expect.soft(slots.ariaPressed, 'no aria-pressed on the show/hide button').toBe(0);
  162 |     // Tab order: field, Show passcode, Show orders.
  163 |     await page.keyboard.press('Tab');
  164 |     await expect(page.getByRole('button', { name: 'Show passcode' }), 'Tab 1: Show passcode').toBeFocused();
  165 |     await page.keyboard.press('Tab');
  166 |     await expect(submit(page), 'Tab 2: Show orders').toBeFocused();
  167 |     await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  168 | 
  169 |     await settleAnimations(page);
  170 |     await expectNoAxeViolations(page, testInfo);
  171 |     await expectContrastDetail(page, 'T0-4 1194');
  172 |     await expectTargetSizes(page);
  173 |     await expectVisibleFocus(page);
  174 |     await expectNoOverflowNamed(page, 'T0-4 1194');
  175 | 
  176 |     // 390 px and 390 px at 200% text (passcode.md 5.10)
  177 |     await page.setViewportSize({ width: 390, height: 844 });
  178 |     await expectNoOverflowNamed(page, 'T0-4 390');
  179 |     await expectNoAxeViolations(page, testInfo);
  180 |     await expectTargetSizes(page);
  181 |     await zoomText200(page);
  182 |     await expectNoOverflowNamed(page, 'T0-4 390 at 200% text');
  183 |     await expectNoAxeViolations(page, testInfo);
  184 |     await expectTargetSizes(page);
  185 |     for (const name of ['Show passcode', 'Show orders']) {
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
> 223 |       await expect(field(page), `T0-7 focus is in the field after the tap on the button (${why})`).toBeFocused();
      |                                                                                                    ^ Error: T0-7 focus is in the field after the tap on the button (10 digits pasted)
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
```