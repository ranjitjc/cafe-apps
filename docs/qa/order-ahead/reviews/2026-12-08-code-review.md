# QA Checkpoint 6, review 1 of 2: code review (order-ahead)

Date: 2026-12-08. Branch `claude/order-ahead-phase6`. Reviewer: QA.

## 1. Verdict

**Pass with fixes, provisional.** The code I could read follows the contract, copy decks and design system closely and I found no blocker. I found two major security issues in the server and several minor ones. This verdict is provisional because the running-app checks could not run (see section 3): Node 22 is not available to the QA shell, so everything that needs the real stack (axe, targets, focus, 200% text, banner roles, dev-panel states) is unverified. Re-run those checks before the verdict is relied on.

Issue counts: **0 blocker, 2 major, 7 minor** (section 5).

## 2. What was reviewed

Read in full or in part (I only had Read and the QA runner; no search or directory listing, so I could open only files whose paths I knew from the build notes and the repo layout):

| Area | Files read | Depth |
| --- | --- | --- |
| Server | `apps/server/src/server.ts` (all), `service.ts` (all), `config.ts` | Full |
| Protocol and rules | `packages/orders/src/protocol.ts` (lines 1-370), `strings.ts` (all but the last ~100 lines), `strings.test.ts` (lines 1-140), `money.ts`, `config.ts`, `index.ts` | Partial |
| Design system | `packages/design-system/src/components/Banner.tsx`, `OptionChooser.tsx` (lines 1-220) | Partial |
| Phone | `src/App.tsx`, `src/config.ts`, `src/screens/PayScreen.tsx`, `index.html`, `public/sw.js` | Partial |
| Tablet | `index.html`, `src/components/Banners.tsx` | Partial |
| Repo | `.gitignore`, `.env.example`, `e2e/runs/README.md`, `e2e/support/apps.ts`, `e2e/tests/time.spec.ts`, `e2e/tests/unavailable.spec.ts` (lines 1-90) | Partial |
| Notes | `docs/build/order-ahead.md` (all), `order-ahead-phone.md` (lines 1-160), `order-ahead-tablet.md` (all) | Full |

Checked against: contract rev 5 (as summarised in the build notes' tables and the `strings.test.ts` that reads the flows), phone and tablet flows rev 2026-12-07e (through `strings.test.ts` and the notes' state maps), design system 0.6.6 `components.md` section 9 (through the `Banner` code comments), WCAG 2.2 AA, and your brief. I did not re-read `docs/briefs/order-ahead.md`, the contract, the flows or the design-system docs line by line in this review.

## 3. Checks run

| Item | Result |
| --- | --- |
| Command | `npm --prefix tests/qa run qa -- order-ahead-phone` |
| Run | [docs/qa/order-ahead-phone/runs/2026-12-08_212610/summary.md](../../order-ahead-phone/runs/2026-12-08_212610/summary.md) |
| Result | 0 passed, 14 failed. Every test failed in the same way, before any page opened: the server child process exited with `ERR_UNKNOWN_BUILTIN_MODULE: No such built-in module: node:sqlite` on **Node v20.20.2**. |
| Cause | The shell I am given has Node 20 on its path. The stack helper starts the server with `tsx`, which uses the first `node` on `PATH`, and `node:sqlite` needs Node 22. My guard only allows the exact `npm --prefix tests/qa run qa -- <feature>` form, so I cannot run `nvm use 22` first or set `PATH`. I did not try to get around it. |
| Not run | `order-ahead-tablet` (it would fail the same way). |
| `npm --prefix tests/qa run list` | All 25 new checks load and type-check (14 phone, 11 tablet). |

This is a failure of the QA environment, not a finding about the apps. The saved run is the record of the attempt; none of its 14 failures says anything about the code.

**Specs written (new, not yet run against the stack, so they may need small fixes on their first real run):**

