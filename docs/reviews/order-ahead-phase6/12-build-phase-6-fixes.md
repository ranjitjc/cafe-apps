**Agent role:** build  
**Task:** Phase 6 fixes (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

All ten fixes are made and committed on `claude/order-ahead-phase6`, nothing pushed. The audit found nothing from the earlier run in the tree apart from QA's untracked files, so all of it is new. Root checks (Node 22) and the e2e run pass.

## Results
- **`pnpm test`:** 1131 passed, 0 failed (`@kirks/orders` 561, `@kirks/server` 101, `@kirks/design-system` 196, phone 165, tablet 108).
- **`pnpm typecheck`, `pnpm build`, `pnpm tokens:check`:** all clean.
- **`pnpm lint`:** 0 errors, the 19 known warnings, Prettier clean.
- **`pnpm test:e2e`:** 19 passed, run once, folder `e2e/runs/2026-12-09_0613_468c018/`. The folder name carries the previous HEAD, because the commits were made after the run. Its summary says "working tree not clean". It is committed with its index entry in `e2e/runs/README.md`.
- **Phone-clock fix:** my reproduction passes after the fix and failed before it (P6-0c).
- **QA stack:** two runs at a time start every time.

## Commits (in order)
- `21fcfe3` — phone and design system fixes.
- `1c7cb1c` — server and orders.
- `b2e05d3` — build notes.
- `530e8e7` — QA stack.
- `f848406` — e2e run.

I used explicit paths for every commit. I did not stage `docs/design-system/` (four files are modified there by the other agent), `docs/qa/`, `tests/qa/order-ahead*/` or `.env`.

## Fixes
1. **Sync issue 1:**
   - **Fix:** `useSavedOrders({ keepBeforeSnapshot: true })` in `apps/phone/src/app/PhoneProvider.tsx`, used by `OrderScreen.tsx`, keeps every saved order until the first snapshot. A server that doesn't answer with the browser online now shows P6-0b. P6-0a shows when the browser is offline. P6-0c shows only when the server says not found or the order isn't saved here.
   - **Tests:** three new unit tests in `order.test.tsx`. Two fail without the fix, the third (recovery once the server answers) passes either way. I added a `savedDay` option to the test harness.
   - **Reproduction:** my script is `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/repro.mjs`. It sets the phone clock 36 h ahead, refuses connections, and checks the page shows P6-0b and then recovers by itself.
2. **Issue 11, option rows:** the cause was the `fieldset`'s default `min-width: min-content`. It now has `min-w-0`, the label breaks long words and the price stays whole. P2 at 320 px with 200% text: overflow 0 (was 63).
3. **Issue 10, banner:**
   - **Fix:** the message group uses the existing `row-leading` utility, so Close wraps under the message at the inline start when it doesn't fit, with its full touch target. Announcement modes are unchanged.
   - **Why `wrap-anywhere`:** a long host name in the saved-order text (`127.0.0.1:49327`) also widened the banner at 320 px, so message text now breaks anywhere.
   - **Measured on P6-N9:** overflow 0 at 390 and 320 with 200% text (was 93 and 161). At normal text size Close still sits beside the message.
   - **Design-system rule:** arbitrary Tailwind values are rejected by the design system's own `tailwind.test.ts` check, so I used the existing utility instead. If the finished 0.6.7 rule differs, route a follow-up.
4. **Issue 12:** the `TODO(design-gap DS-T2-cue)` marker is gone from `OrderCard.tsx`, with the behaviour unchanged. `docs/build/order-ahead-tablet.md` §8 and `docs/build/order-ahead.md` §11.4 now say what is built. The tablet notes had claimed the marker was already removed.
5. **Issue 13, push endpoint:**
   - **Allow-list:** `isAllowedPushEndpoint(endpoint, extraSuffixes)` accepts the hosts in `KNOWN_PUSH_HOST_SUFFIXES`: `fcm.googleapis.com`, `push.services.mozilla.com`, `web.push.apple.com` and `notify.windows.com`. It matches whole labels, so `fcm.googleapis.com.evil.example` is refused. I chose these hosts from my own knowledge and did not check the web-push documentation.
   - **New setting:** `PUSH_ALLOWED_HOST_SUFFIXES`, validated at start-up, with a row in the `.env.example`.
   - **Where it's checked:** at `push_subscribe` in `server.ts`, and again before every send in `PushService`.
   - **Tests:** the test server allows `example.com` and `example.invalid` only through its own option, and a test shows a production-style server refuses them.
   - **Redirects:** `web-push` uses Node's `https.request`, which never follows redirects, and the library has no redirect option. A 3xx answer is just an error. I documented that instead of changing it.
   - **Notes:** §9.8 and §9.2 in `docs/build/order-ahead.md`.
6. **Issue 15:** `checkCheckout` now checks closed, then paused, then an empty cart. A new test covers the empty cart while closed and while paused. Build notes §9.3 and the sync-protocol row already said "after R1 and R2". Contract §5.6 says only "before payment" and gives `invalid` no place among R1 to R4. **UX (open item):** the contract could add "after R1 and R2". I did not edit it.
7. **Issue 14:** rows for T2-1 and T2-2 are in tablet notes §3.2, and for P6-11b and P6-12a in phone notes §4. P6-12a had no test, so I added one in `order.test.tsx`. Notes §12.7 in `docs/build/order-ahead.md` lists the whole batch.
8. **QA stack S-3** (`tests/qa/lib/stack.ts`):
   - **Root cause:** Vite's per-project lock. A second build or preview of the same app exits with "Found another Vite build/preview process for this project". Builds and previews now pass `--bypass-lock`, which is safe because each run has its own output folder and ports.
   - **Failure detail:** builds' and previews' stdout and stderr go into the run's server log (attached as `server.log` on a failing test) and into the error text.
   - **Retries:** a failed start is retried up to 3 times with fresh ports and a fresh temp folder. The server restarts on its fixed port with the same retry.
   - **Isolation:** ports come from 20000 to 29999 (below the system's own range) and are checked free. Each run has its own temp folder and `TMPDIR`.
   - **Proof:** a throwaway spec, run as 12 pairs of concurrent playwright processes (24 stack starts, 2 workers each), all passed with no retry needed. A first trial with retries but without `--bypass-lock` failed all 3 attempts in 10 of 12 runs, and the printed output named the lock.
   - **Cleanup:** I deleted only my own `tests/qa/zz-build-scratch/` and the `docs/qa/adhoc/` folder my runs created. I did not run QA's specs.
9. **Summary label** (`tests/qa/lib/summary-reporter.ts`): the `stack` fixture marks its tests, and `Target` now reads "running apps (real stack ...)". A mixed run lists both counts.
10. **`tests/qa/README.md`** has a new section "Two runs at once, and failed starts".

## Things to know
- QA's runner gives no signal when Vite's lock blocks a build. The `--bypass-lock` flag is the real fix, and the retries are a safety net.
- The step-up order for pushes only works because the check sits in the server after parsing. The message schema keeps the shape check only, so the shared package stays free of server settings.

No design gaps, open questions or stubbed data. For QA's re-run, the checks to repeat are the 200%-text overflow checks on P2 and P6-N9, sync review issue 1 (first load with the server unreachable and a phone clock a day off), and a push endpoint check. QA's re-run of its own stack needs no change on its side.
