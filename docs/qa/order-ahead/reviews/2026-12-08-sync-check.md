# QA Checkpoint 6, review 2 of 2: cross-device sync check (order-ahead)

Date: 2026-12-08. Branch `claude/order-ahead-phase6`. Reviewer: QA agent (cross-device sync).

## 1. Verdict

**Pass with fixes.** On the running apps against the real server, the phone and the tablet agreed about every order after every action and every crossed request I could drive from a browser: 66 of 67 checks pass (65 of 66 in the final full run 2026-12-08_224003, plus one announcement check added at the very end and run on its own, 2026-12-08_224531). The one failing check finds a real but narrow defect (issue 1, minor, owner Build): when the order server cannot be reached and the phone's own calendar day is not the server's day, the order page says "We can't find this order." instead of the contract's load-failure wording. No order data ever differed between the two devices.

Counts by severity: **0 blockers, 0 major, 1 minor.** Eleven earlier check failures were bugs in my own checks and are classified in section 3. Two notes for the Chief of Staff about the QA tooling are in section 8 (they are not issues in the work reviewed).

## 2. What was reviewed

Running stack (`tests/qa/lib/stack.ts`): the real order server (fresh SQLite, `DEV_TOOLS=1`, clock at 10:00 America/New_York), the production builds of the phone and tablet apps, a phone page (390x844) and a tablet page (1194x834) in two browser contexts, browser time zone Europe/London. Extra phone contexts for the many-orders checks.

Checked against:

- `docs/briefs/order-ahead.md` ("Rules that keep the apps in sync", decisions 4 to 7);
- `docs/ux/order-ahead/order-contract.md` rev 5: section 3, section 4 (B1 to B9, C1 to C7 including C2a, S1 to S10), section 5.1 to 5.9, section 6 wording; `glossary.md`;
- `docs/ux/order-ahead-phone/flow.md` and `docs/ux/order-ahead-tablet/flow.md` (rev 2026-12-07e) for what each device shows in each state;
- `docs/design-system/components.md` section 8 (the 8 slots of the shared order-status component, "Times on one line");
- `docs/build/order-ahead.md` section 9 (server, dev tools, protocol) and section 12 (the existing `e2e/` suite and its coverage table). I read `e2e/` only to learn the apps' accessible names and to see what is already covered. My specs are written independently; nothing is copied. For issue 1 I also read `apps/phone/src/screens/OrderScreen.tsx` and `apps/phone/src/state/saved.ts` to find the cause.

How the checks work: an action is done on one device (or by the server clock through the dev tools), then both devices are compared in the same assertion. `expectAgree` (in `tests/qa/order-ahead/helpers.ts`) reads each order card's shared order-status slots and compares: status, badge, pickup line, ready-by line, flags, timestamps (the tablet adds "Started"), every item's state and text, the payment lines on the tablet detail page, the slot order from components.md section 8, and that no "·" sits between timestamps. Each spec then asserts the exact contract wording each side shows. "Nothing stale" is asserted too (for example no Cancel order button on the phone after Start making; no Start making on the tablet after a cancel). Races use Playwright `routeWebSocket` to hold a device's own request on the wire (so two devices' requests reach the server in an order the test chooses), to hold or reorder the server's updates, to send a request twice, to lose a reply, or to change a request the phone would never send (for the server-only refusals). Time uses the dev clock (`advanceClock`) and `page.clock` for the offline countdown.

## 3. Checks run

Command: `npm --prefix tests/qa run qa -- order-ahead` (plus `--grep` for single checks while fixing).

