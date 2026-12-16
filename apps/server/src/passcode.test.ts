/**
 * The barista passcode: start-up rules, the gate (tokens, lockout), and the protocol against a real
 * server (passcode.md: T0-2 to T0-14, token revoked by a restart, nothing leaks into the log).
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { ClientMessage, ServerMessage } from '@levelbrew/orders';
import { loadConfig } from './config.ts';
import type { Logger } from './logger.ts';
import { isLoopbackHost, parseBaristaPasscode, PasscodeGate } from './passcode.ts';
import type { RunningServer } from './server.ts';
import {
  barista,
  clockFrom,
  dev,
  placeOrder,
  rid,
  startTestServer,
  T0,
  tempDbPath,
  TestClient,
} from './test/harness.ts';

const PASSCODE = '482915';
const WRONG = '111111';

function memoryLog() {
  const lines: string[] = [];
  const log: Logger = {
    info: (m) => lines.push(m),
    warn: (m) => lines.push(m),
    error: (m, e) => lines.push(`${m} ${e instanceof Error ? e.message : String(e ?? '')}`),
  };
  return { lines, log };
}

describe('start-up rules (passcode.md section 7)', () => {
  it('no passcode and a loopback HOST: starts, with no passcode', () => {
    for (const HOST of [undefined, '127.0.0.1', 'localhost', '::1', '[::1]', 'LOCALHOST'])
      expect(loadConfig({ ...(HOST ? { HOST } : {}) }).baristaPasscode).toBeNull();
    expect(loadConfig({ BARISTA_PASSCODE: '' }).baristaPasscode).toBeNull();
    expect(loadConfig({ BARISTA_PASSCODE: '   ' }).baristaPasscode).toBeNull();
  });

  it('no passcode and any other HOST: refuses to start with the UX wording', () => {
    for (const HOST of ['0.0.0.0', '192.168.1.20', '::', 'cafe.local'])
      expect(() => loadConfig({ HOST })).toThrow(
        'BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.',
      );
    // The .env.example placeholder (empty) counts as not set.
    expect(() => loadConfig({ HOST: '0.0.0.0', BARISTA_PASSCODE: '' })).toThrow(/is required/);
  });

  it('a passcode must be 6 to 8 digits; the message never repeats it', () => {
    for (const bad of ['12345', '123456789', '12345a', '12 3456', 'abcdefgh', '1234.56']) {
      let message = '';
      try {
        loadConfig({ BARISTA_PASSCODE: bad });
      } catch (e) {
        message = (e as Error).message;
      }
      expect(message).toBe(
        'BARISTA_PASSCODE must be 6 to 8 digits, numbers only. The server did not start.',
      );
      expect(message).not.toContain(bad);
    }
    for (const ok of ['123456', '1234567', '12345678'])
      expect(loadConfig({ BARISTA_PASSCODE: ok }).baristaPasscode).toBe(ok);
  });

  it('a passcode on a loopback HOST is still required by the server (the rule is about the passcode, not the host)', () => {
    expect(loadConfig({ HOST: '127.0.0.1', BARISTA_PASSCODE: PASSCODE }).baristaPasscode).toBe(
      PASSCODE,
    );
    expect(isLoopbackHost('127.0.0.1')).toBe(true);
    expect(isLoopbackHost('0.0.0.0')).toBe(false);
    expect(parseBaristaPasscode(undefined)).toBeNull();
  });
});

describe('PasscodeGate: lockout and tokens', () => {
  const secret = PasscodeGate.newSecret();
  const make = (over: Partial<ConstructorParameters<typeof PasscodeGate>[0]> = {}) => {
    let now = 1_000_000;
    const { lines, log } = memoryLog();
    const gate = new PasscodeGate({ passcode: PASSCODE, secret, now: () => now, log, ...over });
    return { gate, lines, advance: (ms: number) => (now += ms) };
  };

  it('counts wrong tries down from 5 and locks out on the fifth, for a minute', () => {
    const { gate, advance, lines } = make();
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 });
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 3 });
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 2 });
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 1 });
    expect(gate.check(WRONG)).toEqual({ kind: 'locked', lockedForMs: 60_000 });
    expect(lines.some((l) => /5 wrong tries, locked for 60 s/.test(l))).toBe(true);
    expect(gate.status()).toEqual({ required: true, lockedForMs: 60_000 });
    advance(20_000);
    expect(gate.status().lockedForMs).toBe(40_000);
    // Even the right passcode is not looked at while locked, so a lockout is no oracle.
    expect(gate.check(PASSCODE)).toEqual({ kind: 'locked', lockedForMs: 40_000 });
    advance(40_000);
    expect(gate.status()).toEqual({ required: true, lockedForMs: 0 });
    // 5 tries again after the lockout ends.
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 });
  });

  it('is one count for the whole cafe, and a correct passcode resets it', () => {
    const { gate } = make();
    gate.check(WRONG);
    gate.check(WRONG);
    expect(gate.check(PASSCODE).kind).toBe('accepted');
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 });
  });

  it('the count goes back to zero after 15 minutes with no wrong try, not earlier', () => {
    const { gate, advance } = make();
    for (let i = 0; i < 4; i++) gate.check(WRONG);
    advance(15 * 60_000 - 1);
    // One millisecond short: still the same count, so this is the fifth and locks out.
    expect(gate.check(WRONG)).toEqual({ kind: 'locked', lockedForMs: 60_000 });

    const later = make();
    for (let i = 0; i < 4; i++) later.gate.check(WRONG);
    later.advance(15 * 60_000);
    // 15 minutes later: counts as the first wrong try, not the fifth.
    expect(later.gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 });
  });

  it('the 15 minutes run from the latest wrong try', () => {
    const { gate, advance } = make();
    gate.check(WRONG);
    gate.check(WRONG);
    advance(10 * 60_000);
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 2 }); // third
    advance(10 * 60_000); // 20 min since the first, 10 since the last
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 1 }); // fourth
  });

  it('a malformed entry (not 6 to 8 digits) is invalid and is not a try; spaces are ignored', () => {
    const { gate } = make();
    for (const bad of ['', '12345', '123456789', '12345a', '٣٤٥٦٧٨'])
      expect(gate.check(bad)).toEqual({ kind: 'invalid' });
    expect(gate.check(WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 });
    expect(gate.check('482 915').kind).toBe('accepted');
  });

  it('issues tokens that verify; any other token, a changed passcode or another secret does not', () => {
    const { gate } = make();
    const out = gate.check(PASSCODE);
    if (out.kind !== 'accepted') throw new Error('expected accepted');
    expect(gate.verifyToken(out.token)).toBe(true);
    const two = gate.check(PASSCODE);
    expect(two.kind === 'accepted' && two.token !== out.token).toBe(true); // one token per device
    for (const bad of [undefined, '', 'x', 'v1..', `${out.token}0`, out.token.replace('v1', 'v2')])
      expect(gate.verifyToken(bad)).toBe(false);
    const [v, nonce] = out.token.split('.');
    expect(gate.verifyToken(`${v}.${nonce}.AAAA`)).toBe(false);
    // Same secret and passcode (a restart): still valid. New passcode (revoked): not. Other secret: not.
    expect(make({ passcode: PASSCODE }).gate.verifyToken(out.token)).toBe(true);
    expect(make({ passcode: '135790' }).gate.verifyToken(out.token)).toBe(false);
    expect(make({ secret: PasscodeGate.newSecret() }).gate.verifyToken(out.token)).toBe(false);
  });

  it('never logs the passcode, an entry or a token', () => {
    const { gate, lines } = make();
    gate.check(WRONG);
    gate.check('222222');
    const ok = gate.check(PASSCODE);
    for (let i = 0; i < 5; i++) gate.check('333333');
    const text = lines.join('\n');
    for (const secretText of [
      PASSCODE,
      WRONG,
      '222222',
      '333333',
      ok.kind === 'accepted' ? ok.token : '?',
    ])
      expect(text).not.toContain(secretText);
    expect(lines.length).toBeGreaterThan(3);
  });

  it('with no passcode everything is allowed (loopback), and a token is never needed', () => {
    const { gate } = make({ passcode: null });
    expect(gate.required).toBe(false);
    expect(gate.status()).toEqual({ required: false, lockedForMs: 0 });
    expect(gate.check(PASSCODE)).toEqual({ kind: 'not_required' });
    expect(gate.verifyToken(undefined)).toBe(true);
  });
});

/* ------------------------------------------------------------------ over the wire */

