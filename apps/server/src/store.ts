/**
 * SQLite storage (node:sqlite, see docs/build/order-ahead.md §1). The only module that talks to
 * the database, so swapping the driver is a one-file change.
 *
 * Orders are stored as their full `Order` JSON plus indexed columns. Every write goes through
 * `transaction()`, and the service updates its in-memory copy only after the commit succeeds,
 * so memory and disk never disagree.
 */
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Menu, Order } from '@levelbrew/orders';

/** Each entry upgrades the schema by one version (PRAGMA user_version). Never edit a shipped one. */
const MIGRATIONS: string[] = [
  /* v1 */ `
  CREATE TABLE orders (
    id            TEXT PRIMARY KEY,
    business_day  TEXT NOT NULL,
    order_number  INTEGER NOT NULL,
    status        TEXT NOT NULL,
    version       INTEGER NOT NULL,
    body          TEXT NOT NULL,
    updated_at    TEXT NOT NULL,
    UNIQUE (business_day, order_number)
  );
  CREATE INDEX orders_status ON orders (status);

  -- Guest access token per order (phone U4, contract A12). Never inside the order body, never logged.
  CREATE TABLE order_access (
    order_id  TEXT PRIMARY KEY REFERENCES orders (id),
    token     TEXT NOT NULL
  );

  -- One row per checkout key (contract 5.7): the stored outcome is replayed for repeats.
  CREATE TABLE checkouts (
    checkout_key  TEXT PRIMARY KEY,
    outcome       TEXT NOT NULL,
    order_id      TEXT REFERENCES orders (id),
    created_at    TEXT NOT NULL
  );

  -- Reply cache by client and requestId: a repeated request gets the same reply.
  CREATE TABLE request_results (
    request_key  TEXT PRIMARY KEY,
    reply        TEXT NOT NULL,
    created_at   TEXT NOT NULL
  );
  CREATE INDEX request_results_created ON request_results (created_at);

  CREATE TABLE menu (
    id          INTEGER PRIMARY KEY CHECK (id = 1),
    body        TEXT NOT NULL,
    updated_at  TEXT NOT NULL
  );

  -- Web push subscriptions per order (C7).
  CREATE TABLE push_subscriptions (
    endpoint      TEXT NOT NULL,
    order_id      TEXT NOT NULL REFERENCES orders (id),
    subscription  TEXT NOT NULL,
    created_at    TEXT NOT NULL,
    PRIMARY KEY (endpoint, order_id)
  );

  -- Small settings, e.g. the dev clock offset.
  CREATE TABLE meta (
    key    TEXT PRIMARY KEY,
    value  TEXT NOT NULL
  );
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;

export interface PushSubscriptionJson {
  endpoint: string;
  expirationTime?: number | null;
  keys: { p256dh: string; auth: string };
}

export interface StoredOrder {
  order: Order;
  businessDay: string;
}

/** Most push subscriptions kept per order; a new one replaces the oldest. */
export const MAX_PUSH_SUBSCRIPTIONS_PER_ORDER = 5;

export class Store {
  readonly db: DatabaseSync;

  constructor(path: string) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec(
      'PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 2000;',
    );
    this.migrate();
  }

  private migrate(): void {
    const row = this.db.prepare('PRAGMA user_version').get() as { user_version: number };
    const current = row.user_version;
    if (current > MIGRATIONS.length)
      throw new Error(
        `Database schema v${current} is newer than this server (v${MIGRATIONS.length})`,
      );
    for (let v = current; v < MIGRATIONS.length; v++) {
      this.transaction(() => {
        this.db.exec(MIGRATIONS[v]!);
        this.db.exec(`PRAGMA user_version = ${v + 1}`);
      });
    }
  }

  /** Run `fn` in one transaction: all of it is saved, or none of it. */
  transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const out = fn();
      this.db.exec('COMMIT');
      return out;
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  close(): void {
    if (this.db.isOpen) this.db.close();
  }

  /* -------------------------------- orders -------------------------------- */

  loadOrders(): StoredOrder[] {
    const rows = this.db
      .prepare('SELECT body, business_day FROM orders ORDER BY business_day, order_number')
      .all() as { body: string; business_day: string }[];
    return rows.map((r) => ({ order: JSON.parse(r.body) as Order, businessDay: r.business_day }));
  }

  saveOrder(order: Order, businessDay: string, at: string): void {
    this.db
      .prepare(
        `INSERT INTO orders (id, business_day, order_number, status, version, body, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET status = excluded.status, version = excluded.version,
           body = excluded.body, updated_at = excluded.updated_at`,
      )
      .run(
        order.id,
        businessDay,
        order.orderNumber,
        order.status,
        order.version,
        JSON.stringify(order),
        at,
      );
  }

  /* -------------------------------- access -------------------------------- */

  saveAccess(orderId: string, token: string): void {
    this.db.prepare('INSERT INTO order_access (order_id, token) VALUES (?, ?)').run(orderId, token);
  }

  loadAccess(): Map<string, string> {
    const rows = this.db.prepare('SELECT order_id, token FROM order_access').all() as {
      order_id: string;
      token: string;
    }[];
    return new Map(rows.map((r) => [r.order_id, r.token]));
  }

  /* -------------------------------- checkouts ----------------------------- */

  getCheckout(key: string): { outcome: unknown; orderId: string | null } | null {
    const row = this.db
      .prepare('SELECT outcome, order_id FROM checkouts WHERE checkout_key = ?')
      .get(key) as { outcome: string; order_id: string | null } | undefined;
    return row ? { outcome: JSON.parse(row.outcome), orderId: row.order_id } : null;
  }

  saveCheckout(key: string, outcome: unknown, orderId: string | null, at: string): void {
    this.db
      .prepare(
        'INSERT INTO checkouts (checkout_key, outcome, order_id, created_at) VALUES (?, ?, ?, ?)',
      )
      .run(key, JSON.stringify(outcome), orderId, at);
  }

  /* -------------------------------- request cache ------------------------- */

  getReply(requestKey: string): unknown {
    const row = this.db
      .prepare('SELECT reply FROM request_results WHERE request_key = ?')
      .get(requestKey) as { reply: string } | undefined;
    return row ? JSON.parse(row.reply) : undefined;
  }

  saveReply(requestKey: string, reply: unknown, at: string): void {
    this.db
      .prepare(
        `INSERT INTO request_results (request_key, reply, created_at) VALUES (?, ?, ?)
         ON CONFLICT (request_key) DO NOTHING`,
      )
      .run(requestKey, JSON.stringify(reply), at);
  }

  pruneReplies(before: string): number {
    return Number(
      this.db.prepare('DELETE FROM request_results WHERE created_at < ?').run(before).changes,
    );
  }

  /* -------------------------------- menu ---------------------------------- */

  loadMenu(): Menu | null {
    const row = this.db.prepare('SELECT body FROM menu WHERE id = 1').get() as
      { body: string } | undefined;
    return row ? (JSON.parse(row.body) as Menu) : null;
  }

  saveMenu(menu: Menu, at: string): void {
    this.db
      .prepare(
        `INSERT INTO menu (id, body, updated_at) VALUES (1, ?, ?)
         ON CONFLICT (id) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at`,
      )
      .run(JSON.stringify(menu), at);
  }

  /* -------------------------------- push ---------------------------------- */

  /** Saves a subscription; an order keeps at most MAX_PUSH_SUBSCRIPTIONS_PER_ORDER (oldest replaced). */
  savePushSubscription(orderId: string, sub: PushSubscriptionJson, at: string): void {
    this.db
      .prepare(
        `INSERT INTO push_subscriptions (endpoint, order_id, subscription, created_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT (endpoint, order_id) DO UPDATE
           SET subscription = excluded.subscription, created_at = excluded.created_at`,
      )
      .run(sub.endpoint, orderId, JSON.stringify(sub), at);
    this.db
      .prepare(
        `DELETE FROM push_subscriptions WHERE order_id = ? AND rowid NOT IN (
           SELECT rowid FROM push_subscriptions WHERE order_id = ?
           ORDER BY created_at DESC, rowid DESC LIMIT ?)`,
      )
      .run(orderId, orderId, MAX_PUSH_SUBSCRIPTIONS_PER_ORDER);
  }

  pushSubscriptionsFor(orderId: string): PushSubscriptionJson[] {
    const rows = this.db
      .prepare('SELECT subscription FROM push_subscriptions WHERE order_id = ?')
      .all(orderId) as { subscription: string }[];
    return rows.map((r) => JSON.parse(r.subscription) as PushSubscriptionJson);
  }

  /** Removes the endpoint for every order (unsubscribe, or the push service said it's gone). */
  deletePushEndpoint(endpoint: string): number {
    return Number(
      this.db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').run(endpoint).changes,
    );
  }

  /* -------------------------------- meta ---------------------------------- */

  getMeta(key: string): string | null {
    const row = this.db.prepare('SELECT value FROM meta WHERE key = ?').get(key) as
      { value: string } | undefined;
    return row?.value ?? null;
  }

  setMeta(key: string, value: string): void {
    this.db
      .prepare(
        'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      )
      .run(key, value);
  }
}
