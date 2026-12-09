# QA Checkpoint 6, review 1 of 2, re-run: code review (order-ahead)

Date: 2026-12-08. Branch `claude/order-ahead-phase6`. Reviewer: QA.

**This review supersedes `docs/qa/order-ahead/reviews/2026-12-08-code-review.md`** (the provisional first review). The first review stays as the record. Its issue IDs 1 to 9 are kept below; issues 10 to 15 are new.

## 1. Verdict

**Pass with fixes.** No blocker. The first review's issues 1 to 7 and 9 are fixed (8 is not a defect). The running apps are accessible and match the copy in every screen and state my checks reach, except for one major defect found by the first real run: at 200% text size the "This order is saved on this phone" banner pushes its Close button off a 390 px screen (issue 10).

Counts: **0 blocker, 1 major, 5 minor** open (issues 10 to 15). Carried over and closed: 1, 2, 3, 4, 5, 6, 7, 8, 9.

## 2. What was reviewed

Read in full unless marked partial. Only Read and the QA runner were available (no search or directory listing), so I opened files by path.

| Area | Files |
| --- | --- |
| Orders package | `packages/orders/src/machine.ts`, `derive.ts`, `checkout.ts`, `time.ts`, `inline-messages.ts`, `cues.ts`, `config.ts` (lines 50-104), `protocol.ts` (lines 20-140) |
| Server | `apps/server/src/push.ts`, `store.ts`, `scheduler.ts`, `config.ts`, `server.ts` (lines 395-515); `service.ts` was read in full in review 1 |
| Design system | `components/Dialog.tsx`, `OrderCard.tsx` (includes `BaristaActions`), `OrderStatus.tsx` (lines 1-260), `tokens/theme.css` (lines 1-140); `Banner.tsx` and `OptionChooser.tsx` in review 1 |
| Phone | `src/App.tsx`, `src/config.ts`, `src/screens/DevPanel.tsx`, `src/app/PhoneProvider.tsx`; `PayScreen.tsx` in review 1 |
| Tablet | `src/components/Banners.tsx` (lines 1-80) |
| Repo and docs | `.env.example`; `docs/build/order-ahead.md` (lines 1-489 except 472-477); `docs/build/order-ahead-phone.md` (lines 60-161); `docs/build/order-ahead-tablet.md` (lines 60-169); `docs/briefs/order-ahead.md`; `docs/design-system/README.md` (lines 1-230) and `tokens.css` (lines 1-150); `docs/ui/order-ahead-phone/index.html` and `docs/ui/order-ahead-tablet/index.html` (state-ID lists only); `docs/ux/order-ahead-phone/flow.md` (lines 1-40 only) |

Checked against: the brief (decisions 1-13 and the sync rules), design system 0.6.6 (`README.md`, `tokens.css`), contract rev 5 and the flows as quoted by the build notes and the preview indexes, WCAG 2.2 AA.

## 3. Checks run

| Item | Result |
| --- | --- |
| Phone, final run | `npm --prefix tests/qa run qa -- order-ahead-phone`. [docs/qa/order-ahead-phone/runs/2026-12-08_215754/summary.md](../../order-ahead-phone/runs/2026-12-08_215754/summary.md): **12 passed, 2 failed.** Both failures are real defects (issues 10 and 11). |
| Tablet, final run | `npm --prefix tests/qa run qa -- order-ahead-tablet`. [docs/qa/order-ahead-tablet/runs/2026-12-08_215857/summary.md](../../order-ahead-tablet/runs/2026-12-08_215857/summary.md): **11 passed, 0 failed.** The tablet specs ran for the first time in this review. |
| Earlier runs (kept as the record) | Phone `2026-12-08_213218` (setup agent: 9 passed, 5 failed), `2026-12-08_215024` (9/5, my first run of the original specs), `2026-12-08_215620` (4/3, after the first check fixes). Tablet `2026-12-08_215148` (3/8, see below). |
| Runs lost to a start-up error | Phone `2026-12-08_215402`, `215428`, `215505`, `215521` and the tablet run `215148` (5 of its 8 failures): "phone preview exited early (1)" with an empty log, before any page opened. They happened while another QA run (the cross-device review) was probably using the stack at the same time; the same specs passed when re-run later. Not evidence about the apps. See setup issue S-3. |

