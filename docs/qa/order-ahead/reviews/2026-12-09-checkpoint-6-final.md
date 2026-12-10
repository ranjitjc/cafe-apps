# QA Checkpoint 6, final re-check (order-ahead)

Date: 2026-12-09. Branch `claude/order-ahead-phase6`. Reviewer: QA.

## 1. Verdict

**Pass with fixes.** No blocker and no major issue is open. Every issue from the two earlier reviews is closed (code review issues 1 to 15, sync issue 1), and the final runs found two new minor defects (N1, N2), both in the phone and both owned by Build.

**This verdict supersedes both earlier Checkpoint 6 verdicts**: `docs/qa/order-ahead/reviews/2026-12-08-code-review-rerun.md` (pass with fixes, 1 major and 5 minor open) and `docs/qa/order-ahead/reviews/2026-12-08-sync-check.md` (pass with fixes, 1 minor open). Those reviews stay as the record.

Open now: **0 blocker, 0 major, 2 minor** (N1, N2).

## 2. What was reviewed

Checked against: the brief (`docs/briefs/order-ahead.md`), contract rev 5 plus its Phase 6 clarification (`docs/ux/order-ahead/order-contract.md` section 5.6), both flows (`docs/ux/order-ahead-phone/flow.md`, `docs/ux/order-ahead-tablet/flow.md`), design system `README.md`, `tokens.css`, `components.md` (0.6.7), WCAG 2.2 AA, and the build notes.

Read this time (in full unless marked): `packages/orders/src/protocol.ts` (lines 1-260), `protocol.test.ts`, `checkout.ts` (lines 120-229), `checkout.test.ts` (lines 1-200), `board.ts`, `menu.ts`; `apps/server/src/push.ts`, `push.test.ts`, `store.ts` (lines 1-285), `server.ts` (lines 1-140 and 380-565); `packages/design-system/src/components/Banner.tsx`, `OptionChooser.tsx`, `Toast.tsx`, `LiveRegion.tsx`, `OrderStatus.tsx` (lines 255-413), `OrderCard.tsx` (lines 225-295), `patterns/PageLayout.tsx` (holds `PhonePage` and `TabletPage`), `hooks/useStickyOffsets.ts`, `tokens/theme.css`, `version.ts`, `index.ts`; `apps/phone/src/app/PhoneProvider.tsx`, `screens/OrderScreen.tsx` (lines 1-330), `screens/BasketScreen.tsx`; `apps/tablet/src/screens/MenuScreen.tsx`; `docs/build/order-ahead.md` (lines 395-509), `docs/build/order-ahead-phone.md` (lines 55-163), `docs/build/order-ahead-tablet.md` (lines 45-135); contract lines 1-35 and 340-419; phone flow lines 1-270.

## 3. Checks run

Commands: `npm --prefix tests/qa run qa -- order-ahead-phone`, `-- order-ahead-tablet`, `-- order-ahead`. The tablet and cross-device suites ran at the same time as the first phone run; the shared stack worked (no start-up failures in any run today, which closes setup issue S-3).

| Suite | Final run | Result |
| --- | --- | --- |
| Tablet | [docs/qa/order-ahead-tablet/runs/2026-12-09_062312/summary.md](../../order-ahead-tablet/runs/2026-12-09_062312/summary.md) | **11 passed, 0 failed** |
| Cross-device | [docs/qa/order-ahead/runs/2026-12-09_062312/summary.md](../runs/2026-12-09_062312/summary.md) | **67 passed, 0 failed** (5.5 minutes). The first-load check OF7 now passes: sync issue 1 is fixed. |
| Phone | [docs/qa/order-ahead-phone/runs/2026-12-09_063354/summary.md](../../order-ahead-phone/runs/2026-12-09_063354/summary.md) | **25 passed, 3 failed** (28 checks). The 3 failures are real defects: N1 (two checks) and N2 (one check). |

Other phone runs today (kept as the record): `2026-12-09_062312` (13 passed, 1 failed, before I added specs), `2026-12-09_062604` (22 passed, 4 failed: three of the failures were bugs in my new checks, below), `2026-12-09_062849` (25 passed, 1 failed, after fixing them), `2026-12-09_063303` (the two new cart checks alone, both failed: N1).