- `tests/qa/order-ahead-phone/helpers.ts`: shared helpers (page titles, US-conventions text check, live-region role finder, focus-not-obscured check, 200% text, order placement).
- `tests/qa/order-ahead-phone/screens.spec.ts`: P1 to P6 at 390x844, 320 wide, and both with text at 200%: title, `lang="en-US"`, axe WCAG 2.2 AA, targets (24 and 44 px), visible focus, focus not hidden under sticky parts, no sideways scroll, no external requests, no uncaught errors, `autocomplete="given-name"`, focus on the order heading, `?dev` panel absent without `?dev`.
- `tests/qa/order-ahead-phone/states.spec.ts`: closed (P0-1), paused and resumed (P0-2, P0-3), offline (P0-4), payment failed (P5-12, focused banner with no live role), Running late, Pickup overdue, unavailable item with one minute left and window end (P6-11 to P6-17), cancel dialog (P6-C1): wording, banner role per mode, axe, targets.
- `tests/qa/order-ahead-tablet/screens.spec.ts`: T0 to T6 at 1194x834, 1024x768, 1366x1024, and 1194 and 1024 with text at 200%: same checks, plus focus rules 1 and 2 on T1 and T2 and focus return from the T3 dialog.
- `tests/qa/order-ahead-tablet/states.spec.ts`: empty board, Just in, Start making with Undo name "Undo, Order {n}, {s} seconds left", Mark ready, Mark picked up, customer cancel with "Check this order", "1 order to check" and "Got it", offline with `aria-disabled` and visible reason, Running late, Pickup overdue, closing sweep.

Each spec starts with the documents it checks against. Nothing was weakened, and no existing check was removed.

## 4. Requirements check

The brief's decisions 1-13, contract rows and flow state IDs were checked through the build notes' tables, the e2e coverage table and the test files I read, not each against its source document. Status below is what I can support.

