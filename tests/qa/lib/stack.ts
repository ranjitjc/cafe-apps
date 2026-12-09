import { test as base, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

// The real stack for QA checks on running apps: the phone app and the tablet app (production
// builds in a temporary folder, never the apps' own dist/ folders) and the real order server
// (run from source with a fresh temporary SQLite file, DEV_TOOLS=1, America/New_York, push off).
//
// Specs use the `stack` fixture:
//
//   import { test, expect } from '../lib/stack';
//   test('phone and tablet agree', async ({ stack, pair }) => {
//     const { phone, tablet } = pair;       // 390x844 and 1194x834, two browser contexts
//     await phone.goto(stack.phoneUrl);
//     await tablet.goto(stack.tabletUrl);
//     ...
//   });
//
// How it runs:
//  - The two apps are built once per worker, the first time a spec asks for `stack` (specs that
//    only read the HTML designs never build anything). The apps are built with this worker's
//    server address, so the server port is fixed for the worker.
//  - Every test gets a fresh server: a new database file, with the server clock moved to 10:00
//    cafe time (cafe hours are 07:30 to 17:00), so a check gives the same result at any time of day.
//  - Everything is stopped and every temporary file is removed afterwards. Other servers on the
//    machine (for example a Vite on port 5183) are never touched: all ports are free ports picked
//    at start, and only processes started here are stopped.
//  - The repo's .env is never read or changed: the server is started with tsx directly, and the
//    values it would take from .env are set here.
//
// The technique is the same as e2e/ (docs/build/order-ahead.md section 12), copied, not imported.
// Needs Node 22 or later for the server and the app builds (the server uses node:sqlite) and
// `pnpm install` at the repo root. The Playwright runner itself may run on an older Node: the stack
// finds a Node 22+ binary (see findNode22) and puts it first on PATH for every process it starts.

const root = join(__dirname, '..', '..', '..');
const TIME_ZONE = 'America/New_York';

export const PHONE_VIEWPORT = { width: 390, height: 844 } as const;
export const TABLET_VIEWPORT = { width: 1194, height: 834 } as const;

type Json = Record<string, unknown>;

const MIN_NODE_MAJOR = 22;

function nodeVersion(bin: string): string | undefined {
  try {
    return execFileSync(bin, ['-p', 'process.versions.node'], { encoding: 'utf8', timeout: 10_000 }).trim();
  } catch {
    return undefined;
  }
}

const major = (v: string) => Number(v.split('.')[0]);

function compareVersions(a: string, b: string): number {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if ((x![i] ?? 0) !== (y![i] ?? 0)) return (x![i] ?? 0) - (y![i] ?? 0);
  return 0;
}

/**
 * A Node binary of version 22 or later, for the server and the app builds. In order:
 * 1. the QA_NODE environment variable (a path to a node binary);
 * 2. the node running this process, if it is 22 or later;
 * 3. the highest v22+ under $NVM_DIR/versions/node/ (default ~/.nvm/versions/node/).
 * Each candidate's version is checked by running it. Otherwise this throws an error naming the fixes.
 */
export function findNode22(): { bin: string; version: string } {
  const tried: string[] = [];
  const check = (bin: string, from: string) => {
    const version = nodeVersion(bin);
    if (version && major(version) >= MIN_NODE_MAJOR) return { bin, version };
    tried.push(`${from}: ${bin} (${version ? `v${version}` : 'could not run'})`);
    return undefined;
  };
  const fromEnv = process.env.QA_NODE;
  if (fromEnv) {
    const found = check(fromEnv, 'QA_NODE');
    if (found) return found;
  }
  const own = check(process.execPath, 'current node');
  if (own) return own;
  const nvmRoot = join(process.env.NVM_DIR || join(homedir(), '.nvm'), 'versions', 'node');
  if (existsSync(nvmRoot)) {
    const versions = readdirSync(nvmRoot)
      .filter((d) => /^v\d+\.\d+\.\d+$/.test(d) && major(d.slice(1)) >= MIN_NODE_MAJOR)
      .sort((a, b) => compareVersions(b.slice(1), a.slice(1)));
    for (const v of versions) {
      const found = check(join(nvmRoot, v, 'bin', 'node'), 'nvm');
      if (found) return found;
    }
  }
  throw new Error(
    `The QA stack needs Node ${MIN_NODE_MAJOR} or later (the server uses node:sqlite). None was found` +
      `${tried.length ? ` (tried ${tried.join('; ')})` : ''}. Fix it one of three ways: ` +
      `set QA_NODE to the path of a Node ${MIN_NODE_MAJOR}+ binary; run the checks with Node ${MIN_NODE_MAJOR}+; ` +
      `or install Node ${MIN_NODE_MAJOR} with nvm (nvm install ${MIN_NODE_MAJOR}), which is looked up in $NVM_DIR/versions/node/.`,
  );
}

/** process.env with the Node 22+ binary's folder first on PATH, so tsx, vite and their children use it. */
function envWithNode22(): NodeJS.ProcessEnv {
  const { bin } = findNode22();
  const pathKey = Object.keys(process.env).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
  return { ...process.env, [pathKey]: `${dirname(bin)}${delimiter}${process.env[pathKey] ?? ''}` };
}

function freePort(): Promise<number> {
  return new Promise((ok, fail) => {
    const s = createServer();
    s.once('error', fail);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => ok(port));
    });
  });
}

