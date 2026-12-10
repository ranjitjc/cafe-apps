# Order-ahead Phase 6: specialist reports

**Date:** 2026-12-08 to 2026-12-09
**Branch:** `claude/order-ahead-phase6` (on top of Phase 5, which is merged)

## Summary

Phase 6 is QA Checkpoint 6 of Kirk's Cafe order-ahead, plus the fixes it led to.

- **Two QA reviews.** The user chose to run QA as two reviews: the code review first, then the cross-device sync check (phone and tablet on the real server).
- **QA's own Playwright checks.** QA wrote and kept three suites against the running apps in `tests/qa/` (phone, tablet and cross-device) and saved every run under `docs/qa/`. QA also built a stack helper that starts the server and both apps on Node 22.
- **Fixes.** Build fixed the code issues (server security, config, the dev panel, the offline banner, the first-load states, wrapping at large text). Design Systems and UX fixed and clarified their docs (design system 0.6.7 to 0.6.12, contract Phase 6 clarification, phone flow 2026-12-09a). UI drew the new cart loading state frames.
- **Verdict.** QA's closeout verdict is **pass with fixes, 0 blocker, 0 major, 2 minor** (both documentation, since fixed).

Final versions: design system docs 0.6.12 (the package reports 0.6.10, see the minor notes), phone flow 2026-12-09a, contract revision 5 with the Phase 6 clarification.

## Reports

