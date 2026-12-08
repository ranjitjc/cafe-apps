# Order-ahead Phase 5: specialist reports

**Date:** 2026-12-07
**Branch:** `claude/order-ahead-phase5` (stacked on Phase 4)

## Summary

Phase 5 built Kirk's Cafe order-ahead as working code, from the Phase 4 designs.

- **Stack.** A pnpm workspace (Node 22, `nvm use`), TypeScript, React with Vite, Tailwind CSS using only design-system tokens, and Vitest. The workspace has three apps (`apps/phone`, `apps/tablet`, `apps/server`) and two shared packages (`packages/orders`, `packages/design-system`).
- **Shared packages.** `@kirks/orders` holds the order model, state machine, wording, cues and the sync protocol. `@kirks/design-system` holds the generated tokens (checked by `pnpm tokens:check`) and the components, up to design system 0.6.6.
- **Server.** WebSocket sync, SQLite order storage, a scheduler (start-by, pickup overdue, closing sweep), checkout with a stubbed payment, web push, and dev tools behind `?dev`. The cafe time zone defaults to America/New_York.
- **Phone app.** Every customer screen and state on the real sync protocol, push, and Home Screen files. It includes the refusal states and banner announcement rules.
- **Tablet app.** The barista board on the same protocol, with inline order messages, the focus rules, and sounds.
- **End-to-end suite.** A Playwright suite (19 tests) with a versioned run history in `e2e/runs/`.
- **Mid-phase changes.** Gaps found while building went to UX and Design Systems. A switch to US conventions (contract revision 5) followed, which touched the design system, previews and both apps.

Final versions: contract revision 5 with clarifications, design system 0.6.6, phone and tablet flows 2026-12-07e.

## Reports

