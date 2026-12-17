# 0003. Store orders in SQLite through `node:sqlite`

- Status: Accepted (recorded after the fact, 2026-12-17)
- Date: built in Phase 5, step 2
- Sources: `docs/build/order-ahead/09.05-storage-sqlite-src-store-ts.md`

## Context

Orders must survive a server restart. The server is one process on one machine for now.

## Decision

- One SQLite file, opened with Node's built-in `node:sqlite`, in WAL mode.
- Schema changes are a list of migrations, tracked with `user_version`, applied at start.
- Each order change is written in one transaction.

## Options considered

- **`better-sqlite3`:** mature, but a native module to build on every machine and in CI. Rejected.
- **Postgres:** right for many servers, too much to run for one shop. Revisit when hosting is decided.
- **JSON file:** no transactions. Rejected.

## Consequences

- No native build step.
- `node:sqlite` is marked experimental in Node 22, so a Node upgrade needs a check of the store tests.
- One server process only; scaling out needs a new ADR.
- Backups are a copy of the database file (see `docs/operate/runbook.md`).

## Security and privacy

The database holds orders and push subscriptions. It stays on the server machine, out of git.