let server: RunningServer | undefined;
const clients: TestClient[] = [];
const track = (c: TestClient) => (clients.push(c), c);
afterEach(async () => {
  for (const c of clients.splice(0)) {
    expect(c.invalid).toEqual([]);
    await c.close();
  }
  await server?.stop();
  server = undefined;
});

async function ask<T extends ServerMessage['type']>(
  c: TestClient,
  msg: ClientMessage,
  type: T,
): Promise<Extract<ServerMessage, { type: T }>> {
  const reply = c.next((m) => m.type === type);
  c.send(msg);
  return (await reply) as Extract<ServerMessage, { type: T }>;
}
const status = (c: TestClient) =>
  ask(c, { type: 'passcode_status', requestId: rid('ps') }, 'passcode_state');
const submit = async (c: TestClient, passcode: string) =>
  (await ask(c, { type: 'passcode_check', requestId: rid('pc'), passcode }, 'passcode_result'))
    .outcome;

async function signIn(url: string): Promise<string> {
  const c = track(await TestClient.open(url, 'barista'));
  const out = await submit(c, PASSCODE);
  if (out.kind !== 'accepted') throw new Error('not accepted');
  await c.close();
  return out.token;
}

/** A tablet hello with a token: resolves with whichever comes first, a snapshot or auth_required. */
async function tabletHello(url: string, token?: string) {
  const c = track(await TestClient.open(url, 'barista'));
  const first = c.next((m) => m.type === 'snapshot' || m.type === 'auth_required');
  c.send({
    type: 'hello',
    protocol: 1,
    role: 'barista',
    clientId: c.clientId,
    ...(token ? { deviceToken: token } : {}),
  });
  return { c, first: await first };
}