| Run | Result | What it was |
| --- | --- | --- |
| [2026-12-08_224003](runs/2026-12-08_224003/summary.md) | **65 passed, 1 failed** | Final full run of 66 checks, including the check that waits 2 real minutes (about 5 minutes in total). The run I rely on. The one failure is issue 1. |
| [2026-12-08_224531](runs/2026-12-08_224531/summary.md) | 1 passed | The 67th check, added after the final full run: both devices announce the same status change in the same words (ground rule 7). Run on its own. |
| [2026-12-08_223411](runs/2026-12-08_223411/summary.md) | 62 passed, 1 failed | Full run of 63 checks (before the same-day check, `invalid` and G1 were added). Same single failure. |
| [2026-12-08_223923](runs/2026-12-08_223923/summary.md) | 1 passed | The same-cafe-day first-load check on its own: it passes, which isolates the cause of issue 1. |
| [2026-12-08_223952](runs/2026-12-08_223952/summary.md) | 2 passed | The `invalid` and G1 checks on their own. |
| [2026-12-08_223327](runs/2026-12-08_223327/summary.md) | 1 passed, 1 failed | First reproduction of issue 1 together with the recovery check. |
| [2026-12-08_222627](runs/2026-12-08_222627/summary.md) and [2026-12-08_222150](runs/2026-12-08_222150/summary.md) | 61 passed each | Full runs of the first 61 checks (222150 before the slot-order and no-"·" additions, 222627 after). |
| [2026-12-08_220936](runs/2026-12-08_220936/summary.md) | 45 passed, 7 failed | First full run. All 7 failures were bugs in my checks (below). Earlier partial runs [215958](runs/2026-12-08_215958/summary.md) (B5) and [220305](runs/2026-12-08_220305/summary.md) (two unavailable items) had one failure each, also check bugs. |
| [2026-12-08_221657](runs/2026-12-08_221657/summary.md) | 54 passed, 1 failed | After fixing those; the one failure was a locator bug in a new check. |
| Other runs from 2026-12-08_215147 to 2026-12-08_222129 | various | Finding the apps' markup and writing the checks, including 9 runs that failed to start (note 1 in section 8). Not relied on. |

Every run is in [runs/index.md](runs/index.md).

**Classification of every failure.** Eleven failures were bugs in my own checks (table below; the S3 row counts for two). One failure is a real defect (issue 1).

| Failing check | Why it failed | Class | What I changed |
| --- | --- | --- | --- |
| B5 inside the undo window (first run) | I read timestamps from the tablet's Finished today card, which is the compact variant (components.md section 8: slots 1, 2, 6 only) and has no timestamps slot | check bug | Compare the pickup time in that card's text with the phone's "Picked up" time |
| 5.1 two unavailable items | The T3 dialog for an item with no options has no choice list (tablet flow 3.3 T3-2); my helper clicked a choice that isn't there | check bug | Helper takes an optional choice |
| C2 payment declined | "Back to cart" is a link, not a button | check bug | Match either role |
| Checking payment, request never arrived | After "connection dropped" the phone is in the cart (P3-7) and must go through pickup again; I tapped Pay straight away | check bug | Go through pickup, then pay (as the phone flow says) |
| 5.5 phone offline | After Mark picked up the tablet's card correctly leaves the board; I compared against a card that no longer exists | check bug | Assert it left the board and is in Finished today |
| 5.5 action sent just before dropping (phone) | The offline notice shows twice (page and the open Cancel dialog, P6-C7), so a strict locator failed | check bug | `.first()` |
| S3 pickup overdue (ASAP and scheduled, 2 checks) | I compared flags, but Pickup overdue is a flag on the tablet and only a reminder line on the phone (contract section 3 "Flags", S3) | check bug | `expectAgree` ignores `pickup_overdue` on the tablet; each spec asserts it separately |
| R3 + R4 | Read the tablet's text before the route change finished | check bug | Wait for the "Orders" heading first |
| B6 menu effect (one run) | The unavailable option's accessible name is "Oat milk, unavailable" (phone flow P2-2), so `getByLabel('Oat milk', exact)` found nothing | check bug | Match the start of the name |
| First load, phone wording (run 223058, first version) | I expected "Can't load your order. You're offline." but the browser is online and the server does not answer, so the phone flow says P6-0b ("Can't load your order right now. We'll keep trying.") | check bug (wrong expectation) | Accept P6-0a or P6-0b. With the fix the check still fails, because the phone shows neither: that is issue 1 |

