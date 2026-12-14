/**
 * Builds the phone and the tablet into a temporary folder (so the apps' own dist folders stay
 * untouched), with the sync URL of the server this run will use, and serves both on random free
 * ports. Ports and folders reach the tests through environment variables (workers start after this
 * runs).
 * The returned function stops everything and removes the temporary folder.
 */
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const viteBin = (app: string) => join(root, 'apps', app, 'node_modules/.bin/vite');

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

async function waitFor(url: string, child: ChildProcess, what: string): Promise<void> {
  const until = Date.now() + 30_000;
  while (Date.now() < until) {
    if (child.exitCode !== null) throw new Error(`${what} exited early (${child.exitCode})`);
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${what} did not start at ${url}`);
}

export default async function globalSetup(): Promise<() => Promise<void>> {
  const dir = mkdtempSync(join(tmpdir(), 'levelbrew-e2e-'));
  const [serverPort, phonePort, tabletPort] = [
    await freePort(),
    await freePort(),
    await freePort(),
  ];
  const syncUrl = `ws://127.0.0.1:${serverPort}/ws`;
  // Process variables win over the user's root .env, which is never read or changed here.
  const env = { ...process.env, VITE_SYNC_URL: syncUrl, CAFE_TIME_ZONE: 'America/New_York' };
  const children: ChildProcess[] = [];

  try {
    for (const app of ['phone', 'tablet'] as const) {
      execFileSync(
        viteBin(app),
        ['build', '--outDir', join(dir, app), '--emptyOutDir', '--logLevel', 'warn'],
        { cwd: join(root, 'apps', app), env, stdio: 'inherit' },
      );
    }
    for (const [app, port] of [
      ['phone', phonePort],
      ['tablet', tabletPort],
    ] as const) {
      const child = spawn(
        viteBin(app),
        [
          'preview',
          '--outDir',
          join(dir, app),
          '--host',
          '127.0.0.1',
          '--port',
          String(port),
          '--strictPort',
        ],
        { cwd: join(root, 'apps', app), env, stdio: 'ignore' },
      );
      children.push(child);
      await waitFor(`http://127.0.0.1:${port}/`, child, `${app} preview`);
    }
  } catch (e) {
    for (const c of children) c.kill('SIGTERM');
    rmSync(dir, { recursive: true, force: true });
    throw e;
  }

  Object.assign(process.env, {
    E2E_DIR: dir,
    E2E_SERVER_PORT: String(serverPort),
    E2E_PHONE_URL: `http://127.0.0.1:${phonePort}`,
    E2E_TABLET_URL: `http://127.0.0.1:${tabletPort}`,
  });

  return async () => {
    for (const c of children) c.kill('SIGTERM');
    await Promise.all(
      children.map((c) => new Promise((r) => (c.exitCode !== null ? r(0) : c.once('exit', r)))),
    );
    rmSync(dir, { recursive: true, force: true });
  };
}
