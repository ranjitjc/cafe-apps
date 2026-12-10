# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, server security (app) >> the barista role is unreachable without a valid token: no hello, bad tokens, customer sockets, dev messages, upgrade attempts
- Location: order-ahead-tablet/passcode.spec.ts:664:3

# Error details

```
Error: a client id with a line break cannot forge a log line

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "FAKE:)",
+ ]
```

# Test source

```ts
  608 |     await expect(signedOut).toBeFocused();
  609 |     expect.soft(await page.getByRole('article').count(), 'no order screens').toBe(0);
  610 |     await expect(page).toHaveTitle(TITLE);
  611 | 
  612 |     // Five wrong tries under T0-5: lockout starts on screen, inline, focus in the field.
  613 |     for (const e of ['111111', '222222', '333333', '444444', '555555']) await type(page, e);
  614 |     await expect(alertWith(page, LOCKED), 'T0-17: the lockout starts inline in the alert slot').toBeVisible();
  615 |     await expect(page.getByText(/^Try again in \d+ s\.$/)).toBeVisible();
  616 |     await expect(page.getByText("You've been signed out."), 'T0-5 stays').toBeVisible();
  617 |     await expect(field(page), 'T0-17: focus is in the field after the fifth wrong try').toBeFocused();
  618 |     const shape = await page.evaluate(() => ({
  619 |       focusedBanners: [...document.querySelectorAll('[tabindex="-1"]')].filter((e) => /Too many wrong tries|signed out/.test(e.textContent ?? '')).map((e) => (e.textContent ?? '').slice(0, 30)),
  620 |     }));
  621 |     expect.soft(shape.focusedBanners.length, 'only one focused message block (T0-5), never a second banner').toBe(1);
  622 |     await settleAnimations(page);
  623 |     await expectNoAxeViolations(page, testInfo);
  624 |     await expectContrastDetail(page, 'T0-17');
  625 | 
  626 |     // Opening already locked, with a stale token (T0-17 on arrival): a new tablet with a stale token.
  627 |     const t2 = await openTablet(browser, stackBuild);
  628 |     await t2.ctx.addInitScript(([k]) => {
  629 |       if (!localStorage.getItem(k!)) localStorage.setItem(k!, 'v1.AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB');
  630 |     }, [TOKEN_KEY]);
  631 |     await t2.page.goto(stackBuild.tabletUrl);
  632 |     if ((await field(t2.page).count()) === 0) {
  633 |       await expect(submit(t2.page)).toBeVisible();
  634 |       await submit(t2.page).click();
  635 |     }
  636 |     const so2 = t2.page.locator('[tabindex="-1"]').filter({ hasText: "You've been signed out." });
  637 |     await expect(so2, 'T0-17 on arrival: the signed-out message holds the focus').toBeVisible();
  638 |     await expect(so2).toBeFocused();
  639 |     const arrival = await t2.page.evaluate((locked) => {
  640 |       const el = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent ?? '').trim() === locked)[0];
  641 |       const f = document.querySelector('input') as HTMLInputElement;
  642 |       return {
  643 |         present: !!el,
  644 |         inAlert: !!el?.closest('[role=alert]'),
  645 |         inLive: !!el?.closest('[role=alert],[role=status],[aria-live]'),
  646 |         errorBanners: [...document.querySelectorAll('[tabindex="-1"]')].filter((e) => /Too many wrong tries/.test(e.textContent ?? '')).length,
  647 |         fieldBlocked: f?.getAttribute('aria-disabled'),
  648 |         desc: (f?.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' | '),
  649 |       };
  650 |     }, LOCKED);
  651 |     expect.soft(arrival.present, 'T0-17 on arrival shows the locked message').toBe(true);
  652 |     expect.soft(arrival.inLive, 'T0-17 on arrival the locked message is page content, not a live announcement').toBe(false);
  653 |     expect.soft(arrival.errorBanners, 'T0-17 on arrival there is no second focused Error banner').toBe(0);
  654 |     expect.soft(arrival.fieldBlocked, 'the field is blocked').toBe('true');
  655 |     expect.soft(arrival.desc, 'the blocked field is described by the locked message').toContain(LOCKED);
  656 |     await t2.ctx.close();
  657 |     await t.ctx.close();
  658 |   });
  659 | });
  660 | 
  661 | /* ------------------------------------------------------------------------------------------ */
  662 | 
  663 | test.describe('Barista passcode, server security (app)', () => {
  664 |   test('the barista role is unreachable without a valid token: no hello, bad tokens, customer sockets, dev messages, upgrade attempts', async ({ pc }) => {
  665 |     await pc.start({ passcode: PASSCODE });
  666 |     const r = runRaw('unauth', pc.wsUrl);
  667 | 
  668 |     // No hello: every barista-only message and dev is refused with "Send hello first".
  669 |     for (const [k, v] of Object.entries<string[]>(r.noHello)) {
  670 |       expect.soft(v, `no hello, ${k}`).toEqual(['error:bad_message']);
  671 |     }
  672 |     // Barista hello without a good token: auth_required then close 4003, never a snapshot.
  673 |     for (const h of r.baristaHello as { token: string; types: string[]; snapshot: boolean; closed: number | null }[]) {
  674 |       const none = h.token === '(none)';
  675 |       const tooLong = h.token.startsWith('xxxxxxxxxxxx') && false;
  676 |       expect.soft(h.snapshot, `barista hello with token ${h.token}: no snapshot`).toBe(false);
  677 |       if (!tooLong) {
  678 |         const expectedTypes = none ? ['auth_required:passcode_required'] : ['auth_required:token_rejected'];
  679 |         // A token over 200 characters is a bad message (the schema), which is also refused.
  680 |         const refused = JSON.stringify(h.types) === JSON.stringify(expectedTypes) || h.types.join() === 'error:bad_message';
  681 |         expect.soft(refused, `barista hello with token ${h.token}: refused (${h.types.join()})`).toBe(true);
  682 |       }
  683 |       if (h.types[0]?.startsWith('auth_required')) expect.soft(h.closed, `barista hello with token ${h.token}: closed with 4003`).toBe(4003);
  684 |     }
  685 |     // A phone: sees devTools false, no orders it has no access to; barista messages and dev are refused.
  686 |     expect.soft(r.customer.devTools, 'a phone is not offered dev tools while a passcode is set').toBe(false);
  687 |     expect.soft(r.customer.orders, 'a phone with no access sees no orders').toBe(0);
  688 |     for (const [k, v] of Object.entries<string[]>(r.customer.probes)) {
  689 |       expect.soft(v, `phone socket, ${k}`).toEqual(['error:not_allowed']);
  690 |     }
  691 |     // A phone socket cannot turn into a barista.
  692 |     expect.soft(r.upgrade.snapshot, 'second hello as barista without a token gives no snapshot').toBe(false);
  693 |     expect.soft(r.upgrade.types, 'second hello as barista without a token').toEqual(['auth_required:passcode_required']);
  694 |     expect.soft(r.upgrade.closed, 'second hello: closed with 4003').toBe(4003);
  695 |     // passcode_status says only yes/no and the lock time.
  696 |     expect.soft(Object.keys(r.status).sort(), 'passcode_state fields: only whether a passcode is needed and the lock time').toEqual(['lockedForMs', 'requestId', 'required', 'type']);
  697 |     expect.soft(r.status.required, 'required').toBe(true);
  698 |     expect.soft(r.status.lockedForMs, 'not locked').toBe(0);
  699 |     // Invalid entries are never counted.
  700 |     for (const [e, outcome] of r.invalid as [string, { kind: string }][]) {
  701 |       expect.soft(outcome.kind, `entry "${e}" is invalid, not wrong`).toBe('invalid');
  702 |     }
  703 |     expect.soft(r.statusAfterInvalid.lockedForMs, 'invalid entries never lock the cafe').toBe(0);
  704 |     // Log: no passcode, no token words; the awkward client id did not forge a log line.
  705 |     await pc.flush();
  706 |     expectNoSecrets('the server log', pc.text, [PASSCODE, 'deviceToken', 'v1.A']);
  707 |     const forged = pc.text.split('\n').filter((l) => l.startsWith('FAKE'));
> 708 |     expect.soft(forged, 'a client id with a line break cannot forge a log line').toEqual([]);
      |                                                                                  ^ Error: a client id with a line break cannot forge a log line
  709 |     // the 200+ char token, and dev stayed off: the server clock was not moved by the dev probes
  710 |     const h = await new Promise<Record<string, unknown>>((ok, fail) => {
  711 |       // A fresh connection (a pooled keep-alive socket may have timed out while the raw script ran).
  712 |       http.get(`${pc.serverUrl}/health`, { agent: false }, (res) => {
  713 |         let body = '';
  714 |         res.on('data', (d) => (body += d));
  715 |         res.on('end', () => ok(JSON.parse(body)));
  716 |       }).on('error', fail);
  717 |     });
  718 |     expect.soft(Object.keys(h).sort(), '/health shows nothing about the passcode').toEqual(['devTools', 'ok', 'protocol', 'push', 'serverTime']);
  719 |   });
  720 | 
  721 |   test('wrong tries are counted across separate connections, the fifth locks the cafe, the right passcode is refused while locked, and new connections see the lockout', async ({ pc }) => {
  722 |     await pc.start({ passcode: PASSCODE });
  723 |     const entries = ['100001', '100002', '100003', '100004', '100005'];
  724 |     const r = runRaw('tries', pc.wsUrl, { entries, correct: PASSCODE });
  725 |     expect.soft(r.wrong.map((o: { kind: string; triesLeft?: number }) => (o.kind === 'wrong' ? `wrong:${o.triesLeft}` : o.kind)), 'wrong, wrong, wrong, wrong, locked').toEqual(['wrong:4', 'wrong:3', 'wrong:2', 'wrong:1', 'locked']);
  726 |     expect.soft(r.wrong[4].lockedForMs, 'locked for about a minute').toBeGreaterThan(55_000);
  727 |     expect.soft(r.wrong[4].lockedForMs, 'locked for at most a minute').toBeLessThanOrEqual(60_000);
  728 |     expect.soft(r.status.lockedForMs, 'a new connection sees the lockout').toBeGreaterThan(0);
  729 |     expect.soft(r.status.required, 'status still says a passcode is needed').toBe(true);
  730 |     expect.soft(r.correctWhileLocked.kind, 'the right passcode is refused during a lockout (no oracle)').toBe('locked');
  731 |     expect.soft('token' in r.correctWhileLocked, 'no token is issued during a lockout').toBe(false);
  732 |     expect.soft(r.statusAfter.lockedForMs, 'the lockout is not shortened or restarted by the right passcode').toBeLessThanOrEqual(r.status.lockedForMs);
  733 |     // Entries are never in the log; the lockout is, with no digits.
  734 |     await pc.flush();
  735 |     expectNoSecrets('the server log', pc.text, [PASSCODE, ...entries]);
  736 |     expect.soft(pc.text, 'a lockout is logged').toMatch(/5 wrong tries, locked for 60 s/);
  737 |     expect.soft(pc.text, 'every wrong try is logged without digits').toMatch(/wrong try \(4 left\)/);
  738 |   });
  739 | 
  740 |   test('device tokens: a token works on the server that issued it, tampered tokens do not, a changed passcode invalidates every token, the same passcode keeps them', async ({ pc }) => {
  741 |     await pc.start({ passcode: PASSCODE });
  742 |     const a = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
  743 |     expect.soft(a.issued, 'the passcode is accepted').toBe('accepted');
  744 |     expect.soft(a.token as string, 'token shape v1.<nonce>.<mac>').toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  745 |     expect.soft(a.token as string, 'the token does not contain the passcode').not.toContain(PASSCODE);
  746 |     expect.soft(a.given.snapshot, 'a valid token is accepted').toBe(true);
  747 |     for (const k of ['flipped', 'otherNonce', 'truncated', 'noMac', 'twoParts', 'v2']) {
  748 |       expect.soft(a[k].snapshot, `tampered token (${k}) is refused`).toBe(false);
  749 |       expect.soft(a[k].types.join(), `tampered token (${k}) gets auth_required`).toContain('auth_required');
  750 |       expect.soft(a[k].closed, `tampered token (${k}) closed with 4003`).toBe(4003);
  751 |     }
  752 |     // Same passcode, restart: the token still works (decision: tokens never expire).
  753 |     await pc.restart({ passcode: PASSCODE });
  754 |     const same = runRaw('token', pc.wsUrl, { token: a.token });
  755 |     expect.soft(same.given.snapshot, 'restart with the same passcode keeps the token valid').toBe(true);
  756 |     // Changed passcode, restart: the token is dead, with the reason "token_rejected".
  757 |     await pc.restart({ passcode: OTHER_PASSCODE });
  758 |     const changed = runRaw('token', pc.wsUrl, { token: a.token });
  759 |     expect.soft(changed.given.snapshot, 'a changed passcode kills every token').toBe(false);
  760 |     expect.soft(changed.given.types, 'with the reason token_rejected').toEqual(['auth_required:token_rejected']);
  761 |     // The old passcode no longer works; the new one does.
  762 |     const oldPass = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
  763 |     expect.soft(oldPass.issued, 'the old passcode is wrong now').toBe('wrong');
  764 |     // (the above script throws on a missing token, so reaching here means it had one)
  765 |   });
  766 | 
  767 |   test('limits on unauthenticated messages: not JSON, binary, 70 KB, an over-long entry; and how much an unauthenticated client can send without a throttle', async ({ pc }, testInfo) => {
  768 |     await pc.start({ passcode: PASSCODE });
  769 |     const r = runRaw('limits', pc.wsUrl);
  770 |     expect.soft(r.notJson, 'not JSON').toEqual(['error:bad_message']);
  771 |     expect.soft(r.binary, 'binary').toEqual(['error:bad_message']);
  772 |     expect.soft(r.oversize.closed, 'a 70 KB message closes the socket (1009)').toBe(1009);
  773 |     expect.soft(r.oversize.types.includes('passcode_result'), 'a 70 KB entry is never checked').toBe(false);
  774 |     expect.soft(r.long101, 'a 101-character entry is refused as a bad message, not checked').toEqual(['error:bad_message']);
  775 |     expect.soft(r.status.lockedForMs, 'none of that counted as a wrong try').toBe(0);
  776 |     const flood = runRaw('flood', pc.wsUrl);
  777 |     // Recorded as evidence, not as a pass/fail on its own: the brief asks whether there are rate limits.
  778 |     testInfo.annotations.push({
  779 |       type: 'no throttle on unauthenticated messages',
  780 |       description: `Sent ${flood.sent} passcode_status messages on one socket: ${flood.replies} answered, socket closed code ${flood.closed}. Opened ${flood.opened} of 150 unauthenticated sockets at once.`,
  781 |     });
  782 |     // No written requirement sets a rate or connection limit, so this is reported, not asserted.
  783 |     expect(flood.replies, 'the server stayed up and answered').toBeGreaterThan(0);
  784 |     await pc.flush();
  785 |     expectNoSecrets('the server log', pc.text, [PASSCODE]);
  786 |   });
  787 | 
  788 |   test('the origin check is intact and the barista role is still not reachable with an allowed origin', async ({ pc }) => {
  789 |     await pc.start({ passcode: PASSCODE });
  790 |     const upgrade = (origin: string | undefined) =>
  791 |       new Promise<string>((ok) => {
  792 |         const req = http.request({
  793 |           host: '127.0.0.1', port: pc.port, path: '/ws',
  794 |           headers: {
  795 |             Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13',
  796 |             'Sec-WebSocket-Key': Buffer.from('qa-origin-check1').toString('base64'),
  797 |             ...(origin ? { Origin: origin } : {}),
  798 |           },
  799 |         });
  800 |         req.on('upgrade', (_res, socket) => { socket.destroy(); ok('upgraded'); });
  801 |         req.on('response', (res) => { res.resume(); ok(`http ${res.statusCode}`); });
  802 |         req.on('error', (e) => ok(`error ${e.message}`));
  803 |         req.end();
  804 |       });
  805 |     expect.soft(await upgrade('http://evil.example'), 'a foreign website origin is refused').toBe('http 403');
  806 |     expect.soft(await upgrade('https://localhost.evil.example'), 'a look-alike origin is refused').toBe('http 403');
  807 |     expect.soft(await upgrade('http://localhost:5174'), 'the local tablet origin is allowed').toBe('upgraded');
  808 |     expect.soft(await upgrade(undefined), 'a script with no origin can connect (then the passcode is what stops it)').toBe('upgraded');
```