describe('with a passcode: asking before anything is entered (T0-2)', () => {
  it('passcode_status answers required yes/no and the lockout time left, and nothing else', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const c = track(await TestClient.open(server.url, 'barista'));
    const s = await status(c);
    expect(s).toEqual({
      type: 'passcode_state',
      requestId: expect.any(String),
      required: true,
      lockedForMs: 0,
    });
    expect(Object.keys(s).sort()).toEqual(['lockedForMs', 'requestId', 'required', 'type']);
  });

  it('without a passcode: required false', async () => {
    server = await startTestServer();
    const c = track(await TestClient.open(server.url, 'barista'));
    expect(await status(c)).toMatchObject({ required: false, lockedForMs: 0 });
    expect(await submit(c, PASSCODE)).toEqual({ kind: 'not_required' });
  });
});

describe('with a passcode: entering it (T0-7 to T0-10)', () => {
  it('invalid entries are not tries; wrong ones count down; the fifth locks out', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const c = track(await TestClient.open(server.url, 'barista'));
    expect(await submit(c, '12345')).toEqual({ kind: 'invalid' });
    expect(await submit(c, '123456789')).toEqual({ kind: 'invalid' }); // a 9+ digit paste is never cut off and tried
    expect(await submit(c, WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 });
    expect(await submit(c, WRONG)).toEqual({ kind: 'wrong', triesLeft: 3 });
    expect(await submit(c, WRONG)).toEqual({ kind: 'wrong', triesLeft: 2 });
    expect(await submit(c, WRONG)).toEqual({ kind: 'wrong', triesLeft: 1 });
    expect(await submit(c, WRONG)).toEqual({ kind: 'locked', lockedForMs: 60_000 });
    expect(await submit(c, PASSCODE)).toMatchObject({ kind: 'locked' });
  });

  it('the lockout is per cafe: a reload, another tablet or another browser arrives already locked (T0-11)', async () => {
    let now = T0;
    server = await startTestServer({ baristaPasscode: PASSCODE, wallClock: () => now });
    const a = track(await TestClient.open(server.url, 'barista'));
    for (let i = 0; i < 5; i++) await submit(a, WRONG);
    await a.close();
    now += 25_000;
    const b = track(await TestClient.open(server.url, 'barista')); // "reload" or a new browser
    const s = await status(b);
    expect(s.required).toBe(true);
    expect(s.lockedForMs).toBe(35_000);
    now += 35_000;
    expect((await status(b)).lockedForMs).toBe(0);
    expect(await submit(b, WRONG)).toEqual({ kind: 'wrong', triesLeft: 4 }); // 5 tries again
    expect((await submit(b, PASSCODE)).kind).toBe('accepted');
  });

  it('the correct passcode issues a device token', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const c = track(await TestClient.open(server.url, 'barista'));
    expect(await submit(c, '482 915')).toMatchObject({
      kind: 'accepted',
      token: expect.any(String),
    });
  });
});

