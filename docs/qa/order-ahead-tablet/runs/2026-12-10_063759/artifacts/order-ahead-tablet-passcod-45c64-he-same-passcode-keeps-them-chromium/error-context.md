# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, server security (app) >> device tokens: a token works on the server that issued it, tampered tokens do not, a changed passcode invalidates every token, the same passcode keeps them
- Location: order-ahead-tablet/passcode.spec.ts:788:3

# Error details

```
Error: tampered token (flipped) is refused

expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

```
Error: tampered token (flipped) gets auth_required

expect(received).toContain(expected) // indexOf

Expected substring: "auth_required"
Received string:    "snapshot"
```

```
Error: tampered token (flipped) closed with 4003

expect(received).toBe(expected) // Object.is equality

Expected: 4003
Received: null
```

# Test source

```ts
  698 |     }, LOCKED);
  699 |     expect.soft(arrival.present, 'T0-17 on arrival shows the locked message').toBe(true);
  700 |     expect.soft(arrival.inLive, 'T0-17 on arrival the locked message is page content, not a live announcement').toBe(false);
  701 |     expect.soft(arrival.errorBanners, 'T0-17 on arrival there is no second focused Error banner').toBe(0);
  702 |     expect.soft(arrival.fieldBlocked, 'the field is blocked').toBe('true');
  703 |     expect.soft(arrival.desc, 'the blocked field is described by the locked message').toContain(LOCKED);
  704 |     await t2.ctx.close();
  705 |     await t.ctx.close();
  706 |   });
  707 | });
  708 | 
  709 | /* ------------------------------------------------------------------------------------------ */
  710 | 
  711 | test.describe('Barista passcode, server security (app)', () => {
  712 |   test('the barista role is unreachable without a valid token: no hello, bad tokens, customer sockets, dev messages, upgrade attempts', async ({ pc }) => {
  713 |     await pc.start({ passcode: PASSCODE });
  714 |     const r = runRaw('unauth', pc.wsUrl);
  715 | 
  716 |     // No hello: every barista-only message and dev is refused with "Send hello first".
  717 |     for (const [k, v] of Object.entries<string[]>(r.noHello)) {
  718 |       expect.soft(v, `no hello, ${k}`).toEqual(['error:bad_message']);
  719 |     }
  720 |     // Barista hello without a good token: auth_required then close 4003, never a snapshot.
  721 |     for (const h of r.baristaHello as { token: string; types: string[]; snapshot: boolean; closed: number | null }[]) {
  722 |       const none = h.token === '(none)';
  723 |       const tooLong = h.token.startsWith('xxxxxxxxxxxx') && false;
  724 |       expect.soft(h.snapshot, `barista hello with token ${h.token}: no snapshot`).toBe(false);
  725 |       if (!tooLong) {
  726 |         const expectedTypes = none ? ['auth_required:passcode_required'] : ['auth_required:token_rejected'];
  727 |         // A token over 200 characters is a bad message (the schema), which is also refused.
  728 |         const refused = JSON.stringify(h.types) === JSON.stringify(expectedTypes) || h.types.join() === 'error:bad_message';
  729 |         expect.soft(refused, `barista hello with token ${h.token}: refused (${h.types.join()})`).toBe(true);
  730 |       }
  731 |       if (h.types[0]?.startsWith('auth_required')) expect.soft(h.closed, `barista hello with token ${h.token}: closed with 4003`).toBe(4003);
  732 |     }
  733 |     // A phone: sees devTools false, no orders it has no access to; barista messages and dev are refused.
  734 |     expect.soft(r.customer.devTools, 'a phone is not offered dev tools while a passcode is set').toBe(false);
  735 |     expect.soft(r.customer.orders, 'a phone with no access sees no orders').toBe(0);
  736 |     for (const [k, v] of Object.entries<string[]>(r.customer.probes)) {
  737 |       expect.soft(v, `phone socket, ${k}`).toEqual(['error:not_allowed']);
  738 |     }
  739 |     // A phone socket cannot turn into a barista.
  740 |     expect.soft(r.upgrade.snapshot, 'second hello as barista without a token gives no snapshot').toBe(false);
  741 |     expect.soft(r.upgrade.types, 'second hello as barista without a token').toEqual(['auth_required:passcode_required']);
  742 |     expect.soft(r.upgrade.closed, 'second hello: closed with 4003').toBe(4003);
  743 |     // passcode_status says only yes/no and the lock time.
  744 |     expect.soft(Object.keys(r.status).sort(), 'passcode_state fields: only whether a passcode is needed and the lock time').toEqual(['lockedForMs', 'requestId', 'required', 'type']);
  745 |     expect.soft(r.status.required, 'required').toBe(true);
  746 |     expect.soft(r.status.lockedForMs, 'not locked').toBe(0);
  747 |     // Invalid entries are never counted.
  748 |     for (const [e, outcome] of r.invalid as [string, { kind: string }][]) {
  749 |       expect.soft(outcome.kind, `entry "${e}" is invalid, not wrong`).toBe('invalid');
  750 |     }
  751 |     expect.soft(r.statusAfterInvalid.lockedForMs, 'invalid entries never lock the cafe').toBe(0);
  752 |     // Log: no passcode, no token words; the awkward client id did not forge a log line.
  753 |     await pc.flush();
  754 |     expectNoSecrets('the server log', pc.text, [PASSCODE, 'deviceToken', 'v1.A']);
  755 |     const forged = pc.text.split('\n').filter((l) => l.startsWith('FAKE'));
  756 |     expect.soft(forged, 'a client id with a line break cannot forge a log line').toEqual([]);
  757 |     // the 200+ char token, and dev stayed off: the server clock was not moved by the dev probes
  758 |     const h = await new Promise<Record<string, unknown>>((ok, fail) => {
  759 |       // A fresh connection (a pooled keep-alive socket may have timed out while the raw script ran).
  760 |       http.get(`${pc.serverUrl}/health`, { agent: false }, (res) => {
  761 |         let body = '';
  762 |         res.on('data', (d) => (body += d));
  763 |         res.on('end', () => ok(JSON.parse(body)));
  764 |       }).on('error', fail);
  765 |     });
  766 |     expect.soft(Object.keys(h).sort(), '/health shows nothing about the passcode').toEqual(['devTools', 'ok', 'protocol', 'push', 'serverTime']);
  767 |   });
  768 | 
  769 |   test('wrong tries are counted across separate connections, the fifth locks the cafe, the right passcode is refused while locked, and new connections see the lockout', async ({ pc }) => {
  770 |     await pc.start({ passcode: PASSCODE });
  771 |     const entries = ['100001', '100002', '100003', '100004', '100005'];
  772 |     const r = runRaw('tries', pc.wsUrl, { entries, correct: PASSCODE });
  773 |     expect.soft(r.wrong.map((o: { kind: string; triesLeft?: number }) => (o.kind === 'wrong' ? `wrong:${o.triesLeft}` : o.kind)), 'wrong, wrong, wrong, wrong, locked').toEqual(['wrong:4', 'wrong:3', 'wrong:2', 'wrong:1', 'locked']);
  774 |     expect.soft(r.wrong[4].lockedForMs, 'locked for about a minute').toBeGreaterThan(55_000);
  775 |     expect.soft(r.wrong[4].lockedForMs, 'locked for at most a minute').toBeLessThanOrEqual(60_000);
  776 |     expect.soft(r.status.lockedForMs, 'a new connection sees the lockout').toBeGreaterThan(0);
  777 |     expect.soft(r.status.required, 'status still says a passcode is needed').toBe(true);
  778 |     expect.soft(r.correctWhileLocked.kind, 'the right passcode is refused during a lockout (no oracle)').toBe('locked');
  779 |     expect.soft('token' in r.correctWhileLocked, 'no token is issued during a lockout').toBe(false);
  780 |     expect.soft(r.statusAfter.lockedForMs, 'the lockout is not shortened or restarted by the right passcode').toBeLessThanOrEqual(r.status.lockedForMs);
  781 |     // Entries are never in the log; the lockout is, with no digits.
  782 |     await pc.flush();
  783 |     expectNoSecrets('the server log', pc.text, [PASSCODE, ...entries]);
  784 |     expect.soft(pc.text, 'a lockout is logged').toMatch(/5 wrong tries, locked for 60 s/);
  785 |     expect.soft(pc.text, 'every wrong try is logged without digits').toMatch(/wrong try \(4 left\)/);
  786 |   });
  787 | 
  788 |   test('device tokens: a token works on the server that issued it, tampered tokens do not, a changed passcode invalidates every token, the same passcode keeps them', async ({ pc }) => {
  789 |     await pc.start({ passcode: PASSCODE });
  790 |     const a = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
  791 |     expect.soft(a.issued, 'the passcode is accepted').toBe('accepted');
  792 |     expect.soft(a.token as string, 'token shape v1.<nonce>.<mac>').toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  793 |     expect.soft(a.token as string, 'the token does not contain the passcode').not.toContain(PASSCODE);
  794 |     expect.soft(a.given.snapshot, 'a valid token is accepted').toBe(true);
  795 |     for (const k of ['flipped', 'otherNonce', 'truncated', 'noMac', 'twoParts', 'v2']) {
  796 |       expect.soft(a[k].snapshot, `tampered token (${k}) is refused`).toBe(false);
  797 |       expect.soft(a[k].types.join(), `tampered token (${k}) gets auth_required`).toContain('auth_required');
> 798 |       expect.soft(a[k].closed, `tampered token (${k}) closed with 4003`).toBe(4003);
      |                                                                          ^ Error: tampered token (flipped) closed with 4003
  799 |     }
  800 |     // Same passcode, restart: the token still works (decision: tokens never expire).
  801 |     await pc.restart({ passcode: PASSCODE });
  802 |     const same = runRaw('token', pc.wsUrl, { token: a.token });
  803 |     expect.soft(same.given.snapshot, 'restart with the same passcode keeps the token valid').toBe(true);
  804 |     // Changed passcode, restart: the token is dead, with the reason "token_rejected".
  805 |     await pc.restart({ passcode: OTHER_PASSCODE });
  806 |     const changed = runRaw('token', pc.wsUrl, { token: a.token });
  807 |     expect.soft(changed.given.snapshot, 'a changed passcode kills every token').toBe(false);
  808 |     expect.soft(changed.given.types, 'with the reason token_rejected').toEqual(['auth_required:token_rejected']);
  809 |     // The old passcode no longer works; the new one does.
  810 |     const oldPass = runRaw('token', pc.wsUrl, { passcode: PASSCODE });
  811 |     expect.soft(oldPass.issued, 'the old passcode is wrong now').toBe('wrong');
  812 |     // (the above script throws on a missing token, so reaching here means it had one)
  813 |   });
  814 | 
  815 |   test('limits on unauthenticated messages: not JSON, binary, 70 KB, an over-long entry; and how much an unauthenticated client can send without a throttle', async ({ pc }, testInfo) => {
  816 |     await pc.start({ passcode: PASSCODE });
  817 |     const r = runRaw('limits', pc.wsUrl);
  818 |     expect.soft(r.notJson, 'not JSON').toEqual(['error:bad_message']);
  819 |     expect.soft(r.binary, 'binary').toEqual(['error:bad_message']);
  820 |     expect.soft(r.oversize.closed, 'a 70 KB message closes the socket (1009)').toBe(1009);
  821 |     expect.soft(r.oversize.types.includes('passcode_result'), 'a 70 KB entry is never checked').toBe(false);
  822 |     expect.soft(r.long101, 'a 101-character entry is refused as a bad message, not checked').toEqual(['error:bad_message']);
  823 |     expect.soft(r.status.lockedForMs, 'none of that counted as a wrong try').toBe(0);
  824 |     const flood = runRaw('flood', pc.wsUrl);
  825 |     // Recorded as evidence, not as a pass/fail on its own: the brief asks whether there are rate limits.
  826 |     testInfo.annotations.push({
  827 |       type: 'no throttle on unauthenticated messages',
  828 |       description: `Sent ${flood.sent} passcode_status messages on one socket: ${flood.replies} answered, socket closed code ${flood.closed}. Opened ${flood.opened} of 150 unauthenticated sockets at once.`,
  829 |     });
  830 |     // No written requirement sets a rate or connection limit, so this is reported, not asserted.
  831 |     expect(flood.replies, 'the server stayed up and answered').toBeGreaterThan(0);
  832 |     await pc.flush();
  833 |     expectNoSecrets('the server log', pc.text, [PASSCODE]);
  834 |   });
  835 | 
  836 |   test('the origin check is intact and the barista role is still not reachable with an allowed origin', async ({ pc }) => {
  837 |     await pc.start({ passcode: PASSCODE });
  838 |     const upgrade = (origin: string | undefined) =>
  839 |       new Promise<string>((ok) => {
  840 |         const req = http.request({
  841 |           host: '127.0.0.1', port: pc.port, path: '/ws',
  842 |           headers: {
  843 |             Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': '13',
  844 |             'Sec-WebSocket-Key': Buffer.from('qa-origin-check1').toString('base64'),
  845 |             ...(origin ? { Origin: origin } : {}),
  846 |           },
  847 |         });
  848 |         req.on('upgrade', (_res, socket) => { socket.destroy(); ok('upgraded'); });
  849 |         req.on('response', (res) => { res.resume(); ok(`http ${res.statusCode}`); });
  850 |         req.on('error', (e) => ok(`error ${e.message}`));
  851 |         req.end();
  852 |       });
  853 |     expect.soft(await upgrade('http://evil.example'), 'a foreign website origin is refused').toBe('http 403');
  854 |     expect.soft(await upgrade('https://localhost.evil.example'), 'a look-alike origin is refused').toBe('http 403');
  855 |     expect.soft(await upgrade('http://localhost:5174'), 'the local tablet origin is allowed').toBe('upgraded');
  856 |     expect.soft(await upgrade(undefined), 'a script with no origin can connect (then the passcode is what stops it)').toBe('upgraded');
  857 |     expect.soft(pc.text, 'a refused origin is logged').toMatch(/refused a WebSocket from origin http:\/\/evil\.example/);
  858 |   });
  859 | 
  860 |   test('start-up: no passcode on a network address refuses to start; a bad passcode refuses; the messages are plain and never contain the passcode', async ({ pc }) => {
  861 |     const refused = await pc.startExpectingExit({ passcode: null, host: '0.0.0.0' });
  862 |     expect.soft(refused.code, 'HOST=0.0.0.0 with no passcode exits with an error').toBe(1);
  863 |     expect.soft(refused.output, 'message: passcode required').toContain(
  864 |       'BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.',
  865 |     );
  866 |     expect.soft(refused.output, 'no stack trace').not.toMatch(/\n\s+at /);
  867 |     const blankHost = await pc.startExpectingExit({ passcode: '   ', host: '192.168.1.50' });
  868 |     expect.soft(blankHost.code, 'a blank passcode counts as none').toBe(1);
  869 |     for (const bad of ['12345', '123456789', '12345a', 'abcdefgh', '1234 567']) {
  870 |       const r = await pc.startExpectingExit({ passcode: null, passcodeRaw: bad });
  871 |       expect.soft(r.code, `BARISTA_PASSCODE="${bad}" refuses to start`).toBe(1);
  872 |       expect.soft(r.output, `BARISTA_PASSCODE="${bad}" message`).toContain('BARISTA_PASSCODE must be 6 to 8 digits, numbers only. The server did not start.');
  873 |       expect.soft(r.output.includes(bad), `the message for "${bad}" does not print it`).toBe(false);
  874 |     }
  875 |     // No passcode, loopback: starts as before, says so, and the barista role needs nothing.
  876 |     await pc.start({ passcode: null });
  877 |     expect.soft(pc.text, 'start-up line says the passcode is off').toMatch(/barista passcode: off/);
  878 |     const raw = runRaw('token', pc.wsUrl, { token: 'v1.x.y' });
  879 |     expect.soft(raw.given.snapshot, 'no passcode + loopback: a barista hello works as today').toBe(true);
  880 |     const st = runRaw('tries', pc.wsUrl, { entries: ['100001'], correct: PASSCODE });
  881 |     expect.soft(st.wrong[0].kind, 'passcode_check says not_required when there is none').toBe('not_required');
  882 |     expect.soft(st.status.required, 'status says no passcode needed').toBe(false);
  883 |     expect.soft(sha(pc.text), 'log is text').toBeTruthy();
  884 |   });
  885 | });
  886 | 
```