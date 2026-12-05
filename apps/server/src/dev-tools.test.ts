/**
 * Dev tools (the apps' ?dev panel): accepted only with DEV_TOOLS=1.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RunningServer } from './server.ts';
import { CLOSE_DEV_DROPPED, CLOSE_DEV_REFUSED } from './server.ts';
import {
  checkoutMsg,
  dev,
  MIN,
  placeOrder,
  startTestServer,
  tempDbPath,
  TestClient,
} from './test/harness.ts';

let running: RunningServer[] = [];
let clients: TestClient[] = [];
const track = (c: TestClient) => (clients.push(c), c);

afterEach(async () => {
  for (const c of clients) expect(c.invalid).toEqual([]);
  await Promise.all(clients.map((c) => c.close()));
  await Promise.all(running.map((s) => s.stop()));
  running = [];
  clients = [];
});

async function boot(devTools: boolean, databasePath = tempDbPath()) {
  const server = await startTestServer({ devTools, databasePath });
  running.push(server);
  return server;
}

describe('DEV_TOOLS off', () => {
  it('refuses every dev message with error not_allowed and changes nothing', async () => {
    const server = await boot(false);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    expect(phone.messages[0]).toMatchObject({ type: 'snapshot', devTools: false });
    for (const action of [
      { type: 'fail_next_payment' as const },
      { type: 'advance_clock' as const, ms: 60_000 },
      { type: 'reset_clock' as const },
      { type: 'drop_connections' as const, target: 'all' as const },
      { type: 'restore_connections' as const },
    ]) {
      const msg = dev(action);
      expect(await tablet.request(msg)).toMatchObject({
        type: 'error',
        code: 'not_allowed',
        requestId: msg.requestId,
      });
    }
    expect(server.clock.offsetMs()).toBe(0);
    expect(await phone.request(checkoutMsg())).toMatchObject({ outcome: { kind: 'created' } });
    expect(server.connections()).toBe(2);
  });

  it('ignores a dev clock offset stored by an earlier dev session', async () => {
    const databasePath = tempDbPath();
    const a = await boot(true, databasePath);
    const t = track(await TestClient.connect(a.url, 'barista'));
    await t.request(dev({ type: 'advance_clock', ms: 30 * MIN }));
    await t.close();
    await a.stop();
    const b = await boot(false, databasePath);
    expect(b.clock.offsetMs()).toBe(0);
  });
});

describe('DEV_TOOLS=1', () => {
  it('fail_next_payment declines exactly one payment', async () => {
    const server = await boot(true);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    track(await TestClient.connect(server.url, 'barista'));
    expect(await phone.request(dev({ type: 'fail_next_payment' }))).toMatchObject({ ok: true });
    expect(await phone.request(checkoutMsg())).toMatchObject({
      outcome: { kind: 'payment_failed' },
    });
    expect(await phone.request(checkoutMsg())).toMatchObject({ outcome: { kind: 'created' } });
  });

  it('advance_clock moves the server clock for everyone; reset_clock puts it back; repeats apply once', async () => {
    const server = await boot(true);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const heard = phone.next((m) => m.type === 'ordering_updated');
    const msg = dev({ type: 'advance_clock', ms: 30 * MIN });
    await tablet.request(msg);
    const u = await heard;
    if (u.type !== 'ordering_updated') throw new Error();
    expect(Date.parse(u.serverTime) - Date.parse('2026-12-05T10:30:00.000Z')).toBeLessThan(5000);
    await tablet.request(msg); // same requestId: not applied again
    expect(server.clock.offsetMs()).toBe(30 * MIN);
    await tablet.request(dev({ type: 'reset_clock' }));
    expect(server.clock.offsetMs()).toBe(0);
  });

  it('drop_connections drops the chosen sockets and can refuse reconnects for a while', async () => {
    const server = await boot(true);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    expect(
      await phone.request(
        dev({ type: 'drop_connections', target: 'baristas', refuseReconnectMs: 60_000 }),
      ),
    ).toMatchObject({ ok: true });
    expect(await tablet.closed).toMatchObject({ code: CLOSE_DEV_DROPPED });
    // Reconnect refused: the hello is answered with a close, no snapshot.
    const retry = track(await TestClient.open(server.url, 'barista'));
    retry.send({ type: 'hello', protocol: 1, role: 'barista', clientId: retry.clientId });
    expect(await retry.closed).toMatchObject({ code: CLOSE_DEV_REFUSED });
    expect(retry.snapshots).toBe(0);
    // The phone is unaffected; restore lets the tablet back.
    await vi.waitFor(() => expect(server.connections()).toBe(1));
    await phone.request(dev({ type: 'restore_connections' }));
    const back = track(await TestClient.connect(server.url, 'barista'));
    expect(back.snapshots).toBe(1);
  });

  it("'self' drops only the sender's client; 'all' with a refusal rejects new sockets", async () => {
    const server = await boot(true);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const { order } = await placeOrder(phone);
    void order;
    await phone.request(dev({ type: 'drop_connections', target: 'self' }));
    expect(await phone.closed).toMatchObject({ code: CLOSE_DEV_DROPPED });
    await vi.waitFor(() => expect(server.connections()).toBe(1));
    await tablet.request(
      dev({ type: 'drop_connections', target: 'all', refuseReconnectMs: 60_000 }),
    );
    await tablet.closed;
    await expect(TestClient.open(server.url, 'customer')).rejects.toThrow(/503/);
  });
});