| # | agentId | Role | Task | Status | Report |
|---|---|---|---|---|---|
| 01 | a93662b4bb95fb20b | build | step 1 foundation | Final report saved | [01-build-step-1-foundation.md](01-build-step-1-foundation.md) |
| 02 | add6ff93cc07838e9 | build | step 2 sync server | Final report saved | [02-build-step-2-sync-server.md](02-build-step-2-sync-server.md) |
| 03 | a9bd06e16d96c0d57 | ux | answers Build gaps (round 1) | Final report saved | [03-ux-answers-build-gaps.md](03-ux-answers-build-gaps.md) |
| 04 | ab45003c550a7781a | design-systems | answers Build gaps (DS 0.3.2) | Final report saved | [04-ds-answers-build-gaps.md](04-ds-answers-build-gaps.md) |
| 05 | a8ede39228963fe05 | build | apply gap decisions | Interrupted by a usage limit; superseded by 08 | [05-build-apply-gap-decisions.md](05-build-apply-gap-decisions.md) |
| 06 | ad95ec4874080dfb6 | ux | server-found gaps (push title, pause, menu) | Final report saved | [06-ux-server-found-gaps.md](06-ux-server-found-gaps.md) |
| 07 | a345b66977e7284ac | design-systems | push and app icon | Interrupted by a usage limit; superseded by 09 | [07-ds-push-and-app-icon.md](07-ds-push-and-app-icon.md) |
| 08 | af011c44f32fdbe37 | build | apply gap decisions (resume) | Final report saved | [08-build-apply-gap-decisions.md](08-build-apply-gap-decisions.md) |
| 09 | aae24c2df4f115b25 | design-systems | push and app icon, DS 0.4.0 (resume) | Final report saved | [09-ds-push-and-app-icon-ds-0-4-0.md](09-ds-push-and-app-icon-ds-0-4-0.md) |
| 10 | a1cce843e20e21cf8 | ux | app name copy | Final report saved | [10-ux-app-name-copy.md](10-ux-app-name-copy.md) |
| 11 | a4942b049b723ed13 | ux | per-screen page titles | Final report saved | [11-ux-per-screen-page-titles.md](11-ux-per-screen-page-titles.md) |
| 12 | aff0d88d818a532dd | build | phone app first run | Interrupted by a usage limit; superseded by 14 | [12-build-phone-app-first-run.md](12-build-phone-app-first-run.md) |
| 13 | a49d7b9b1931bc0fe | build | tablet app first run | Interrupted by a usage limit; superseded by 15 | [13-build-tablet-app-first-run.md](13-build-tablet-app-first-run.md) |
| 14 | a7f50d0bdf5b94adf | build | phone app (resume) | Final report saved | [14-build-phone-app.md](14-build-phone-app.md) |
| 15 | a96cfa49e1d1dfdb0 | build | tablet app (resume) | Final report saved | [15-build-tablet-app.md](15-build-tablet-app.md) |
| 16 | a9e67ed3806e6e7e8 | build | time zone to New York | Final report saved | [16-build-time-zone-to-new-york.md](16-build-time-zone-to-new-york.md) |
| 17 | a6bf07c79e9b92751 | ux | currency to USD | Final report saved | [17-ux-currency-to-usd.md](17-ux-currency-to-usd.md) |
| 18 | a3a23c7322711076b | ux | US locale changes (contract rev 5) | Final report saved | [18-ux-us-locale-changes.md](18-ux-us-locale-changes.md) |
| 19 | aff30504441b03e3b | design-systems | US locale in design system | Interrupted by a usage limit; superseded by 24 | [19-ds-us-locale-in-design-system.md](19-ds-us-locale-in-design-system.md) |
| 20 | ade3aa9e814b928b2 | ui | phone previews US locale | Final report saved | [20-ui-phone-previews-us-locale.md](20-ui-phone-previews-us-locale.md) |
| 21 | a057621aa7efca237 | ui | tablet previews US locale | Interrupted by a usage limit; superseded by 23 | [21-ui-tablet-previews-us-locale.md](21-ui-tablet-previews-us-locale.md) |
| 22 | a811b042b41cf229d | ux | refusal copy | Interrupted by a usage limit; superseded by 25 | [22-ux-refusal-copy.md](22-ux-refusal-copy.md) |
| 23 | a673a6fe7dbec4f4d | ui | tablet previews US locale (resume) | Final report saved | [23-ui-tablet-previews-us-locale.md](23-ui-tablet-previews-us-locale.md) |
| 24 | a86878bc8e0bea05c | design-systems | US locale and build gaps, DS 0.6.0 (resume) | Final report saved | [24-ds-us-locale-and-build-gaps-ds-0-6-0.md](24-ds-us-locale-and-build-gaps-ds-0-6-0.md) |
| 25 | af4989f672fc01306 | ux | refusal copy (resume) | Final report saved | [25-ux-refusal-copy.md](25-ux-refusal-copy.md) |
| 26 | afcaa833b591cbab8 | ui | tablet OC-48 frame | Final report saved | [26-ui-tablet-oc-48-frame.md](26-ui-tablet-oc-48-frame.md) |
| 27 | a5ca2c9e5c48ffa9a | ux | when inline messages clear | Final report saved | [27-ux-when-inline-messages-clear.md](27-ux-when-inline-messages-clear.md) |
| 28 | a8f759306eeaf8b8a | ux | glossary refusal entries | Final report saved | [28-ux-glossary-refusal-entries.md](28-ux-glossary-refusal-entries.md) |
| 29 | ac8f095e32823101e | ui | phone refusal frames | Final report saved | [29-ui-phone-refusal-frames.md](29-ui-phone-refusal-frames.md) |
| 30 | a7b443055b7f68cc7 | ui | tablet refusal notes | Final report saved | [30-ui-tablet-refusal-notes.md](30-ui-tablet-refusal-notes.md) |
| 31 | acc9ed00116d3372a | design-systems | message clearing wording, DS 0.6.1 | Final report saved | [31-ds-message-clearing-wording-ds-0-6-1.md](31-ds-message-clearing-wording-ds-0-6-1.md) |
| 32 | a09e5c5265ac4ccc0 | build | stage A shared code | Interrupted by a usage limit; superseded by 43 | [32-build-stage-a-shared-code.md](32-build-stage-a-shared-code.md) |
| 33 | a7b0c0a6092735d2e | design-systems | banner focus vs live role, DS 0.6.2 | Final report saved | [33-ds-banner-focus-vs-live-role-ds-0-6-2.md](33-ds-banner-focus-vs-live-role-ds-0-6-2.md) |
| 34 | ab2a7df83f57df537 | ux | focus to Got it | Final report saved | [34-ux-focus-to-got-it.md](34-ux-focus-to-got-it.md) |
| 35 | a1fe182bbaa9baf35 | ux | focus when card leaves board | Final report saved | [35-ux-focus-when-card-leaves-board.md](35-ux-focus-when-card-leaves-board.md) |
| 36 | a4090bb9ea9476f14 | ux | phone announcement defaults | Final report saved | [36-ux-phone-announcement-defaults.md](36-ux-phone-announcement-defaults.md) |
| 37 | aa70b7dbf214b8559 | design-systems | rule 5 and phone rows, DS 0.6.3 | Final report saved | [37-ds-rule-5-and-phone-rows-ds-0-6-3.md](37-ds-rule-5-and-phone-rows-ds-0-6-3.md) |
| 38 | a1d84d83af4eed922 | ui | phone banner roles | Final report saved | [38-ui-phone-banner-roles.md](38-ui-phone-banner-roles.md) |
| 39 | a531120b61d38b179 | ui | tablet T3-6, OC-31, notes | Final report saved | [39-ui-tablet-t3-6-oc-31-notes.md](39-ui-tablet-t3-6-oc-31-notes.md) |
| 40 | a33bef61bbef025e9 | ui | phone P6-14/16 and headers | Final report saved | [40-ui-phone-p6-14-16-and-headers.md](40-ui-phone-p6-14-16-and-headers.md) |
| 41 | ac72b0ae2e9f5b8f2 | design-systems | live-region list and OC-34 | Interrupted by a usage limit; superseded by 45 | [41-ds-live-region-list-and-oc-34.md](41-ds-live-region-list-and-oc-34.md) |
| 42 | aa7099d5cdc35f815 | ux | P6-14/16 focus | Interrupted by a usage limit; superseded by 44 | [42-ux-p6-14-16-focus.md](42-ux-p6-14-16-focus.md) |
| 43 | aa584bbd1d5a5d17b | build | stage A shared code (resume) | Final report saved | [43-build-stage-a-shared-code.md](43-build-stage-a-shared-code.md) |
| 44 | a8342ad43e61bc366 | ux | P6-14/16 focus, P6-N9 (resume) | Final report saved | [44-ux-p6-14-16-focus-p6-n9.md](44-ux-p6-14-16-focus-p6-n9.md) |
| 45 | a176c581d469a0440 | design-systems | live regions and OC-34, DS 0.6.4 (resume) | Final report saved | [45-ds-live-regions-and-oc-34-ds-0-6-4.md](45-ds-live-regions-and-oc-34-ds-0-6-4.md) |
| 46 | aa35d571f794933a0 | ui | phone P6-14/16/N9 frames | Final report saved | [46-ui-phone-p6-14-16-n9-frames.md](46-ui-phone-p6-14-16-n9-frames.md) |
| 47 | a94ade3764217c9d0 | design-systems | phone flow 07e, DS 0.6.5 | Final report saved | [47-ds-phone-flow-07e-ds-0-6-5.md](47-ds-phone-flow-07e-ds-0-6-5.md) |
| 48 | a26070fa7189e09ac | ui | tablet OC-34 notes | Final report saved | [48-ui-tablet-oc-34-notes.md](48-ui-tablet-oc-34-notes.md) |
| 49 | a5909e2b04fae8f3d | ui | phone P2-9 focus note | Final report saved | [49-ui-phone-p2-9-focus-note.md](49-ui-phone-p2-9-focus-note.md) |
| 50 | a3977403e26742b28 | design-systems | T2 cue and button width, DS 0.6.6 | Final report saved | [50-ds-t2-cue-and-button-width-ds-0-6-6.md](50-ds-t2-cue-and-button-width-ds-0-6-6.md) |
| 51 | aff8baed51246e1cf | build | stage B tablet | Interrupted by a usage limit; superseded by 54 | [51-build-stage-b-tablet.md](51-build-stage-b-tablet.md) |
| 52 | a6c8ef606297f01b9 | build | stage B phone | Interrupted by a usage limit; superseded by 53 | [52-build-stage-b-phone.md](52-build-stage-b-phone.md) |
| 53 | a214faa5a42da715f | build | stage B phone (resume) | Final report saved | [53-build-stage-b-phone.md](53-build-stage-b-phone.md) |
| 54 | abbe7cff103c8330b | build | stage B tablet (resume) | Final report saved | [54-build-stage-b-tablet.md](54-build-stage-b-tablet.md) |
| 55 | ab04a371f09eb7629 | build | step 4 e2e and shared fixes | Final report saved | [55-build-step-4-e2e-and-shared-fixes.md](55-build-step-4-e2e-and-shared-fixes.md) |
| 56 | a45cba6b2c3f09f25 | build | cleanup, e2e run history, flaky test | Final report saved | [56-build-cleanup-e2e-run-history-flaky-test.md](56-build-cleanup-e2e-run-history-flaky-test.md) |

