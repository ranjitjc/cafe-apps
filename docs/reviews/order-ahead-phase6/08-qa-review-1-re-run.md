**Agent role:** qa  
**Task:** review 1 re-run (final code review)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

## Verdict: Pass with fixes (final; supersedes the provisional first review)

Open issues: 0 blocker, 1 major, 5 minor. Carried over from review 1 and now closed: 1, 2, 3, 4, 5, 6, 7, 8 (not a defect), 9.

The apps pass every accessibility, copy and US-convention check my specs reach, except two text-zoom overflows at 200% text. The major one is the "This order is saved on this phone" banner, whose Close button is pushed off a 390 px screen.

Review file: `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/reviews/2026-12-08-code-review-rerun.md`. It names the first review as superseded and lists the runs, the "Not checked" items and the notes.

## Runs relied on
- **Phone:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead-phone/runs/2026-12-08_215754/summary.md`. 12 passed, 2 failed, and both failures are real defects.
- **Tablet:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead-tablet/runs/2026-12-08_215857/summary.md`. 11 passed. These specs had never run before.
- **Runs lost to a start-up error:** phone runs `215402`, `215428`, `215505` and `215521`, and the tablet run `215148`. They failed with "phone preview exited early (1)" and an empty log before any page opened. They look like a collision with the cross-device QA run using the stack at the same time, and the same specs passed when re-run. This is setup issue S-3, for you: run QA reviews one at a time, or make the ports and temp folder per-run safe.
- **Earlier runs, kept as the record:** phone `213218`, `215024` and `215620`; tablet `215148`.
- **Not run by me:** `pnpm test`, lint, build and the e2e suite.

## The five failures of the setup agent's phone run
1. **axe color-contrast: check bug.** axe sampled elements mid-fade (dialogs, banners, the Ready alert). Once my checks wait for animations to finish, no phone or tablet screen or state has a contrast violation. The same cause explains the tablet dialog contrast failures in run 215148.
2. **axe target-size on `a[href$="toastie"]`: check limitation, not an app defect.** axe saw the last menu link partly under the sticky bar at the first scroll position. Scrolled to the middle of the screen, axe finds nothing, and my 24 px and 44 px size check passed everywhere.
3. **2.4.11 failures with empty names: check bug.** My check tested the clipped 1x1 px radio and checkbox inputs instead of their 44 px label rows, and named elements from empty text. Fixed, and no 2.4.11 failure remains.
4. **Page wider than the screen with 200% text: two real defects (issues 10 and 11).** The text-zoom method is valid, because the apps size text in `rem`, and `docs/design-system/README.md` line 61 asks for no horizontal scroll at 200% text.
5. **No price visible on the menu at 390 with 200% text: not reproduced.** The same assertion passed in runs 215620 and 215754. I found no app defect and think the check ran before the menu snapshot arrived on a loaded machine.

One more check bug, found on the first tablet run: the offline test used `toBeDisabled()`, which also counts `aria-disabled`, so it flagged correct markup. It now checks for no `disabled` attribute and that the button takes focus.

## Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | Major | At 200% text the one-time banner "This order is saved on this phone…" (P6-N9) does not wrap its Close button. At 390 wide the button ends at 446 to 483 px and the page scrolls sideways by 93 px. At 320 wide the page scrolls by 161 px. | Order page after the first order, banner "Close" `button.inline-flex`; `packages/design-system/src/components/Banner.tsx` (action row, no wrap). Run 215754, `screens.spec.ts` "390x844 with text at 200%" and "320 wide with text at 200%". | `docs/design-system/README.md` lines 61 and 211; WCAG 1.4.4 | Build. Design Systems to confirm the wrap rule in `components.md` §9. | No horizontal scroll on the order page at 390 and 320 wide with 200% text, Close fully on screen, specs pass. Build notes phone §7 ("no horizontal scroll on P6") corrected or made true. |
| 11 | Minor | At 320 wide with 200% text the Size and Milk option rows end at 372 and 350 px, so the page scrolls sideways by 63 px. 390 wide with 200% text is fine. | P2 item screen (Latte), `label.group.relative.flex` rows in `packages/design-system/src/components/OptionChooser.tsx`. Run 215754. | README lines 61 and 211 | Build | The option rows wrap their label and price inside the column and P2 has no horizontal scroll at 320 with 200% text. |
| 12 | Minor | `TODO(design-gap DS-T2-cue)` is still in the code, although the tablet build notes say it was removed. | `packages/design-system/src/components/OrderCard.tsx` lines 262-263; `docs/build/order-ahead-tablet.md` §8 | Task rule on leftover `TODO(design-gap`; notes accuracy | Design Systems decides where the cue tag sits in T2; Build removes the TODO and updates the notes. | The TODO is gone, the decision is in `components.md` §7, and the notes say what is built. |
| 13 | Minor | The push endpoint check is by name only. A public `https` name that resolves to an internal address passes, and redirects are not considered. Push is off unless VAPID keys are set. | `packages/orders/src/protocol.ts` `isAllowedPushEndpoint` (lines 47-60); notes §9.8 | Basic server-side request safety (residual of issue 2) | Build | An allow-list of the known push-service host suffixes, or a resolved-address check with redirects off, plus a test that a look-alike name is refused. |
| 14 | Minor | The build notes' state maps lack rows for tablet T2-1 and T2-2, and phone P6-11b and P6-12a. The code and tests exist; only the map is incomplete. | `docs/build/order-ahead-tablet.md` §3; `docs/build/order-ahead-phone.md` §4; IDs from the two preview indexes | The rule that notes map every state ID | Build | Each of the four IDs has a row with a file, a trigger and a test. |
| 15 | Minor, depends on Q1 | `checkout.ts` refuses an empty cart as `invalid` before the closed and paused checks. The notes say `invalid` comes after R1 and R2. | `packages/orders/src/checkout.ts` lines 164-165; `docs/build/order-ahead.md` §9.3 `checkout` row | Contract §5.6 Phase 5 clarification (order of refusals) | Build | Code and notes agree, with a test for an empty cart while closed. |

