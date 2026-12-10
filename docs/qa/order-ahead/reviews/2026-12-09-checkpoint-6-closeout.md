# QA Checkpoint 6, closeout re-run (order-ahead)

Date: 2026-12-09. Branch `claude/order-ahead-phase6`. Reviewer: QA.

## 1. Verdict

**Pass with fixes.** No blocker and no major issue is open. N1 and N2 are fixed in the running apps, every earlier issue is closed, and the new work (the cart loading states, button labels, badge wrapping) passes 35 new checks. Two minor documentation issues remain (C1, C2). Neither stops Phase 6 going to a PR.

**This is the one final verdict for Checkpoint 6. It supersedes**:

- `docs/qa/order-ahead/reviews/2026-12-09-checkpoint-6-final.md` (pass with fixes, 2 minor open: N1, N2),
- `docs/qa/order-ahead/reviews/2026-12-08-code-review-rerun.md` (pass with fixes, 1 major and 5 minor), and
- `docs/qa/order-ahead/reviews/2026-12-08-sync-check.md` (pass with fixes, 1 minor).

Those reviews stay as the record (the first code review `2026-12-08-code-review.md` was already superseded by the rerun).

Open now: **0 blocker, 0 major, 2 minor** (C1 owner Design Systems, C2 owner Build).

## 2. What was reviewed

Checked against: the brief (`docs/briefs/order-ahead.md`), order contract rev 5 with its Phase 5 and Phase 6 clarifications (section 5.6), phone flow rev 2026-12-09a (`docs/ux/order-ahead-phone/flow.md`, state tables 4.1 to 4.8 read), tablet flow (`docs/ux/order-ahead-tablet/flow.md` section 2.15 to 3.1 and the T-tables read), design system 0.6.11 docs (`README.md` header and changelog 0.6.7 to 0.6.11, `components.md` sections 1 and 3, the phone feature spec), WCAG 2.2 AA, and the build notes (`docs/build/order-ahead.md` sections 11 to 12.10, `order-ahead-phone.md`, `order-ahead-tablet.md`).

I had **no search tool** (no Grep or Glob; my shell only runs the QA commands), so I opened files by path and read them. Read this time:

- **Phone code:** `apps/phone/src/screens/BasketScreen.tsx` (all), `MenuScreen.tsx`, `YourOrders.tsx`, `PickupScreen.tsx`, `NotificationsCard.tsx`, `SwapPickerScreen.tsx`, `ItemScreen.tsx` (lines 1 to 140); `ui/screen.tsx`, `ui/parts.tsx` (lines 1 to 120); `app/PhoneProvider.tsx` (lines 80 to 170, `useBasket`, `useSavedOrders`).
- **Tablet code:** `screens/OrderList.tsx`, `OrderDetail.tsx`, `FinishedToday.tsx`; `components/Banners.tsx` (lines 1 to 100); `device/sound.ts`.
- **Design-system code (the ones I had listed as unread, now all read):** `patterns/EmptyState.tsx`, `CollapsibleGroup.tsx`, `StartScreen.tsx`; `components/Tags.tsx`, `ListRow.tsx`, `Button.tsx`, `TextInput.tsx`, `Countdown.tsx`, `QuantityStepper.tsx`, `LoadingIndicator.tsx`, `LiveRegion.tsx`, `Banner.tsx`, `OptionChooser.tsx`; `tokens/tokens.ts` (lines 1 to 90; generated; I did not run `pnpm tokens:check`), `version.ts`, `index.ts` (header).
- **Tests:** `apps/phone/src/screens/menu.test.tsx` (all), `basket.test.tsx` (lines 1 to 80), `apps/server/src/push.test.ts` (all), `sync.test.ts` (lines 1 to 400), `packages/orders/src/checkout.test.ts` (lines 30 to 80).
- **Docs:** the sources above; `docs/ui/order-ahead-phone/index.html` (lines 1 to 80) and `p3-basket.html` (lines 1 to 70).

**Still not read:** the rest of `ItemScreen.tsx` (after line 140), `PayScreen`, `OrderScreen` after the parts I read in the last review, the tablet `MarkUnavailable*Dialog`, `MenuScreen`, and all unit test files except those named. They run in the browser in my 63 + 14 + 67 checks, and each check reads the page text for the US conventions.

## 3. Checks run

