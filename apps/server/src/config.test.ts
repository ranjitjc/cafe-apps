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
      BARISTA_PASSCODE: '482915', // a network address needs a passcode (see the passcode tests)
      DEV_TOOLS: '1',
      VAPID_PUBLIC_KEY: 'pub',
      VAPID_PRIVATE_KEY: 'priv',
      VAPID_SUBJECT: 'mailto:dev@example.invalid',
      CAFE_OPENS: '08:00',
    });
    expect(d).toMatchObject({
      port: 9000,
      host: '0.0.0.0',
      baristaPasscode: '482915',
      devTools: true,
      vapid: { publicKey: 'pub' },
    });
    expect(d.orders.openingHours.open).toBe('08:00');
    expect(() => loadConfig({ PORT: 'abc' })).toThrow();
  });

  it('fails at start-up with a clear message for bad settings', () => {
    expect(() => loadConfig({ CAFE_TIME_ZONE: 'Mars/Olympus' })).toThrow(
      /CAFE_TIME_ZONE.*Mars\/Olympus/,
    );
    expect(() => loadConfig({ CAFE_OPENS: '7:30' })).toThrow(/CAFE_OPENS must be HH:MM/);
    expect(() => loadConfig({ CAFE_OPENS: '24:00' })).toThrow(/CAFE_OPENS/);
    expect(() => loadConfig({ CAFE_CLOSES: '5pm' })).toThrow(/CAFE_CLOSES must be HH:MM/);
    expect(() => loadConfig({ CAFE_CLOSES: '07:30' })).toThrow(/must be after CAFE_OPENS/);
    expect(() => loadConfig({ CAFE_OPENS: '18:00' })).toThrow(/must be after CAFE_OPENS/);
    expect(() => loadConfig({ PORT: '0' })).toThrow(/PORT/);
    expect(() => loadConfig({ PORT: '70000' })).toThrow(/PORT/);
    expect(() => loadConfig({ PORT: '80.5' })).toThrow(/PORT/);
    expect(
      loadConfig({ CAFE_TIME_ZONE: 'Europe/London', CAFE_OPENS: '06:00' }).orders.timeZone,
    ).toBe('Europe/London');
  });

  it('PUSH_ALLOWED_HOST_SUFFIXES: empty by default, host-name suffixes only, checked at start-up', () => {
    expect(loadConfig({}).pushAllowedHostSuffixes).toEqual([]);
    expect(
      loadConfig({ PUSH_ALLOWED_HOST_SUFFIXES: 'push.example.com, other.example.org' })
        .pushAllowedHostSuffixes,
    ).toEqual(['push.example.com', 'other.example.org']);
    for (const bad of ['*.example.com', 'https://push.example.com', '10.0.0.1', 'localhost'])
      expect(() => loadConfig({ PUSH_ALLOWED_HOST_SUFFIXES: bad }), bad).toThrow(
        /PUSH_ALLOWED_HOST_SUFFIXES/,
      );
  });

  it('ALLOWED_ORIGINS: empty by default, full origins only, no wildcards', () => {
    expect(loadConfig({}).allowedOrigins).toEqual([]);
    expect(
      loadConfig({ ALLOWED_ORIGINS: 'http://192.168.1.20:5173, https://cafe.example' })
        .allowedOrigins,
    ).toEqual(['http://192.168.1.20:5173', 'https://cafe.example']);
    for (const bad of [
      '*',
      'http://*.example.com',
      '192.168.1.20:5173',
      'http://192.168.1.20:5173/',
      'http://192.168.1.20:5173/app',
      'ftp://host',
      'not a url',
      'http://a.example,,http://b.example',
    ])
      expect(() => loadConfig({ ALLOWED_ORIGINS: bad }), bad).toThrow(/ALLOWED_ORIGINS/);
  });

  it('the chosen SQLite driver (node:sqlite) works on this Node version', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE t (id TEXT PRIMARY KEY, body TEXT NOT NULL)');
    db.prepare('INSERT INTO t (id, body) VALUES (?, ?)').run('a', '{}');
    expect(db.prepare('SELECT body FROM t WHERE id = ?').get('a')).toEqual({ body: '{}' });
    db.close();
  });
});