### Failures, classified

| Failure | Class | Evidence |
| --- | --- | --- |
| `screens.spec.ts` "320 wide with text at 200%": focus hidden behind the sticky header, on the Extra shot and Vanilla syrup rows of P2 (all four runs) | **Real defect, minor (N2).** | The 320 wide / 200% run used to stop earlier on the sideways scroll; with the rows now wrapping (issue 11 fixed), the page gets taller and the focus check reaches these rows. The strict check (top 8 px of the row covered) fails. The WCAG 2.4.11 AA minimum (not entirely hidden) holds: my new AA-level check passes at 390 and 320. |
| `first-load-cart.spec.ts`, both checks | **Real defect, minor (N1).** | The cart page says "Your cart is empty." while the server is unreachable and the phone's date differs from the server's. The saved Latte appears once the server answers (the later assertion in the same test passes). |
| `large-text.spec.ts` P2 Tab check (first run) | **Bug in my check.** | It counted the "Back to menu" link, which sits inside the sticky header, as hidden by the header. It now skips elements inside `[data-part="sticky-top"]`. |
| `large-text.spec.ts` P6-N9 banner at 320 (first run) | **Bug in my check.** | I had asserted the message is wider than 40% of the screen. That number was my own, not a requirement. At 320 px with 200% text the message is about 124 px wide (page margin, card padding and the icon are in rem). I removed the assertion and record the width as an annotation. The assertions that matter (Close button inside the viewport, no sideways scroll, focus back on the Order heading after Close) were not changed. |

### Specs added, changed, removed

No spec was removed, and no existing assertion was loosened. In `tests/qa/order-ahead-phone/`:

- **Added `large-text.spec.ts` (12 checks).** At 390 and 320 wide with text at 200%: P2 option rows stay inside the column, controls and prices stay on screen, and the radio dot still shows (issue 11); a Tab pass over P2 that checks no focused row is entirely under the sticky header; a three-line P3 cart (issue 11 follow-up); the P6-N9 banner Close button stays on screen and focus returns to the Order heading after Close (issue 10). Plus first load with the server unreachable and the phone clock a day ahead, a day behind and two days ahead: P6-0b wording, never "not found", the order returns by itself (sync issue 1); and P6-0c for an order the phone never saved.
- **Added `first-load-cart.spec.ts` (2 checks):** the cart on first load with the phone clock a day off (N1).
- The tablet menu row at 200% text is covered by the existing `order-ahead-tablet/screens.spec.ts` (T5 at 1194 and 1024 wide with text at 200%).
- `tests/qa/order-ahead/zz-probe.spec.ts` is untouched (empty scratch file; the Chief of Staff or user decides).

## 4. Requirements check

