**Agent role:** build  
**Task:** time zone to New York  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

The cafe time zone is now `America/New_York` in `.env.example`, in the code default and in the build notes. It's committed as `5cc402d` on `claude/order-ahead-phase5` and not pushed. The orders and server tests and typecheck pass. This change makes one test in the tablet app fail. That test is in `apps/tablet`, which I was told not to touch, so I left it alone.

**Tablet test that now fails (needs routing to the tablet Build agent)**
In `apps/tablet/src/unit.test.ts`, the test "config > falls back to the server default for a time zone that is not an IANA name" fails with: expected 'America/New_York' to be 'Europe/London'. Lines 218 and 220 hard-code `'Europe/London'` as the fallback for an invalid or missing zone. The code is right; the test still expects the old default. The fix is to change those two lines to `'America/New_York'`, or better, to `defaultConfig.timeZone`. I ran only that file: 14 passed, 1 failed. The phone app has no test that hard-codes London; I searched `apps/phone/src` but didn't run its tests.

**What changed (3 files)**
- `/Users/ranjit/dev/git/cafe-apps/.env.example`: changed your local line `CAFE_TIME_ZONE=United States/New_York` to `CAFE_TIME_ZONE=America/New_York`. You had no other uncommitted lines in this file, so the commit contains only this line.
- `/Users/ranjit/dev/git/cafe-apps/packages/orders/src/config.ts`: the default zone in `defaultConfig` is now `'America/New_York'`. This is the only place in the code that set the default. The server and both apps fall back to it.
- `/Users/ranjit/dev/git/cafe-apps/docs/build/order-ahead.md`:
  - The open-items row 9 now says the zone was confirmed on 2026-12-07; hours and currency are still placeholders.
  - The environment variable table default is now `America/New_York`.
  - The open item about the invalid `.env.example` value is marked resolved.
- `README.md` doesn't mention the time zone, so I didn't change it.

**Your `.env`**
It exists and I didn't edit it. It already has `CAFE_TIME_ZONE=America/New_York`.

**Tests left as they were**
Some tests set their own zone, so the new default doesn't affect them:
- `checkout.test.ts` and `time.test.ts` in `packages/orders/src/` use `'Europe/London'` as fixtures.
- The orders test fixtures and the server test harness use `'UTC'`.

**Results (Node 22.23.5)**
- `pnpm --filter @kirks/orders test`: 7 files, 507 tests, all passed.
- `pnpm --filter @kirks/server test`: 8 files, 86 tests, all passed. The only warning is the expected "SQLite is experimental" one.
- `pnpm --filter @kirks/orders --filter @kirks/server typecheck`: passed with no errors.

The orders run includes another agent's uncommitted changes to `strings.ts` and its test, which I didn't commit.

**Where currency and opening hours are set (not changed)**
- **Currency:** `packages/orders/src/money.ts`, in `formatMoney`, uses `'GBP'` and the locale `'en-GB'` when none is given. The design-system provider (`packages/design-system/src/provider.tsx`) has an optional `currency` setting that passes through to it. There is no environment variable for currency.
- **Opening hours:**
  - The code default is `openingHours: { open: '07:30', close: '17:00' }` in `packages/orders/src/config.ts`.
  - The server reads `CAFE_OPENS` and `CAFE_CLOSES` in `apps/server/src/config.ts`, falling back to that default. `.env.example` sets them to `07:30` and `17:00`.
  - The orders test fixtures and the server test harness each set the same hours for their tests.

You may want to look at currency and hours next. With a New York cafe, `GBP` and the `en-GB` locale are probably wrong, and the hours are still placeholders. I didn't change them, as you asked.

**Questions:** none. The order contract and UX docs only say "the cafe's local time" and don't name a zone, so nothing there conflicts with this change.