**Specs added, changed, removed.** All new (there was no earlier cross-device spec), in `tests/qa/order-ahead/`: `ordering-and-tracking.spec.ts` (11 checks), `cancel.spec.ts` (10), `unavailable.spec.ts` (13), `time-and-pause.spec.ts` (11), `offline-and-restart.spec.ts` (11), `checkout.spec.ts` (7), `races-and-edges.spec.ts` (4), plus `helpers.ts`: 67 checks. `zz-probe.spec.ts` is an empty scratch file (QA cannot delete files; the Chief of Staff may delete it). Nothing was weakened or removed; the first-load check was corrected only where my expectation was wrong, and it still fails.

**Where my checks add to the existing `e2e/` suite (19 tests).** e2e covers each main row once through the happy or one crossed path. Mine add: crossed requests with the request itself held on the wire (e2e only holds the phone's incoming updates, once, for C4), in both directions; updates delivered late and out of order; the double send for a cancel and for a barista tap (e2e only for checkout); closing sweep versus Mark picked up and versus a customer action; Mark ready versus mark unavailable; refund versus the end of the choice window; a swap refused as no longer fitting; scheduled orders (Later today, S8, Add 5 min and Pickup overdue on scheduled orders, cancel in Later today, the sweep on them); B6's menu effect on other orders and the phone menu; B8 and B9 with a cart on another phone; several customers at once; quantity 2 swaps and refunds; a swapped item made unavailable again; every Checking payment outcome, R1 to R4, and the server-only `invalid` and G1 refusals (by changing the request on the wire); the offline "Time's up" wording on both devices; actions whose reply was lost, on both devices; both devices offline; first load with the server unreachable (where issue 1 was found); server restart (orders, Got it, the window and the dev clock survive); the tablet's own 2-minute paused line; the cafe clock on both devices at 2:05 PM with a London browser; the "Your orders" panel.

## 4. Row coverage: contract sections 4 and 5

Spec abbreviations: OT = `ordering-and-tracking`, CX = `cancel`, UN = `unavailable`, TP = `time-and-pause`, OF = `offline-and-restart`, CK = `checkout`, RE = `races-and-edges`. The number is the check's order in its file (the full titles carry the row ids). Results are from 2026-12-08_224003.

### 4.1 Barista actions

| Row | Covered by | Result |
| --- | --- | --- |
| B1 Start making | OT2; CX3 and CX4 (crossed with a cancel); OF6 (reply lost) | pass |
| B2 Undo Start making | OT2; CX5 (cancel accepted again after the undo) | pass |
| B3 Mark ready (incl. no ready-by line while Ready) | OT3; OT5 | pass |
| B4 Undo Mark ready (ready-by comes back; Running late comes back when late) | OT3; OT4 | pass |
| B5 Mark picked up (incl. inside the undo window: no ready confirmed) | OT5; TP3; RE1 (crossed with the sweep) | pass |
| B6 Mark item unavailable (flag once, one notice per item, Mark ready blocked, menu effect on other orders and phone menu) | UN1, UN2, UN4 to UN8, UN11, UN12; CX2; OF3, OF4 | pass |
| B7 Add 5 min | TP1 (ASAP, twice, time-added line replaces "Ready around"); TP2 (scheduled) | pass |
| B8 Mark unavailable on the Menu screen | UN13 (open order, cart on another phone, phone menu); UN11; TP10 (checkout crossed) | pass |
| B9 Make available | UN13 (phone menu offers it, cart label goes, open order unchanged) | pass |

### 4.2 Customer actions

| Row | Covered by | Result |
| --- | --- | --- |
| C1 Place order (ASAP and scheduled) | OT1 (all 8 slots, prices); OT6; OT11 (three customers); OT7 | pass |
| C2 Payment fails | CK1; CK7 (decline found through Checking payment) | pass |
| C2a Refused before payment: R1 closed | TP6 | pass |
| R2 paused | TP8 | pass |
| R3 item or option unavailable | TP10 | pass |
| R4 pickup time gone | TP10 | pass |
| `invalid` (cart the server can't price, Phase 5 clarification) | CK5 (request changed on the wire to a menu item that doesn't exist: locked message P3-11a, back in the cart, not charged, nothing on the tablet, next try is a new attempt and works) | pass |
| G1 (server-only limit guard: no first name, quantity 11) | CK6 (both sent by changing the request on the wire; phone shows the field messages; not charged; nothing on the tablet; a valid attempt then makes one order) | pass |
| C3 Cancel while Received | CX1 (both wordings, "Check this order", Got it stored on the server, reload); CX2 (with an Unavailable item); CX5; RE3 (in Later today) | pass |
| C4 Cancel too late | CX3 (crossed on the wire); CX5; TP11 (stale screen after Ready) | pass |
| C5 Swap | UN2; UN3 (quantity 2); UN8 | pass |
| C6 Refund this item (not last, last) | UN4; UN5; UN3 | pass |
| C7 Notifications on or off | not checked: needs a browser push service (headless Chromium has none). Unit tests only. | not checked |

### 4.3 System events

| Row | Covered by | Result |
| --- | --- | --- |
| S1 Choice window ends | UN6; UN8; UN9; UN10; OF3, OF4 | pass |
| S2 Running late | TP1; TP2; OT4 | pass |
| S3 Pickup overdue | TP3 (ASAP); TP4 (scheduled: later of Ready + 15 min or pickup + 15 min) | pass |
| S4 Closing sweep (Not made before closing, Not picked up, pending change cleared, no Got it) | TP5; CX7; CX8; RE3 | pass |
| S5 Ordering paused | TP7; TP8; TP9 (tablet's own 2 real minutes) | pass |
| S6 Ordering resumes | TP7 | pass |
| S7 Refund confirmed | partly: the payment state and totals after every refund agree on both devices (UN2, UN3, UN4, UN6, UN8); "Refund in progress" never shows because the stub confirms at once (contract A7) | partly checked |
| S8 Start-by reached | OT6; TP2 | pass |
| S9 Ordering hours end and start | TP6 (ends at 4:30 PM, existing order unaffected, Pay blocked with its reason, ordering back next morning) | pass |
| S10 Ready confirmed | OT3; OT5 (no alert after Picked up inside the window); OT9 (alert follows the newest update even when updates arrive reversed); OT8 (Ready announced on both devices) | pass |

### 4.4 Shared exceptions

| Row | Covered by | Result |
| --- | --- | --- |
| 5.1 Item unavailable | UN1 to UN13; OF3; OF4 | pass |
| 5.2 Customer cancels | CX1; CX3; CX5; RE3 | pass |
| 5.3 Running late and Add 5 min | TP1; TP2; OT4 | pass |
| 5.4 Never picked up and the closing sweep | TP3; TP4; TP5; CX7; CX8; RE3 | pass |
| 5.5 Offline and reconnecting: goes offline, reconnecting, back online, effect on the other side, action sent before dropping, "Time's up" | OF1; OF2; OF3; OF4; OF5; OF6; OF10 (both devices); OF11 (restart) | pass |
| 5.5 "Offline on first load" | OF7 (wording, phone's own clock a day off the server's): tablet passes ("Can't load orders. The tablet is offline."), **phone fails** (issue 1). OF8 (phone clock on the server's day): phone shows the load failure correctly, passes. OF9 (both recover by themselves): passes | **fail** in OF7 only (issue 1) |
| 5.6 Checkout outcomes | CK1; CK3; CK4; CK5; CK6; CK7; TP6; TP8; TP10; RE4 | pass |
| 5.7 Duplicate submit | CK2 (double tap and same checkout twice on the wire; next order is number 2); CX9; CX10 | pass |
| 5.8 Conflicts (every row) | cancel versus Start making, both ways (CX3, CX4); choice versus window end (UN9); customer action versus system cancel, by sweep and by S1 on the last item (CX7, UN10); customer first then sweep (CX8); Undo after the window (CX6); sweep versus Mark picked up (RE1); Mark ready versus mark unavailable (UN11); undo then cancel (CX5); checkout versus pause, hours, unavailable item (TP6, TP8, TP10); swap refused as no longer fitting (RE2). The row "Undo within the window but the order moved on for another reason" is not reachable: the 10 s window ends long before any other event can change a Being made order. | pass (one row not reachable) |
| 5.9 Push not available | not checked: needs a browser push service | not checked |

### 4.5 Beyond single rows

| Requirement from the brief | Covered by | Result |
| --- | --- | --- |
| No divergence under reordering or races | OT9 (three updates delivered newest first to the phone; a cancel delivered late and reversed to the tablet); all crossed checks above | pass |
| Duplicate request and double checkout | CK2; CX9; CX10; RE4 | pass |
| Reconnect catch-up, both devices | OF1 (phone); OF2 (tablet); OF10 (both); OF5 and OF6 (lost replies) | pass |
| `restartServer` | OF11: orders, items, flags, the choice window, an unacknowledged cancel, the dev clock, and order numbering survive; both devices reconnect on their own and keep syncing | pass |
| Time: cafe zone on both, countdowns follow the server clock | OT7 (2:05 PM on both with London browsers, narrow no-break space on both); UN6 (4 min, 1 min, never 0); TP1 to TP4 | pass |
| Many orders | OT11 (three customers; each phone matches the tablet card; no phone shows another customer's order); TP5 (three orders swept) | pass |
| Copy ("Canceled", "$", 12-hour times, "cart") | `expectUsCopy` on both devices in OT1, OT7, UN2, CK1, CX1, TP1, OF10: no "Cancelled", "basket", "£", "any more" or 24-hour time; locked strings asserted exactly in every spec | pass |

## 5. Requirements check

| Requirement | Status |
| --- | --- |
| Brief: "the two apps ... must always agree about every order" | Met for every order action, state and crossed request reachable from a browser. One state shows wrong wording on the phone in a narrow case (issue 1), but the order itself is never shown wrongly |
| Brief decision 4 (five statuses, text label on both) | Met (status badge text and `data-status` agree in every check) |
| Brief decision 5 (barista cannot reject; unavailable item leads to swap or refund) | Met for the flows tested (UN1 to UN13). I did not search the tablet for a hidden cancel or reject control; every barista action my checks used is one named in section 4.1 |
| Brief decision 6 (customer can cancel until making starts) | Met (CX1 to CX5) |
| Brief decision 7 (ready by in-app status plus push) | In-app status met (OT3, OF1). Push not checked (section 7) |
| Contract ground rule 1 (server is the only source of truth) | Met in every crossed or refused case tested: both devices ended on the server's state, and a device that missed an update (held, reordered or lost) showed its old state until the server's state arrived, never a state of its own |
| Ground rule 4 ("Got it" stored on the server) | Met (CX1, OF2, OF11) |
| Ground rule 7 (status never by color alone; status changes announced on both apps) | Status is text on both (every check). Announcements: both devices announce Being made, the Swap or refund needed flag and Ready in the same words (OT8). The wording of the other announcements, and what a screen reader actually says, was not checked (section 7) |
| Ground rule 5 (first request wins; refused side told in plain words) | Met (section 4.4, 5.8 row) |
| Ground rule 8 (flags are conditions) | Met (flags returned and cleared by condition in OT4, TP1, UN rows) |
| Contract section 3 and 6 wording | Met for every locked string I asserted on both devices (dozens, held in the checks: status descriptions, reasons, flags, notices, refusals R1 to R4, `invalid` and G1, the too-late, system-cancelled, already-refunded and Too late to undo messages, offline wording, paused and resumed wording). Exception: the phone's first-load wording in the narrow case of issue 1 |
| components.md section 8 (8 slots, same on both apps; slot 5 only while Received or Being made; slot 8 one line, no "·") | Met on both devices (slot order, ready-by gate, timestamps in time order, "Started" on the tablet only) |
| Contract section 5.5, "Offline on first load" | Met when the phone and the server agree what day it is (OF8); not met when they don't (OF7, issue 1). The tablet is met |
| Every section 4 and 5 row covered or listed with a reason | Met (section 4) |

## 6. Issues

| # | Severity | What's wrong | Where (steps to reproduce) | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minor | When the order server cannot be reached and the customer opens their order page (a reload, or a saved link) **on a phone whose own calendar day is not the server's cafe day**, the phone shows "We can't find this order. If you need help, talk to us at the counter." with only "Back to menu". It tells the customer the order does not exist, with no sign that the app is retrying. The contract wants a load-failure message ("Can't load your order. You're offline." or "Can't load your order right now. We'll keep trying.") and automatic retry. It recovers by itself once the server answers (about 15 s in my run), nothing is deleted from the phone, and with the same day on both the phone shows the right wording (check OF8 passes). Cause: before its first snapshot the phone decides which saved orders are "today's" from its own clock (`savedOrdersFor(day)` keeps only entries whose `businessDay` equals the phone's today). If its day differs from the server's, the saved order is not found, `access` is empty, and `OrderScreen` takes the P6-0c branch (`notFound = !access || ...`). In production this needs a phone clock that is wrong by a day, or the moments around the cafe's midnight; it is certain with the dev clock moved (the QA stack puts the server clock at the next 10:00 cafe time, which is tomorrow whenever the checks run after 10:00 AM New York time) | Steps: open both apps; place an order on the phone; refuse every new connection for 15 s (`stack.dropConnections('all', 15000)`, the dev panel's "refuse" switch); reload the phone on `/order/<id>`. Phone screen after 1.5 s and after 9 s: "We can't find this order. If you need help, talk to us at the counter. Back to menu". Check: `tests/qa/order-ahead/offline-and-restart.spec.ts`, "5.5 offline on first load: both apps say so..." (fails in [2026-12-08_224003](runs/2026-12-08_224003/summary.md), [223411](runs/2026-12-08_223411/summary.md) and [223327](runs/2026-12-08_223327/summary.md), with screenshots); the same-day variant "...phone clock on the same cafe day as the server..." passes ([223923](runs/2026-12-08_223923/summary.md)). Code: `apps/phone/src/screens/OrderScreen.tsx` lines 224 to 226 (`notFound`), and where the phone's "today" is chosen before the first snapshot: `useToday()` and `useSavedOrders()` in `apps/phone/src/app/PhoneProvider.tsx` (lines 84 to 100; before the first snapshot the server offset is 0, so "now" is the phone's own clock) with `savedOrdersFor` in `apps/phone/src/state/saved.ts` | Contract section 5.5 table row "Offline on first load" (phone); phone flow P6-0a, P6-0b and F36 (P6-0c is for an order the server says it doesn't have) | Build (phone) | Before the first snapshot has arrived the phone never concludes "not found" from a day comparison: with the server unreachable it shows P6-0a or P6-0b, retries on its own, and the check OF7 passes. P6-0c only when the server answers that the order isn't there, or the order is not saved on this phone |

No blockers or major issues. No issue against the contract, the glossary or the design system.

## 7. Not checked

- **Real push** (C7, section 5.9, the Ready push in B3, the item-unavailable, window-ended, pickup-overdue and closing-sweep pushes): headless Chromium has no push service. A person should test on a phone with notifications on and off, including an iPhone with the site on the Home Screen over HTTPS, and tap a notification.
- **Screen readers**: the announcements (urgent versus polite, focus moves to messages, the Ready alert's assertive announcement) were not listened to. I checked only that the in-page Ready alert state (`data-ready-alert`) follows ready confirmed on the phone. A person should test VoiceOver and TalkBack on the phone and a screen reader on the tablet, and compare what each device announces for the same change.
- **Real tablet**: order sounds (arrival, start-by, change), the 60-second reminder sound while a change waits for Got it (it needs real time), vibration on the phone, wake lock.
- **Two physical devices on a Wi-Fi network** (`ALLOWED_ORIGINS`, `HOST=0.0.0.0`): all checks used one machine and 127.0.0.1.
- **Real time passing**: the 10-second undo window, the 5-minute choice window and the 2-minute pause were driven with the dev clock, except the tablet's own 2-minute count, which ran in real time (TP9). The phone's and tablet's offline countdown used `page.clock`. A person should watch one real 5-minute window on two devices.
- **A truly stopped server or a phone in airplane mode** on first load: I made "server unreachable" with the server's refusal switch, not by stopping the server or switching the phone offline. Issue 1 may look different in those cases; a person should try both after the fix.
- **S7 "Refund in progress"** (the stub confirms instantly) and **"Undo refused because the order moved on for another reason"** (not reachable): see section 4.
- **Other browsers and sizes**: Chromium only, one phone size (390x844) and one tablet size (1194x834). Text at 200% and 320 px are covered by the other QA agent's specs.
- **Many hours of use**: nothing about memory growth, many orders in a day, or a server left running over midnight (the day roll was only exercised once, through the dev clock).

## 8. Notes

1. **Stack start flake (for the Chief of Staff; QA setup, `tests/qa/lib/stack.ts`).** While another QA agent ran its specs at the same time, `buildApps` failed with `phone preview exited early (1)` for 9 of my first 16 run starts (in `runs/index.md`: 2026-12-08_215222, 215449, 215455, 215636, 215642, 215648, 215859, 215917 and 215940; none after 215952). The error has no detail because the previews are started with `stdio: 'ignore'`, and a failed start fails every test in the worker at once. Reruns worked in the end (up to four failed starts in a row). Suggested: capture the previews' stderr, and retry the start up to three times (a port race between two runs is my guess, not confirmed). Not a defect in the apps.
2. **Run summary label (QA setup).** The summaries for these runs say "Target: HTML designs in docs/ui/ (opened from disk)" although the checks ran against the real stack. Cosmetic; the file names and test titles are right.
3. **The stack's clock and the phone's "today" (for the Chief of Staff).** The stack moves the server clock to the next 10:00 cafe time, which is tomorrow for the real clock when the checks run in the afternoon or evening. Any phone behavior that depends on the phone's own date, before it has heard the server's time, then behaves differently from a run in the morning (this is how issue 1 showed up). Checks that need the phone's date to match can use `page.clock.install({ time: new Date(stack.startedAt) })` as OF8 does. No change to the stack is needed.
4. **Phone live region (optional, for Build or UX to consider; not an issue).** The visually hidden polite region on the order page keeps its last announcements: after payment it still reads "Paying… Order 1, Being made." (seen in the error-context snapshots of the failed runs). "Paying…" is a real announcement in the phone flow (5.4.2, `pay.paying`), so this is as designed. A screen-reader user moving through the page by line may still meet "Paying…" after the order exists. I did not test it with a screen reader.
5. **Observation (no action).** The contract's decision that B6 from an order also changes the menu (OQ 3, tablet flow 2.7) works as written: UN12 shows a second customer's order and the phone menu change at the same moment on both devices.
6. **Running the checks again.** All 67 should be kept for every checkpoint. The slow ones are TP9 (the tablet's own 2 real minutes, about 2.1 minutes), OF10 (both devices offline, about 12 to 16 seconds, because it waits for the server's refusal to end) and OF7 to OF9 (12 to 21 seconds each). Everything else is 1.5 to 4 seconds each; the whole suite takes about 5 minutes. The first-load check OF7 will fail until issue 1 is fixed.

## 9. Questions

1. **Stack start flake** (note 1): can the Chief of Staff ask for a retry and for the previews' stderr in `tests/qa/lib/stack.ts`? Why it matters: a failed start looks like 100 percent failure in a run and costs a rerun; with several QA agents working at once it is frequent. Recommended: yes, retry up to three times and attach the previews' stderr to the run.
2. **Which first-load wording applies on the phone when the browser is online but the server does not answer** (issue 1): P6-0a ("Can't load your order. You're offline.") or P6-0b ("Can't load your order right now. We'll keep trying.")? Why it matters: it decides what the fixed phone shows and what my check accepts (it accepts both now). Recommended: P6-0b, as the phone flow's P6-0b row says ("Server error or timeout on first load (the phone has a connection)").