| Requirement | Status |
| --- | --- |
| Both earlier reviews' requirement tables (brief decisions 1-13, contract, components.md section 8) | Still met (unchanged code paths pass the 67 cross-device and 11 tablet checks). |
| Phone: 320 px and 200% text without sideways scrolling (`docs/design-system/README.md` line 61 and line 211) | **Met** for P1 to P6, the P6-N9 banner, the three-line cart and the tablet T2 and T5 (issues 10 and 11 closed). |
| Phone: the cart stays until paid or the day ends (flow F7); no screen says something untrue (flow "Exits") | **Partly met**: N1 (cart page says empty while the server is unreachable and the phone's date is off). |
| Focus never hidden behind a sticky part (`patterns.md` section 1; WCAG 2.4.11) | **Met at the AA level**; the stricter design-system intent is partly met (N2). |
| Contract section 5.5 "Offline on first load" (phone) | **Met** (OF7 passes; three skews pass). |
| Contract section 5.6 order of refusals | **Met** (R1, R2, `invalid`, R3, R4, G1 in code, test and contract). |
| Push endpoints safe (code review issue 13) | **Met** (section 5 below). |
| No leftover `TODO(design-gap` | **Met** in everything I read (see "Not checked" for the search limit). |

## 5. Issues, every one from both reviews, and new ones

### 5.1 Carried issues

| # | Source | Status | Evidence |
| --- | --- | --- | --- |
| Code review 1 to 9 | code-review-rerun | **Closed** (unchanged) | See that review, section 5 "Closed from review 1". Nothing I read this time reopened one. |
| Code review 10 (banner Close pushes the page sideways at 200% text) | code-review-rerun | **Closed** | `Banner.tsx`: the container is `flex flex-wrap`; the icon and message form one `row-leading` group and the Close button wraps under it. `large-text.spec.ts` "P6-N9 banner" passes at 390 and 320 (Close inside the viewport, no sideways scroll, Close removes the banner and focus returns to "Order {n}"). `screens.spec.ts` P6 at 320 / 200% has no overflow. Runs 062849 and 063354. |
| Code review 11 (option rows wider than the screen at 320 / 200%) | code-review-rerun | **Closed** | `OptionChooser.tsx`: `fieldset ... min-w-0`, label span `min-w-0 flex-1 flex-wrap`, text `wrap-anywhere`. `large-text.spec.ts` "P2 option rows wrap" passes at 390 and 320; `screens.spec.ts` no overflow on P2. The 2.4.11 side effect of the taller rows is new issue N2. |
| Code review 12 (`TODO(design-gap DS-T2-cue)`) | code-review-rerun | **Closed** | `OrderCard.tsx` lines 262-264 now hold a comment stating the placement (first in the main column, `components.md` section 8, 0.6.6). No TODO. |
| Code review 13 (push endpoint by name only) | code-review-rerun | **Closed** | Section 6 below. |
| Code review 14 (state-map rows) | code-review-rerun | **Closed** | `docs/build/order-ahead-tablet.md` section 3 lines 133-134 (T2-1, T2-2, with tests named in `screens.test.tsx`); `docs/build/order-ahead-phone.md` section 4 lines 75-76 (P6-11b in `YourOrders.tsx`, P6-12a in `OrderScreen.tsx`). I did not open the named tests (no search tool). |
| Code review 15 (empty cart before closed or paused) | code-review-rerun | **Closed** | `checkout.ts` lines 164-170 (R1, R2, then `invalid` for an empty cart, then the menu check, R3, R4, G1); `checkout.test.ts` "an empty cart is reported after R1 and R2" (lines 68-81); contract section 5.6 lines 346 and 358 state the order. The contract file is modified but not committed (git status). |
| Code review setup S-1, S-2 | code-review-rerun | **Closed** | Unchanged. |
| Code review setup S-3 (overlapping runs) | code-review-rerun | **Closed** | Phone, tablet and cross-device suites ran together with no start-up error in 9 runs today. |
| Code review question 2 (phone `target-size` change) | code-review-rerun | **Accepted by the user** (per the Chief of Staff). | Unchanged. |
| Sync issue 1 (phone says "not found" on first load when the server is unreachable and the phone's day differs) | sync-check | **Closed** | `PhoneProvider.tsx` `useSavedOrders({ keepBeforeSnapshot })`, used by `OrderScreen.tsx` line 97. Cross-device OF7 passes (run 062312); `large-text.spec.ts` passes at +1 day, -1 day and +2 days with P6-0b and the order returning by itself; P6-0c still shows for an order the phone never saved. The same class of problem remains for the cart (N1). |
| Sync setup notes 1 to 3 (stack flake, summary label, stack clock) | sync-check | **Closed** | The summaries now say "running apps (real stack ...)". The stack runs three suites without a start failure. |

### 5.2 New issues (all minor)

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| N1 | Minor | **The cart page says "Your cart is empty." when the server cannot be reached on first load and the phone's date is a day off the server's.** The cart is still saved on the phone; it shows once the server answers (about 15 s in my run). Same cause as sync issue 1: before the first snapshot the cart is read by the phone's own day. Likelihood is low (a wrong phone date, or the minutes around the cafe's midnight), and nothing is lost. | Repro: open the phone app, add a Latte; in a second page with the phone clock one day ahead (or behind) the server's, with the server refusing connections for 15 s, open `/basket`. Screen reads "Your cart is empty. Add something from the menu to get started. Back to menu". Code: `apps/phone/src/app/PhoneProvider.tsx` `useBasket` (lines 109-120, `readBasket(day)` with `useToday()`), `apps/phone/src/screens/BasketScreen.tsx` line 149 (`!lines.length` shows the empty cart). Check: `tests/qa/order-ahead-phone/first-load-cart.spec.ts`; [run 063354](../../order-ahead-phone/runs/2026-12-09_063354/summary.md) (also [063303](../../order-ahead-phone/runs/2026-12-09_063303/summary.md)). | `docs/ux/order-ahead-phone/flow.md` F7 (the cart is still there when they return, until the day ends) and "Exits" (no screen says something untrue); contract section 5.5 | Build (phone). UX to confirm what the cart page shows before the first snapshot if the server is unreachable (a loading or first-load state, not "empty"). | Before the first snapshot the phone never reads a saved cart as another day's: it keeps the saved lines, or shows a loading or load-failure state, never the empty cart. Both checks in `first-load-cart.spec.ts` pass. |
| N2 | Minor | **At 320 px wide with text at 200%, tabbing to a tall option row on P2 leaves the top of the row under the sticky header.** The design system's radios and checkboxes are 1 px hidden inputs inside a label row; the browser scrolls to the input, which sits at the row's vertical middle, so with the scroll padding applied the upper part of a wrapped row is behind the header. The row is not entirely hidden (WCAG 2.4.11 AA holds; my AA-level check passes at both sizes), but the focus ring's top edge is hidden. Found now because the rows wrap since issue 11 was fixed. | Phone P2 (Latte), `Extra shot` and `Vanilla syrup` rows at 320 wide, text at 200%; `packages/design-system/src/components/OptionChooser.tsx` (the `sr-only` input inside a `relative flex items-center` label, lines 146-169); [run 063354](../../order-ahead-phone/runs/2026-12-09_063354/summary.md) "320 wide with text at 200%" (message "input#extras-..-extra_shot.sr-only is covered by header"). | `docs/design-system/patterns.md` section 1 (sticky heights measured for scroll padding, WCAG 2.4.11); `docs/design-system/README.md` focus rules | Build (put the input at the row's top edge, or give the row scroll margin). Design Systems to say which in `components.md` section 3 if it should be a rule. | Tabbing through P2 at 320 wide with text at 200% shows the whole focused row, or at least its top edge and focus ring, below the sticky header; `screens.spec.ts` "320 wide with text at 200%" passes. |

