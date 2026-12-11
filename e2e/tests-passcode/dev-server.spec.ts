/**
 * The tablet served by the Vite DEV server, the way `pnpm dev` serves it. The other specs use the
 * production build (vite preview), which does not run React StrictMode's mount, clean up, mount
 * again; the dev page does, and that once left the tablet on "Getting ready…" for ever (bug: stuck
 * on Getting ready). Run with `pnpm test:e2e:passcode`.
 */
import { type ChildProcess, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { TestServer } from '../support/server.ts';

const tabletDir = resolve(import.meta.dirname, '../../apps/tablet');

function freePort(): Promise<number> {
  return new Promise((ok, fail) => {
    const s = createServer();
    s.once('error', fail);
    s.listen(0, '127.0.0.1', () => {
      const { port } = (s.address() as { port: number }) ?? { port: 0 };
      s.close(() => ok(port));
    });
  });
}

async function startDevTablet(wsUrl: string): Promise<{ url: string; stop: () => Promise<void> }> {
  const port = await freePort();
  const child: ChildProcess = spawn(
    join(tabletDir, 'node_modules/.bin/vite'),
    // --bypass-lock: Vite 8 refuses a second dev server per project, e.g. next to the developer's own `pnpm dev`.
    ['--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'],
    { cwd: tabletDir, env: { ...process.env, VITE_SYNC_URL: wsUrl }, stdio: 'ignore' },
  );
  const url = `http://127.0.0.1:${port}`;
  const until = Date.now() + 30_000;
  for (;;) {
    if (child.exitCode !== null) throw new Error('vite dev exited early');
    try {
      if ((await fetch(url)).ok) break;
    } catch {
      /* not up yet */
    }
    if (Date.now() > until) throw new Error('vite dev did not start');
    await new Promise((r) => setTimeout(r, 100));
  }
  return {
    url,
    stop: async () => {
      child.kill('SIGTERM');
      await new Promise((r) => (child.exitCode !== null ? r(0) : child.once('exit', r)));
    },
  };
}

for (const [name, env, expectStep] of [
  ['no passcode (a plain local .env)', {}, false],
  ['a passcode is set', { BARISTA_PASSCODE: '482915' }, true],
] as const) {
  test(`dev server (React StrictMode): ${name} leaves "Getting ready…" and shows the right first screen`, async ({
    browser,
  }, testInfo) => {
    const server = await TestServer.start(`dev${testInfo.workerIndex}-${testInfo.testId}`, { env });
    const dev = await startDevTablet(server.wsUrl);
    try {
      const page = await (
        await browser.newContext({ viewport: { width: 1194, height: 834 } })
      ).newPage();
      await page.goto(dev.url);
      if (expectStep) {
        await expect(
          page.getByRole('heading', { name: 'Barista passcode', level: 1 }),
        ).toBeVisible();
      } else {
        await expect(page.getByRole('button', { name: 'Show orders' })).toBeVisible();
      }
      await expect(page.getByText('Getting ready…')).toHaveCount(0);
      await page.context().close();
    } finally {
      await dev.stop();
      await server.stop();
    }
  });
}