describe('with a passcode: the barista role (hello)', () => {
  it('a hello as barista with no token, a bad token or a token for another server is refused and closed', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const none = await tabletHello(server.url);
    expect(none.first).toEqual({ type: 'auth_required', reason: 'passcode_required' });
    expect(await none.c.closed).toMatchObject({ code: 4003 });
    const bad = await tabletHello(server.url, 'v1.abc.def');
    expect(bad.first).toEqual({ type: 'auth_required', reason: 'token_rejected' });
    expect(await bad.c.closed).toMatchObject({ code: 4003 });
    expect(server.service.ordering().paused).toBe(false);
  });

  it('a valid token gets the snapshot, can act, and is the only way to receive orders and dev messages', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const token = await signIn(server.url);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { access } = await placeOrder(phone);
    const { c: tablet, first } = await tabletHello(server.url, token);
    expect(first.type).toBe('snapshot');
    expect(tablet.orders.size).toBe(1);
    const orderId = access.orderId;
    const r = await tablet.request(barista(orderId, 'start_making', 'received'));
    expect(r).toMatchObject({ type: 'result', ok: true });
    // DEV_TOOLS is on in the test server: the signed-in tablet may use it.
    expect(await tablet.request(dev({ type: 'fail_next_payment' }))).toMatchObject({ ok: true });
  });

  it('a phone cannot claim the barista role, send barista messages or use dev messages, and is otherwise unaffected', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { access } = await placeOrder(phone);
    // Barista messages from a customer are refused as before.
    expect(await phone.request(barista(access.orderId, 'start_making', 'received'))).toMatchObject({
      type: 'error',
      code: 'not_allowed',
    });
    // Dev messages (DEV_TOOLS=1) from a non-barista are refused with the passcode on.
    expect(await phone.request(dev({ type: 'advance_clock', ms: 60_000 }))).toMatchObject({
      type: 'error',
      code: 'not_allowed',
    });
    // The phone is not offered dev tools in its snapshot.
    const snap = phone.messages.find((m) => m.type === 'snapshot');
    expect(snap).toMatchObject({ devTools: false });
    // And a phone that asks to be a barista with a made-up token is refused.
    const fake = await tabletHello(server.url, 'v1.x.y');
    expect(fake.first.type).toBe('auth_required');
  });

  it('a token stops working when the passcode changes and the server restarts; a restart with the same passcode keeps it', async () => {
    const databasePath = tempDbPath();
    server = await startTestServer({ baristaPasscode: PASSCODE, databasePath });
    const token = await signIn(server.url);
    expect((await tabletHello(server.url, token)).first.type).toBe('snapshot');
    await server.stop();

    server = await startTestServer({ baristaPasscode: PASSCODE, databasePath });
    expect((await tabletHello(server.url, token)).first.type).toBe('snapshot'); // D: nothing changes
    await server.stop();

    server = await startTestServer({ baristaPasscode: '135790', databasePath });
    const revoked = await tabletHello(server.url, token);
    expect(revoked.first).toEqual({ type: 'auth_required', reason: 'token_rejected' });
    // The new passcode signs in again.
    const c = track(await TestClient.open(server.url, 'barista'));
    expect((await submit(c, '135790')).kind).toBe('accepted');
  });

  it('a revoked tablet does not count as a connected tablet for the 2-minute ordering pause (UX question 5)', async () => {
    let now = T0;
    server = await startTestServer({ baristaPasscode: PASSCODE, wallClock: () => now });
    const { first } = await tabletHello(server.url, 'v1.old.token');
    expect(first.type).toBe('auth_required');
    now += 2 * 60_000 + 1000;
    server.scheduler.run();
    expect(server.service.ordering().paused).toBe(true);
    // Signing in again with the passcode brings ordering back (S6).
    const token = await signIn(server.url);
    const { first: snap } = await tabletHello(server.url, token);
    expect(snap.type).toBe('snapshot');
    expect(server.service.ordering().paused).toBe(false);
  });

  it('a second hello (re-check) on a signed-in connection needs the token too', async () => {
    server = await startTestServer({ baristaPasscode: PASSCODE });
    const token = await signIn(server.url);
    const { c } = await tabletHello(server.url, token);
    const again = c.next((m) => m.type === 'auth_required');
    c.send({ type: 'hello', protocol: 1, role: 'barista', clientId: c.clientId });
    expect(await again).toMatchObject({ reason: 'passcode_required' });
    expect(await c.closed).toMatchObject({ code: 4003 });
    expect(server.service.ordering().paused).toBe(false);
  });
});

