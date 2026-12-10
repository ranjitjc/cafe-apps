# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, server security (app) >> wrong tries are counted across separate connections, the fifth locks the cafe, the right passcode is refused while locked, and new connections see the lockout
- Location: order-ahead-tablet/passcode.spec.ts:673:3

# Error details

```
Error: a lockout is logged

expect(received).toMatch(expected)

Expected pattern: /5 wrong tries, locked for 60 s/
Received string:  "--- passcode server start, attempt 1 ---
(node:71594) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
[server] Kirk's Cafe order server, protocol v1
[server] database /var/folders/b8/xn6vfd492tg3qdq42zyfvmph0000gn/T/kirks-qa-ebsYJK/pc-t6-fc2bda1833bf6bef1233-f5c24bd3e5a31d86c12b/orders.db (schema v1, 0 order(s), menu 10 items)
[server] push: off (set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT to turn it on)
[server] barista passcode: on (tablets enter it once; a changed passcode signs every tablet out)
[server] dev tools: on (DEV_TOOLS=1), server clock 2026-12-10T11:01:56.031Z, offset 0 ms
[server] browser origins: localhost and 127.0.0.1 only (ALLOWED_ORIGINS adds more)
[server] cafe hours 07:30-17:00 America/New_York; ordering closed now
[server] listening on ws://127.0.0.1:23776/ws (health http://127.0.0.1:23776/health)
"
```

```
Error: every wrong try is logged without digits

expect(received).toMatch(expected)

Expected pattern: /wrong try \(4 left\)/
Received string:  "--- passcode server start, attempt 1 ---
(node:71594) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
[server] Kirk's Cafe order server, protocol v1
[server] database /var/folders/b8/xn6vfd492tg3qdq42zyfvmph0000gn/T/kirks-qa-ebsYJK/pc-t6-fc2bda1833bf6bef1233-f5c24bd3e5a31d86c12b/orders.db (schema v1, 0 order(s), menu 10 items)
[server] push: off (set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT to turn it on)
[server] barista passcode: on (tablets enter it once; a changed passcode signs every tablet out)
[server] dev tools: on (DEV_TOOLS=1), server clock 2026-12-10T11:01:56.031Z, offset 0 ms
[server] browser origins: localhost and 127.0.0.1 only (ALLOWED_ORIGINS adds more)
[server] cafe hours 07:30-17:00 America/New_York; ordering closed now
[server] listening on ws://127.0.0.1:23776/ws (health http://127.0.0.1:23776/health)
"
```

# Test source