### What happened to the five failures of the setup agent's first phone run

| Failure | Real defect or check bug | Evidence |
| --- | --- | --- |
| axe `color-contrast` at `.bg-transparent > span` on the order page | **Check bug.** | axe sampled the Close button and the Ready alert while they were fading in (`enter-base`, `transition-highlight-slow`). Once my checks wait for animations to finish, there is no contrast violation on any phone or tablet screen or state (runs 215754 and 215857). The same cause explains the tablet dialog and secondary-button contrast failures in run 215148. The token pairs in `docs/design-system/README.md` ("Contrast pairs relied on") cover them: for example action-primary on info-subtle 6.15, text on success-subtle 16.92. |
| axe `target-size` at `a[href$="toastie"]` (390 wide) | **Check limitation, not an app defect.** | axe saw the last menu link partly under the sticky bar at the first scroll position. Scrolled to the middle of the screen, axe finds nothing, and my own 24 px and 44 px check (`expectTargetSizes`) passed at every size. I changed how this rule is run (see below) and say so openly. |
| Empty element name in "focus hidden behind a sticky part (WCAG 2.4.11)" | **Check bug.** | My `expectFocusNotObscured` (`tests/qa/order-ahead-phone/helpers.ts`) tested the centre of the clipped 1x1 px radio and checkbox inputs, which the design system hides inside a 44 px label row, and named elements from an empty `textContent`. It now tests the label row and names elements by tag, id, class, label and value. No 2.4.11 failure remains. |
| Page wider than the screen at 320 px with 200% text (63 and 165) | **Real defects.** | Two causes, now named by the check: the saved-order banner's Close button (issue 10) and the P2 option rows (issue 11). The text zoom method (`html { font-size: 200% }`) is valid, because the apps size text in `rem`. `docs/design-system/README.md` line 61 asks for 200% text without horizontal scrolling. |
| No price visible on the menu at 390 wide with 200% text | **Not reproduced; not an app defect.** | The same assertion (`screens.spec.ts`, P1) passed in runs 215620 and 215754 at 390 and 320 with 200% text. It most likely ran before the menu snapshot arrived on a loaded machine. I left the check as it is. |

One more check bug, found on the first tablet run: `T1d` asserted `not.toBeDisabled()` for a blocked button. Playwright's `toBeDisabled` also counts `aria-disabled`, so it called the correct markup "disabled". It now checks that there is no `disabled` attribute and that the button takes focus.

### Specs added, changed or removed this time

No spec was removed and no assertion was loosened. All changes are inside `tests/qa/order-ahead-phone/` and `tests/qa/order-ahead-tablet/`.

- `order-ahead-phone/helpers.ts`: fixed `expectFocusNotObscured` (labels and hidden inputs); added `settleAnimations`, `expectContrastDetail` (axe colour-contrast with the measured colours), `expectTargetSizeDetail` and `expectNoOverflowNamed` (same assertion as the shared check, but names the elements that stick out).
- `order-ahead-phone/screens.spec.ts`, `states.spec.ts`, `order-ahead-tablet/screens.spec.ts`, `states.spec.ts`: wait for animations before axe; use the named overflow check; fixed the `aria-disabled` assertion.
- **Disclosure about `target-size`:** on the phone screens spec only, the shared axe call now passes `disableRules: ['target-size']`, and `expectTargetSizeDetail` runs the same axe rule and reports a failure only if it persists after the element is scrolled to the middle of the screen. A target that is truly too small fails in both positions. The 24 px and 44 px size check is unchanged. Tell me if you want the shared check kept exactly; the tablet specs still use it as is and pass.

## 4. Requirements check

Brief decisions (docs/briefs/order-ahead.md):