describe('with a passcode: the log', () => {
  it('never contains a passcode (right or wrong) or a device token, and shows the lockout', async () => {
    const { lines, log } = memoryLog();
    server = await startTestServer({ baristaPasscode: PASSCODE, deps: { logger: log } });
    const c = track(await TestClient.open(server.url, 'barista'));
    await submit(c, '999999');
    for (let i = 0; i < 2; i++) await submit(c, WRONG);
    const token = await signIn(server.url); // a correct entry resets the count
    for (let i = 0; i < 5; i++) await submit(c, WRONG);
    await tabletHello(server.url, 'v1.bad.token');
    await tabletHello(server.url, token);
    await server.stop();
    server = undefined;
    const text = lines.join('\n');
    for (const secretText of [PASSCODE, WRONG, '999999', token, 'v1.bad.token'])
      expect(text).not.toContain(secretText);
    expect(text).toMatch(/barista passcode: on/);
    expect(text).toMatch(/5 wrong tries, locked for 60 s/);
    expect(text).toMatch(/device token is no longer valid/);
  });
});

describe('without a passcode (loopback, as before)', () => {
  it('a barista hello needs no token and any hello works', async () => {
    server = await startTestServer();
    const { first } = await tabletHello(server.url);
    expect(first.type).toBe('snapshot');
    const phone = track(await TestClient.connect(server.url, 'customer'));
    expect(phone.snapshots).toBe(1);
    expect(await phone.request(dev({ type: 'fail_next_payment' }))).toMatchObject({ ok: true });
  });
});

// Keep a reference so an unused-import lint can't hide a removed clock helper.
void clockFrom;

/* ------------------------------------------------------------------ hardening (QA 2026-12-10) */

const rawSocket = async (url: string) => {
  const { WebSocket } = await import('ws');
  const ws = new WebSocket(url);
  await new Promise<void>((resolve, reject) => {
    ws.once('open', () => resolve());
    ws.once('error', reject);
  });
  const closed = new Promise<number>((resolve) => ws.once('close', (code) => resolve(code)));
  return { ws, closed };
};