| # | agentId | Role | Task | Status | Report |
|---|---|---|---|---|---|
| 01 | a15042077cef6887d | build | README: how to run e2e and QA (carried over from the Phase 5 close-out) | Final report saved | [01-build-readme-how-to-run-e2e-and-qa.md](01-build-readme-how-to-run-e2e-and-qa.md) |
| 02 | a481a8b54dfa899f0 | other | push README commit (carried over) | Final report saved | [02-other-push-readme-commit.md](02-other-push-readme-commit.md) |
| 03 | a8aee8853936dea0f | other | README PR (#14) (carried over) | Final report saved | [03-other-readme-pr.md](03-other-readme-pr.md) |
| 04 | acbb0c5e96ddabbf1 | build | Phase 6 setup: branch and QA stack helper | Final report saved | [04-build-phase-6-setup-branch-and-qa-stack-helper.md](04-build-phase-6-setup-branch-and-qa-stack-helper.md) |
| 05 | ac94892aabd5e14a5 | qa | checkpoint 6 review 1: code (provisional) | Final report saved | [05-qa-checkpoint-6-review-1-code.md](05-qa-checkpoint-6-review-1-code.md) |
| 06 | aba2773d546c9b5ed | build | QA setup: Node 22 and target-size check | Final report saved | [06-build-qa-setup-node-22-and-target-size-check.md](06-build-qa-setup-node-22-and-target-size-check.md) |
| 07 | a317abec21e619301 | build | fixes for review 1 issues (origin, push, config, notes) | Final report saved | [07-build-fixes-for-review-1-issues.md](07-build-fixes-for-review-1-issues.md) |
| 08 | a628ab52ca94511c2 | qa | review 1 re-run (final code review) | Final report saved | [08-qa-review-1-re-run.md](08-qa-review-1-re-run.md) |
| 09 | ab384dd171af4e9f4 | qa | review 2: cross-device sync check | Final report saved | [09-qa-review-2-cross-device-sync-check.md](09-qa-review-2-cross-device-sync-check.md) |
| 10 | a424d89d29a4ebeb0 | build | Phase 6 fixes | Interrupted by a usage limit; superseded by 12 | [10-build-phase-6-fixes.md](10-build-phase-6-fixes.md) |
| 11 | a43d7136c2c14e883 | design-systems | banner and option-row wrap rule | Interrupted by a usage limit; superseded by 13 | [11-ds-banner-and-option-row-wrap-rule.md](11-ds-banner-and-option-row-wrap-rule.md) |
| 12 | ab39c24af373a539c | build | Phase 6 fixes (resume) | Final report saved | [12-build-phase-6-fixes.md](12-build-phase-6-fixes.md) |
| 13 | a576c5595339cf3e3 | design-systems | wrap rule, DS 0.6.7 (resume) | Final report saved | [13-ds-wrap-rule-ds-0-6-7.md](13-ds-wrap-rule-ds-0-6-7.md) |
| 14 | afd306f08280f9895 | build | rows, push hosts, DS 0.6.7 docs commit | Final report saved | [14-build-rows-push-hosts-ds-0-6-7-docs-commit.md](14-build-rows-push-hosts-ds-0-6-7-docs-commit.md) |
| 15 | a0c632028b53ac348 | ux | contract note: order of R1, R2, invalid | Final report saved | [15-ux-contract-note-order-of-r1-r2-invalid.md](15-ux-contract-note-order-of-r1-r2-invalid.md) |
| 16 | a5f38d0397eb82645 | ux | contract note: full order incl. R3, R4, G1 | Final report saved | [16-ux-contract-note-full-order-incl-r3-r4-g1.md](16-ux-contract-note-full-order-incl-r3-r4-g1.md) |
| 17 | a1019fc0397818cd4 | qa | checkpoint 6 final re-check | Final report saved | [17-qa-checkpoint-6-final-re-check.md](17-qa-checkpoint-6-final-re-check.md) |
| 18 | a0e9a5f5e69319f24 | build | N1, N2, badge split, version, state-ID audit | Final report saved | [18-build-n1-n2-badge-split-version-state-id-audit.md](18-build-n1-n2-badge-split-version-state-id-audit.md) |
| 19 | a738d6eeceece6317 | design-systems | option-row focus rule, DS 0.6.8 | Final report saved | [19-ds-option-row-focus-rule-ds-0-6-8.md](19-ds-option-row-focus-rule-ds-0-6-8.md) |
| 20 | a1a03ac16876549fa | design-systems | badge wrap rule, DS 0.6.9 | Final report saved | [20-ds-badge-wrap-rule-ds-0-6-9.md](20-ds-badge-wrap-rule-ds-0-6-9.md) |
| 21 | a69c1eb27e134dc70 | ux | cart loading state (phone flow 2026-12-09a) | Final report saved | [21-ux-cart-loading-state.md](21-ux-cart-loading-state.md) |
| 22 | ac7cf6aab8a9fdaa7 | build | state-ID traceability gaps | Final report saved | [22-build-state-id-traceability-gaps.md](22-build-state-id-traceability-gaps.md) |
| 23 | abb4a127f97d679a7 | ui | cart loading state frames | Final report saved | [23-ui-cart-loading-state-frames.md](23-ui-cart-loading-state-frames.md) |
| 24 | a0caa617a4f607a94 | build | cart loading state P3-12, package 0.6.9 | Final report saved | [24-build-cart-loading-state-p3-12-package-0-6-9.md](24-build-cart-loading-state-p3-12-package-0-6-9.md) |
| 25 | aa02b6445038e3e46 | design-systems | button label rule, DS 0.6.10 | Final report saved | [25-ds-button-label-rule-ds-0-6-10.md](25-ds-button-label-rule-ds-0-6-10.md) |
| 26 | a67ce7ce35ba54fb6 | build | button label rule, package 0.6.10 | Final report saved | [26-build-button-label-rule-package-0-6-10.md](26-build-button-label-rule-package-0-6-10.md) |
| 27 | a5edea5dd743d6124 | qa | checkpoint 6 closeout | Final report saved | [27-qa-checkpoint-6-closeout.md](27-qa-checkpoint-6-closeout.md) |
| 28 | a010b3ad74eafdbbc | design-systems | banner 320 px scope, DS 0.6.11 | Final report saved | [28-ds-banner-320-px-scope-ds-0-6-11.md](28-ds-banner-320-px-scope-ds-0-6-11.md) |
| 29 | ab27558bf959358ba | design-systems | phone spec rows and headers, DS 0.6.12 | Final report saved | [29-ds-phone-spec-rows-and-headers-ds-0-6-12.md](29-ds-phone-spec-rows-and-headers-ds-0-6-12.md) |
| 30 | afc7ce3aac3d747e3 | build | stale notes fix | Final report saved | [30-build-stale-notes-fix.md](30-build-stale-notes-fix.md) |
All 30 listed transcripts existed and were saved. Reports are saved verbatim. Runs 01 to 03 were carried over from the Phase 5 close-out (the README on how to run e2e and QA, and its push and PR). Two runs (10 and 11) ended at a usage limit and have no final report. Each file says which later run replaced it. The `other` role is not a specialist: it is a short helper run for a git task.

## Findings and outcome

### Verdict history

| Review | Verdict | Notes |
|---|---|---|
| Review 1, code (report 05) | Pass with fixes, provisional | Provisional because QA's shell had Node 20 and the server needs Node 22, so no running-app check could run. |
| Review 1 re-run (report 08) | Pass with fixes (final code review) | Supersedes the provisional review. Issues 1 to 15. |
| Review 2, cross-device sync (report 09) | Pass with fixes: 0 blocker, 0 major, 1 minor | Sync issue 1. |
| Final re-check (report 17) | Pass with fixes | All 16 carried issues closed. Two new minor phone issues (N1, N2). |
| Closeout (report 27) | **Pass with fixes: 0 blocker, 0 major, 2 minor** | Both minor issues are documentation (C1 phone spec rows and headers, C2 stale build notes), and both have been fixed (reports 29 and 30). |

### Issues and fixes

| Issue | What was wrong | Fix |
|---|---|---|
| 1 | The WebSocket accepted any origin. | Origin allow-list (`ALLOWED_ORIGINS`). |
| 2 | Any push endpoint was accepted. | Push endpoint allow-list and a per-order cap. |
| 3 | `DEV_TOOLS` was on by default. | Off by default. |
| 4 | The `?dev` panel showed whether or not the server had dev tools. | The panel is gated on the server's `devTools` setting. |
| 5 | Config values were not validated. | Config validation. |
| 6 | Stale build notes. | Notes brought up to date (and again in the closeout, C2). |
| 7 | Checkout idempotency key length unbounded. | Key length limit. |
| 9 | The tablet's offline banner was missing. | Added, with a test. |
| 10, 11 | Banner and option rows overflowed at 200% text. | Rows and banner wrap (design system 0.6.7). |
| 12 | A `TODO(design-gap)` was left in the code. | Removed (the T2 cue marker). |
| 13 | Push host check. | Verified host list with sources; `jmt17.google.com` and `push.apple.com` added; send-time recheck test. |
| 14 | State-map rows missing in the build notes. | Rows added; later a full state-ID audit and its follow-up tests. |
| 15 | Order of refusals was not written down. | Contract Phase 6 clarification: R1, R2, `invalid`, R3, R4, G1. The empty-cart check goes after closed and paused. |
| Sync 1 | The phone said "can't find this order" before the first snapshot. | No "not found" before the first snapshot. |
| N1 | The cart said "empty" on first load. | The saved cart is kept until the first snapshot; new cart loading state P3-12, P3-12a, P3-12b (UX flow 2026-12-09a, UI frames, Build). |
| N2 | An option row's focus was hidden under the sticky header. | Row scrolls into view on keyboard focus (design system 0.6.8). |
| Badge | A badge split in the middle of a word. | Badge words never split (design system 0.6.9). |
| Button labels | Button labels could break inside a word. | They break between words only (design system and package 0.6.10). |
| QA stack | Node 22 was not found, target-size check hit hidden inputs, Vite lock, no retries, runs shared state. | Node 22 lookup, hidden inputs skipped, Vite lock bypassed, retries on failed starts, per-run folders. |

### QA reviews and runs

- Reviews: [`docs/qa/order-ahead/reviews/`](../../qa/order-ahead/reviews/) (`2026-12-08-code-review.md`, `2026-12-08-code-review-rerun.md`, `2026-12-08-sync-check.md`, `2026-12-09-checkpoint-6-final.md`, `2026-12-09-checkpoint-6-closeout.md`).
- Runs: [phone](../../qa/order-ahead-phone/runs/index.md), [tablet](../../qa/order-ahead-tablet/runs/index.md), [cross-device](../../qa/order-ahead/runs/index.md). Failed earlier runs are kept as the record.
- Closeout runs, all passing: phone `2026-12-09_074138` (63 passed), tablet `2026-12-09_073135` (14 passed), cross-device `2026-12-09_072717` (67 passed).

## Decisions

### User decisions

- QA runs as two reviews: the code first, the sync check second.
- The README PR goes first (PR #14).
- Keep the scratchpad.
- `.DS_Store` is ignored, not deleted.
- Every e2e run is versioned and kept.
- The tablet's 320 px banner scope is accepted (the tablet targets 1024 px and wider).
- The trial e2e run is kept.
- The user approved deleting the empty `tests/qa/order-ahead/zz-probe.spec.ts`. It was removed in commit e26447c.

### Chief of Staff decisions, within scope

- The empty-cart check goes after closed and paused (contract section 5.6, Phase 6 clarification).
- The barista role stays client-chosen, and the limit is documented.
- `jmt17.google.com` stays in the push allow-list. It is a Google host used by Chrome's non-stable channels, not confirmed against Chromium's source.
- QA's change to the target-size handling in the phone specs is accepted.
- The banner "Close" button stays as built: a direct child of the banner row, wrapping under the icon, not indented to the message text.

## Open items and process notes

### Open user decisions

1. A passcode for the barista role. Any program that can reach the port can act as the tablet; the origin check constrains only browsers.
2. The placeholder opening hours (07:30 to 17:00), sample menu and time zone.
3. Whether to keep `jmt17.google.com` in the push allow-list.
4. Resolved: the empty `tests/qa/order-ahead/zz-probe.spec.ts` that QA left behind. The user approved deleting it and it was removed in commit e26447c. QA's saved runs and reviews still mention it as history.

### Not checked, needs a person

- Screen readers. A `role="status"` banner inserted with its text already in it (P3-12a, P3-12b, P1-7 and P1-8) isn't reliably announced by every screen reader. The quantity stepper's `<output>` plus `announce()` may speak twice.
- Voice control.
- Real zoom and OS text size.
- Real devices.
- Real push over HTTPS and on the iPhone Home Screen.
- Tablet sounds and wake lock.
- The LAN setup with `ALLOWED_ORIGINS`.
- Real time passing.
- Reduced motion.

### Minor notes

- The `/basket` URL path is a URL, not UI text.
- The design-system package reports 0.6.10 while the docs are at 0.6.12. The later changes are wording only, which the version test allows.
- The tablet's "Turn on sounds" banner overflows by 23 px at 320 px wide with 200% text. Accepted, because the tablet targets 1024 px and wider.
- The old commit `8620dc9` from Phase 5 holds the tablet's work under the phone's message.
- Context: the README commit (`b9b85f6`, how to run e2e and QA) is now on `origin/main` through PR #14 (merged). Run 02 found it was not in PR #13.

### Process notes

- One agent amended its own unpushed commit once (`c6ee0a9`, the QA stack helper), which the brief said not to do. It was seconds old and only added a missed file.
- Agents deleted only their own throwaway files and run folders.
- One request that bundled a push and a PR was blocked by the system, and was redone as local work first.
- Two runs (10 and 11) were interrupted by a usage limit and resumed as 12 and 13.

## Test results

Run on 2026-12-09 with Node 22 (`nvm use`, v22.23.5), on the working tree before the Phase 6 commits:

| Check | Result |
|---|---|
| `pnpm typecheck` | Clean in every package |
| `pnpm test` | 1,176 tests passed, 0 failed. `@kirks/orders` 565, `@kirks/server` 102, `@kirks/design-system` 207, `@kirks/phone` 184, `@kirks/tablet` 118 |
| `pnpm build` | Succeeds. The phone bundle still warns about chunk size (over 500 kB) |
| `pnpm tokens:check` | "Tokens are in sync with docs/design-system/tokens.css." |
| QA suites (closeout runs, not re-run for this commit) | Phone 63, tablet 14, cross-device 67, all passing |
| `pnpm test:e2e` (not re-run for this commit) | 19 of 19 passed in each of the 9 recorded runs. Newest: `e2e/runs/2026-12-09_0723_f466a57` |

The e2e history is in [`e2e/runs/README.md`](../../../e2e/runs/README.md). The QA run indexes are linked above.

## Manual checks for the user

1. Run the apps and open the phone at 390 x 844 and the tablet at 1194 x 834 against the real server (`nvm use`, then `pnpm dev`; see `README.md`).
2. Keyboard use. Check that focus is never hidden under sticky parts.
3. Screen readers: VoiceOver on iPhone Safari and on iPad Safari, TalkBack on Android Chrome, NVDA with Chrome and Firefox. Check that each focused banner is read once and in full, and that the "·" in page titles isn't read aloud.
4. Screen reader check for the new messages: P3-12a, P3-12b, P1-7 and P1-8 (a `role="status"` banner inserted with its text already in it), and the quantity stepper (it may speak twice).
5. Voice control: "Refund this item", "Add 5 min".
6. 200% text and 320 px width.
7. Reduced motion.
8. Real-device push. It needs HTTPS and, on iPhone, adding the site to the Home Screen.
9. Opening hours (07:30 to 17:00), the sample menu and the cafe time zone are placeholders. Set the real values in `.env`.
10. States covered only by unit tests: P3-11, P6-27, P6-28, P6-29, OC-34's two modes and the 60-second reminder.
11. The phone bundle size warning.
12. The look of the banner's "Close" button (below the icon, not indented to the message).
13. Done: `tests/qa/order-ahead/zz-probe.spec.ts` was deleted (user approved; commit e26447c).

## Next

Ready for the user's review. Optional later work: the barista passcode, real-device push, and the manual checks above.