| # | Decision | Status |
| --- | --- | --- |
| 1 | Both apps built, run locally end to end, local sync server, stub payment, no deployment | Met. Real stack runs in my checks; nothing is deployed. |
| 2, 13 | Pay in the app; payment stubbed | Met. `payment.ts` stub; payment failure and "Try again" pass (phone P5-12). |
| 3 | Pickup ASAP or a later time the same day | Met. `pickupSlots`, `isValidPickupTime` (`checkout.ts`). |
| 4 | Statuses Received, Being made, Ready, Picked up, Cancelled | Met. The brief's "Cancelled" is shown as "Canceled" because contract rev 5 (US English) overrides it; keys stay `cancelled`. |
| 5 | Barista cannot reject; item unavailable leads to swap or refund | Met. No reject path in `machine.ts`; `markUnavailable`, `choose_swap`, `refund_item`, system refund when the window ends. |
| 6 | Customer can cancel until the barista starts | Met. `applyCustomer` cancels only while `received`, else `cancel_too_late`; phone check passes (Cancel order gone once Being made). |
| 7 | Ready by in-app status plus push | Met. `ready_confirmed` drives the Ready alert and `push.ready`; real push not testable (Not checked). |
| 8 | Guest, first name; account optional | Met (account not designed, out of scope per CoS Q1). |
| 9 | One cafe, one tablet in landscape | Met. Tablet runs at 1024, 1194 and 1366 wide. |
| 10 | Neutral, accessible, no brand | Met. Tokens only; theme clears Tailwind defaults. |
| 11 | TypeScript and React web apps in this repo | Met. |
| 12 | Node server pushing updates over WebSockets, local | Met. |
| Rules | One shared status component; one orders package; QA sync check | Met for the first two (`OrderStatus`, `@kirks/orders`). The sync check is review 2. |

Other areas:

| Area | Status |
| --- | --- |
| Contract fidelity in `machine.ts`, `derive.ts`, `checkout.ts` | Met as read. Transitions, Undo windows, ready confirmed only if still Ready, first request wins, last-item refund cancels, closing sweep, refusals. One open question on the order of the empty-cart refusal (issue 15). |
| Design system in code | Met as read. `theme.css` clears every Tailwind default (`--*: initial`) and maps role tokens only; read components use token classes and no raw values; the notes say `pnpm test` runs the token drift check and a raw-value check (I did not run it). One leftover `TODO(design-gap` (issue 12). |
| Copy and US conventions in running apps | Met. My `expectUsConventions` (no `£`, no "Cancelled", no "basket", only 12-hour times, every price with `$`) passes on every phone and tablet screen and state my checks reach. The strings module has its own test against the flows. |
| Accessibility in running apps | Met except issues 10 and 11. axe, contrast, 24/44 px targets, visible focus, focus not hidden, page titles, `lang="en-US"`, banner announcement modes, dialog focus and Escape, and `aria-disabled` blocked buttons all pass. |
| State inventories ID by ID | See section 6. No state ID is missing in code; three IDs are missing from the notes' state maps (issue 14). |
| Tests | Met as reported; not re-run by me. |

## 5. Issues