```ts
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
  625 |     await pc.start({ passcode: PASSCODE });
  626 |     const r = runRaw('unauth', pc.wsUrl);
  627 | 
  628 |     // No hello: every barista-only message and dev is refused with "Send hello first".
  629 |     for (const [k, v] of Object.entries<string[]>(r.noHello)) {
  630 |       expect.soft(v, `no hello, ${k}`).toEqual(['error:bad_message']);
  631 |     }
  632 |     // Barista hello without a good token: auth_required then close 4003, never a snapshot.
  633 |     for (const h of r.baristaHello as { token: string; types: string[]; snapshot: boolean; closed: number | null }[]) {
  634 |       const none = h.token === '(none)';
  635 |       const tooLong = h.token.startsWith('xxxxxxxxxxxx') && false;
  636 |       expect.soft(h.snapshot, `barista hello with token ${h.token}: no snapshot`).toBe(false);
  637 |       if (!tooLong) {
  638 |         const expectedTypes = none ? ['auth_required:passcode_required'] : ['auth_required:token_rejected'];
  639 |         // A token over 200 characters is a bad message (the schema), which is also refused.
  640 |         const refused = JSON.stringify(h.types) === JSON.stringify(expectedTypes) || h.types.join() === 'error:bad_message';
  641 |         expect.soft(refused, `barista hello with token ${h.token}: refused (${h.types.join()})`).toBe(true);
  642 |       }
  643 |       if (h.types[0]?.startsWith('auth_required')) expect.soft(h.closed, `barista hello with token ${h.token}: closed with 4003`).toBe(4003);
  644 |     }
  645 |     // A phone: sees devTools false, no orders it has no access to; barista messages and dev are refused.
  646 |     expect.soft(r.customer.devTools, 'a phone is not offered dev tools while a passcode is set').toBe(false);
  647 |     expect.soft(r.customer.orders, 'a phone with no access sees no orders').toBe(0);
  648 |     for (const [k, v] of Object.entries<string[]>(r.customer.probes)) {
  649 |       expect.soft(v, `phone socket, ${k}`).toEqual(['error:not_allowed']);
  650 |     }
  651 |     // A phone socket cannot turn into a barista.
  652 |     expect.soft(r.upgrade.snapshot, 'second hello as barista without a token gives no snapshot').toBe(false);
  653 |     expect.soft(r.upgrade.types, 'second hello as barista without a token').toEqual(['auth_required:passcode_required']);
  654 |     expect.soft(r.upgrade.closed, 'second hello: closed with 4003').toBe(4003);
  655 |     // passcode_status says only yes/no and the lock time.
  656 |     expect.soft(Object.keys(r.status).sort(), 'passcode_state fields').toEqual(['lockedForMs', 'required', 'requestId', 'type']);
  657 |     expect.soft(r.status.required, 'required').toBe(true);
  658 |     expect.soft(r.status.lockedForMs, 'not locked').toBe(0);
  659 |     // Invalid entries are never counted.
  660 |     for (const [e, outcome] of r.invalid as [string, { kind: string }][]) {
  661 |       expect.soft(outcome.kind, `entry "${e}" is invalid, not wrong`).toBe('invalid');
  662 |     }
  663 |     expect.soft(r.statusAfterInvalid.lockedForMs, 'invalid entries never lock the cafe').toBe(0);
  664 |     // Log: no passcode, no token words; the awkward client id did not forge a log line.
  665 |     expectNoSecrets('the server log', pc.text, [PASSCODE, 'deviceToken', 'v1.A']);
  666 |     const forged = pc.text.split('\n').filter((l) => l.startsWith('FAKE'));
  667 |     expect.soft(forged, 'a client id with a line break cannot forge a log line').toEqual([]);
  668 |     // the 200+ char token, and dev stayed off: the server clock was not moved by the dev probes
  669 |     const h = await (await fetch(`${pc.serverUrl}/health`)).json();
  670 |     expect.soft(Object.keys(h).sort(), '/health shows nothing about the passcode').toEqual(['devTools', 'ok', 'protocol', 'push', 'serverTime']);
  671 |   });
  672 | 
  673 |   test('wrong tries are counted across separate connections, the fifth locks the cafe, the right passcode is refused while locked, and new connections see the lockout', async ({ pc }) => {
  674 |     await pc.start({ passcode: PASSCODE });
  675 |     const entries = ['100001', '100002', '100003', '100004', '100005'];
  676 |     const r = runRaw('tries', pc.wsUrl, { entries, correct: PASSCODE });
  677 |     expect.soft(r.wrong.map((o: { kind: string; triesLeft?: number }) => (o.kind === 'wrong' ? `wrong:${o.triesLeft}` : o.kind)), 'wrong, wrong, wrong, wrong, locked').toEqual(['wrong:4', 'wrong:3', 'wrong:2', 'wrong:1', 'locked']);
  678 |     expect.soft(r.wrong[4].lockedForMs, 'locked for about a minute').toBeGreaterThan(55_000);
  679 |     expect.soft(r.wrong[4].lockedForMs, 'locked for at most a minute').toBeLessThanOrEqual(60_000);
  680 |     expect.soft(r.status.lockedForMs, 'a new connection sees the lockout').toBeGreaterThan(0);
  681 |     expect.soft(r.status.required, 'status still says a passcode is needed').toBe(true);
  682 |     expect.soft(r.correctWhileLocked.kind, 'the right passcode is refused during a lockout (no oracle)').toBe('locked');
  683 |     expect.soft('token' in r.correctWhileLocked, 'no token is issued during a lockout').toBe(false);
  684 |     expect.soft(r.statusAfter.lockedForMs, 'the lockout is not shortened or restarted by the right passcode').toBeLessThanOrEqual(r.status.lockedForMs);
  685 |     // Entries are never in the log; the lockout is, with no digits.
  686 |     expectNoSecrets('the server log', pc.text, [PASSCODE, ...entries]);
  687 |     expect.soft(pc.text, 'a lockout is logged').toMatch(/5 wrong tries, locked for 60 s/);
> 688 |     expect.soft(pc.text, 'every wrong try is logged without digits').toMatch(/wrong try \(4 left\)/);
      |                                                                      ^ Error: every wrong try is logged without digits
  689 |   });
  690 | 
  691 |   test('device tokens: a token works on the server that issued it, tampered tokens do not, a changed passcode invalidates every token, the same passcode keeps them', async ({ pc }) => {
  692 |     await pc.start({ passcode: PASSCODE });
  693 |     const a = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
  694 |     expect.soft(a.issued, 'the passcode is accepted').toBe('accepted');
  695 |     expect.soft(a.token as string, 'token shape v1.<nonce>.<mac>').toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  696 |     expect.soft(a.token as string, 'the token does not contain the passcode').not.toContain(PASSCODE);
  697 |     expect.soft(a.given.snapshot, 'a valid token is accepted').toBe(true);
  698 |     for (const k of ['flipped', 'otherNonce', 'truncated', 'noMac', 'twoParts', 'v2']) {
  699 |       expect.soft(a[k].snapshot, `tampered token (${k}) is refused`).toBe(false);
  700 |       expect.soft(a[k].types.join(), `tampered token (${k}) gets auth_required`).toContain('auth_required');
  701 |       expect.soft(a[k].closed, `tampered token (${k}) closed with 4003`).toBe(4003);
  702 |     }
  703 |     // Same passcode, restart: the token still works (decision: tokens never expire).
  704 |     await pc.restart({ passcode: PASSCODE });
  705 |     const same = runRaw('token', pc.wsUrl, { token: a.token });
  706 |     expect.soft(same.given.snapshot, 'restart with the same passcode keeps the token valid').toBe(true);
  707 |     // Changed passcode, restart: the token is dead, with the reason "token_rejected".
  708 |     await pc.restart({ passcode: OTHER_PASSCODE });
  709 |     const changed = runRaw('token', pc.wsUrl, { token: a.token });
  710 |     expect.soft(changed.given.snapshot, 'a changed passcode kills every token').toBe(false);
  711 |     expect.soft(changed.given.types, 'with the reason token_rejected').toEqual(['auth_required:token_rejected']);
  712 |     // The old passcode no longer works; the new one does.
  713 |     const oldPass = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
  714 |     expect.soft(oldPass.issued, 'the old passcode is wrong now').toBe('wrong');
  715 |     // (the above script throws on a missing token, so reaching here means it had one)
  716 |   });
  717 | 
  718 |   test('limits on unauthenticated messages: not JSON, binary, 70 KB, an over-long entry; and how much an unauthenticated client can send without a throttle', async ({ pc }, testInfo) => {
  719 |     await pc.start({ passcode: PASSCODE });
  720 |     const r = runRaw('limits', pc.wsUrl);
  721 |     expect.soft(r.notJson, 'not JSON').toEqual(['error:bad_message']);
  722 |     expect.soft(r.binary, 'binary').toEqual(['error:bad_message']);
  723 |     expect.soft(r.oversize.closed, 'a 70 KB message closes the socket (1009)').toBe(1009);
  724 |     expect.soft(r.oversize.types.includes('passcode_result'), 'a 70 KB entry is never checked').toBe(false);
  725 |     expect.soft(r.long101, 'a 101-character entry is refused as a bad message, not checked').toEqual(['error:bad_message']);
  726 |     expect.soft(r.status.lockedForMs, 'none of that counted as a wrong try').toBe(0);
  727 |     const flood = runRaw('flood', pc.wsUrl);
  728 |     // Recorded as evidence, not as a pass/fail on its own: the brief asks whether there are rate limits.
  729 |     testInfo.annotations.push({
  730 |       type: 'no throttle on unauthenticated messages',
  731 |       description: `Sent ${flood.sent} passcode_status messages on one socket: ${flood.replies} answered, socket closed code ${flood.closed}. Opened ${flood.opened} of 150 unauthenticated sockets at once.`,
  732 |     });
  733 |     expect.soft(flood.replies, `unauthenticated messages are answered without a limit (${flood.replies} of ${flood.sent})`).toBeLessThan(flood.sent);
  734 |     expect.soft(flood.opened, `unauthenticated sockets are capped (${flood.opened} of 150 opened)`).toBeLessThan(150);
  735 |   });
  736 | 
  737 |   test('the origin check is intact and the barista role is still not reachable with an allowed origin', async ({ pc }) => {
  738 |     await pc.start({ passcode: PASSCODE });
  739 |     const upgrade = (origin: string | undefined) =>
  740 |       new Promise<string>((ok) => {
  741 |         const req = http.request({
  742 |           host: '127.0.0.1', port: pc.port, path: '/ws',
  743 |           headers: {
  744 |             Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13',
  745 |             'Sec-WebSocket-Key': Buffer.from('qa-origin-check-1').toString('base64'),
  746 |             ...(origin ? { Origin: origin } : {}),
  747 |           },
  748 |         });
  749 |         req.on('upgrade', (_res, socket) => { socket.destroy(); ok('upgraded'); });
  750 |         req.on('response', (res) => { res.resume(); ok(`http ${res.statusCode}`); });
  751 |         req.on('error', (e) => ok(`error ${e.message}`));
  752 |         req.end();
  753 |       });
  754 |     expect.soft(await upgrade('http://evil.example'), 'a foreign website origin is refused').toBe('http 403');
  755 |     expect.soft(await upgrade('https://localhost.evil.example'), 'a look-alike origin is refused').toBe('http 403');
  756 |     expect.soft(await upgrade('http://localhost:5174'), 'the local tablet origin is allowed').toBe('upgraded');
  757 |     expect.soft(await upgrade(undefined), 'a script with no origin can connect (then the passcode is what stops it)').toBe('upgraded');
  758 |     expect.soft(pc.text, 'a refused origin is logged').toMatch(/refused a WebSocket from origin http:\/\/evil\.example/);
  759 |   });
  760 | 
  761 |   test('start-up: no passcode on a network address refuses to start; a bad passcode refuses; the messages are plain and never contain the passcode', async ({ pc }) => {
  762 |     const refused = await pc.startExpectingExit({ passcode: null, host: '0.0.0.0' });
  763 |     expect.soft(refused.code, 'HOST=0.0.0.0 with no passcode exits with an error').toBe(1);
  764 |     expect.soft(refused.output, 'message: passcode required').toContain(
  765 |       'BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.',
  766 |     );
  767 |     expect.soft(refused.output, 'no stack trace').not.toMatch(/\n\s+at /);
  768 |     const blankHost = await pc.startExpectingExit({ passcode: '   ', host: '192.168.1.50' });
  769 |     expect.soft(blankHost.code, 'a blank passcode counts as none').toBe(1);
  770 |     for (const bad of ['12345', '123456789', '12345a', 'abcdefgh', '1234 567']) {
  771 |       const r = await pc.startExpectingExit({ passcode: null, passcodeRaw: bad });
  772 |       expect.soft(r.code, `BARISTA_PASSCODE="${bad}" refuses to start`).toBe(1);
  773 |       expect.soft(r.output, `BARISTA_PASSCODE="${bad}" message`).toContain('BARISTA_PASSCODE must be 6 to 8 digits, numbers only. The server did not start.');
  774 |       expect.soft(r.output.includes(bad), `the message for "${bad}" does not print it`).toBe(false);
  775 |     }
  776 |     // No passcode, loopback: starts as before, says so, and the barista role needs nothing.
  777 |     await pc.start({ passcode: null });
  778 |     expect.soft(pc.text, 'start-up line says the passcode is off').toMatch(/barista passcode: off/);
  779 |     const raw = runRaw('token', pc.wsUrl, { token: 'v1.x.y' });
  780 |     expect.soft(raw.given.snapshot, 'no passcode + loopback: a barista hello works as today').toBe(true);
  781 |     const st = runRaw('tries', pc.wsUrl, { entries: ['100001'], correct: PASSCODE });
  782 |     expect.soft(st.wrong[0].kind, 'passcode_check says not_required when there is none').toBe('not_required');
  783 |     expect.soft(st.status.required, 'status says no passcode needed').toBe(false);
  784 |     expect.soft(sha(pc.text), 'log is text').toBeTruthy();
  785 |   });
  786 | });
  787 | 
```