## 6. Push endpoint (issue 13)

- **Allow-list.** `protocol.ts` `isAllowedPushEndpoint` first requires the safe shape (`isPublicPushEndpoint`: `https:`, no credentials, not an IP in any form, not single-label, not `.local`, `.internal`, `.localhost`), then requires the host to equal a suffix or end with `.` plus the suffix (whole labels). Entries: `fcm.googleapis.com`, `jmt17.google.com`, `push.services.mozilla.com`, `push.apple.com`, `notify.windows.com`, plus `PUSH_ALLOWED_HOST_SUFFIXES` (parsed at start by `parsePushHostSuffixes`: lower-case, at least two labels, no wildcard, scheme, port, path or IP; an added suffix never makes an unsafe shape pass).
- **Look-alikes refused.** `protocol.test.ts` refuses `fcm.googleapis.com.evil.example`, `notfcm.googleapis.com`, `evilpush.apple.com`, `evilnotify.windows.com`, `google.com`, `www.google.com`, `jmt17.google.com.evil.example`, a host inside a path, a host in user-info (`fcm.googleapis.com@evil.example`), plain `http:` and `127.0.0.1`. `push.test.ts` checks that the running server answers `error bad_message` for a look-alike, accepts the real hosts, and that a production-style server (no extra suffixes) refuses the test hosts.
- **Checked twice.** `server.ts` lines 382-391 check at `push_subscribe`; `PushService.send` (`push.ts` lines 152-156) checks again before every send and skips and logs (host only) a stored endpoint that is no longer allowed. The send-time check has no test of its own that I could find (see notes).
- **Cap per order.** `store.ts` `MAX_PUSH_SUBSCRIPTIONS_PER_ORDER = 5`, `savePushSubscription` keeps the five newest by `created_at, rowid`; `push.test.ts` subscribes seven times and checks that only endpoints 3 to 7 are sent to.
- **Redirects.** The build notes say `web-push` uses `https.request`, which does not follow redirects (I did not verify the library). The allow-list trusts a name, not what it resolves to; the notes state this as the intended boundary.
- **The one unconfirmed entry:** `jmt17.google.com` (Chromium Beta, Dev, Canary and unbranded builds). Build marks it "Not confirmed" against Chromium's current source (`docs/build/order-ahead.md` section 9.8 table, `protocol.ts` comment). It is a Google host, and only affects whether those channels get notifications. Decision for the owner: keep it or remove it. Other entries are confirmed only partly (Edge, Samsung Internet, Opera and Brave on `fcm.googleapis.com`; the exact `web.push.apple.com` name; Edge on WNS), as the table says.

