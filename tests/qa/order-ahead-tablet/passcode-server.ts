import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { findNode22, type StackBuild } from '../lib/stack';

// Helpers for the passcode checks (not a spec). `lib/stack.ts` always starts the server with no
// passcode, so the passcode specs start their own real server (same source, same port the apps
// were built for) with BARISTA_PASSCODE set. They use only what lib/stack.ts exports:
// `findNode22` and the worker-scoped `stackBuild` fixture (built apps and the port).
// Sources: docs/ux/order-ahead-tablet/passcode.md section 7 (start-up messages, security notes),
// docs/build/order-ahead.md sections 4 and 9.3a (protocol, server rules).

const root = join(__dirname, '..', '..', '..');

export const PASSCODE = '482915';
export const OTHER_PASSCODE = '739204';

function envWithNode22(): NodeJS.ProcessEnv {
  const { bin } = findNode22();
  const pathKey = Object.keys(process.env).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
  return { ...process.env, [pathKey]: `${dirname(bin)}${delimiter}${process.env[pathKey] ?? ''}` };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface StartOptions {
  passcode: string | null;
  /** HOST for the server (default 127.0.0.1). */
  host?: string;
  devTools?: boolean;
}

/** One real order server on the port the apps were built for, with its own database folder. */
export class PasscodeServer {
  readonly log: string[] = [];
  readonly serverUrl: string;
  readonly wsUrl: string;
  readonly port: number;
  private child: ChildProcess | undefined;
  private readonly dbDir: string;

  constructor(
    private readonly build: StackBuild,
    name: string,
  ) {
    this.port = build.serverPort;
    this.serverUrl = `http://127.0.0.1:${build.serverPort}`;
    this.wsUrl = `ws://127.0.0.1:${build.serverPort}/ws`;
    this.dbDir = join(build.dir, `pc-${name}`);
  }

  private spawnWith(o: StartOptions): ChildProcess {
    mkdirSync(this.dbDir, { recursive: true });
    const child = spawn(join(root, 'node_modules/.bin/tsx'), ['src/index.ts'], {
      cwd: join(root, 'apps/server'),
      env: {
        ...envWithNode22(),
        TMPDIR: this.build.tmpDir,
        PORT: String(this.port),
        HOST: o.host ?? '127.0.0.1',
        DATABASE_PATH: join(this.dbDir, 'orders.db'),
        DEV_TOOLS: o.devTools === false ? '0' : '1',
        BARISTA_PASSCODE: o.passcode ?? '',
        TZ: 'America/New_York',
        CAFE_TIME_ZONE: 'America/New_York',
        VAPID_PUBLIC_KEY: '',
        VAPID_PRIVATE_KEY: '',
        VAPID_SUBJECT: '',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    for (const s of [child.stdout, child.stderr]) s?.on('data', (d: Buffer) => this.log.push(String(d)));
    return child;
  }

  async start(o: StartOptions): Promise<void> {
    let last = '';
    for (let attempt = 1; attempt <= 3; attempt++) {
      this.log.push(`--- passcode server start, attempt ${attempt} ---\n`);
      const child = this.spawnWith(o);
      this.child = child;
      const until = Date.now() + 30_000;
      let ok = false;
      while (Date.now() < until && child.exitCode === null) {
        try {
          if ((await fetch(`${this.serverUrl}/health`)).ok) {
            await sleep(150);
            ok = child.exitCode === null;
            break;
          }
        } catch {
          /* not up yet */
        }
        await sleep(100);
      }
      if (ok) return;
      last = `exit ${String(child.exitCode)}:\n${this.log.join('')}`;
      await this.stop();
      await sleep(300 * attempt);
    }
    throw new Error(`The passcode server did not start: ${last}`);
  }

  /** Stops the server and starts it again on the same database with these options. */
  async restart(o: StartOptions): Promise<void> {
    await this.stop();
    await this.start(o);
  }

  async stop(): Promise<void> {
    const child = this.child;
    if (!child || child.exitCode !== null) return;
    const exited = new Promise((r) => child.once('exit', r));
    child.kill('SIGTERM');
    const killer = setTimeout(() => child.kill('SIGKILL'), 5000);
    await exited;
    clearTimeout(killer);
  }

  /** Removes the database folder (call after stop). */
  clean(): void {
    rmSync(this.dbDir, { recursive: true, force: true });
  }

  /** Starts a server that is expected to refuse: returns its exit code and everything it printed. */
  async startExpectingExit(o: StartOptions & { passcodeRaw?: string }): Promise<{ code: number | null; output: string }> {
    const before = this.log.length;
    const child = this.spawnWith({ ...o, passcode: o.passcodeRaw ?? o.passcode });
    this.child = child;
    const until = Date.now() + 20_000;
    while (child.exitCode === null && Date.now() < until) await sleep(100);
    const code = child.exitCode;
    if (code === null) await this.stop();
    return { code, output: this.log.slice(before).join('') };
  }

  /**
   * runRaw blocks this process (execFileSync), so the server's output is not read while a raw script
   * runs. Call this before reading `text` after a raw script.
   */
  async flush(): Promise<void> {
    await sleep(500);
  }

  get text(): string {
    return this.log.join('');
  }
}

/* ------------------------------------------------------------------------------------------ */
/* Raw WebSocket scripts, run on Node 22+ (global WebSocket). They send no Origin header, like  */
/* any script that is not a browser.                                                            */
/* ------------------------------------------------------------------------------------------ */

const PRELUDE = `
const url = process.argv[1];
const cfg = JSON.parse(process.argv[2] || '{}');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rid = () => 'q' + Math.random().toString(36).slice(2, 12);
function conn() {
  return new Promise((ok, fail) => {
    const ws = new WebSocket(url);
    const c = { ws, msgs: [], closed: null, send: (o) => ws.send(typeof o === 'string' ? o : JSON.stringify(o)) };
    ws.onmessage = (e) => { try { c.msgs.push(JSON.parse(String(e.data))); } catch { c.msgs.push({ type: 'unparsed' }); } };
    ws.onclose = (e) => { c.closed = e.code; };
    ws.onopen = () => ok(c);
    ws.onerror = () => fail(new Error('could not open'));
  });
}
async function settle(c, ms) { await sleep(ms || 400); return c.msgs.splice(0); }
const brief = (ms) => ms.map((x) => x.type + (x.code ? ':' + x.code : '') + (x.reason ? ':' + x.reason : '') + (x.outcome ? ':' + x.outcome.kind : ''));
const done = (o) => { console.log('@@RESULT@@' + JSON.stringify(o)); process.exit(0); };
async function check(passcode) {
  const c = await conn();
  c.send({ type: 'passcode_check', requestId: rid(), passcode });
  const m = (await settle(c, 300)).find((x) => x.type === 'passcode_result');
  c.ws.close();
  return m;
}
async function status() {
  const c = await conn();
  c.send({ type: 'passcode_status', requestId: rid() });
  const m = (await settle(c, 250)).find((x) => x.type === 'passcode_state');
  c.ws.close();
  return m;
}
process.on('unhandledRejection', (e) => { console.log('@@RESULT@@' + JSON.stringify({ scriptError: String(e) })); process.exit(0); });
setTimeout(() => { console.log('@@RESULT@@' + JSON.stringify({ scriptError: 'timeout' })); process.exit(0); }, 80000);
`;

const SCENARIOS: Record<string, string> = {
  // A cafe-time helper for the app specs: sign in with the passcode, move the server clock to 10:00.
  bootstrap: `
(async () => {
  const r = await check(cfg.passcode);
  const token = r && r.outcome && r.outcome.token;
  const c = await conn();
  c.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'qa-boot-' + rid(), deviceToken: token });
  const snap = (await settle(c, 500)).find((x) => x.type === 'snapshot');
  if (!snap) return done({ scriptError: 'no snapshot', token });
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(snap.serverTime));
  const g = (t) => Number(parts.find((p) => p.type === t).value);
  const secs = g('hour') * 3600 + g('minute') * 60 + g('second');
  const delta = ((10 * 3600 - secs + 86400) % 86400) * 1000;
  let reply = null;
  if (delta > 0) { c.send({ type: 'dev', requestId: rid(), action: { type: 'advance_clock', ms: delta } }); reply = (await settle(c, 500)).find((x) => x.type === 'result'); }
  c.ws.close();
  done({ token, moved: delta, reply });
})();`,

  // Everything an unauthenticated or customer connection must NOT be able to do.
  unauth: `
(async () => {
  const out = {};
  const probes = {
    barista_action: { type: 'barista_action', orderId: 'x', action: 'start_making', expectedStatus: 'received' },
    acknowledge: { type: 'acknowledge', orderId: 'x', changeIds: ['c1'] },
    mark_unavailable: { type: 'mark_unavailable', target: { kind: 'menu_item', menuItemId: 'latte' } },
    make_available: { type: 'make_available', target: { kind: 'menu_item', menuItemId: 'latte' } },
    dev: { type: 'dev', action: { type: 'advance_clock', ms: 60000 } },
    dev_drop: { type: 'dev', action: { type: 'drop_connections', target: 'all' } },
  };
  // 1. no hello at all
  out.noHello = {};
  for (const [k, m] of Object.entries(probes)) {
    const c = await conn();
    c.send({ ...m, requestId: rid() });
    out.noHello[k] = brief(await settle(c, 250)).concat(c.closed === null ? [] : ['closed:' + c.closed]);
    c.ws.close();
  }
  // 2. barista hello with no token, and with bad tokens
  const bad = [undefined, 'garbage', 'v1.', 'v1.a.b', 'v1.' + 'A'.repeat(150) + '.' + 'B'.repeat(20), 'x'.repeat(200), 'x'.repeat(201)];
  out.baristaHello = [];
  for (const t of bad) {
    const c = await conn();
    c.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'qa-' + rid(), ...(t === undefined ? {} : { deviceToken: t }) });
    const ms = await settle(c, 350);
    out.baristaHello.push({ token: t === undefined ? '(none)' : t.slice(0, 12) + '...', types: brief(ms), snapshot: ms.some((x) => x.type === 'snapshot'), closed: c.closed });
    c.ws.close();
  }
  // 3. a phone (customer hello): the barista-only messages are refused, dev too; it sees no other orders
  const cust = await conn();
  cust.send({ type: 'hello', protocol: 1, role: 'customer', clientId: 'qa-cust-' + rid() });
  const csnap = (await settle(cust, 400)).find((x) => x.type === 'snapshot');
  out.customer = { snapshot: !!csnap, devTools: csnap && csnap.devTools, orders: csnap && csnap.orders.length, probes: {} };
  for (const [k, m] of Object.entries(probes)) {
    cust.send({ ...m, requestId: rid() });
    out.customer.probes[k] = brief(await settle(cust, 250)).concat(cust.closed === null ? [] : ['closed:' + cust.closed]);
  }
  // 4. a customer socket that says hello again as a barista with no token is dropped and gets nothing
  cust.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'qa-up-' + rid() });
  const up = await settle(cust, 350);
  out.upgrade = { types: brief(up), snapshot: up.some((x) => x.type === 'snapshot'), closed: cust.closed };
  cust.ws.close();
  // 5. passcode_status says only yes/no and lock time
  const st = await status();
  out.status = st;
  // 6. unauthenticated hello with an awkward client id (log forging)
  const c6 = await conn();
  c6.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'ab\\nFAKE: forged log line' });
  await settle(c6, 300);
  c6.ws.close();
  // 7. invalid entries are never counted and never looked at
  out.invalid = [];
  for (const e of ['abcdef', '12345', '123456789', '12 34', '', '１２３４５６']) out.invalid.push([e, (await check(e)).outcome]);
  out.statusAfterInvalid = await status();
  done(out);
})();`,

  // Wrong tries over many separate connections; then the right passcode while locked out.
  tries: `
(async () => {
  const out = { wrong: [] };
  for (const e of cfg.entries) out.wrong.push((await check(e)).outcome);
  out.status = await status();
  out.correctWhileLocked = (await check(cfg.correct)).outcome;
  out.statusAfter = await status();
  done(out);
})();`,

  // A token, then the same token (and tampered ones) after the passcode may have changed.
  token: `
(async () => {
  const out = {};
  const tryToken = async (t) => {
    const c = await conn();
    c.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'qa-tok-' + rid(), deviceToken: t });
    const ms = await settle(c, 400);
    c.ws.close();
    return { snapshot: ms.some((x) => x.type === 'snapshot'), types: brief(ms), closed: c.closed };
  };
  if (cfg.passcode) {
    const r = await check(cfg.passcode);
    out.issued = r.outcome.kind;
    if (r.outcome.kind !== 'accepted') return done(out);
    cfg.token = r.outcome.token;
    out.token = r.outcome.token;
  }
  out.given = await tryToken(cfg.token);
  const parts = cfg.token.split('.');
  // QA fix (run 2026-12-10_063759): flip the FIRST character. The last character of a 43-character base64url
  // MAC carries only 4 data bits, so A, B, C and D (and A to P generally in groups of 4) decode to the same bytes and
  // a flip there is no change at all about 1 time in 16: that run's "tampered" token was the same token.
  const flip = (s) => (s[0] === 'A' ? 'B' : 'A') + s.slice(1);
  out.flipped = await tryToken([parts[0], parts[1], flip(parts[2])].join('.'));
  out.otherNonce = await tryToken([parts[0], flip(parts[1]), parts[2]].join('.'));
  out.truncated = await tryToken(cfg.token.slice(0, -4));
  out.noMac = await tryToken(parts[0] + '.' + parts[1] + '.');
  out.twoParts = await tryToken(parts[0] + '.' + parts[1]);
  out.v2 = await tryToken('v2.' + parts[1] + '.' + parts[2]);
  done(out);
})();`,

  // Message limits.
  limits: `
(async () => {
  const out = {};
  let c = await conn();
  c.send('{not json');
  out.notJson = brief(await settle(c, 300));
  c.ws.close();
  c = await conn();
  c.ws.send(new Uint8Array([1, 2, 3]));
  out.binary = brief(await settle(c, 300));
  c.ws.close();
  c = await conn();
  c.send(JSON.stringify({ type: 'passcode_check', requestId: rid(), passcode: '1'.repeat(70000) }));
  out.oversize = { types: brief(await settle(c, 600)), closed: c.closed };
  c = await conn();
  c.send({ type: 'passcode_check', requestId: rid(), passcode: '1'.repeat(101) });
  out.long101 = brief(await settle(c, 300));
  c.ws.close();
  out.status = await status();
  done(out);
})();`,

  // Re-check 2026-12-10: log forging through the other logged client values (a signed-in tablet, a phone).
  forge: `
(async () => {
  const r = await check(cfg.passcode);
  const token = r.outcome.token;
  const t = await conn();
  t.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'ab\\nFAKE1: forged tablet line', deviceToken: token });
  const tm = await settle(t, 500);
  const p = await conn();
  p.send({ type: 'hello', protocol: 1, role: 'customer', clientId: 'cd\\rFAKE2: forged phone line' });
  const pm = await settle(p, 500);
  const bad = await conn();
  bad.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'ef\\u2028FAKE3: forged line', deviceToken: 'garbage' });
  await settle(bad, 400);
  t.ws.close(); p.ws.close(); bad.ws.close();
  done({ tabletTypes: brief(tm), phoneTypes: brief(pm) });
})();`,

  // A socket that never says hello is closed after about 30 s (code 4004); a phone that said hello is not.
  idle: `
(async () => {
  const t0 = Date.now();
  const silent = await conn();
  const phone = await conn();
  phone.send({ type: 'hello', protocol: 1, role: 'customer', clientId: 'qa-idle-' + rid() });
  await settle(phone, 400);
  let silentClosedAt = null;
  silent.ws.addEventListener('close', () => { silentClosedAt = Date.now() - t0; });
  await sleep(20000);
  const at20 = { silentClosed: silent.closed, phoneClosed: phone.closed };
  await sleep(16000);
  phone.send({ type: 'passcode_status', requestId: rid() });
  const phoneReply = (await settle(phone, 400)).some((x) => x.type === 'passcode_state' || x.type === 'error');
  done({ at20, silentClosed: silent.closed, silentClosedAtMs: silentClosedAt, phoneClosed: phone.closed, phoneStillAnswers: phoneReply });
})();`,

  // 20 messages per 10 s are answered, the 21st closes the socket (1008). A socket in a role has no cap.
  burst: `
(async () => {
  const c = await conn();
  for (let i = 0; i < 25; i++) c.send({ type: 'passcode_status', requestId: rid() });
  await sleep(1500);
  const answered = c.msgs.filter((m) => m.type === 'passcode_state').length;
  const out = { sent: 25, answered, closed: c.closed };
  // another socket stays usable right after (the cap is per socket)
  const d = await conn();
  d.send({ type: 'passcode_status', requestId: rid() });
  out.freshSocketAnswers = (await settle(d, 400)).some((x) => x.type === 'passcode_state');
  d.ws.close();
  // a phone that has said hello sends 60 messages: no limit once in a role
  const p = await conn();
  p.send({ type: 'hello', protocol: 1, role: 'customer', clientId: 'qa-burst-' + rid() });
  await settle(p, 400);
  for (let i = 0; i < 60; i++) p.send({ type: 'passcode_status', requestId: rid() });
  await sleep(1500);
  out.phoneAnswered = p.msgs.filter((m) => m.type === 'passcode_state').length;
  out.phoneClosed = p.closed;
  p.ws.close();
  // a signed-in barista sends 60 messages: no limit either
  const r = await check(cfg.passcode);
  const b = await conn();
  b.send({ type: 'hello', protocol: 1, role: 'barista', clientId: 'qa-burstb-' + rid(), deviceToken: r.outcome.token });
  await settle(b, 500);
  for (let i = 0; i < 60; i++) b.send({ type: 'passcode_status', requestId: rid() });
  await sleep(1500);
  out.baristaAnswered = b.msgs.filter((m) => m.type === 'passcode_state').length;
  out.baristaClosed = b.closed;
  b.ws.close();
  done(out);
})();`,

  // How much an unauthenticated client can send without any throttle.
  flood: `
(async () => {
  const c = await conn();
  const N = 3000;
  for (let i = 0; i < N; i++) c.send({ type: 'passcode_status', requestId: rid() });
  await sleep(2500);
  const replies = c.msgs.filter((m) => m.type === 'passcode_state').length;
  const closed = c.closed;
  c.ws.close();
  const many = [];
  for (let i = 0; i < 150; i++) { try { many.push(await conn()); } catch { break; } }
  const opened = many.length;
  many.forEach((m) => m.ws.close());
  done({ sent: N, replies, closed, opened });
})();`,
};

/** Runs one scenario on Node 22+ and returns its JSON result. */
export function runRaw(scenario: keyof typeof SCENARIOS, wsUrl: string, cfg: Record<string, unknown> = {}): any {
  const script = `${PRELUDE}\n${SCENARIOS[scenario]}`;
  const out = execFileSync(findNode22().bin, ['-e', script, wsUrl, JSON.stringify(cfg)], {
    encoding: 'utf8',
    timeout: 120_000,
    maxBuffer: 20 * 1024 * 1024,
  });
  const line = out.split('\n').find((l) => l.startsWith('@@RESULT@@'));
  if (!line) throw new Error(`raw script ${scenario} printed no result:\n${out}`);
  const parsed = JSON.parse(line.slice('@@RESULT@@'.length));
  if (parsed.scriptError) throw new Error(`raw script ${scenario}: ${parsed.scriptError}`);
  return parsed;
}
