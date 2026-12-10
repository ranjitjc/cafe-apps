/**
 * The real order server for one test: `apps/server` run from source with a fresh temporary SQLite
 * file, DEV_TOOLS=1, the America/New_York time zone and no VAPID keys (push off). It always uses
 * the port the apps were built for (chosen free by global-setup). The root .env is never read:
 * the server is started with tsx directly, not with the package's `--env-file` scripts.
 */
import { type ChildProcess, spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');

export const env = {
  get dir() {
    return required('E2E_DIR');
  },
  get serverPort() {
    return Number(required('E2E_SERVER_PORT'));
  },
  get phoneUrl() {
    return required('E2E_PHONE_URL');
  },
  get tabletUrl() {
    return required('E2E_TABLET_URL');
  },
};

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set: run through "pnpm test:e2e" (global setup)`);
  return v;
}

export class TestServer {
  private constructor(
    private readonly child: ChildProcess,
    private readonly dbDir: string,
    readonly log: string[],
  ) {}

  get httpUrl() {
    return `http://127.0.0.1:${env.serverPort}`;
  }
  get wsUrl() {
    return `ws://127.0.0.1:${env.serverPort}/ws`;
  }

  /**
   * `options.env` adds settings for one run (the passcode specs set BARISTA_PASSCODE); the default
   * runs set none, and `BARISTA_PASSCODE` is cleared so a value in the shell can't leak into them.
   */
  static async start(
    name: string,
    options: { env?: Record<string, string> } = {},
  ): Promise<TestServer> {
    const dbDir = join(env.dir, `db-${name}`);
    mkdirSync(dbDir, { recursive: true });
    const log: string[] = [];
    const child = spawn(join(root, 'node_modules/.bin/tsx'), ['src/index.ts'], {
      cwd: join(root, 'apps/server'),
      env: {
        ...process.env,
        PORT: String(env.serverPort),
        HOST: '127.0.0.1',
        DATABASE_PATH: join(dbDir, 'orders.db'),
        DEV_TOOLS: '1',
        BARISTA_PASSCODE: '',
        TZ: 'America/New_York',
        CAFE_TIME_ZONE: 'America/New_York',
        VAPID_PUBLIC_KEY: '',
        VAPID_PRIVATE_KEY: '',
        VAPID_SUBJECT: '',
        ...options.env,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    for (const stream of [child.stdout, child.stderr]) {
      stream?.on('data', (d: Buffer) => log.push(String(d)));
    }
    const server = new TestServer(child, dbDir, log);
    const until = Date.now() + 20_000;
    while (Date.now() < until) {
      if (child.exitCode !== null) {
        throw new Error(`The server exited early (${child.exitCode}):\n${log.join('')}`);
      }
      try {
        if ((await fetch(`${server.httpUrl}/health`)).ok) return server;
      } catch {
        /* not up yet */
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    child.kill('SIGKILL');
    throw new Error(`The server did not start:\n${log.join('')}`);
  }

  /** `keepData`: leave the database folder, so a new server can start on the same data. */
  async stop(keepData = false): Promise<void> {
    if (this.child.exitCode === null) {
      const exited = new Promise((r) => this.child.once('exit', r));
      this.child.kill('SIGTERM');
      const killer = setTimeout(() => this.child.kill('SIGKILL'), 5000);
      await exited;
      clearTimeout(killer);
    }
    if (!keepData) rmSync(this.dbDir, { recursive: true, force: true });
  }

  /** Stop the process and start a new one on the same database with other settings. */
  async restart(options: { env?: Record<string, string> } = {}): Promise<TestServer> {
    await this.stop(true);
    return TestServer.start(basename(this.dbDir).replace(/^db-/, ''), options);
  }
}