| Area from your task | Status |
| --- | --- |
| Contract fidelity: statuses, transitions, timers, refusals live in `packages/orders`, server enforces them | Met as far as read. `service.ts` calls the shared machine for every transition, with first-request-wins ordering, a transaction per change and the server clock for timers (`service.ts:15-52`, `runDue` 485-515). I did not read `machine.ts`, `derive.ts` or `checkout.ts`; 556 unit tests are reported passing. |
| `cancelledAt` and `cancelled` keys, "Canceled" in text | Met. Keys are `cancelled` and `cancelledAt` (notes section 3.1); the UI strings say "Canceled" (`strings.ts:36`, `109`, `330`). |
| Copy matches the decks word for word | Met by test. `strings.test.ts:85-110` compares every key with its deck row exactly and checks no deck key is missing. `strings.test.ts:112-116` rejects `Cancell`, `basket`, `any more` and `£` in all strings. I spot-read `PayScreen.tsx` and `Banners.tsx`: every visible string comes from `phoneCopy` or `tabletCopy`. I could not search the other files for hard-coded text. |
| `{time}` and `{amount}` rules | Met. `formatMoney` gives "$4.60" (`money.ts:13-21`), `formatPriceDelta` gives "+$0.50"; `fillTime` and `TimeText` keep times on one line (notes 11.2). The 12-hour format code (`time.ts`) was not read. |
| State coverage in the notes' state maps | Met on paper. The phone map (notes section 4) lists P0-1 to P7-7, P6-S1 to P6-S5, P3-11, P3-11a, P6-27 to P6-29, P2-13 and PN-1 to PN-10, each with a file, a trigger and a test. The tablet map (notes section 3) lists T0 to T6, T1b to T1f and OC-1 to OC-48. I did not open the state inventories to compare ID by ID. Notes mark P6-P4 and P6-P5 (and T-side "Refund in progress") as never shown with the instant stub, and OC-5, OC-6, OC-21, OC-35 as "no tablet change by design". |
| Design system fidelity | Partly checked. `Banner.tsx` and `OptionChooser.tsx` use token classes only and follow the section 9 modes. The notes say `pnpm test` runs a CSS check that rejects raw values and classes from the default theme (notes section 2). Tailwind default theme is cleared (notes section 2). I could not search for leftover `TODO(design-gap`, `£`, `en-GB` or deprecated names; the notes say DS-T2-cue's TODO is removed (tablet notes 8.1). |
| Accessibility in code | Partly checked, see issues 4 and the "Not checked" list. Good: banner modes are exclusive (`Banner.tsx:87-98`); focused banner has `tabIndex=-1`, no role, no name; payment failed uses `announce="focus"` (`PayScreen.tsx:245`); blocked buttons use `blocked` plus `describedBy` and a visible `BlockedReason` (`PayScreen.tsx:194-224`); name field has `autoComplete="given-name"` and a 20-character limit; `lang="en-US"` on both apps; phone viewport allows zoom. |
| Server, sync and security | Partly met, see issues 1, 2, 3, 5, 9. Validation, role checks, duplicate-safe checkout, transactions, server clock, dev tools gating and no committed secrets are good. |
| Tests | Met as far as read: unit tests assert behaviour (`strings.test.ts` reads the flows; server tests run a real server and validate every message). I found no skipped or disabled tests in the files I read. The e2e coverage table in notes section 12.3 adds up: 3 + 2 + 4 + 4 + 2 + 3 + 1 = 19 tests, matching "19 passed" in `e2e/runs/README.md`. Rows covered **only by unit tests**, per notes section 12.3: B8, B9 (menu screens), C2a (R1-R4, G1, `invalid`), C7 and 5.9 (push), S7 as its own row and "Refund in progress", S8, other crossed requests in 5.2 and 5.8 (OC-15, OC-16, OC-20, OC-34, OC-48), 5.6 outcomes other than declined, sounds, vibration, screen wake and time zones. That list is accurate to the table. |
| Repo hygiene | Mostly met. `.gitignore` covers `node_modules`, `dist`, SQLite files, `.env*` (except the example), Playwright output and e2e traces. `.env.example` holds placeholders only. `e2e/runs/README.md` lists 4 runs, newest first, matching the notes. See issues 3 and 6 for the exceptions. |
| Known context (placeholders, bundle warning, tablet workaround) | Notes tell the truth: hours, menu, time zone and payment are labelled placeholders; the 513 kB bundle and the tablet's invalid-as-conflict workaround are recorded (phone notes M-4, tablet notes 8.1 New-1). The bundle warning appeared in my run output too. |

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | The WebSocket accepts any origin, and a client chooses its own role. Any web page open in a browser on the same computer or network can connect to `ws://<host>:8787/ws`, send `hello` with `role: "barista"`, and then read every order (customer first names) and run barista actions or menu changes. No origin check and no shared secret exist. | `apps/server/src/server.ts:422-433` (the `upgrade` handler checks only the path), `:225-232` (`handleHello` sets `conn.role = msg.role` with no proof), `:311-315` (role checks trust that value). Notes: `docs/build/order-ahead.md` section 9.3 item 7 ("Roles") describes the role check only. | Your brief item "roles (phone vs tablet) are enforced" and "CORS and origin handling is sensible for local use"; contract ground rule 1 (the server is the only source of truth, so who may change orders matters) | Build (and see question 1) | The `upgrade` handler rejects a browser `Origin` that is not in an allow-list (default: the phone and tablet dev addresses and `localhost`; configurable by env), with a test for an unlisted origin. Question 1 settles whether the barista role also needs a secret. |
| 2 | Major | A push subscription endpoint is accepted if it is any valid URL. When push is on, the server will send a request to whatever URL a customer supplies, so anyone who can place an order can make the server call an internal address. The schema also accepts `http:` and non-push hosts, and there is no cap on subscriptions per order. | `packages/orders/src/protocol.ts:297-301` (`endpoint: z.url()`) and `:304-308` (`push_unsubscribe`); sent by `apps/server/src/push.ts` (not read; described in notes 9.8). | Your brief item "all incoming messages are validated" (validated for shape, not for destination); basic server-side request safety | Build | The schema requires `https:` and a host that is not a literal IP or `localhost`; ideally an allow-list of known push services. A test shows `http://127.0.0.1/...` and `https://localhost/...` are refused. A limit on subscriptions per order exists. |
| 3 | Minor | `.env.example` turns dev tools on (`DEV_TOOLS=1`) while its own comment says to leave them off outside local development. A copy of the example used with `HOST=0.0.0.0` (the documented LAN setup) lets anyone on the Wi-Fi move the server clock, drop connections and fail payments. | `.env.example:14-15`; notes `docs/build/order-ahead.md` section 9.2 says the default is off. | Your brief item "dev tools are refused unless `DEV_TOOLS=1`" (the example makes `1` the default), notes section 9.2 | Build | `.env.example` ships `DEV_TOOLS=` empty (or `0`) with a comment on how to turn it on. Notes and example agree. |
| 4 | Minor | The `?dev` panel is not gated by the build. Anyone can open a production phone or tablet app with `?dev` and see the panel, whose text is developer wording outside the copy decks. The server refuses the actions when dev tools are off, so nothing breaks, but the panel is reachable. | `apps/phone/src/config.ts:54` (`dev` is true whenever `?dev` is in the URL) and `apps/phone/src/App.tsx:91`; the tablet notes (section 6) describe the same rule. | Your brief item "the `?dev` panel isn't reachable otherwise"; copy decks (all customer text comes from the deck) | Build | The panel renders only when `?dev` is present and the server's snapshot says `devTools: true` (or the build is a dev build). Without them `?dev` shows nothing. My spec `screens.spec.ts` ("the dev panel is only there with ?dev") will then also assert the panel is absent with `?dev` when the server has dev tools off. |
| 5 | Minor | Server configuration values are not validated. A bad `CAFE_TIME_ZONE`, a malformed or reversed `CAFE_OPENS` and `CAFE_CLOSES`, or a close time at or before open is passed straight into the rules, which then fail at the first `Intl` or date calculation instead of at start-up with a clear message. `PORT` is validated; these are not. | `apps/server/src/config.ts:51-57`; `packages/orders/src/config.ts:65-67` (`makeConfig` merges without checking). The phone app does validate the time zone (`apps/phone/src/config.ts:13-24`). | Notes section 9.2 (the variables are documented as meaningful values); robustness | Build | `loadConfig` throws a clear error at start for an unknown time zone, a time not in `HH:MM`, or `close <= open`, with a test for each. |
| 6 | Minor | The shared build notes still describe things the code no longer does: money in pence and a "GBP placeholder", currency "GBP" as a placeholder, and prices in pounds for the seed menu. Stage A and the follow-up replaced these (`Cents`, `USD`, `$`). A reader following the notes would believe the apps still show pounds. Also the tablet notes list the OC-48 row twice. | `docs/build/order-ahead.md` line 93 ("Money is in pence"), line 143 ("`formatMoney(cents)` (GBP placeholder, A9)"), line 260 (gap 9: "currency (A9) are placeholders: ... GBP"), line 485 (S1: "from £4.60", "from £3.20", "£5.50"); `docs/build/order-ahead-tablet.md` lines 132-133 (duplicate OC-48 row). | Your brief item "accurate READMEs and build notes"; contract rev 5 (US dollars) | Build | Those lines say US dollars and cents, point to section 11.1, and the OC-48 row appears once. |
| 7 | Minor | A checkout key can be a one-character string, and a repeated key returns the order's access token. The apps send a UUID, but the server does not require anything unguessable, so another client that knows or guesses a key would be given someone's guest access token. | `packages/orders/src/protocol.ts:37` (`id` is `min(1)`), `:263` (`checkoutKey: id`); replay at `apps/server/src/service.ts:198-207`. | Your brief item "duplicate requests and checkout keys are safe" | Build | `checkoutKey` must be at least 16 characters (or a UUID); a test refuses a short key. |
| 8 | Minor | The tablet preview frame T1-5 still says "1 change to check" where the copy deck says "1 order to check". The tablet notes record this as open item M7 for the UI agent; I did not open the preview to confirm. | `docs/ui/order-ahead-tablet/` frame T1-5 (per `docs/build/order-ahead-tablet.md` section 8.2, M7) | Tablet flow copy deck (`changes.one`), UI previews approved against it | UI | The frame says "1 order to check". |
| 9 | Minor | The offline banner builds "Last updated {time}" with an empty time when the tablet has no last-updated value, which would read "Tablet offline. Last updated . Orders may be out of date." I could not confirm that state is reachable (first-load offline is a separate phase), so this is a defensive gap. | `apps/tablet/src/components/Banners.tsx:40-42` (`fill(tabletCopy['conn.offline'], { time: '' })`) | Tablet copy deck `conn.offline`, `conn.first_load_offline` (text must be complete and plain) | Build | Either the branch cannot happen (a test says so) or it shows a complete sentence from the deck. |

