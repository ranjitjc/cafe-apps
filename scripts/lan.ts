/**
 * Pure helpers for `pnpm dev:lan` (scripts/dev-lan.ts). No I/O here, so they are easy to test.
 */

export interface NetInterface {
  address: string;
  family: string | number;
  internal: boolean;
}
export type NetInterfaces = Record<string, NetInterface[] | undefined>;

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function isIpv4(value: string): boolean {
  const m = IPV4.exec(value);
  return !!m && m.slice(1).every((part) => Number(part) <= 255);
}

function ipv4sOf(list: NetInterface[] | undefined): string[] {
  return (list ?? [])
    .filter((i) => (i.family === 'IPv4' || i.family === 4) && !i.internal)
    .map((i) => i.address)
    .filter((a) => isIpv4(a) && !a.startsWith('169.254.'));
}

/** Link-local (169.254.x.x) and internal addresses are skipped. `en0` first, then the rest by name. */
export function pickLanIp(interfaces: NetInterfaces, override?: string): string | null {
  const wanted = override?.trim();
  if (wanted) return isIpv4(wanted) ? wanted : null;
  const en0 = ipv4sOf(interfaces.en0)[0];
  if (en0) return en0;
  for (const name of Object.keys(interfaces).sort()) {
    const found = ipv4sOf(interfaces[name])[0];
    if (found) return found;
  }
  return null;
}

export function appOrigins(ip: string, phonePort: number, tabletPort: number): string[] {
  return [`http://${ip}:${phonePort}`, `http://${ip}:${tabletPort}`];
}

/** Existing entries first, then the new ones, without repeats. */
export function mergeOrigins(existing: string | undefined, added: string[]): string {
  const out: string[] = [];
  const all = [...(existing ?? '').split(','), ...added];
  for (const raw of all) {
    const entry = raw.trim();
    if (entry && !out.includes(entry)) out.push(entry);
  }
  return out.join(',');
}

/** Reads `KEY=value` lines of a .env file (comments and blank lines skipped, quotes removed). */
export function parseEnvFile(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m) continue;
    let value = m[2]!;
    const quoted = /^(["'])(.*)\1$/.exec(value);
    if (quoted) value = quoted[2]!;
    else value = value.replace(/\s+#.*$/, '');
    out[m[1]!] = value;
  }
  return out;
}

export const NO_PASSCODE_MESSAGE =
  'pnpm dev:lan needs BARISTA_PASSCODE. Set a passcode of 6 to 8 digits (8 recommended) in .env, ' +
  'or in this command, for example BARISTA_PASSCODE=<your digits> pnpm dev:lan. Nothing was started.';

export const NO_IP_MESSAGE =
  'pnpm dev:lan could not find this computer’s local network address. Connect to Wi-Fi, or ' +
  'give the address yourself, for example LAN_IP=192.168.1.20 pnpm dev:lan. Nothing was started.';

export const BAD_IP_MESSAGE =
  'LAN_IP must be an IPv4 address such as 192.168.1.20. Nothing was started.';

export interface BannerInput {
  ip: string;
  phonePort: number;
  tabletPort: number;
  serverPort: number;
  origins: string;
}

/** The text printed before anything starts. Never contains the passcode. */
export function buildBanner(b: BannerInput): string {
  return [
    '',
    'Kirk’s Cafe on your local network',
    '',
    `  Phone app:   http://${b.ip}:${b.phonePort}`,
    `  Tablet app:  http://${b.ip}:${b.tabletPort}`,
    `  Server:      http://${b.ip}:${b.serverPort}/health`,
    '',
    `  Allowed origins for this run: ${b.origins}`,
    '  The tablet asks for BARISTA_PASSCODE the first time.',
    '',
    '  Open the two app addresses on a phone or iPad on the same Wi-Fi.',
    '  This is plain HTTP: use it on a network you trust. Web push needs HTTPS.',
    '  If the address changes (new Wi-Fi), press Ctrl+C and run pnpm dev:lan again.',
    '  Press Ctrl+C to stop everything.',
    '',
  ].join('\n');
}