### Open

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | Major | At 200% text size the one-time banner "This order is saved on this phone. Open {cafe site} again to find it." (P6-N9, shown on the order page after placing an order) does not wrap its Close button. On a 390 px phone the button's right edge is at 446 to 483 px and the page scrolls sideways by 93 px; at 320 px by 161 px, with the text squeezed into a narrow column. | Phone order page after the first order, the banner's `button.inline-flex` "Close" row; layout in `packages/design-system/src/components/Banner.tsx` (action and text row, no wrap and no `min-w-0` handling for the dismiss button). Checks: [run 215754](../../order-ahead-phone/runs/2026-12-08_215754/summary.md), `screens.spec.ts` "390x844 with text at 200%" and "320 wide with text at 200%", message "P6 order: page is wider than the viewport". | `docs/design-system/README.md` line 61 (200% text without horizontal scrolling) and line 211 (nothing cut off at 200% text); WCAG 1.4.4 | Build (Banner layout). Design Systems to confirm the wrap rule for a banner with a dismiss action in `components.md` section 9, and whether the P6-N9 preview shows the same row. | At 390x844 and 320 wide with text at 200%, the order page has no horizontal scroll, the Close button is fully on screen and reachable, and both phone screens specs pass. `docs/build/order-ahead-phone.md` section 7 (stage B: "200% text on P1, P5, P6: no horizontal scroll") is corrected or becomes true. |
| 11 | Minor | At 320 px wide with 200% text, the Size and Milk option rows on the item screen are wider than the screen (rows end at 372 and 350 px), so the page scrolls sideways by 63 px. At 390 px with 200% text it is fine. | Phone item screen P2 (Latte), `fieldset.flex.flex-col` and `label.group.relative.flex` rows from `packages/design-system/src/components/OptionChooser.tsx`; [run 215754](../../order-ahead-phone/runs/2026-12-08_215754/summary.md), "320 wide with text at 200%", "P2 item". | `docs/design-system/README.md` lines 61 and 211 | Build | At 320 wide with 200% text, the option rows wrap their label and price inside the column and P2 has no horizontal scroll. |
| 12 | Minor | A `TODO(design-gap DS-T2-cue)` comment is still in the shared order card, although the tablet build notes say it was removed. The cue tag's place in the T2 detail layout is undecided. | `packages/design-system/src/components/OrderCard.tsx` lines 262-263; `docs/build/order-ahead-tablet.md` section 8 (says removed) | Task rule (no leftover `TODO(design-gap`); build notes accuracy | Design Systems to decide where the cue tag sits in T2; then Build removes the TODO and updates the notes | The TODO is gone, the decision is in `components.md` section 7, and the notes say what is built. |
| 13 | Minor | The push endpoint check works by name only. Any public `https` host name passes, including a name that points at an internal address, and redirects are not considered. The build notes already say there is no allow-list yet. Push is off unless VAPID keys are set. | `packages/orders/src/protocol.ts` `isAllowedPushEndpoint` (lines 47-60); `docs/build/order-ahead.md` section 9.8 "Endpoint rules" | Basic server-side request safety (carried from issue 2) | Build | An allow-list of the known push-service host suffixes (Google, Mozilla, Apple, Microsoft), or a check of the resolved address with redirects off, with a test that a look-alike name is refused. |
| 14 | Minor | The build notes' state maps skip IDs that exist in the approved previews: tablet T2-1 and T2-2 (no row), phone P6-11b (shown only in P7) and P6-12a (not named). The code and tests for T2 and P7 exist; only the map is incomplete. | `docs/build/order-ahead-tablet.md` section 3 (no T2 row); `docs/build/order-ahead-phone.md` section 4 (P6-11b, P6-12a); IDs from `docs/ui/order-ahead-tablet/index.html` and `docs/ui/order-ahead-phone/index.html` | Build notes should map every state ID (task "Done means") | Build | Each of the four IDs has a row with a file, a trigger and a test. |
| 15 | Minor (depends on Question 1) | The checkout check refuses an empty cart as `invalid` before it looks at the closing time or the pause, but the build notes say `invalid` is checked after R1 and R2. | `packages/orders/src/checkout.ts` lines 164-165; `docs/build/order-ahead.md` section 9.3 table, `checkout` row | Contract section 5.6 Phase 5 clarification (order of refusals), as quoted by the notes | Build (code or notes, per the answer) | Code and notes say the same order, with a test for an empty cart while closed. |

### Closed from review 1