No blocker was found in what I read. Items I would have raised as accessibility issues from the running app (axe, contrast, target size, focus under sticky parts, 200% text) are listed under "Not checked" because I could not run them.

### Setup issues (for the Chief of Staff, not code issues)

- **S-1, Node 22 for QA.** QA cannot run the stack: the shell's Node is 20. Fixing it needs either Node 22 as the default for the QA shell, or the guard (`.claude/hooks/qa-guard.mjs`) allowing a fixed prefix such as `nvm use 22 &&`, or `tests/qa/lib/stack.ts` starting the server with an explicit Node 22 path (`QA_NODE` env). This is a change to the fixed setup, so I have not touched it.
- **S-2, a shared check will give false failures.** `findSmallTargets` in `tests/qa/lib/checks.ts:88-112` includes every `input`, and the design system's radios and checkboxes are visually hidden 1 x 1 px inputs inside a 44 px `label` row (`OptionChooser.tsx:152-169`, `className="sr-only"`; the row is the target). `expectTargetSizes` will report them on P2, P4 and the tablet T3 dialog. The check should skip an input that is visually hidden and has a visible label of at least the minimum size. Until that changes, the target-size line for those screens in my specs will fail for the wrong reason, and I will not hide it.

## 6. Runs relied on

- [order-ahead-phone 2026-12-08_212610](../../order-ahead-phone/runs/2026-12-08_212610/summary.md): 0 passed, 14 failed, all from the Node 20 start-up error. Not evidence about the app.
- `e2e/runs/README.md`: three clean runs on `9de5ff3` (19 passed each, 35 to 37 s) plus one earlier dirty run. I read the index, not the run folders. Nothing under `e2e/runs/` was changed.

