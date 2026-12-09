**Agent role:** build  
**Task:** step 4 e2e and shared fixes  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

Step 4 is finished and committed on `claude/order-ahead-phase5`. Nothing is pushed. `pnpm test:e2e` passed 3 runs in a row, and typecheck, test, build, tokens:check and lint all pass (details below).

## Commits
- `c6b30e8` is the docs commit: "Docs: flows 07e, design system 0.6.4 to 0.6.6, preview notes". It has only the 4 design-system files that were modified. `docs/ux` and `docs/ui` had no uncommitted changes.
- `92649de` is code and notes: the shared fix, the 0.6.6 bump, `e2e/`, and `docs/build/order-ahead.md` §12.
- I also staged `apps/server/` and `packages/`, because the shared fix and the CSS-check fix live there.
- `.vitest/` is in `.gitignore`. No other untracked build or test output needed ignoring.
- No files were deleted, and no dependencies were added.

## 1. Shared bug (the cause was not the state machine)
- **Cause:** `markUnavailable` in `@kirks/orders` already returns `conflict {status}` for any order it is given that is not Received or Being made. `apps/server/src/service.ts` only passed it open orders, so a Canceled or Picked up order looked "unknown".
- **Fix:** the server now also passes the order named in `fromOrder`.
- **Tests:** one new test in `machine.test.ts` and one in `apps/server/src/sync.test.ts`. The server test fails without the fix (I checked by stashing it).
- **Tablet workaround:** left in place at `apps/tablet/src/actions/actions.ts`, plus its test in `screens.test.tsx`. It is never reached with the real server now, so it can be removed later. No tablet test broke.

## 2. Housekeeping
- The `@kirks/design-system` package version and `DESIGN_SYSTEM_VERSION` are 0.6.6. The version test and the build notes match.
- I fixed one failure that was already there at `7b37b94`. `tailwind.test.ts` ("no class used anywhere...") failed because the word "container" appears in app code (for example `apps/tablet/src/app/focus.ts`). Tailwind took it as its `container` utility, which carries a raw `1024px`. I added `container` to the `@source not inline(...)` list in `packages/design-system/src/styles/utilities.css`.

## 3. E2E test (`e2e/`)
The root scripts are `test:e2e` and `test:e2e:install`. There is an `e2e/tsconfig.json`, and `pnpm exec tsc -p e2e` passes.

**Harness**
- Global setup picks 3 free ports, builds both apps into a temporary folder (the apps' own `dist/` is untouched) with `VITE_SYNC_URL` set in the process environment, and serves them with `vite preview`.
- Each test starts its own server on the one port the apps were built for. The server runs from source through tsx, with a fresh SQLite file, `DEV_TOOLS=1` and `America/New_York`.
- Each test moves the server clock to 10:00 cafe time first, so it passes at any time of day. The clock move uses a bare WebSocket dev message.
- The phone is 390×844 and the tablet is 1194×834, in two contexts open together. The browser time zone is Europe/London on purpose.
- Processes and temp files are cleaned up; I confirmed none were left over. The `.env` is never read.
- Everything is found by role and accessible name, with no fixed sleeps. Playwright's `routeWebSocket` (built in) holds back the phone's `order_updated` messages for C4 and sends each `checkout` twice for the wire-level double send.

**19 tests**
- Happy path covers C1, B1, B3, S10 and B5.
- Undo covers B2 and B4. The ready-by line returns after Undo.
- Cancel covers C3, and C4 "too late" using the held updates.
- Swap, refund, refunding the last item (All items unavailable) and S1 are covered, including the blocked "Mark ready" wording (OC-36/48).
- Running late and Add 5 min (S2, B7), Pickup overdue (S3) and the closing sweep (S4) are covered.
- S5, S6 and S9 (pause, resume, closing) are covered.
- Offline for the phone and for the tablet, each with catch-up after reconnect.
- Duplicate request: a double tap, and a double send on the wire.
- Payment failure then retry.
- A copy check covering dollars, "cart", "Canceled" and 12-hour times.
- `docs/build/order-ahead.md` §12.3 has the full row-coverage table.

**Rows not covered, with reasons (in the notes)**
- B8 and B9: menu-screen paths only.
- C2a: refusals before payment.
- C7 and §5.9: push.
- S8: no visible effect for the customer.
- The other crossed-request cases (OC-15, 16, 20, 34, 48).
- Checkout outcomes other than a declined payment.
- The server's `sync.test.ts` and the app tests cover these rows.

**Stability:** `pnpm test:e2e` gave 19 passed in each of 3 runs in a row (36.3 s, 34.5 s, 36.3 s, no retries).

## Root checks
- **`pnpm typecheck`:** passes.
- **`pnpm test`:** 1102 passed in total. That is orders 556, server 91, design-system 193, phone 159 and tablet 103.
- **`pnpm build`:** passes.
- **`pnpm tokens:check`:** in sync.
- **`pnpm lint`:** ESLint has 0 errors and 19 warnings. All 19 are `react-refresh/only-export-components` in `apps/phone/src`, which I did not touch. Prettier is clean.

## Things to know
- **Phone flake:** the phone test "P0-6 server unreachable" (`menu.test.tsx`) failed once in one full `pnpm test` run. It then passed 5 times, alone and in full. It looks like a timing flake and is worth watching.
- **Time format:** the apps put U+202F before AM/PM (`TIME_SPACE`). Playwright's string matching normalises it, but regexes do not, so my regexes use `\s`.
- **Limits:**
  - Headless Chromium only, no real push and no real devices.
  - One worker, because each test restarts the server on the same port.
  - The tablet is the production build; the server is not the tsup bundle.
- **Left in place, as you asked:**
  - `apps/tablet/src/components/SubPage.tsx` and the empty `apps/tablet/src/app/format.ts`.
  - The deprecated aliases (`Pence`, `locale`/`hour12`, Banner `live`/`focusable`).
- **For QA:** one thing is worth checking by hand, since the e2e harness can't reach it. It's push on a real device (P6-N5 and the subscribe path).

No design gaps or open questions came up in this step. Everything is in `/Users/ranjit/dev/git/cafe-apps`, mainly `e2e/` and `docs/build/order-ahead.md` §12.
