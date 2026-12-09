**Agent role:** build  
**Task:** cleanup, e2e run history, flaky test  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

All three parts are done and committed on `claude/order-ahead-phase5`. Nothing is pushed, amended or rebased. One commit is mislabelled (see Commits), and the run history has one more folder than you asked for (see B).

**Results (Node 22.23.5)**
- `pnpm typecheck`, `pnpm build`, `pnpm tokens:check` pass, and `pnpm exec tsc -p e2e` passes.
- `pnpm test`: 1101 passed. That is orders 556, server 91, design-system 192, phone 159, tablet 103.
- Design-system is down from 193 to 192 because I removed the one test that covered the deleted `focusable` alias.
- `pnpm lint`: 0 errors and the 19 known react-refresh warnings, with Prettier clean.
- `pnpm test:e2e`: 19 passed in each of the 3 clean runs.

**A. Deletions (all three done, nothing else deleted)**
- A search of `apps/`, `packages/`, `e2e/`, `tests/` and docs found no use of any of them outside docs and the definitions. Nothing was blocked.
- Deleted `apps/tablet/src/components/SubPage.tsx` and `apps/tablet/src/app/format.ts`.
- Removed `Pence` from `packages/orders/src/types.ts`.
- Removed the `locale` and `hour12` options from `formatTime` in `packages/orders/src/time.ts`. The formatter is now fixed to `en-US` and 12-hour.
- Removed `locale` and `hour12` from `packages/design-system/src/provider.tsx`.
- Removed the Banner `live` and `focusable` props, so `bannerAnnounceMode` now only reads `announce`.
- `formatMoney`'s own `locale` option stays, because it wasn't on the approved list.
- The tablet's invalid-as-conflict workaround in `actions.ts` is untouched.
- Updated `docs/build/order-ahead.md` and `docs/build/order-ahead-tablet.md`.

**B. Versioned e2e history**
- New files: `e2e/run.ts` and `e2e/latest.ts`, with matching changes to `e2e/playwright.config.ts`, `package.json`, `.gitignore` and `.prettierignore`.
- `pnpm test:e2e` writes `e2e/runs/<YYYY-MM-DD>_<HHMM>_<sha>/`, adds `-2`, `-3` if the name is taken, and never reuses or overwrites a folder.
- Each folder has `summary.md`, `results.json`, `results.xml` and `report/index.html`.
- `summary.md` holds the counts, duration, commit, tree state, Node, Playwright and Chromium versions, and every test with its contract rows and result.
- The index `e2e/runs/README.md` is newest first and the script only prepends to it.
- `pnpm test:e2e:latest` prints the summary of the first index row.
- Failed tests keep traces, videos and screenshots in `artifacts/` and `report/data/`, which are gitignored.
- The committed report limit is 2 MB, excluding `data/`. A passing report is about 0.6 MB. If a report goes over, the script writes a `.gitignore` inside `report/` and says so in `summary.md`.
- A failed run is still recorded and the script exits non-zero.
- I checked the failure, partial-run and name-suffix paths against a throwaway failing spec, written to the scratchpad so it didn't touch `e2e/runs`. The second same-minute, same-commit run got the `-2` suffix naturally in the real runs too.
- Passing extra arguments such as `-g C4` marks the run "partial" in the index.
- The how-to is in `docs/build/order-ahead.md` §12.5 (naming, what's committed, reading the index, adding a run).
- There are 4 run folders, not 3, and all four are committed. The extra one, `2026-12-07_2330_9ee457c`, was a trial run I made while writing the script. Its tree was dirty and the index marks it `(dirty)`. I didn't delete it because you said to ask first.
- The 3 clean runs on commit `9de5ff3` are `2026-12-07_2332_9de5ff3`, `2026-12-07_2333_9de5ff3` and `2026-12-07_2333_9de5ff3-2`. Each passed 19 tests with 0 failed, 0 flaky and 0 skipped, in 35 to 37 s.
- **Newest run path for your PR evidence:** `e2e/runs/2026-12-07_2333_9de5ff3-2/`, with the index at `e2e/runs/README.md`.
- I did not create `docs/reviews/order-ahead-phase5/`.

**C. Flaky phone test: cause found and fixed**
- **Cause:** the phone test harness runs fake timers with `shouldAdvanceTime: true`, so the fake clock also follows real time. The harness also gave the sync client a reconnect jitter of 0, so every retry was due at once.
- "P0-6 server unreachable" asserts the server message right after the third failed reconnect. On a busy machine, real milliseconds passed between the last `drop()` and the assertion. The zero-delay retry fired and the banner changed to "Reconnecting…".
- I reproduced it by running 10 busy-loop processes alongside the suite. The debug output showed a new socket opening after the final drop, and the status was `reconnecting`.
- The same race hit `pay.test.tsx` "P5-10 / P5-11". That is why 2 tests failed in one early full run.
- **Fix:** the harness `setup()` takes a `random` option, and the default is unchanged at 0. P0-6 and P5-10/11 pass `() => 1`, so after three failures the next retry is 10 s away. They assert exactly what they did before. No retries, skips or weakened checks.
- The edits are in `apps/phone/src/test/harness.tsx` and the `menu.test.tsx` and `pay.test.tsx` screen tests. Nothing else under `apps/phone` changed.
- Phone suite run 10 times in a row under the same 10-process load: 10 of 10 passed with 159 tests each. Before the fix, about 1 run in 3 failed under that load.

**Commits (explicit pathspecs, no `git add -A`)**
- `76fb088`: the phone flake fix. It also contains the two file deletions: I had run `git rm` earlier, so they were already staged when I committed. The message doesn't mention them, and I didn't amend.
- `9ee457c`: removal of the deprecated names, with tests and docs.
- `9de5ff3`: the run-history tooling.
- `f7c321b`: docs, with the flake cause and test counts.
- `e6699d6`: the four run folders and the index.

**Questions**
1. Should I delete the trial run folder `e2e/runs/2026-12-07_2330_9ee457c` and its index row, so there are exactly 3 runs? My recommendation is to keep it, since it is a true record, but it is your call.
2. Should the `-g` filter in `package.json` and the new `E2E_RUNS_DIR` and `E2E_CONFIG` environment overrides in `e2e/run.ts` stay? I added the overrides only to try the script without touching the real history. They are harmless and I recommend keeping them.

Not tested: the over-2 MB report path. I read the code but never made a report that large.