## 7. Not checked

Because the stack could not start, none of the running-app checks happened:

- axe WCAG 2.2 AA scans, colour contrast, 24 and 44 px target sizes, visible focus order, focus not hidden under the sticky header and bottom bar, no sideways scroll at 320, 1024 and 1366, and 200% text (specs written, not run).
- Banner roles in each mode as rendered (offline and resumed are status, payment failed and first-load closed have no live role), and whether the tablet's "Back online" is announced twice (banner status plus the app's polite region); `Banners.tsx` says the live region does not repeat it, which I did not verify in a browser.
- Page titles per screen, `lang` on the rendered page, `autocomplete` on the rendered field, dialog focus and return, and the dev-panel states (closed, paused, offline, payment failed, Running late, Overdue, unavailable window).
- Reading gaps. I had no search or listing tool, so I did not check: all hard-coded user-facing strings outside the files named above; leftover `TODO(design-gap`, `£`, `en-GB`, 24-hour times and deprecated names across the repo; the design-system and orders source I did not open (`machine.ts`, `derive.ts`, `checkout.ts`, `board.ts`, `time.ts`, `push.ts`, `store.ts`, `scheduler.ts`, `OrderCard`, `OrderStatus`, `Dialog`, `Toast`, `LiveRegion`, `TabletPage`, `PhonePage`, `theme.css`, `tokens` output, the other phone and tablet screens); the generated tokens against `docs/design-system/tokens.css` (the notes say `pnpm tokens:check` passes); the state inventories ID by ID; the HTML previews; `docs/briefs/order-ahead.md` decisions 1-13 line by line.
- Everything that needs a person: screen readers (VoiceOver on iPhone and iPad, TalkBack), voice control, real browser zoom and OS text size, real devices and touch, real push (needs HTTPS and, on iPhone, the Home Screen), vibration, the tablet's sounds and wake lock, and the app on the local network. I ran no unit tests, builds or lint; I rely on your baseline (1,101 passing; lint 0 errors; tokens in sync).

## 8. Questions

1. **Does the tablet need a secret, or is any client on the network allowed to act as the tablet for the pilot?** Matters for issue 1. Recommended default: for now, add an Origin allow-list (fixes the browser cross-site case at once), keep the open barista role for local use, and write down that a passcode (or a per-device token) is required before the server is reachable from a network you don't control.
2. **How should QA get Node 22?** Matters for the whole of review 1's running-app half and for review 2. Recommended default: set Node 22 as the default Node in the QA shell (or allow `nvm use 22 &&` in the guard), then re-run `order-ahead-phone` and `order-ahead-tablet` and have QA update this review.
3. **May the shared target-size check skip visually hidden inputs that sit inside a 44 px label?** Matters for S-2 and the pass or fail of every screen with choices. Recommended default: yes; change `findSmallTargets` and I will re-run.

## 9. Notes (optional)

- `strings.test.ts` is a strong guard: it reads the flows and the contract and compares each key with its row. That is the main reason I trust copy fidelity without a line-by-line pass.
- `Banner.tsx` makes the announcement mode one prop with the right default and a mutual exclusion of focus and live roles. That matches components.md section 9 as the code comments describe it.
- The server's design (one synchronous handler per message, one transaction per change, memory updated after commit, replies cached by request id and by checkout key) makes the duplicate and crossed-request rules easy to reason about. The payment step runs before the commit; with the stub that is safe, and `payment.ts` already notes a lock is needed for a real provider (notes S6).
- `.env.example` and the notes both use `ws://` URLs; the HTTPS push path (notes 9.8) will need `wss://` and a matching Origin allow-list from issue 1.
- The tablet notes say `SubPage.tsx` and `format.ts` are deleted; I could not list the folder to confirm.
- Two timing flakes are recorded in the notes (the server S5 + S6 test, and the phone P0-6 test). The phone one has a recorded cause and fix; the server one is still marked "watch it" (notes 11.4).
