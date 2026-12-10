import { test as base, expect } from '../lib/stack';
import { trackExternalRequests } from '../lib/checks';
import { PASSCODE, PasscodeServer, runRaw } from './passcode-server';

// Re-check of QA issues 4 and 5 of docs/qa/order-ahead-tablet/reviews/2026-12-10-passcode.md.
// Sources:
//  - QA security review item 3 (nothing a client sends reaches the log unescaped; limits on unauthenticated
//    messages). No UX document sets a number.
//  - docs/build/order-ahead.md section 9.3a (Build's stated limits: close after 30 s with no accepted hello,
//    code 4004; 20 messages per 10 s while not in a role, then close 1008; no limit once in a role)
//  - The earlier check "limits on unauthenticated messages" in passcode.spec.ts is unchanged.
// Everything here is "(app)": the real server started WITH a passcode, on the port the apps were built for.

const test = base.extend<{ pc: PasscodeServer }>({
  pc: async ({ stackBuild }, use, testInfo) => {
    testInfo.annotations.push({ type: 'target', description: 'real stack (server started with a barista passcode)' });
    const pc = new PasscodeServer(stackBuild, `h${testInfo.workerIndex}-${testInfo.testId}`);
    try {
      await use(pc);
    } finally {
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('server.log', { body: pc.text, contentType: 'text/plain' });
      }
      await pc.stop();
      pc.clean();
    }
  },
});

// Line breaks of every kind, written as escapes so the file holds no invisible characters.
const BREAKS = new RegExp('\\r\\n|\\r|\\n|\\u2028|\\u2029');

test.describe('Barista passcode hardening (app)', () => {
  test('issue 4: client-chosen values (client id of a tablet, of a phone, of a refused hello) cannot forge a log line', async ({ pc }, testInfo) => {
    await pc.start({ passcode: PASSCODE });
    const r = runRaw('forge', pc.wsUrl, { passcode: PASSCODE });
    expect.soft(r.tabletTypes, 'the signed-in tablet with an awkward client id still gets its snapshot').toContain('snapshot');
    expect.soft(r.phoneTypes, 'the phone with an awkward client id still gets its snapshot').toContain('snapshot');
    await pc.flush();
    const lines = pc.text.split(BREAKS);
    const forged = lines.filter((l) => /^FAKE\d/.test(l));
    expect.soft(forged, 'no log line starts with text a client chose (line feed, carriage return, U+2028)').toEqual([]);
    expect.soft(pc.text.split('\n').filter((l) => l.startsWith('FAKE')), 'raw output: no line starts with FAKE').toEqual([]);
    const connected = lines.filter((l) => /connected \(client/.test(l) || /refused a tablet connection/.test(l));
    testInfo.annotations.push({ type: 'log lines that carry a client id', description: connected.join(' || ').slice(0, 600) });
    expect.soft(connected.length, 'the lines that carry a client id are in the log, on one line each').toBeGreaterThanOrEqual(2);
    expect.soft(connected.some((l) => /ab\?|cd\?|ef\?/.test(l)), 'a control character is replaced, not kept').toBe(true);
  });

  test('issue 5a: a socket that sends no hello is closed after about 30 s (4004); a phone that said hello is not; the phone still works', async ({ pc }, testInfo) => {
    test.setTimeout(150_000);
    await pc.start({ passcode: PASSCODE });
    const r = runRaw('idle', pc.wsUrl);
    testInfo.annotations.push({
      type: 'idle close',
      description: `silent socket closed with ${String(r.silentClosed)} after ${String(r.silentClosedAtMs)} ms; at 20 s: ${JSON.stringify(r.at20)}; phone closed: ${String(r.phoneClosed)}`,
    });
    expect.soft(r.at20.silentClosed, 'still open at 20 s (not closed early)').toBeNull();
    expect.soft(r.silentClosed, 'closed with 4004 after the idle time').toBe(4004);
    expect.soft(r.silentClosedAtMs, 'closed no earlier than about 30 s').toBeGreaterThan(28_000);
    expect.soft(r.silentClosedAtMs, 'closed no later than about 36 s').toBeLessThan(36_500);
    expect.soft(r.phoneClosed, 'a phone socket that said hello is kept open past 30 s').toBeNull();
    expect.soft(r.phoneStillAnswers, 'and still answers after 36 s of silence').toBe(true);
  });

  test('issue 5b: 20 messages in 10 s are answered, the 21st closes the socket (1008); a fresh socket, a phone and a signed-in tablet are not capped', async ({ pc }, testInfo) => {
    await pc.start({ passcode: PASSCODE });
    const r = runRaw('burst', pc.wsUrl, { passcode: PASSCODE });
    testInfo.annotations.push({ type: 'burst', description: JSON.stringify(r) });
    expect.soft(r.answered, 'exactly 20 of 25 messages are answered before the close').toBe(20);
    expect.soft(r.closed, 'the socket is closed with 1008').toBe(1008);
    expect.soft(r.freshSocketAnswers, 'the cap is per socket: a new socket works at once').toBe(true);
    expect.soft(r.phoneAnswered, 'a phone in its role: 60 of 60 answered').toBe(60);
    expect.soft(r.phoneClosed, 'a phone in its role is not closed').toBeNull();
    expect.soft(r.baristaAnswered, 'a signed-in tablet: 60 of 60 answered').toBe(60);
    expect.soft(r.baristaClosed, 'a signed-in tablet is not closed').toBeNull();
    const flood = runRaw('flood', pc.wsUrl);
    testInfo.annotations.push({ type: 'flood after fix', description: `sent ${flood.sent}, answered ${flood.replies}, closed ${String(flood.closed)}, opened ${flood.opened} of 150` });
    expect.soft(flood.replies, '3000 messages on one socket: at most 20 answered').toBeLessThanOrEqual(20);
    expect.soft(flood.closed, '... and the socket is closed').toBe(1008);
  });

  test('normal tablet use is unaffected: the passcode step left idle for 40 s still accepts the passcode; a tablet with a token left at "Show orders" for 40 s still opens the list', async ({ browser, stackBuild, pc }) => {
    test.setTimeout(200_000);
    await pc.start({ passcode: PASSCODE });
    const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const external = await trackExternalRequests(page, [stackBuild.tabletUrl, `ws://127.0.0.1:${stackBuild.serverPort}`, `http://127.0.0.1:${stackBuild.serverPort}`]);
    await page.goto(stackBuild.tabletUrl);
    const field = page.getByLabel('Passcode', { exact: true });
    const show = page.getByRole('button', { name: 'Show orders' });
    await expect(field).toBeVisible();
    await page.waitForTimeout(40_000);
    await expect(field, 'the step is still there, not offline').toBeVisible();
    await field.fill(PASSCODE);
    await show.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' }), 'signed in after 40 s on the step').toBeVisible();
    // Reload: T0-1. Leave it idle longer than the idle limit, then tap.
    await page.reload();
    await expect(show).toBeVisible();
    await page.waitForTimeout(40_000);
    await expect(page.getByText(/offline/i), 'no offline banner after 40 s at T0-1').toHaveCount(0);
    await show.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' }), 'orders open after 40 s at T0-1').toBeVisible();
    await page.waitForTimeout(40_000);
    await expect(page.getByText(/Reconnecting|offline/i), 'a signed-in tablet is not dropped by the idle limit').toHaveCount(0);
    expect(errors, 'uncaught page errors').toEqual([]);
    expect(external, 'requests that left the machine').toEqual([]);
    await ctx.close();
  });
});