async function waitFor(url: string, child: ChildProcess, what: string, log: string[] = []) {
  const until = Date.now() + 30_000;
  while (Date.now() < until) {
    if (child.exitCode !== null) throw new Error(`${what} exited early (${child.exitCode}):\n${log.join('')}`);
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${what} did not start at ${url}:\n${log.join('')}`);
}

async function stopChild(child: ChildProcess) {
  if (child.exitCode !== null) return;
  const exited = new Promise((r) => child.once('exit', r));
  child.kill('SIGTERM');
  const killer = setTimeout(() => child.kill('SIGKILL'), 5000);
  await exited;
  clearTimeout(killer);
}

/** Seconds since midnight, cafe time, at `ms`. */
function cafeSecondsOfDay(ms: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hourCycle: 'h23',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return get('hour') * 3600 + get('minute') * 60 + get('second');
}


// Node 20 has no global WebSocket (Node 22 has). When the runner is on an older Node, the socket
// runs in a small helper process on the Node 22+ binary and talks to this process in JSON lines.
const WS_BRIDGE = `
const ws = new WebSocket(process.argv[1]);
const out = (o) => process.stdout.write(JSON.stringify(o) + '\\n');
ws.onopen = () => out({ ev: 'open' });
ws.onerror = () => out({ ev: 'error' });
ws.onclose = (e) => { out({ ev: 'close', code: e.code }); setTimeout(() => process.exit(0), 20); };
ws.onmessage = (e) => out({ ev: 'message', data: String(e.data) });
let buf = '';
process.stdin.on('data', (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf('\\n')) >= 0) {
    const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
    if (m.send !== undefined) ws.send(m.send); else ws.close(m.close);
  }
});
process.stdin.on('end', () => ws.close(1000));
`;

class BridgedWebSocket {
  onopen: () => void = () => {};
  onerror: () => void = () => {};
  onclose: (ev: { code: number }) => void = () => {};
  onmessage: (ev: { data: string }) => void = () => {};
  private readonly child: ChildProcess;
  constructor(url: string) {
    this.child = spawn(findNode22().bin, ['-e', WS_BRIDGE, url], { stdio: ['pipe', 'pipe', 'ignore'] });
    let buf = '';
    this.child.stdout!.on('data', (d: Buffer) => {
      buf += String(d);
      let i: number;
      while ((i = buf.indexOf('\n')) >= 0) {
        const m = JSON.parse(buf.slice(0, i)) as { ev: string; code?: number; data?: string };
        buf = buf.slice(i + 1);
        if (m.ev === 'open') this.onopen();
        else if (m.ev === 'error') this.onerror();
        else if (m.ev === 'close') this.onclose({ code: m.code ?? 1006 });
        else if (m.ev === 'message') this.onmessage({ data: m.data ?? '' });
      }
    });
    this.child.on('exit', () => this.onclose({ code: 1006 }));
    this.child.stdin!.on('error', () => {});
  }
  send(data: string) {
    this.child.stdin!.write(JSON.stringify({ send: data }) + '\n');
  }
  close(code = 1000) {
    this.child.stdin!.write(JSON.stringify({ close: code }) + '\n');
  }
}

/** One bare WebSocket to the server, for dev messages (build notes section 9.7). */
async function openSocket(url: string, role: 'customer' | 'barista') {
  const ws = typeof WebSocket === 'function' ? new WebSocket(url) : new BridgedWebSocket(url);
  const waiting = new Map<string, (m: Json) => void>();
  let onSnapshot: (m: Json) => void = () => {};
  let onRefused: (e: Error) => void = () => {};
  const snapshotP = new Promise<Json>((ok, fail) => {
    onSnapshot = ok;
    onRefused = fail;
  });
  snapshotP.catch(() => {}); // reported where it is awaited
  ws.onclose = (ev) => onRefused(new Error(`The server closed the socket before a snapshot (code ${ev.code})`));
  ws.onmessage = (ev) => {
    const m = JSON.parse(String(ev.data)) as Json;
    if (m.type === 'snapshot') onSnapshot(m);
    else if (typeof m.requestId === 'string') waiting.get(m.requestId)?.(m);
  };
  await new Promise<void>((ok, fail) => {
    ws.onopen = () => ok();
    ws.onerror = () => fail(new Error(`Could not open ${url}`));
  });
  ws.send(JSON.stringify({ type: 'hello', protocol: 1, role, clientId: `qa-dev-${randomUUID()}` }));
  const snapshot = await snapshotP;
  return {
    snapshot,
    close: () => ws.close(1000),
    send: (msg: Json) =>
      new Promise<Json>((ok, fail) => {
        const requestId = randomUUID();
        const timer = setTimeout(() => fail(new Error(`No reply to ${String(msg.type)}`)), 10_000);
        waiting.set(requestId, (m) => {
          clearTimeout(timer);
          ok(m);
        });
        ws.send(JSON.stringify({ ...msg, requestId }));
      }),
  };
}

/** The apps built for one worker. */
export interface StackBuild {
  dir: string;
  serverPort: number;
  phoneUrl: string;
  tabletUrl: string;
}

export class Stack {
  /** Where the real server is, for this test. */
  readonly serverUrl: string;
  readonly wsUrl: string;
  readonly phoneUrl: string;
  readonly tabletUrl: string;
  /** The server clock when the test started (10:00 cafe time, ISO). */
  startedAt = '';
  /** Output of the server so far (for a failure report). */
  readonly log: string[] = [];
  private child: ChildProcess | undefined;
  private readonly dbDir: string;

  constructor(
    private readonly build: StackBuild,
    name: string,
  ) {
    this.serverUrl = `http://127.0.0.1:${build.serverPort}`;
    this.wsUrl = `ws://127.0.0.1:${build.serverPort}/ws`;
    this.phoneUrl = build.phoneUrl;
    this.tabletUrl = build.tabletUrl;
    this.dbDir = join(build.dir, `db-${name}`);
  }

  /** Starts the server on a fresh database and moves its clock to 10:00 cafe time. */
  async start(): Promise<void> {
    await this.startServer();
    this.startedAt = await this.setCafeClock('10:00');
  }

  private async startServer(): Promise<void> {
    mkdirSync(this.dbDir, { recursive: true });
    const child = spawn(join(root, 'node_modules/.bin/tsx'), ['src/index.ts'], {
      cwd: join(root, 'apps/server'),
      env: {
        ...envWithNode22(),
        PORT: String(this.build.serverPort),
        HOST: '127.0.0.1',
        DATABASE_PATH: join(this.dbDir, 'orders.db'),
        DEV_TOOLS: '1',
        TZ: TIME_ZONE,
        CAFE_TIME_ZONE: TIME_ZONE,
        VAPID_PUBLIC_KEY: '',
        VAPID_PRIVATE_KEY: '',
        VAPID_SUBJECT: '',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    this.child = child;
    for (const stream of [child.stdout, child.stderr]) {
      stream?.on('data', (d: Buffer) => this.log.push(String(d)));
    }
    await waitFor(`${this.serverUrl}/health`, child, 'The server', this.log);
  }

  /**
   * Stops the server and starts it again on the same database (data and the dev clock offset are
   * kept). Open pages see the connection drop, then reconnect.
   */
  async restartServer(): Promise<void> {
    if (this.child) await stopChild(this.child);
    await this.startServer();
  }

  /** Stops the server and removes its database. */
  async stop(): Promise<void> {
    if (this.child) await stopChild(this.child);
    rmSync(this.dbDir, { recursive: true, force: true });
  }

  /** Sends one dev message (section 9.7) and returns the server's reply. Throws unless it says ok. */
  async dev(
    action: Json,
    role: 'customer' | 'barista' = 'customer',
  ): Promise<Json> {
    const socket = await openSocket(this.wsUrl, role);
    try {
      const reply = await socket.send({ type: 'dev', action });
      if (reply.type !== 'result' || reply.ok !== true) {
        throw new Error(`dev ${String(action.type)} failed: ${JSON.stringify(reply)}`);
      }
      return reply;
    } finally {
      socket.close();
    }
  }

  /**
   * Moves the server clock forward by `ms` (1 ms to 24 h). A tablet-role socket stays connected
   * during the move, so the 2-minute "no tablet" pause does not fire because of the jump itself.
   */
  async advanceClock(ms: number): Promise<void> {
    await this.dev({ type: 'advance_clock', ms }, 'barista');
  }

  /** Moves the server clock forward to the next hh:mm cafe time. Returns the new time (ISO). */
  async setCafeClock(hhmm = '10:00'): Promise<string> {
    const [h, m] = hhmm.split(':').map(Number) as [number, number];
    const tablet = await openSocket(this.wsUrl, 'barista');
    try {
      const now = Date.parse(String(tablet.snapshot.serverTime));
      const delta = ((h * 3600 + m * 60 - cafeSecondsOfDay(now) + 86_400) % 86_400) * 1000;
      if (delta > 0) {
        const r = await tablet.send({ type: 'dev', action: { type: 'advance_clock', ms: delta } });
        if (r.type !== 'result' || r.ok !== true) throw new Error(`advance_clock failed: ${JSON.stringify(r)}`);
      }
      return new Date(now + delta).toISOString();
    } finally {
      tablet.close();
    }
  }

  /** Closes matching sockets (code 4000). With `refuseReconnectMs`, their reconnects are refused for that long. */
  async dropConnections(
    target: 'customers' | 'baristas' | 'all',
    refuseReconnectMs?: number,
  ): Promise<void> {
    await this.dev({ type: 'drop_connections', target, ...(refuseReconnectMs ? { refuseReconnectMs } : {}) });
  }

  /**
   * Ends any reconnect refusal early. Not possible after `dropConnections('all', ms)`: the server
   * then refuses every new socket until the time is up (or `restartServer()`). After 'customers' or
   * 'baristas' it is: the message goes out over a socket of the other role.
   */
  async restoreConnections(): Promise<void> {
    let last: unknown;
    for (const role of ['customer', 'barista'] as const) {
      try {
        await this.dev({ type: 'restore_connections' }, role);
        return;
      } catch (e) {
        last = e;
      }
    }
    throw new Error(
      `restoreConnections failed (after dropConnections('all', ms) the server refuses every socket until the time is up; use restartServer() or wait): ${String(last)}`,
    );
  }

  /** The next payment fails once. */
  async failNextPayment(): Promise<void> {
    await this.dev({ type: 'fail_next_payment' });
  }
}

/** Builds the apps and serves them, once per worker. Returns what the tests need and a cleanup. */
async function buildApps(): Promise<{ build: StackBuild; cleanup: () => Promise<void> }> {
  const dir = mkdtempSync(join(tmpdir(), 'kirks-qa-'));
  const [serverPort, phonePort, tabletPort] = [await freePort(), await freePort(), await freePort()];
  // Process variables win over the user's root .env, which is never read or changed here.
  const env = {
    ...envWithNode22(),
    VITE_SYNC_URL: `ws://127.0.0.1:${serverPort}/ws`,
    CAFE_TIME_ZONE: TIME_ZONE,
  };
  const vite = (app: string) => join(root, 'apps', app, 'node_modules/.bin/vite');
  const children: ChildProcess[] = [];
  const cleanup = async () => {
    await Promise.all(children.map(stopChild));
    rmSync(dir, { recursive: true, force: true });
  };
  try {
    for (const app of ['phone', 'tablet']) {
      execFileSync(vite(app), ['build', '--outDir', join(dir, app), '--emptyOutDir', '--logLevel', 'warn'], {
        cwd: join(root, 'apps', app),
        env,
        stdio: 'inherit',
      });
    }
    for (const [app, port] of [['phone', phonePort], ['tablet', tabletPort]] as const) {
      const child = spawn(
        vite(app),
        ['preview', '--outDir', join(dir, app), '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
        { cwd: join(root, 'apps', app), env, stdio: 'ignore' },
      );
      children.push(child);
      await waitFor(`http://127.0.0.1:${port}/`, child, `${app} preview`);
    }
  } catch (e) {
    await cleanup();
    throw e;
  }
  return {
    build: { dir, serverPort, phoneUrl: `http://127.0.0.1:${phonePort}`, tabletUrl: `http://127.0.0.1:${tabletPort}` },
    cleanup,
  };
}

export const test = base.extend<{ stack: Stack; pair: Pair }, { stackBuild: StackBuild }>({
  stackBuild: [
    async ({}, use) => {
      const { build, cleanup } = await buildApps();
      try {
        await use(build);
      } finally {
        await cleanup();
      }
    },
    { scope: 'worker', timeout: 180_000 },
  ],
  stack: async ({ stackBuild }, use, testInfo) => {
    const stack = new Stack(stackBuild, `t${testInfo.workerIndex}-${testInfo.testId}`);
    try {
      await stack.start();
      await use(stack);
    } finally {
      if (testInfo.status !== testInfo.expectedStatus && stack.log.length) {
        await testInfo.attach('server.log', { body: stack.log.join(''), contentType: 'text/plain' });
      }
      await stack.stop();
    }
  },
  // A phone page and a tablet page, closed after the test. Use with `stack`.
  pair: async ({ browser, stack }, use) => {
    const pair = await openPair(browser, stack);
    try {
      await use(pair);
    } finally {
      await pair.phoneContext.close();
      await pair.tabletContext.close();
    }
  },
});

export { expect };

export interface Pair {
  phone: Page;
  tablet: Page;
  phoneContext: BrowserContext;
  tabletContext: BrowserContext;
  /** Uncaught errors seen in either page so far. */
  errors: string[];
}

/**
 * A phone page (390x844) and a tablet page (1194x834) in two separate browser contexts, so each
 * has its own storage, like two devices. Both are blank: open them with
 * `phone.goto(stack.phoneUrl)` and `tablet.goto(stack.tabletUrl)`. (Add `?dev` for an app's dev panel.)
 * The browser's own time zone differs from the cafe's on purpose: times must follow the server.
 * The `pair` fixture calls this and closes both contexts after the test.
 */
export async function openPair(browser: Browser, _stack?: Stack): Promise<Pair> {
  const phoneContext = await browser.newContext({
    viewport: PHONE_VIEWPORT,
    deviceScaleFactor: 2,
    hasTouch: true,
    timezoneId: 'Europe/London',
    locale: 'en-US',
  });
  const tabletContext = await browser.newContext({
    viewport: TABLET_VIEWPORT,
    hasTouch: true,
    timezoneId: 'Europe/London',
    locale: 'en-US',
  });
  const errors: string[] = [];
  const phone = await phoneContext.newPage();
  const tablet = await tabletContext.newPage();
  phone.on('pageerror', (e) => errors.push(`phone page error: ${e.message}`));
  tablet.on('pageerror', (e) => errors.push(`tablet page error: ${e.message}`));
  return { phone, tablet, phoneContext, tabletContext, errors };
}