All 56 listed transcripts existed and were saved. Twelve runs (05, 07, 12, 13, 19, 21, 22, 32, 41, 42, 51, 52) ended at a usage limit and have no final report. Each file says which later run replaced it and holds the last assistant text, where there is any beyond the limit message itself. Reports are saved verbatim.

## Decisions

### User decisions

- QA Checkpoint 6 is a separate Phase 6.
- Styling is Tailwind CSS.
- Orders are stored in SQLite.
- The `?dev` panel is assumed in scope.
- The cafe time zone is America/New_York.
- Currency is USD with all the recommended US conventions: 12-hour times, "Canceled", "cart", "anymore", "to continue", US menu names, and `lang` en-US.
- The brief is left as originally approved. It still says "Cancelled"; contract revision 5 says the contract wording wins.
- Approval to delete `SubPage.tsx`, the empty `format.ts` and the deprecated compatibility names.
- A versioned e2e run history.

### Chief of Staff decisions, within the approved scope

- Accepted UX's and Design Systems' rulings on gaps found while building: contract revision 5 and its clarifications, design system 0.3.2 through 0.6.6, and phone and tablet flows 2026-12-07e.
- App names are "Kirk's Cafe" and "Kirk's Cafe counter".
- Page titles are set per screen.
- Banner announcement rules: a banner that takes focus has no live role.
- Tablet focus rules 1 to 5.
- P6-14 and P6-16 take focus on every route.
- P6-N9 is never announced.
- The opening-hours and sample-menu placeholders stay.
- The trial e2e run is kept.

