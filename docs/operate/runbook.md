# Runbook: order-ahead

What to do when something goes wrong while the cafe is using the apps. The Operations agent keeps this file up to date; anything that changes how to run the server also goes in `docs/build/order-ahead/09.01-run-it.md`.

Today the server runs on one computer in the cafe (`pnpm dev`, or `pnpm dev:lan` for phones and tablets on the same Wi-Fi). There is no hosting yet, so there is no deploy, no rollback and no alerting. Each section below says what to check first.

## A tablet is lost or stolen, or the passcode leaked

1. Pick a new 6 to 8 digit passcode that isn't used anywhere else.
2. Put it in `BARISTA_PASSCODE` in `.env` and restart the server.
3. Every tablet is signed out at once (ADR 0005). Sign the cafe's own tablets in again with the new passcode.

Ordering pauses for customers after 2 minutes without a signed-in tablet, so sign one in straight away.

## The tablet keeps asking for the passcode, or says it is locked

- **Locked:** 5 wrong tries lock the whole cafe for 1 minute. Wait it out; a server restart also clears it.
- **Asks again after a restart:** the passcode in `.env` changed, so every old token stopped working. Enter the current one.

## The server won't start

Read the first `[server]` line that names a problem. The usual causes:

| Message names | Fix |
| --- | --- |
| `node:sqlite` cannot be found | Run `nvm use` (Node 22 from `.nvmrc`); Node 20 has no `node:sqlite`. |
| `BARISTA_PASSCODE` | Any `HOST` other than 127.0.0.1 needs a 6 to 8 digit passcode. |
| `ALLOWED_ORIGINS` or `PUSH_ALLOWED_HOST_SUFFIXES` | The value is badly formed. Use full origins like `http://192.168.1.20:5173`, and plain host suffixes. |
| Port already in use | Another copy is running. Stop it, or change `PORT` and the port in `VITE_SYNC_URL`. |

One `ExperimentalWarning` about SQLite at start is expected.

## The apps say they are offline, or a device shows a blank page on Wi-Fi

1. Check the server is running: open `http://<this computer>:8787/health`.
2. Look in the server log for `refused a WebSocket from origin …`. If it is there, add that page's full address to `ALLOWED_ORIGINS` and restart, or start with `pnpm dev:lan`, which adds this computer's address for you.
3. The computer's Wi-Fi address can change. Check it again (`ipconfig getifaddr en0` on a Mac).

## Customers don't get notifications

- The start-up log says `push: off` until `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` are set (`pnpm --filter @levelbrew/server vapid` prints them).
- On iPhone, push only works for the phone app added to the Home Screen.
- The in-app status always works without push.

## Back up and restore orders

- **Back up:** stop the server, then copy `apps/server/data/orders.db` and any `orders.db-wal` and `orders.db-shm` beside it (or the file `DATABASE_PATH` names). Copy all of them together.
- **Restore:** stop the server, put the copies back, start it.
- **Start empty:** stop the server and delete those files; the menu is seeded again on the next start.

Back up before any release that adds a migration (the Release agent lists them).

## A dependency has a security advisory

1. The weekly Dependency scan workflow fails, or `pnpm audit` lists it.
2. The Operations agent writes a report in `docs/operate/reports/` with the package, how serious it is and whether the apps use the affected part.
3. Build updates the package on a branch; the Code Reviewer and QA check it before you merge.

## An agent's guard hook blocks a step, or a review fails twice

This is about the agent team, not the apps. Who is told, how the agent is paused and how the rule is tightened before work resumes are in [When a guard or a review fails](../guides/checkpoints.md#when-a-guard-or-a-review-fails).

## Write down what happened

For anything that stopped customers ordering, the Operations agent writes `docs/operate/incidents/YYYY-MM-DD-<short-title>.md`: what happened, when, how long, the cause, the fix, and what would stop it happening again. New work that comes out of it goes to the Chief of Staff.
