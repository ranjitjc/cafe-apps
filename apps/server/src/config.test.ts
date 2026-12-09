import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.ts';

describe('server shell', () => {
  it('loads defaults and env overrides; push is off without all three VAPID values', () => {
    const c = loadConfig({});
    expect(c.port).toBe(8787);
    expect(c.host).toBe('127.0.0.1');
    expect(c.vapid).toBeNull();
    expect(c.devTools).toBe(false);
    expect(c.databasePath).toMatch(/apps\/server\/data\/orders\.db$/);
    const d = loadConfig({
      PORT: '9000',
      HOST: '0.0.0.0',
      DEV_TOOLS: '1',
      VAPID_PUBLIC_KEY: 'pub',
      VAPID_PRIVATE_KEY: 'priv',
      VAPID_SUBJECT: 'mailto:dev@example.invalid',
      CAFE_OPENS: '08:00',
    });
    expect(d).toMatchObject({
      port: 9000,
      host: '0.0.0.0',
      devTools: true,
      vapid: { publicKey: 'pub' },
    });
    expect(d.orders.openingHours.open).toBe('08:00');
    expect(() => loadConfig({ PORT: 'abc' })).toThrow();
  });

  it('the chosen SQLite driver (node:sqlite) works on this Node version', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE t (id TEXT PRIMARY KEY, body TEXT NOT NULL)');
    db.prepare('INSERT INTO t (id, body) VALUES (?, ?)').run('a', '{}');
    expect(db.prepare('SELECT body FROM t WHERE id = ?').get('a')).toEqual({ body: '{}' });
    db.close();
  });
});
