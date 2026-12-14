/**
 * `pnpm dev:lan`: starts the server and both apps so a phone or iPad on the same Wi-Fi can open
 * them. Finds this computer's local address, runs the server on 0.0.0.0 with the two app addresses
 * allowed for this run, and serves both apps with `vite --host`. It never edits .env and never
 * prints the passcode. Flags: --dry-run (print the plan, start nothing), --phone-port N,
 * --tablet-port N, --server-port N (for trying it while the normal ports are busy), --bypass-lock (tests only: lets a
 * second Vite dev server start for this project).
 * Environment: LAN_IP overrides the detected address.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import {
  BAD_IP_MESSAGE,
  NO_IP_MESSAGE,
  NO_PASSCODE_MESSAGE,
  appOrigins,
  buildBanner,
  mergeOrigins,
  parseEnvFile,
  pickLanIp,
} from './lan.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

function flag(name: string, fallback: number): number {
  const i = args.indexOf(name);
  if (i === -1) return fallback;
  const n = Number(args[i + 1]);
  if (!Number.isInteger(n) || n < 1 || n > 65535) fail(`${name} needs a port number.`);
  return n;
}
function fail(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

const envPath = `${root}.env`;
const fileEnv = existsSync(envPath) ? parseEnvFile(readFileSync(envPath, 'utf8')) : {};
// Same rule as the server: a value already in the environment wins over .env.
const setting = (key: string): string | undefined => process.env[key] ?? fileEnv[key];

if (!setting('BARISTA_PASSCODE')?.trim()) fail(NO_PASSCODE_MESSAGE);

const override = process.env.LAN_IP?.trim();
const ip = pickLanIp(networkInterfaces() as never, override);
if (!ip) fail(override ? BAD_IP_MESSAGE : NO_IP_MESSAGE);

const phonePort = flag('--phone-port', 5173);
const tabletPort = flag('--tablet-port', 5174);
const serverPort = flag('--server-port', Number(setting('PORT') || 8787));
const origins = mergeOrigins(setting('ALLOWED_ORIGINS'), appOrigins(ip, phonePort, tabletPort));

const serverEnv: Record<string, string> = {
  HOST: '0.0.0.0',
  PORT: String(serverPort),
  ALLOWED_ORIGINS: origins,
};
// The apps rewrite a localhost sync address to the page's own host, so only the port matters.
const appEnv: Record<string, string> =
  serverPort === 8787 ? {} : { VITE_SYNC_URL: `ws://localhost:${serverPort}/ws` };

const lock = args.includes('--bypass-lock') ? ['--bypass-lock'] : [];
const jobs = [
  { name: 'server', cmd: ['--filter', '@levelbrew/server', 'dev'], env: serverEnv },
  {
    name: 'phone',
    cmd: ['--filter', '@levelbrew/phone', 'dev:lan', '--port', String(phonePort), ...lock],
    env: appEnv,
  },
  {
    name: 'tablet',
    cmd: ['--filter', '@levelbrew/tablet', 'dev:lan', '--port', String(tabletPort), ...lock],
    env: appEnv,
  },
];

console.log(buildBanner({ ip, phonePort, tabletPort, serverPort, origins }));

if (dryRun) {
  console.log('Dry run: nothing was started. This is what would run:\n');
  for (const j of jobs) {
    const envText = Object.entries(j.env)
      .map(([k, v]) => `${k}=${v}`)
      .join(' ');
    console.log(`  ${j.name.padEnd(7)}${envText ? `${envText} ` : ''}pnpm ${j.cmd.join(' ')}`);
  }
  console.log('\n  .env is not changed. BARISTA_PASSCODE is set (its value is not shown).\n');
  process.exit(0);
}

const children: ChildProcess[] = [];
let stopping = false;

function stopAll(code: number): void {
  if (stopping) return;
  stopping = true;
  for (const c of children) {
    // Each job runs in its own process group, so one signal reaches pnpm and what it started.
    if (c.pid) {
      try {
        process.kill(-c.pid, 'SIGTERM');
      } catch {
        /* already gone */
      }
    }
  }
  setTimeout(() => process.exit(code), 2500).unref();
}

for (const j of jobs) {
  const child = spawn('pnpm', j.cmd, {
    cwd: root,
    env: { ...process.env, ...j.env },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  children.push(child);
  const prefix = `[${j.name}] `;
  for (const stream of [child.stdout, child.stderr]) {
    let pending = '';
    stream.on('data', (chunk: Buffer) => {
      const lines = (pending + chunk.toString()).split('\n');
      pending = lines.pop() ?? '';
      for (const line of lines) console.log(prefix + line);
    });
  }
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`\n${prefix}stopped (exit ${code ?? 'signal'}). Stopping the rest.\n`);
      stopAll(code || 1);
    } else if (children.every((c) => c.exitCode !== null || c.signalCode !== null)) {
      process.exit(0);
    }
  });
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