describe('client-supplied values in the log (QA issue 4)', () => {
  it('logSafe removes line breaks and other control characters and cuts to the length', async () => {
    const { logSafe } = await import('./logger.ts');
    expect(logSafe('ab\nFAKE: forged\r\n', 100)).toBe('ab?FAKE: forged??');
    expect(logSafe('a\u0000b\u001bc\u007fd\u0085e f g')).toBe('a?b?c?d?e?f?g');
    expect(logSafe('0123456789', 8)).toBe('01234567');
    expect(logSafe('ab\nFAKE', 8)).toBe('ab?FAKE');
  });

  it('a client id with a line break cannot forge a log line (an Origin is cleaned the same way)', async () => {
    const { lines, log } = memoryLog();
    server = await startTestServer({ baristaPasscode: PASSCODE, deps: { logger: log } });
    const { ws, closed } = await rawSocket(server.url);
    ws.send(
      JSON.stringify({
        type: 'hello',
        protocol: 1,
        role: 'barista',
        clientId: 'ab\nFAKE: forged log line',
      }),
    );
    await closed;
    const ok = await rawSocket(server.url);
    ok.ws.send(
      JSON.stringify({ type: 'hello', protocol: 1, role: 'customer', clientId: 'cd\r\nFAKE: two' }),
    );
    await new Promise((r) => setTimeout(r, 100));
    ok.ws.close();
    const { WebSocket } = await import('ws');
    const bad = new WebSocket(server.url, { headers: { origin: 'http://evil.test' } });
    await new Promise((r) => bad.once('error', r).once('close', r));
    // Every logged line is one line; none starts with the forged text.
    const all = lines.flatMap((l) => l.split(/[\r\n]/));
    expect(all.length).toBe(lines.length);
    expect(all.some((l) => l.startsWith('FAKE'))).toBe(false);
    expect(lines.some((l) => l.includes('(client ab?FAKE'))).toBe(true);
    expect(lines.some((l) => l.includes('origin http://evil.test'))).toBe(true);
  });
});

describe('sockets with no role yet (QA issue 5)', () => {
  it('a socket that sends no hello is closed after the idle time; one that says hello is kept', async () => {
    server = await startTestServer({ deps: { preHello: { helloTimeoutMs: 150 } } });
    const idle = await rawSocket(server.url);
    const kept = await rawSocket(server.url);
    kept.ws.send(
      JSON.stringify({ type: 'hello', protocol: 1, role: 'customer', clientId: 'kept-client' }),
    );
    expect(await idle.closed).toBe(4004);
    await new Promise((r) => setTimeout(r, 300));
    expect(kept.ws.readyState).toBe(kept.ws.OPEN);
    kept.ws.close();
  });

  it('a socket not in a role is closed after too many messages; the count starts again each window', async () => {
    server = await startTestServer({
      deps: { preHello: { maxMessages: 5, windowMs: 400, helloTimeoutMs: 60_000 } },
    });
    const ping = JSON.stringify({ type: 'passcode_status', requestId: 'r' });
    const ok = await rawSocket(server.url);
    for (let i = 0; i < 5; i++) ok.ws.send(ping);
    await new Promise((r) => setTimeout(r, 500)); // a new window
    for (let i = 0; i < 5; i++) ok.ws.send(ping);
    await new Promise((r) => setTimeout(r, 100));
    expect(ok.ws.readyState).toBe(ok.ws.OPEN);
    const burst = await rawSocket(server.url);
    let answers = 0;
    burst.ws.on('message', () => answers++);
    for (let i = 0; i < 50; i++) burst.ws.send(ping);
    expect(await burst.closed).toBe(1008);
    expect(answers).toBeLessThanOrEqual(5);
    ok.ws.close();
  });

  it('a socket in a role is not limited (a tablet or phone can send as many messages as it needs)', async () => {
    server = await startTestServer({
      deps: { preHello: { maxMessages: 3, windowMs: 60_000, helloTimeoutMs: 200 } },
    });
    const { ws } = await rawSocket(server.url);
    ws.send(JSON.stringify({ type: 'hello', protocol: 1, role: 'customer', clientId: 'c-1' }));
    let pongs = 0;
    ws.on('message', (d) => {
      if (JSON.parse(String(d)).type === 'pong') pongs++;
    });
    for (let i = 0; i < 30; i++) ws.send(JSON.stringify({ type: 'ping', at: 1 }));
    await new Promise((r) => setTimeout(r, 500)); // also past the idle time
    expect(ws.readyState).toBe(ws.OPEN);
    expect(pongs).toBe(30);
    ws.close();
  });
});