| Suite | Command | Final run | Result |
| --- | --- | --- | --- |
| Phone | `npm --prefix tests/qa run qa -- order-ahead-phone` | [2026-12-09_074138](../../order-ahead-phone/runs/2026-12-09_074138/summary.md) | **63 passed, 0 failed** |
| Tablet | `npm --prefix tests/qa run qa -- order-ahead-tablet` | [2026-12-09_073135](../../order-ahead-tablet/runs/2026-12-09_073135/summary.md) | **14 passed, 0 failed** |
| Cross-device | `npm --prefix tests/qa run qa -- order-ahead` | [2026-12-09_072717](../runs/2026-12-09_072717/summary.md) | **67 passed, 0 failed** (5.7 minutes) |

The tablet and phone suites ran at the same time as the cross-device suite; there was no start-up failure in any run today.

Other runs of today (kept as the record), and what they were:

| Run | Result | What it was |
| --- | --- | --- |
| Phone [2026-12-09_073135](../../order-ahead-phone/runs/2026-12-09_073135/summary.md) | 55 passed, 0 failed | The first run of the new phone specs. Includes the three checks that failed in the last review: `first-load-cart.spec.ts` x2 (N1) and `screens.spec.ts` "320 wide with text at 200%" (N2) now pass. |
| Phone [2026-12-09_073533](../../order-ahead-phone/runs/2026-12-09_073533/summary.md) | 60 passed, 3 failed | Both failures of `cart-loading-design.spec.ts` were **bugs in my check** (I looked for the frame by the `id` on the frame's `<h3>` and read the heading text instead of the phone screen; the frame is the `<article>` the heading labels). Fixed in the spec. The `states.spec.ts` P5-12 failure was a **race in my check**: Banner `announce="focus"` inserts the banner and focuses it in the next frame (build notes, `Banner.tsx`), and my check read `document.activeElement` in between (it saw the "Try again" button). 8 of 8 passed on a repeat ([2026-12-09_074048](../../order-ahead-phone/runs/2026-12-09_074048/summary.md)), and the check now waits up to 3 s for focus to land (same assertion). Not an app defect. |
| Phone 074138 | 63 passed | The final run above, with those two check fixes. |

### Specs added, changed, removed

No spec was removed and no assertion was loosened.

In `tests/qa/order-ahead-phone/`:

- **Added `cart-loading.spec.ts` (15 checks), P3-12, P3-12a, P3-12b:** at phone clock equal, +1 day and -1 day: "Loading your cart…" in place of the list; no lines, no prices, no total, no "Last updated", no saved item name; "Your cart is empty." never shown; the pickup button visible, `aria-disabled`, with the exact reason as its accessible description and as visible text, and activating it does nothing; Back works; the first snapshot gives P3-1 (lines, "Total $…", the button usable again) with focus not moved; the move to P3-4 (a second phone's saved Banana bread, marked unavailable by the tablet: "Unavailable" on the line and the P3-4 reason on the button). P3-12a (browser offline) and P3-12b (server refusing): exact message, one `role="status"` banner, never focused, the loading text replaced not stacked, "Try again" pressed while it still fails keeps the same element (tagged in the DOM), the message text is added to the page exactly once (a `MutationObserver` counts it), never via the app's live region (`useAnnounce`) and never an alert, focus stays on the "Your cart" heading when the message arrives. P3-12, P3-12a and P3-12b at 390 and 320 wide with text at 200%: no sideways scroll, the blocked button on screen and at least 44 px tall.
- **Added `cart-loading-design.spec.ts` (3 checks):** the three frames in `docs/ui/order-ahead-phone/p3-basket.html` (`#f-p3-12`, `#f-p3-12a`, `#f-p3-12b`): exact copy, no list or price or total or "empty", nothing from the network, blocked button with its description, axe.
- **Added `button-labels.spec.ts` (8 checks):** at 320 and 390 wide with text at 200%, a per-letter line check (a `Range` over each letter; a break between two letters with no space between them is a mid-word break) of "Try again" on the menu (P1-7, P1-8) and "Close" on P6-N9, plus the control stays inside the viewport and the label inside its button, no sideways scroll; and "Received" never split on the order page and in "Your orders" (8 letters measured, no mid-word break).
- **Added `option-row-focus.spec.ts` (6 checks), N2:** Tab and Shift+Tab through the Latte options at 320 and 390 wide with text at 200%, plus 320 wide and 360 tall (a short window where a wrapped row can be taller than the clear area): every focused row (the whole `label` row, not the 1 px input) has its top edge at or below the sticky header's bottom edge, and the focus matches `:focus-visible`.
- **Added `labels.ts` and `labels-selftest.spec.ts` (3 checks):** the per-letter line check is itself checked on a page built in the test: it reports a split word and stays quiet for a break between words and for one line.
- **Changed `states.spec.ts` (P5-12):** the focus assertion now polls up to 3 s (race, above). **Changed `option-row-focus.spec.ts`:** the 320 x 360 case was added after the first run.

In `tests/qa/order-ahead-tablet/`:

- **Added `sound-banner.spec.ts` (3 checks):** T1-8 with the browser's `AudioContext` removed ("Order sounds are off." with "Turn on sounds") at **390, 1024 and 1194 wide** with text at 200%: the label breaks between words only, the button stays on screen and inside its banner, no sideways scroll. **The 320 px case is deliberately not asserted**: the Chief of Staff accepted that the tablet targets 1024 px and wider, so its large-text banner check starts at 390 px (design system 0.6.11, `components.md` section 9 and section 1). Build measured a 23 px overflow of that banner at 320 px; it is not tested and not an open issue.

`tests/qa/order-ahead/zz-probe.spec.ts` is untouched (an empty scratch file).

## 4. Requirements check

| Requirement | Status |
| --- | --- |
| All earlier requirement tables (brief decisions 1 to 13, contract, `components.md` section 8) | **Met**; the 67 cross-device and 14 tablet checks pass on unchanged code paths. |
| Phone: the cart is kept until paid or the day ends (flow F7); no screen says something untrue (flow section 3.3 "Exits") | **Met** (N1 fixed: `useBasket` reads the saved cart whatever day it carries until the first snapshot, `PhoneProvider.tsx` lines 109 to 126; `first-load-cart.spec.ts` x2 and the three P3-12 clock cases pass). |
| Phone flow rev 2026-12-09a, states P3-12, P3-12a, P3-12b (copy, blocked button, focus, announced once and politely, "empty" only with no saved lines, the move to P3-1 or P3-4) | **Met** in code and in the designs (35 new checks). The component spec does not list the three states (C1). |
| Focus never hidden behind a sticky part (`patterns.md` section 1; `components.md` section 3, 0.6.8; WCAG 2.4.11) | **Met** (N2 fixed: `OptionChooser.tsx` anchors the hidden input at the row's top, `scroll-margin-ring`, `scrollIntoView({ block: 'nearest' })` on the keyboard focus; all 6 option-row checks pass, including the short window). |
| Button labels and badge labels break between words only (`components.md` sections 1, 8 and 9, DS 0.6.9 and 0.6.10) | **Met** for "Try again" (P1-7, P1-8, P3-12a, P3-12b), "Close" (P6-N9), "Turn on sounds" (390 up) and "Received" (order page, "Your orders") at 320 and 390 wide with text at 200%. |
| 320 px wide and 200% text without sideways scrolling, phone (`README.md` "Text resize") | **Met** on P1, P2, P3 (including P3-12, 12a, 12b), P4, P5, P6 and the P6-N9 banner. |
| Contract section 5.6 order of refusals (R1, R2, `invalid`, R3, R4, G1) | **Met** in code (`checkout.ts`), test (`checkout.test.ts` lines 61 to 80) and contract text (lines 346 and 358). The contract change is not committed (see notes). |
| Push endpoints safe, including the send-time recheck | **Met**; the recheck now has its own test (`push.test.ts` "send-time recheck", line 152). |
| Design system version in code equals the version of the changes (`version.ts`, `index.ts`, package) | **Met**: 0.6.10 in `version.ts` (line 7) and the `index.ts` header. The docs say 0.6.11 (wording only, no code change), which `version.ts` allows (docs may be ahead of code). |
| Feature component spec covers every state in the UX inventory (`README.md` "How to use it" step 2; my checklist item 3) | **Partly met**: P3-12, P3-12a, P3-12b are missing (C1). |

## 5. Issues

### 5.1 Every issue from all reviews, with its final status

| # | Source | Final status | Evidence |
| --- | --- | --- | --- |
| Code review 1 to 9 | code-review-rerun | **Closed** | Unchanged since that review; nothing I read now reopened one. |
| Code review 10 (banner Close pushes the page sideways at 200% text) | code-review-rerun | **Closed** | `large-text.spec.ts` "P6-N9 banner" passes at 390 and 320 ([074138](../../order-ahead-phone/runs/2026-12-09_074138/summary.md) #29 and #33); the new `button-labels.spec.ts` "Close" check passes too. |
| Code review 11 (option rows wider than the screen) | code-review-rerun | **Closed** | `large-text.spec.ts` "P2 option rows wrap" passes at 390 and 320 (074138 #26 and #30). |
| Code review 12 (`TODO(design-gap DS-T2-cue)`) | code-review-rerun | **Closed** | Comment only in `OrderCard.tsx` (last review). No `TODO(design-gap` in anything I read. |
| Code review 13 (push endpoint by name only) | code-review-rerun | **Closed** | Allow-list, look-alike tests, cap, and now the send-time recheck test (`push.test.ts` lines 104 to 185). |
| Code review 14 (state-map rows) | code-review-rerun | **Closed** | T2-1, T2-2, P6-11b, P6-12a are in the notes' maps (tablet notes section 3.2 lines 133 and 134; phone notes section 4 lines 76 and 77). The spot check below confirms the maps. |
| Code review 15 (empty cart before closed or paused) | code-review-rerun | **Closed** | `checkout.test.ts` lines 68 to 80; contract section 5.6 lines 346 and 358. |
| Setup S-1, S-2, S-3 | code-review-rerun | **Closed** | Three suites ran at once today with no start-up failure. |
| Code review question 2 (phone `target-size` change) | code-review-rerun | **Accepted by the user** (per the Chief of Staff) | Unchanged. |
| Sync issue 1 (phone says "not found" on first load) | sync-check | **Closed** | `large-text.spec.ts` x3 skews and `P6-0c` pass (074138 #34 to #37); cross-device OF7 passes (072717). |
| Sync setup notes 1 to 3 | sync-check | **Closed** | Summaries say "running apps (real stack ...)". |
| **N1** (cart page said "Your cart is empty." with the server unreachable and the phone's date a day off) | final | **Closed** | Code: `PhoneProvider.tsx` `useBasket` lines 109 to 126 (`readBasket(loaded ? day : null)`). Checks: `first-load-cart.spec.ts` x2 pass (074138 #24 and #25, which failed in run 063354); the three P3-12 clock cases (equal, +1, -1) pass and the cart is P3-12, never "empty", then P3-1. Beyond the fix, UX added P3-12 to P3-12b (flow 2026-12-09a), also built and checked (section 3). |
| **N2** (top of a wrapped option row under the sticky header at 320 / 200% text) | final | **Closed** | Code: `OptionChooser.tsx` lines 45 and 152 to 179. Checks: `screens.spec.ts` "320 wide with text at 200%" passes (074138 #47, failed in 063354); `option-row-focus.spec.ts` x6 pass (074138 #38 to #43), including 320 x 360 where rows are taller than the clear area and Shift+Tab. |
| Note: stale version marks (`version.ts` 0.6.6, `index.ts` header 0.6.3) | final note | **Closed** | `version.ts` 0.6.10, `index.ts` header 0.6.10. |
| Note: "Received" badge split mid-word | final note | **Closed** | `button-labels.spec.ts` "Received" passes at 320 and 390 on the order page and in "Your orders" (8 letters measured, no mid-word break). |
| Note: no direct test of the send-time recheck | final note | **Closed** | `push.test.ts` line 152. |
| Note: build notes counts stale | final note | **Closed**, with one leftover (C2) | `docs/build/order-ahead.md` section 12.9 says `push.test.ts` 15; I counted 15 `it(` blocks in the file. |
| Note: `checkout.test.ts` `describe` title omits `invalid` | final note | **Open, trivial** | Line 40 still reads "R1, R2, R3, R4 then G1". Part of C2. |
| Note: `/basket` URL path | final note | **Open, optional** | Unchanged; see notes. |
| Note: contract change not committed | final note | **Open** (git status at the start of this review still lists `docs/ux/order-ahead/order-contract.md` as modified) | Commit it with the phase. |
| Note: reduced motion not run | final note | **Open, optional** | Still not run. |

### 5.2 New issues (both minor, both documentation)

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | Minor | **The phone component spec has no rows for the three new cart states.** The P3 table runs P3-1 to P3-11a and then P4. P3-12 (loading block plus blocked primary), P3-12a and P3-12b (Offline banner `announce="status"` with "Try again", blocked primary with `blocked.basket_loading`) are in the flow, the HTML designs (`p3-basket.html#f-p3-12`, `#f-p3-12a`, `#f-p3-12b`, linked from `index.html`) and the code, but not in the spec that tells UI and Build which parts to use. The spec's header still reads "Design system 0.6.5" and "Source flow ... 2026-12-07b" (and the tablet spec's reads 0.6.4). | `docs/design-system/features/order-ahead-phone.md`, "P3 Your cart" table (lines 95 to 110) and the header (line 3). The Design Systems agent was editing `docs/design-system/` while I reviewed; I re-read the table after my last run and the rows were still absent. | `docs/design-system/README.md` "How to use it" step 2 (feature spec lists every screen and state); brief-level checklist "a feature's component spec covers every screen and state in the UX state inventory" | Design Systems | Three rows (P3-12, P3-12a, P3-12b) with component and variant, tokens, the copy keys (`basket.loading`, `basket.first_load_offline`, `basket.first_load_server`, `blocked.basket_loading`, `common.try_again`), the announcement mode (loading silent; failures `status`, once; focus stays on the heading) and the rule "never lines, prices or total"; the header names the current flow revision and design system version. |
| C2 | Minor | **Build notes still say things that are no longer true.** (a) `docs/build/order-ahead.md` section 12.9, the N1 row: "The flow has no loading state for the cart page ... it shows the heading and the saved lines' cart bar", and the "State-ID audit, follow-up" paragraph: "P3-12, P3-12a and P3-12b ... are not built yet: a separate task". They are built and tested (phone notes section 9; `basket.test.tsx`). (b) The file's own header (lines 3 and 4) still says "Phase 5 step 4" and "Built from design system 0.6.6", and `docs/build/order-ahead-phone.md` line 5 says "design system 0.6.6 docs". (c) `packages/orders/src/checkout.test.ts` line 40: the `describe` title does not name `invalid`. | The files and lines named. | Build notes are the source for reviewers and the next agent (my checklist, "Build agent's implementation notes"); the flow's "no screen says something untrue" does not apply to docs, so this is a documentation issue only. | Build | Section 12.9 points to phone notes section 9 for the cart states (or is corrected), the two header lines name the current phase and design system version, and the `describe` title reads "R1, R2, invalid, R3, R4 then G1". |

## 6. Spot check of state IDs (Build's audit)

I did not redo the audit. I took 23 IDs from the two flows' state tables and checked each against the notes' state map. Where I could, I also opened the test.

| Level | IDs |
| --- | --- |
| Flow row read, notes map row read, **test body read** | Phone: P0-1a, P1-7, P1-8, P1-9, P7-4, P6-11b, P7-5, P7-7 (all in `apps/phone/src/screens/menu.test.tsx`; the test titles carry the IDs and the maps name that file). Tablet and server: OC-5, OC-6, OC-21 (map says "tested on the server"; `apps/server/src/sync.test.ts` has "C2 / OC-5", "C2a / OC-6" and "B1 ... OC-21", with assertions that no `order_updated` reaches the tablet). |
| Flow row, notes map row, **and my own browser check** | P3-12, P3-12a, P3-12b (phone notes section 4 row and section 9; my 18 app checks); T1-8 (tablet notes row; my `sound-banner.spec.ts`). |
| Flow row and notes map row only (test not opened) | Phone: P5-14, P6-21, P6-12a, P6-S3, P2-13. Tablet: T1-7, T5-1, T5-2 (flow rows T1-7, T5-1, T5-2 read; map rows point to `App.test.tsx` and `screens.test.tsx`). |

Result: no ID I checked was missing from its map, and every map row I opened named a real file. Counting the maps themselves, the build notes' maps cover the rows I followed through, including the four "nothing reaches the tablet" states.

## 7. Not checked (needs a person or a real device)

- **Screen readers:** VoiceOver on iPhone and iPad, TalkBack, and a screen reader on the tablet. In particular: the P3-12a, P3-12b, P1-7 and P1-8 failure messages are a `role="status"` element inserted with its text already in it (replacing the loading block, itself a `role="status"`); some screen readers do not announce a live region that appears with its content. My checks prove the DOM (one element, never re-added, never assertive, not via the app live region), not what is spoken. Also the P6-N9 banner read in page order, and what both devices say for the same change.
- **Quantity stepper announcement:** `QuantityStepper.tsx` shows the value in an `<output>` (implicit `role="status"`) and also calls `announce("Quantity {n}")`. A screen reader may speak the new quantity twice. A person should listen (this is a note, not an issue: I did not hear it).
- **Voice control** (Voice Control, Voice Access): "label in name" for every button, including "Close message" against the visible "Close".
- **Real zoom and OS text size:** my 200% check sets `html { font-size: 200% }`; a person should also use browser zoom and the phone's Dynamic Type or font size, at 320 px and on the tablet.
- **Real devices and touch;** vibration; Safari on iPhone and other browsers (Chromium only here).
- **Real push** on Android Chrome over HTTPS and on an iPhone with the site on the Home Screen over HTTPS (send, tap, `tag` replacement), and the unconfirmed `jmt17.google.com` host against a real Chrome Beta or Canary.
- **HTTPS and the iPhone Home Screen install,** the manifest and icons.
- **Tablet sounds** (arrival, start-by, change, the 60-second reminder), **wake lock** and full screen. My T1-8 check removes `AudioContext` to reach the "sounds off" banner; it plays nothing.
- **The LAN setup:** two devices on Wi-Fi with `HOST=0.0.0.0` and `ALLOWED_ORIGINS`.
- **Real time passing:** one real 5-minute choice window and the 10-second undo on two devices (my checks move the dev clock).
- **A truly stopped server or a phone in airplane mode** on first load (my "unreachable" is the server's refusal switch; my "offline" is Playwright's `setOffline`).
- **Not run by me:** `pnpm test` (Build reports 1,176 passed: orders 565, server 102, design-system 207, phone 184, tablet 118), `pnpm lint`, `pnpm build`, `pnpm tokens:check`, and the repo's `e2e` suite (Build reports 19 of 19). I rely on Build's results for those.
- **Reduced motion:** my checks run with motion on.
- **Stale-text search:** with no search tool I covered it by the runtime check (no `£`, "Cancelled", "basket", 24-hour times or dollar-less prices on every screen and state my specs reach) and by reading about 50 source files across both reviews. I found none.

### Open user decisions (not defects)

1. **A passcode or per-device token for the barista role.** The role is chosen by the client; anyone who can reach the server's port with a program can act as the tablet. The origin check constrains browsers only. Decide before the server is reachable from a network you don't control.
2. **Opening hours** (sample 7:30 AM to 5:00 PM, ordering ends 4:30 PM), **the sample menu** (names and prices) and **the time zone** (America/New_York) are placeholders until the owner confirms them.
3. **`jmt17.google.com`** in the push allow-list: a Google push host not confirmed against Chromium's current source (`docs/build/order-ahead.md` section 9.8). Keep it or remove it. It only affects whether those Chrome channels get notifications.
4. **`tests/qa/order-ahead/zz-probe.spec.ts`:** an empty scratch file I cannot delete. Recommended: delete it.

## 8. Questions

1. **Should the three cart states go into the phone feature spec before the PR (C1)?** Why it matters: it is the only reason the docs and the designs disagree, and it is a short edit for Design Systems. Recommended default: yes, add the rows and update the two spec headers, then no further QA run is needed (documentation only).
2. **Delete `tests/qa/order-ahead/zz-probe.spec.ts`?** Recommended default: delete it (the Chief of Staff can; the guard stops me).

## 9. Notes (optional, not issues)

- **The tablet banner at 320 px.** Build's measurement (23 px overflow, "Turn on sounds") is real and accepted; if the tablet app is ever opened in a narrow window, the banner would still scroll sideways at 320 px. Not tested here, by the accepted scope.
- **The `/basket` URL path** shows in the address bar; the flows use "cart" for people. Optional rename of the route to `/cart` (internal names can stay).
- **`docs/ux/order-ahead/order-contract.md` has an uncommitted change** (the Phase 6 clarification in section 5.6), and so does the rest of the working tree (see the start-of-session git status). Commit the contract with the code and the notes so the three land together.
- **Design system docs are at 0.6.11 and the code is at 0.6.10.** This is allowed (`version.ts` says docs may be ahead; 0.6.11 changed wording only), but the next code change should bump all four places together.
- **The tablet T1 heading** reuses the copy key `start.heading` (`OrderList.tsx` line 319; the T0 heading is the same word, "Orders"). Harmless; a separate `list.heading` key would stop a future T0 wording change from changing T1.
- **Review methodology:** the label check measures every letter with a `Range`. Its own self-test (`labels-selftest.spec.ts`) shows it flags a split word and passes a clean break, so the passes above are not vacuous.