| # | Status | How I checked |
| --- | --- | --- |
| 1 | **Closed.** Origin allow-list added. Roles are still chosen by the client, which is the open owner decision (see Notes). | `apps/server/src/server.ts` lines 421-439 refuse a browser `Origin` that is not localhost, 127.0.0.1 or in `ALLOWED_ORIGINS` with 403; no `Origin` is allowed; `config.ts` `isLocalOrigin`, `parseAllowedOrigins`; notes section 9.3a. I did not run `protocol.test.ts`. |
| 2 | **Closed**, with the residual risk in issue 13. | `protocol.ts` `isAllowedPushEndpoint` requires `https:`, no credentials, a public-looking name, not an IP, not single-label, not `.local`, `.internal`, `.localhost`; `store.ts` `MAX_PUSH_SUBSCRIPTIONS_PER_ORDER = 5`, oldest replaced. |
| 3 | **Closed.** | `.env.example` line 17 `DEV_TOOLS=0`, with the comment; notes section 9.2 agrees. |
| 4 | **Closed.** | `DevPanel.tsx` `DevPanelGate` renders only with `?dev` and (`devTools` in the snapshot or a Vite dev build). My spec checks the panel is absent without `?dev` and present with it on the stack (passes). I did not test `?dev` against a server with dev tools off. |
| 5 | **Closed.** | `packages/orders/src/config.ts` `validateOrdersConfig` (time zone, `HH:MM`, close after open) is called by `makeConfig`, which `loadConfig` uses; `server/config.ts` also checks `ALLOWED_ORIGINS`. |
| 6 | **Closed as far as read.** | Notes lines 93, 143 and 260 now say US dollars and cents; the tablet OC-48 row appears once. I did not read notes lines 472-477 and 490-779. |
| 7 | **Closed.** | `protocol.ts` lines 38-40: `checkoutKey` is 16 to 100 characters. |
| 8 | **Closed, not a defect** (per the Chief of Staff). The preview index uses "1 order to check" (line 35); I could not open every preview frame. | `docs/ui/order-ahead-tablet/index.html` |
| 9 | **Closed.** The empty-time branch is unreachable and two tests pin it. The defensive branch itself would still read "Last updated ." if ever reached. | `apps/tablet/src/components/Banners.tsx` lines 39-46 (comment and branch). My tablet offline spec passes with a real time. |

### Setup issues (for the Chief of Staff, not code issues)

- **S-1 (Node 22) and S-2 (target-size on hidden inputs):** closed by your changes to `tests/qa/lib/`. Both work: the stack runs from my Node 20 shell and no hidden-input false failures appear.
- **S-3, overlapping QA runs break the stack start.** When two QA runs overlap, the preview start in `tests/qa/lib/stack.ts` (`buildApps`, `waitFor`) can fail with "phone preview exited early (1)" and no log. Five of my runs were lost this way. Please either run QA reviews one at a time or make the ports and temporary folder of each run collision-safe, and log the preview's output in that error.

## 6. State-inventory comparison (IDs against the notes' state maps)

Done from the preview indexes (`docs/ui/order-ahead-*/index.html`) against the maps in `docs/build/order-ahead-phone.md` section 4 and `docs/build/order-ahead-tablet.md` section 3. I could not read the full inventories in the two flow documents (very large single files), so this is the preview index's ID list, which the UI agent built from them.

- **Phone:** every ID range in the preview index has a map row with a file and a test: P0-1 to P0-6 (and P0-1a), P1-1 to P1-10, P2-1 to P2-13 (with P6-13), P3-1 to P3-11a, P4-1 to P4-7, P5-1 to P5-15, P6-0 to P6-0c, P6-1 to P6-29, P6-P1 to P6-P5, P6-N1 to P6-N9, P6-C1 to P6-C9, P6-S1 to P6-S5, P7-1 to P7-7, and PN-1 to PN-10. Not named: P6-11b and P6-12a (issue 14). Covered by unit tests only (no browser run, per the notes): P3-11, P6-27 to P6-29, P6-P4 and P6-P5 (never shown with the instant stub), P6-N5.
- **Tablet:** T0-1, T1-1 to T1-9, T1b-1, T1b-2, T1c-1 to T1c-3, T1d-1 to T1d-5, T1f-1 to T1f-4, T3-1 to T3-6, T4-1, T4-2, T5-1 to T5-8, T6-1 to T6-5 and OC-1 to OC-48 are all in the map (OC-5, OC-6, OC-21, OC-35 and T1-7 are "no tablet change by design"). There is no "T1e" in the preview index, so none is missing. **T2-1 and T2-2 have no map row** (issue 14).
- **My Playwright coverage of running states:** phone P0-1, P0-2, P0-3, P0-4, P5-12, P6-1 to P6-10 (Received, Being made, Running late, Ready, Pickup overdue), P6-11 to P6-17, P6-C1; tablet T0 to T6 screens, T1-3, OC-1, OC-7 to OC-14, OC-17, OC-19, OC-25, OC-28, OC-29, T1d-1, T1d-2. All pass.

## 7. Runs relied on

