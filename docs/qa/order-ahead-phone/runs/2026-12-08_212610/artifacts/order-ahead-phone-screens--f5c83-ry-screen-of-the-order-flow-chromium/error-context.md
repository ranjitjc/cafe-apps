# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/screens.spec.ts >> Phone screens (app), 320 wide with text at 200% >> title, language, axe, targets, focus and reflow on every screen of the order flow
- Location: order-ahead-phone/screens.spec.ts:38:5

# Error details

```
Error: The server exited early (1):
node:internal/modules/esm/translators:391
    throw new ERR_UNKNOWN_BUILTIN_MODULE(url);
          ^

Error [ERR_UNKNOWN_BUILTIN_MODULE]: No such built-in module: node:sqlite
    at ModuleLoader.builtinStrategy (node:internal/modules/esm/translators:391:11)
    at #translate (node:internal/modules/esm/loader:497:12)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:544:27) {
  code: 'ERR_UNKNOWN_BUILTIN_MODULE'
}

Node.js v20.20.2

```

# Test source

```ts
  1   | import { test as base, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
  2   | import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
  3   | import { randomUUID } from 'node:crypto';
  4   | import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
  5   | import { createServer } from 'node:net';
  6   | import { tmpdir } from 'node:os';
  7   | import { join } from 'node:path';
  8   | 
  9   | // The real stack for QA checks on running apps: the phone app and the tablet app (production
  10  | // builds in a temporary folder, never the apps' own dist/ folders) and the real order server
  11  | // (run from source with a fresh temporary SQLite file, DEV_TOOLS=1, America/New_York, push off).
  12  | //
  13  | // Specs use the `stack` fixture:
  14  | //
  15  | //   import { test, expect } from '../lib/stack';
  16  | //   test('phone and tablet agree', async ({ stack, pair }) => {
  17  | //     const { phone, tablet } = pair;       // 390x844 and 1194x834, two browser contexts
  18  | //     await phone.goto(stack.phoneUrl);
  19  | //     await tablet.goto(stack.tabletUrl);
  20  | //     ...
  21  | //   });
  22  | //
  23  | // How it runs:
  24  | //  - The two apps are built once per worker, the first time a spec asks for `stack` (specs that
  25  | //    only read the HTML designs never build anything). The apps are built with this worker's
  26  | //    server address, so the server port is fixed for the worker.
  27  | //  - Every test gets a fresh server: a new database file, with the server clock moved to 10:00
  28  | //    cafe time (cafe hours are 07:30 to 17:00), so a check gives the same result at any time of day.
  29  | //  - Everything is stopped and every temporary file is removed afterwards. Other servers on the
  30  | //    machine (for example a Vite on port 5183) are never touched: all ports are free ports picked
  31  | //    at start, and only processes started here are stopped.
  32  | //  - The repo's .env is never read or changed: the server is started with tsx directly, and the
  33  | //    values it would take from .env are set here.
  34  | //
  35  | // The technique is the same as e2e/ (docs/build/order-ahead.md section 12), copied, not imported.
  36  | // Needs Node 22 or later (the server uses node:sqlite) and `pnpm install` at the repo root.
  37  | 
  38  | const root = join(__dirname, '..', '..', '..');
  39  | const TIME_ZONE = 'America/New_York';
  40  | 
  41  | export const PHONE_VIEWPORT = { width: 390, height: 844 } as const;
  42  | export const TABLET_VIEWPORT = { width: 1194, height: 834 } as const;
  43  | 
  44  | type Json = Record<string, unknown>;
  45  | 
  46  | function freePort(): Promise<number> {
  47  |   return new Promise((ok, fail) => {
  48  |     const s = createServer();
  49  |     s.once('error', fail);
  50  |     s.listen(0, '127.0.0.1', () => {
  51  |       const { port } = s.address() as { port: number };
  52  |       s.close(() => ok(port));
  53  |     });
  54  |   });
  55  | }
  56  | 
  57  | async function waitFor(url: string, child: ChildProcess, what: string, log: string[] = []) {
  58  |   const until = Date.now() + 30_000;
  59  |   while (Date.now() < until) {
> 60  |     if (child.exitCode !== null) throw new Error(`${what} exited early (${child.exitCode}):\n${log.join('')}`);
      |                                        ^ Error: The server exited early (1):
  61  |     try {
  62  |       if ((await fetch(url)).ok) return;
  63  |     } catch {
  64  |       /* not up yet */
  65  |     }
  66  |     await new Promise((r) => setTimeout(r, 100));
  67  |   }
  68  |   throw new Error(`${what} did not start at ${url}:\n${log.join('')}`);
  69  | }
  70  | 
  71  | async function stopChild(child: ChildProcess) {
  72  |   if (child.exitCode !== null) return;
  73  |   const exited = new Promise((r) => child.once('exit', r));
  74  |   child.kill('SIGTERM');
  75  |   const killer = setTimeout(() => child.kill('SIGKILL'), 5000);
  76  |   await exited;
  77  |   clearTimeout(killer);
  78  | }
  79  | 
  80  | /** Seconds since midnight, cafe time, at `ms`. */
  81  | function cafeSecondsOfDay(ms: number): number {
  82  |   const parts = new Intl.DateTimeFormat('en-US', {
  83  |     timeZone: TIME_ZONE,
  84  |     hourCycle: 'h23',
  85  |     hour: 'numeric',
  86  |     minute: 'numeric',
  87  |     second: 'numeric',
  88  |   }).formatToParts(new Date(ms));
  89  |   const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  90  |   return get('hour') * 3600 + get('minute') * 60 + get('second');
  91  | }
  92  | 
  93  | /** One bare WebSocket to the server, for dev messages (build notes section 9.7). */
  94  | async function openSocket(url: string, role: 'customer' | 'barista') {
  95  |   const ws = new WebSocket(url);
  96  |   const waiting = new Map<string, (m: Json) => void>();
  97  |   let onSnapshot: (m: Json) => void = () => {};
  98  |   let onRefused: (e: Error) => void = () => {};
  99  |   const snapshotP = new Promise<Json>((ok, fail) => {
  100 |     onSnapshot = ok;
  101 |     onRefused = fail;
  102 |   });
  103 |   snapshotP.catch(() => {}); // reported where it is awaited
  104 |   ws.onclose = (ev) => onRefused(new Error(`The server closed the socket before a snapshot (code ${ev.code})`));
  105 |   ws.onmessage = (ev) => {
  106 |     const m = JSON.parse(String(ev.data)) as Json;
  107 |     if (m.type === 'snapshot') onSnapshot(m);
  108 |     else if (typeof m.requestId === 'string') waiting.get(m.requestId)?.(m);
  109 |   };
  110 |   await new Promise<void>((ok, fail) => {
  111 |     ws.onopen = () => ok();
  112 |     ws.onerror = () => fail(new Error(`Could not open ${url}`));
  113 |   });
  114 |   ws.send(JSON.stringify({ type: 'hello', protocol: 1, role, clientId: `qa-dev-${randomUUID()}` }));
  115 |   const snapshot = await snapshotP;
  116 |   return {
  117 |     snapshot,
  118 |     close: () => ws.close(1000),
  119 |     send: (msg: Json) =>
  120 |       new Promise<Json>((ok, fail) => {
  121 |         const requestId = randomUUID();
  122 |         const timer = setTimeout(() => fail(new Error(`No reply to ${String(msg.type)}`)), 10_000);
  123 |         waiting.set(requestId, (m) => {
  124 |           clearTimeout(timer);
  125 |           ok(m);
  126 |         });
  127 |         ws.send(JSON.stringify({ ...msg, requestId }));
  128 |       }),
  129 |   };
  130 | }
  131 | 
  132 | /** The apps built for one worker. */
  133 | export interface StackBuild {
  134 |   dir: string;
  135 |   serverPort: number;
  136 |   phoneUrl: string;
  137 |   tabletUrl: string;
  138 | }
  139 | 
  140 | export class Stack {
  141 |   /** Where the real server is, for this test. */
  142 |   readonly serverUrl: string;
  143 |   readonly wsUrl: string;
  144 |   readonly phoneUrl: string;
  145 |   readonly tabletUrl: string;
  146 |   /** The server clock when the test started (10:00 cafe time, ISO). */
  147 |   startedAt = '';
  148 |   /** Output of the server so far (for a failure report). */
  149 |   readonly log: string[] = [];
  150 |   private child: ChildProcess | undefined;
  151 |   private readonly dbDir: string;
  152 | 
  153 |   constructor(
  154 |     private readonly build: StackBuild,
  155 |     name: string,
  156 |   ) {
  157 |     this.serverUrl = `http://127.0.0.1:${build.serverPort}`;
  158 |     this.wsUrl = `ws://127.0.0.1:${build.serverPort}/ws`;
  159 |     this.phoneUrl = build.phoneUrl;
  160 |     this.tabletUrl = build.tabletUrl;
```