## 7. State-inventory comparison and the reading gaps

**State inventory, ID by ID.** Done at the level of the preview indexes (`docs/ui/order-ahead-*/index.html`, in the first review) against the notes' state maps, now with the four missing rows present (T2-1, T2-2, P6-11b, P6-12a). **Not done:** a line-by-line comparison against the state tables in section 4 of the two flow documents. I had no search tool, and Read of those two files is very long; I read the phone flow's sections 1 to 3 (lines 1-270) only. The flows' state IDs are the source the preview indexes were built from, so the risk is an ID that the UI agent dropped from the index too. A person with a search tool should list every `P*`/`T*`/`OC-*` ID in the flows and tick it against the two maps (a 15-minute job).

**Reading gaps closed:** `board.ts` (grouping and sort match the tablet flow's rules as quoted in the file; Canceled orders waiting for "Got it" stay in place; nothing wrong found), `menu.ts` (shared options, `fromPrice`, `resolveOptions`; nothing wrong found), `OrderStatus.tsx` after line 260 (slot order, ready-by gate, timestamps in time order, no "·"), `Toast` (persistent `role="status"`, pause on hover and focus, never steals focus, reserves scroll padding), `LiveRegion` (polite and assertive regions present from load, batched, same text announced again), `PageLayout.tsx` (`PhonePage` and `TabletPage`, one `h1` per screen, sticky parts measured), the generated Tailwind theme (`theme.css` clears every default with `--*: initial`; only role tokens are mapped; the one raw value is `--breakpoint-tablet-min: 1024px`, commented as copied from the token), `BasketScreen.tsx` and the tablet `MenuScreen.tsx` (all text from `phoneCopy`, `phoneText`, `tabletCopy`).

**Still unread:** `patterns/EmptyState`, `CollapsibleGroup`, `StartScreen`; `components/Tags`, `ListRow`, `Button`, `TextInput`, `Dialog` (read last time), `Countdown`, `QuantityStepper`; `tokens/tokens.ts` (generated; I rely on the drift check `pnpm tokens:check`, which I did not run); the other phone screens (`MenuScreen`, `ItemScreen`, `PickupScreen`, `PayScreen` last time, `SwapPickerScreen`, `YourOrders`, `NotificationsCard`), the other tablet screens (`OrderList`, `OrderDetail`, `FinishedToday`, dialogs) and all unit test files other than the four named above. They run in the browser in my 106 checks, and every one of those checks reads the visible text for US conventions.

**Stale-text search.** I had no search tool this time either (no Grep or Glob; my shell only runs the QA commands). I covered it by: (a) the runtime check `expectUsConventions` (no `£`, no "Cancelled", no "basket", only 12-hour times, every price with `$`) on every phone and tablet screen and state my specs reach, in all three final runs; (b) reading about 30 source files and 5 docs. Found: no `£`, `GBP`, `en-GB`, "Cancelled" or "basket" in UI text; no `TODO(design-gap`; no deprecated Banner props (`live`, `focusable`). Not UI text: the route `/basket` and `BasketLine`, `useBasket` (internal names the flows allow) and `cancelled` data keys. The `/basket` path does show in the address bar; see notes.

## 8. Not checked (needs a person)

- **Screen readers:** VoiceOver on iPhone and iPad, TalkBack, and a screen reader on the tablet: announcement order and wording, focus reading, the P6-N9 banner read in page order, and what both devices say for the same change.
- **Voice control** (Voice Control, Voice Access): "label in name" for every button, including "Close message" against the visible "Close".
- **Real zoom and OS text size:** my 200% check sets `html { font-size: 200% }`; a person should also use the browser's zoom and the phone's Dynamic Type / font size, including 320 px and the tablet.
- **Real devices and touch;** vibration; Safari on iPhone and other browsers (Chromium only here).
- **Real push:** all push sends, notification tap, `tag` replacement, on Android Chrome over HTTPS and on an iPhone with the site on the Home Screen over HTTPS; the unconfirmed `jmt17.google.com` host against a real Chrome Beta or Canary.
- **HTTPS and the iPhone Home Screen install**, the manifest and icons.
- **Tablet sounds** (arrival, start-by, change, the 60-second reminder), **wake lock** and full screen.
- **The LAN setup:** two devices on Wi-Fi with `HOST=0.0.0.0` and `ALLOWED_ORIGINS`.
- **Real time passing:** one real 5-minute choice window and the 10-second undo on two devices (my checks move the dev clock; one check runs the tablet's 2 minutes for real).
- **A truly stopped server or a phone in airplane mode** on first load (my "unreachable" is the server's refusal switch). P6-0a ("Can't load your order. You're offline.") has no browser check of its own, because a reload with the browser offline does not load the page.
- **S7 "Refund in progress"** (the stub confirms at once), P6-N5 offer (no push service in headless Chromium), P3-11 and P6-27 to P6-29 from a real refusal.
- **Not run by me:** `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm tokens:check`, the repo's `e2e` suite. I rely on Build's reported results.
- **Open user decisions (not defects):**
  1. **A passcode or per-device token for the barista role.** The role is chosen by the client; anyone who can reach the server's port with a program can act as the tablet. The origin check constrains browsers only. Decide before the server is reachable from a network you don't control.
  2. **Opening hours** (the sample 7:30 AM to 5:00 PM, ordering ends 4:30 PM), **the sample menu** (names and prices) and **the time zone** (America/New_York) are placeholders until the owner confirms them.
  3. `jmt17.google.com`: keep or remove (section 6).
  4. `tests/qa/order-ahead/zz-probe.spec.ts` (an empty scratch file I cannot delete).

## 9. Questions

1. **What should the cart page show before the first snapshot when the server is unreachable (N1)?** Why it matters: it decides what "fixed" looks like. Recommended default: keep the saved lines visible (read without the day comparison, as `useSavedOrders` now does), or show the loading state, never "Your cart is empty."
2. **Should N2 be a design-system rule?** Recommended default: Build fixes it in `OptionChooser.tsx` (the hidden input at the row's top edge) and Design Systems adds one line to `components.md` section 3 so any wrapping row with a hidden input follows it.

## 10. Notes (optional)

- **Stale version marks:** `packages/design-system/src/version.ts` says `0.6.6` and the `index.ts` header comment says "0.6.3", while the docs and the changes Build made (banner and row wrapping) are `0.6.7`. `version.ts` allows the docs to be ahead of the code, but the code now implements 0.6.7; bump it.
- **Build notes counts are stale:** `docs/build/order-ahead.md` section 9.10 says `push.test.ts` has 11 tests and the server 98; the file now has 14 push tests. The `describe` title in `checkout.test.ts` line 40 still says "R1, R2, R3, R4 then G1" (the order now includes `invalid`).
- **No direct test of the send-time recheck** in `PushService.send` (a stored endpoint that is no longer allowed is skipped). Cheap to add.
- **"Received" badge breaks mid-word** at 320 px with text at 200% ("Recei / ved" on the order page; screenshot in the run 062604 artifacts for the P6 test). Nothing is cut off, so it is not a 1.4.4 failure, but a status word split in two is hard to read; the badge could wrap only at spaces or shrink its icon at large text. Optional, for UI or Design Systems.
- **The `/basket` URL path** shows in the address bar; the flows use "cart" for people. Optional rename of the route to `/cart` (internal names can stay).
- **`docs/ux/order-ahead/order-contract.md` has an uncommitted change** (the Phase 6 clarification, section 5.6). Commit it with the build notes so the code, notes and contract land together.
- **Reduced motion:** still not run (my checks run with motion on). A run with `prefers-reduced-motion: reduce` is a cheap extra.
- The earlier notes on the barista role, `DEV_TOOLS=1` in the QA stack, and the brief's "Cancelled" wording still stand.