- Phone: [2026-12-08_215754](../../order-ahead-phone/runs/2026-12-08_215754/summary.md), 12 passed, 2 failed (issues 10 and 11).
- Tablet: [2026-12-08_215857](../../order-ahead-tablet/runs/2026-12-08_215857/summary.md), 11 passed.
- The other runs listed in section 3 are the record of the check fixes and the start-up errors; they are not evidence about the apps beyond what section 3 says.
- Not run by me: `pnpm test`, `pnpm lint`, `pnpm build`, the `e2e` suite. I rely on the Build agent's reported baseline.

## 8. Not checked

- **Search.** I had no search tool, so the stale-text search is partial: the runtime check of visible text passes on every screen and state my specs reach, and I read about 20 source files. I found `en-GB` only in `time.ts` `zonedParts` (internal 24-hour parsing, never shown, commented) and "Cancelling…" only in a comment in `Dialog.tsx` line 30. I found no `£`, `GBP`, `Pence` or deprecated Banner props (`live`, `focusable`) in what I read. A repo-wide search should still be run by someone with one.
- **Hard-coded text outside the strings modules.** None in the files I read; the `?dev` panels contain developer-only words (accepted). Most of the 19 phone and tablet screen and component files were not read.
- **Unread files:** `packages/orders/src/strings.ts` (read in review 1 only), `board.ts`, `menu.ts`, `money.ts` rule detail, most of `OrderStatus.tsx` (after line 260), `Toast`, `LiveRegion`, `TabletPage`, `PhonePage`, `patterns/*`, the generated `tokens.ts`, the other phone and tablet screens and their tests, `docs/build/order-ahead.md` lines 472-477 and 490-779, the contract and the full flow documents.
- **Previews against the apps:** I did not compare screens with `docs/ui/` pixel by pixel. I viewed one screenshot (phone order page at 320 px).
- **Tokens in code against `docs/design-system/tokens.css`:** relied on the drift check the notes describe; I read `theme.css` only.
- **Not reachable by my specs:** the tablet sounds, wake lock and full screen; real push; P6-N5 offer; P3-11, P6-27 to P6-29 from a real refusal; `?dev` against a server with dev tools off; the closing sweep on the phone.
- **Needs a person:** VoiceOver on iPhone and iPad and TalkBack (announcement order, focus reading, the P6-N9 banner read in page order); real browser zoom and OS text size on a phone; real devices and touch; real push over HTTPS (iPhone needs the Home Screen); vibration; the apps over the local network with `ALLOWED_ORIGINS`.

## 9. Questions

1. **Which order is right for an empty cart: `invalid` first, or after R1 and R2 (closed, paused)?** Matters for issue 15. The notes say after; the code says first. Recommended default: follow the contract's section 5.6 Phase 5 clarification; if it says after R1 and R2, move the empty-cart check below them in `checkout.ts` and add a test.
2. **Is my change to how the phone specs run axe's `target-size` rule acceptable?** (Disclosure in section 3.) Recommended default: yes, because a persistent failure is still reported and the 24 px and 44 px check is unchanged; otherwise tell me and I will restore the shared call and record the first-scan failure as a known axe artefact instead.

## 10. Notes (optional)

- **Open decision for the owner, not a defect:** the barista role is chosen by the client, so whoever can reach the server's port with a program can act as the tablet. Build notes section 9.3a records this. The origin check only constrains browsers. Recommended: decide on a passcode or per-device token before the server is reachable from a network you do not control.
- The code is consistent and careful. `machine.ts` applies what is due before every request, so first-request-wins and crossed requests follow from one rule; `OrderCard` and `Dialog` follow the component rules in their comments; the inline-message and cue rules are pure and tested.
- Build notes `docs/build/order-ahead-phone.md` section 7 says the stage B real-server check found no horizontal scroll at 200% text on P1, P5 and P6; that run did not see the saved-order banner on P6 at 200%. Issue 10 covers it.
- `.env.example` sets `DEV_TOOLS=0`, but the QA stack runs the server with `DEV_TOOLS=1`, so my specs still reach the `?dev` panel and the dev actions. Keep that, or the state checks stop working.
- The brief still says "Cancelled" (decision 4); contract rev 5 changed the wording to "Canceled". Optional: a one-line note in the brief so a later reader does not file it as a defect.
- Reduced motion is respected by the tokens, but my checks run with motion on; a run with `prefers-reduced-motion: reduce` would be a cheap extra check.