## Known issues and process notes

- Commit `8620dc9` also contains the tablet agent's work, under the phone's message, because both agents shared one git index. The tablet agent's own commit `7b37b94` is the later one.
- Commit `76fb088` ("phone flake fix") also contains the deletions of `SubPage.tsx` and `format.ts`, because they were already staged.
- The tablet app carries a harmless "invalid as conflict" workaround. The real cause (the server only passed open orders to `markUnavailable`) was fixed in `92649de`. The workaround can be removed later.
- The INTERRUPTED runs ended at a usage limit and were superseded by the resumed run named in their file.
- The e2e run history has 4 folders. One is a trial run taken on a modified working tree, marked `(dirty)` in the index. None is deleted.

## Test results

Run on 2026-12-07 with Node 22 (`nvm use`), on the committed tree:

| Check | Result |
|---|---|
| `pnpm typecheck` | Clean in every package |
| `pnpm test` | 1101 tests passed, 0 failed. `@kirks/orders` 556, `@kirks/design-system` 192, `@kirks/server` 91, `@kirks/phone` 159, `@kirks/tablet` 103 |
| `pnpm build` | Succeeds. Phone bundle warning: 513 kB (153.88 kB gzip) |
| `pnpm tokens:check` | "Tokens are in sync with docs/design-system/tokens.css." |
| `pnpm test:e2e` | 19 passed, 0 failed, 0 flaky in each of the 3 clean recorded runs (not re-run for this commit) |

The e2e history is in [`e2e/runs/README.md`](../../../e2e/runs/README.md). The newest run is `e2e/runs/2026-12-07_2333_9de5ff3-2/`. The oldest run, on 9ee457c, is marked `(dirty)`: it is the trial run.

## Manual checks for the user

1. Run the apps and open the phone at 390 × 844 and the tablet at 1194 × 834 against the real server (`nvm use`, then `pnpm dev`; see `README.md` and `docs/build/`).
2. Keyboard use. Check that focus is never hidden under sticky parts.
3. Screen readers: VoiceOver on iPhone Safari and on iPad Safari, TalkBack on Android Chrome, NVDA with Chrome and Firefox. Check that each focused banner is read once and in full, and that the "·" in page titles isn't read aloud.
4. Voice control: "Refund this item", "Add 5 min".
5. 200% text and 320 px width.
6. Reduced motion.
7. Real-device push. It needs HTTPS and, on iPhone, adding the site to the Home Screen. The e2e suite can't test it, and headless Chromium has no push service.
8. Opening hours (07:30 to 17:00), the sample menu and the cafe time zone are placeholders. Set the real values in `.env`.
9. States covered only by unit tests: P3-11, P6-27, P6-28, P6-29, OC-34's two modes and the 60-second reminder.
10. The phone bundle size warning (513 kB).

## Next

Phase 6: QA Checkpoint 6, a code review plus the cross-device sync check on the running apps.