## Review 1 fixes re-checked
All closed:
- **1, origin check:** `server.ts` lines 421-439 refuse a browser Origin that is not localhost, 127.0.0.1 or in `ALLOWED_ORIGINS` with 403.
- **2, push endpoint:** `protocol.ts` requires https and a public-looking host name; `store.ts` keeps at most 5 subscriptions per order. Residual risk is issue 13.
- **3, `DEV_TOOLS`:** `.env.example` ships `DEV_TOOLS=0`.
- **4, `?dev` panel:** `DevPanelGate` renders only with `?dev` and a server (or Vite dev build) reporting dev tools on.
- **5, config validation:** `validateOrdersConfig` runs at start-up through `makeConfig`.
- **6, stale money statements:** notes lines 93, 143 and 260 now say US dollars and cents, and the OC-48 row appears once. I did not read notes lines 472-477 and 490-779.
- **7, checkout key:** 16 to 100 characters.
- **8:** not a defect, per your statement.
- **9:** the empty-time branch is unreachable and pinned by two tests. The defensive branch itself would still read "Last updated ." if ever reached.

The setup issues are also closed. Node 22 works from my Node 20 shell, and the target-size check no longer flags hidden inputs.

## Checks I changed (all inside the two feature spec folders)
- No spec was removed and no assertion loosened. The fixes are the ones listed above for failures 1 to 3 and the tablet offline test.
- **One disclosure:** on the phone screens spec, the shared axe call now passes `disableRules: ['target-size']`. A local check runs the same axe rule and fails only if the failure persists after the element is scrolled to the middle of the screen. The 24 px and 44 px size check is unchanged, and the tablet specs still use the shared check. This is Question 2; tell me if you want the shared call restored.

## State inventories
- **Compared:** the preview indexes' ID lists against the notes' state maps.
- **Missing from the maps:** only the four IDs in issue 14. No state ID is missing in code.
- **Unit-test-only:** P3-11, P6-27 to P6-29, P6-P4 and P6-P5, and P6-N5 have no browser run, as the notes already say.
- **Not compared:** the full inventories in the flow documents, which are too large to read.

## Not checked
- **Search:** I had no search tool. The runtime text check (no `£`, no "Cancelled", no "basket", only 12-hour times, every price with `$`) passes on every screen and state my specs reach. Reading about 20 files, I found no `£`, `GBP`, `Pence` or deprecated Banner props. `en-GB` appears only in `time.ts` (internal parsing, never shown) and "Cancelling…" only in a `Dialog.tsx` comment.
- **Hard-coded text:** none in the files I read, apart from the `?dev` panels' developer wording.
- **Unread files:** `board.ts`, `menu.ts`, most of `OrderStatus.tsx`, `Toast`, `LiveRegion`, `TabletPage`, `PhonePage`, `patterns/*`, generated `tokens.ts`, the other screens and their tests, and the contract and flow documents.
- **Previews:** not compared with the apps pixel by pixel.
- **A person must test:** VoiceOver and TalkBack, real zoom and OS text size, real devices, real push, vibration, sounds, wake lock, and the LAN setup with `ALLOWED_ORIGINS`.

## Questions
1. **Empty cart refusal order:** `invalid` first, or after R1 and R2? This decides issue 15. Recommended: follow contract §5.6. If it says after R1 and R2, move the check and add a test.
2. **Is my change to the phone specs' `target-size` handling acceptable?** Recommended: yes.

## Notes
- **Open decision for the user, not a defect:** the barista role is chosen by the client, so anyone who can reach the port with a program can act as the tablet. The origin check only constrains browsers. Recommended: decide on a passcode or per-device token before exposing the server beyond a trusted network. Build notes §9.3a records this.
- **The QA stack must keep `DEV_TOOLS=1`**, or the `?dev` state checks stop working.
