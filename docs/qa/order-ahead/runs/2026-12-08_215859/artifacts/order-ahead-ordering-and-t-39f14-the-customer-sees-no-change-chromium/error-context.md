# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/ordering-and-tracking.spec.ts >> Ordering and tracking (app) >> C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change
- Location: order-ahead/ordering-and-tracking.spec.ts:171:3

# Error details

```
Error: phone preview exited early (1):

```

# Test source

```ts
  27  | //  - Every test gets a fresh server: a new database file, with the server clock moved to 10:00
  28  | //    cafe time (cafe hours are 07:30 to 17:00), so a check gives the same result at any time of day.
  29  | //  - Everything is stopped and every temporary file is removed afterwards. Other servers on the
  30  | //    machine (for example a Vite on port 5183) are never touched: all ports are free ports picked
  31  | //    at start, and only processes started here are stopped.
  32  | //  - The repo's .env is never read or changed: the server is started with tsx directly, and the
  33  | //    values it would take from .env are set here.
  34  | //
  35  | // The technique is the same as e2e/ (docs/build/order-ahead.md section 12), copied, not imported.
  36  | // Needs Node 22 or later for the server and the app builds (the server uses node:sqlite) and
  37  | // `pnpm install` at the repo root. The Playwright runner itself may run on an older Node: the stack
  38  | // finds a Node 22+ binary (see findNode22) and puts it first on PATH for every process it starts.
  39  | 
  40  | const root = join(__dirname, '..', '..', '..');
  41  | const TIME_ZONE = 'America/New_York';
  42  | 
  43  | export const PHONE_VIEWPORT = { width: 390, height: 844 } as const;
  44  | export const TABLET_VIEWPORT = { width: 1194, height: 834 } as const;
  45  | 
  46  | type Json = Record<string, unknown>;
  47  | 
  48  | const MIN_NODE_MAJOR = 22;
  49  | 
  50  | function nodeVersion(bin: string): string | undefined {
  51  |   try {
  52  |     return execFileSync(bin, ['-p', 'process.versions.node'], { encoding: 'utf8', timeout: 10_000 }).trim();
  53  |   } catch {
  54  |     return undefined;
  55  |   }
  56  | }
  57  | 
  58  | const major = (v: string) => Number(v.split('.')[0]);
  59  | 
  60  | function compareVersions(a: string, b: string): number {
  61  |   const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  62  |   for (let i = 0; i < 3; i++) if ((x![i] ?? 0) !== (y![i] ?? 0)) return (x![i] ?? 0) - (y![i] ?? 0);
  63  |   return 0;
  64  | }
  65  | 
  66  | /**
  67  |  * A Node binary of version 22 or later, for the server and the app builds. In order:
  68  |  * 1. the QA_NODE environment variable (a path to a node binary);
  69  |  * 2. the node running this process, if it is 22 or later;
  70  |  * 3. the highest v22+ under $NVM_DIR/versions/node/ (default ~/.nvm/versions/node/).
  71  |  * Each candidate's version is checked by running it. Otherwise this throws an error naming the fixes.
  72  |  */
  73  | export function findNode22(): { bin: string; version: string } {
  74  |   const tried: string[] = [];
  75  |   const check = (bin: string, from: string) => {
  76  |     const version = nodeVersion(bin);
  77  |     if (version && major(version) >= MIN_NODE_MAJOR) return { bin, version };
  78  |     tried.push(`${from}: ${bin} (${version ? `v${version}` : 'could not run'})`);
  79  |     return undefined;
  80  |   };
  81  |   const fromEnv = process.env.QA_NODE;
  82  |   if (fromEnv) {
  83  |     const found = check(fromEnv, 'QA_NODE');
  84  |     if (found) return found;
  85  |   }
  86  |   const own = check(process.execPath, 'current node');
  87  |   if (own) return own;
  88  |   const nvmRoot = join(process.env.NVM_DIR || join(homedir(), '.nvm'), 'versions', 'node');
  89  |   if (existsSync(nvmRoot)) {
  90  |     const versions = readdirSync(nvmRoot)
  91  |       .filter((d) => /^v\d+\.\d+\.\d+$/.test(d) && major(d.slice(1)) >= MIN_NODE_MAJOR)
  92  |       .sort((a, b) => compareVersions(b.slice(1), a.slice(1)));
  93  |     for (const v of versions) {
  94  |       const found = check(join(nvmRoot, v, 'bin', 'node'), 'nvm');
  95  |       if (found) return found;
  96  |     }
  97  |   }
  98  |   throw new Error(
  99  |     `The QA stack needs Node ${MIN_NODE_MAJOR} or later (the server uses node:sqlite). None was found` +
  100 |       `${tried.length ? ` (tried ${tried.join('; ')})` : ''}. Fix it one of three ways: ` +
  101 |       `set QA_NODE to the path of a Node ${MIN_NODE_MAJOR}+ binary; run the checks with Node ${MIN_NODE_MAJOR}+; ` +
  102 |       `or install Node ${MIN_NODE_MAJOR} with nvm (nvm install ${MIN_NODE_MAJOR}), which is looked up in $NVM_DIR/versions/node/.`,
  103 |   );
  104 | }
  105 | 
  106 | /** process.env with the Node 22+ binary's folder first on PATH, so tsx, vite and their children use it. */
  107 | function envWithNode22(): NodeJS.ProcessEnv {
  108 |   const { bin } = findNode22();
  109 |   const pathKey = Object.keys(process.env).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
  110 |   return { ...process.env, [pathKey]: `${dirname(bin)}${delimiter}${process.env[pathKey] ?? ''}` };
  111 | }
  112 | 
  113 | function freePort(): Promise<number> {
  114 |   return new Promise((ok, fail) => {
  115 |     const s = createServer();
  116 |     s.once('error', fail);
  117 |     s.listen(0, '127.0.0.1', () => {
  118 |       const { port } = s.address() as { port: number };
  119 |       s.close(() => ok(port));
  120 |     });
  121 |   });
  122 | }
  123 | 
  124 | async function waitFor(url: string, child: ChildProcess, what: string, log: string[] = []) {
  125 |   const until = Date.now() + 30_000;
  126 |   while (Date.now() < until) {
> 127 |     if (child.exitCode !== null) throw new Error(`${what} exited early (${child.exitCode}):\n${log.join('')}`);
      |                                        ^ Error: phone preview exited early (1):
  128 |     try {
  129 |       if ((await fetch(url)).ok) return;
  130 |     } catch {
  131 |       /* not up yet */
  132 |     }
  133 |     await new Promise((r) => setTimeout(r, 100));
  134 |   }
  135 |   throw new Error(`${what} did not start at ${url}:\n${log.join('')}`);
  136 | }
  137 | 
  138 | async function stopChild(child: ChildProcess) {
  139 |   if (child.exitCode !== null) return;
  140 |   const exited = new Promise((r) => child.once('exit', r));
  141 |   child.kill('SIGTERM');
  142 |   const killer = setTimeout(() => child.kill('SIGKILL'), 5000);
  143 |   await exited;
  144 |   clearTimeout(killer);
  145 | }
  146 | 
  147 | /** Seconds since midnight, cafe time, at `ms`. */
  148 | function cafeSecondsOfDay(ms: number): number {
  149 |   const parts = new Intl.DateTimeFormat('en-US', {
  150 |     timeZone: TIME_ZONE,
  151 |     hourCycle: 'h23',
  152 |     hour: 'numeric',
  153 |     minute: 'numeric',
  154 |     second: 'numeric',
  155 |   }).formatToParts(new Date(ms));
  156 |   const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  157 |   return get('hour') * 3600 + get('minute') * 60 + get('second');
  158 | }
  159 | 
  160 | 
  161 | // Node 20 has no global WebSocket (Node 22 has). When the runner is on an older Node, the socket
  162 | // runs in a small helper process on the Node 22+ binary and talks to this process in JSON lines.
  163 | const WS_BRIDGE = `
  164 | const ws = new WebSocket(process.argv[1]);
  165 | const out = (o) => process.stdout.write(JSON.stringify(o) + '\\n');
  166 | ws.onopen = () => out({ ev: 'open' });
  167 | ws.onerror = () => out({ ev: 'error' });
  168 | ws.onclose = (e) => { out({ ev: 'close', code: e.code }); setTimeout(() => process.exit(0), 20); };
  169 | ws.onmessage = (e) => out({ ev: 'message', data: String(e.data) });
  170 | let buf = '';
  171 | process.stdin.on('data', (d) => {
  172 |   buf += d;
  173 |   let i;
  174 |   while ((i = buf.indexOf('\\n')) >= 0) {
  175 |     const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
  176 |     if (m.send !== undefined) ws.send(m.send); else ws.close(m.close);
  177 |   }
  178 | });
  179 | process.stdin.on('end', () => ws.close(1000));
  180 | `;
  181 | 
  182 | class BridgedWebSocket {
  183 |   onopen: () => void = () => {};
  184 |   onerror: () => void = () => {};
  185 |   onclose: (ev: { code: number }) => void = () => {};
  186 |   onmessage: (ev: { data: string }) => void = () => {};
  187 |   private readonly child: ChildProcess;
  188 |   constructor(url: string) {
  189 |     this.child = spawn(findNode22().bin, ['-e', WS_BRIDGE, url], { stdio: ['pipe', 'pipe', 'ignore'] });
  190 |     let buf = '';
  191 |     this.child.stdout!.on('data', (d: Buffer) => {
  192 |       buf += String(d);
  193 |       let i: number;
  194 |       while ((i = buf.indexOf('\n')) >= 0) {
  195 |         const m = JSON.parse(buf.slice(0, i)) as { ev: string; code?: number; data?: string };
  196 |         buf = buf.slice(i + 1);
  197 |         if (m.ev === 'open') this.onopen();
  198 |         else if (m.ev === 'error') this.onerror();
  199 |         else if (m.ev === 'close') this.onclose({ code: m.code ?? 1006 });
  200 |         else if (m.ev === 'message') this.onmessage({ data: m.data ?? '' });
  201 |       }
  202 |     });
  203 |     this.child.on('exit', () => this.onclose({ code: 1006 }));
  204 |     this.child.stdin!.on('error', () => {});
  205 |   }
  206 |   send(data: string) {
  207 |     this.child.stdin!.write(JSON.stringify({ send: data }) + '\n');
  208 |   }
  209 |   close(code = 1000) {
  210 |     this.child.stdin!.write(JSON.stringify({ close: code }) + '\n');
  211 |   }
  212 | }
  213 | 
  214 | /** One bare WebSocket to the server, for dev messages (build notes section 9.7). */
  215 | async function openSocket(url: string, role: 'customer' | 'barista') {
  216 |   const ws = typeof WebSocket === 'function' ? new WebSocket(url) : new BridgedWebSocket(url);
  217 |   const waiting = new Map<string, (m: Json) => void>();
  218 |   let onSnapshot: (m: Json) => void = () => {};
  219 |   let onRefused: (e: Error) => void = () => {};
  220 |   const snapshotP = new Promise<Json>((ok, fail) => {
  221 |     onSnapshot = ok;
  222 |     onRefused = fail;
  223 |   });
  224 |   snapshotP.catch(() => {}); // reported where it is awaited
  225 |   ws.onclose = (ev) => onRefused(new Error(`The server closed the socket before a snapshot (code ${ev.code})`));
  226 |   ws.onmessage = (ev) => {
  227 |     const m = JSON.parse(String(ev.data)) as Json;
```