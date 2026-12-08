/**
 * Dev tools (`DEV_TOOLS=1`, build notes §9.7) over a bare WebSocket, for the moves the apps' own
 * ?dev panels can't make (setting the clock to a known time of day). Everything else in the tests
 * uses the apps' panels, as a person would. Node's built-in WebSocket; no dependency.
 */
import { randomUUID } from 'node:crypto';

const TIME_ZONE = 'America/New_York';

type Json = Record<string, unknown>;

/** Seconds since midnight, cafe time, at `ms`. */
export function cafeSecondsOfDay(ms: number): number {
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

async function openDev(
  url: string,
  role: 'customer' | 'barista',
): Promise<{
  send: (msg: Json) => Promise<Json>;
  snapshot: Json;
  close: () => void;
}> {
  const ws = new WebSocket(url);
  const waiting = new Map<string, (m: Json) => void>();
  let onSnapshot: (m: Json) => void = () => {};
  const snapshotP = new Promise<Json>((r) => (onSnapshot = r));
  ws.onmessage = (ev) => {
    const m = JSON.parse(String(ev.data)) as Json;
    if (m.type === 'snapshot') onSnapshot(m);
    else if (typeof m.requestId === 'string') waiting.get(m.requestId)?.(m);
  };
  await new Promise<void>((ok, fail) => {
    ws.onopen = () => ok();
    ws.onerror = () => fail(new Error(`Could not open ${url}`));
  });
  ws.send(
    JSON.stringify({ type: 'hello', protocol: 1, role, clientId: `e2e-dev-${randomUUID()}` }),
  );
  const snapshot = await snapshotP;
  return {
    snapshot,
    close: () => ws.close(1000),
    send: (msg) =>
      new Promise((ok, fail) => {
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

/**
 * Moves the server clock forward to the next `hh:mm` cafe time (default 10:00, in the middle of
 * opening hours 07:30 to 17:00), so every test starts at the same time of day whenever it runs.
 * A tablet-role socket stays connected meanwhile, so the 2-minute "no tablet" pause (S5) does not
 * fire on the clock jump; it is closed before the pages open and nothing is left behind.
 */
export async function setCafeClock(wsUrl: string, hhmm = '10:00'): Promise<string> {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  const tablet = await openDev(wsUrl, 'barista');
  try {
    const now = Date.parse(String(tablet.snapshot.serverTime));
    const target = h * 3600 + m * 60;
    const delta = ((target - cafeSecondsOfDay(now) + 86_400) % 86_400) * 1000;
    if (delta > 0) {
      const r = await tablet.send({ type: 'dev', action: { type: 'advance_clock', ms: delta } });
      if (r.type !== 'result' || r.ok !== true)
        throw new Error(`advance_clock failed: ${JSON.stringify(r)}`);
    }
    return new Date(now + delta).toISOString();
  } finally {
    tablet.close();
  }
}
