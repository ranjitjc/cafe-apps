# Build report: barista passcode (tablet and server)

Builder: Build. Date: 2026-12-10. Branch `claude/order-ahead-passcode`. Built from: UX `passcode.md` and `flow.md` rev 2026-12-10c, design system **0.7.0** (`features/order-ahead-tablet-passcode.md`, `components.md`, `patterns.md` §20), UI frames `passcode.html`. Nothing in `docs/ux/`, `docs/ui/`, `docs/design-system/` or `.env` was touched.

## Result in one paragraph

With `BARISTA_PASSCODE` set, the server accepts the barista role only with a device token, issued once for the right passcode. A tablet with no token asks "is a passcode needed?", shows every state T0-2 to T0-17 with the UX copy word for word, and signs out cleanly (screens, dialogs, sounds and in-flight taps gone) when the server refuses its token. No passcode on a loopback `HOST` behaves as before; no passcode on any other `HOST` refuses to start. Typecheck, lint (0 errors, the same 19 known phone warnings), build and `tokens:check` pass. `pnpm test` 1281 passed (was 1176). The default e2e run is 19 of 19.

## Answer to UX open question 5

**Yes: a tablet without a valid token counts as "no tablet" for the 2-minute ordering pause.** The pause counts only barista connections that have been given a snapshot (`OrderService.baristaJoined`, `service.ts`). A `hello` with `role: "barista"` and no valid token never becomes a barista connection (the server sends `auth_required` and closes it), and a tablet sitting on the passcode step has no barista connection at all. So after 2 minutes customers see the paused banner, and signing in resumes ordering (S5, S6). Test: `apps/server/src/passcode.test.ts` ("a revoked tablet does not count as a connected tablet for the 2-minute ordering pause").

**So line 4 of T0-5 and T0-17 (`passcode.signed_out.paused`) stays. No change to UX or UI is needed**, and I built it with the line. One qualifier you may want to keep in mind: the line is true while no other signed-in tablet is connected (the contract assumes one tablet).

## What was built

| Area | Where |
| --- | --- |
| Shared protocol (additive; `PROTOCOL_VERSION` stays 1) | `packages/orders/src/protocol.ts`: `passcode_status`, `passcode_check`, `hello.deviceToken`; server `passcode_state`, `passcode_result`, `auth_required`; limits and `normalizePasscode` |
| Copy | `packages/orders/src/strings.ts`: 20 `passcode.*` keys and `title.passcode`; `strings.test.ts` checks each against `passcode.md` 4.1 word for word and that none is missing |
| Server | `apps/server/src/passcode.ts` (start-up rules, `PasscodeGate`), `config.ts` (`baristaPasscode`), `server.ts` (hello gate, pre-hello messages, dev rule), `index.ts` (plain start-up error, exit 1) |
| Design system 0.7.0 in code | `TextInput` secret entry (`beside`, `liveMessage` alert slot, `invalid`, `afterMessage`), `WaitCountdown` ("Seconds, wait"), `PasscodeStep` and `PasscodeWaiting` patterns, `useLiveSlotText`, `secret-field` utility; version in `version.ts`, `package.json`, `index.ts`, two literals in `tailwind.test.ts` |
| Tablet | `passcode/{api,controller,tokens}.ts`, `screens/PasscodeScreen.tsx`, `App.tsx`, `sync/connection.ts` (`auth_required`, `deviceToken`), `actions.ts` and `alerts.ts` sign-out handling, `dev/devChannel.ts` (token) |
| Docs | `.env.example`, `README.md`, `docs/build/order-ahead.md` §4, §9.2, §9.3a, §12.11; `docs/build/order-ahead-tablet.md` §3.1 (T0-n → code) and §9 |
| e2e | `pnpm test:e2e:passcode` (separate run, 4 tests); default run unchanged |

### Token design (your choice, documented in `order-ahead.md` §9.3a)

A 32-byte random secret is made once and kept in the database (`meta`). It is **not** derived from the passcode: a token signed with a key made only from a 6-digit passcode would let anyone holding one token find the passcode offline in seconds. The signing key is `HMAC-SHA256(secret, passcode)`; a token is `v1.<random nonce>.<HMAC(key, nonce)>`. No token table. Changing the passcode changes the key, so every token fails at the next start; restarting with the same passcode keeps them. The passcode is compared as an HMAC with `timingSafeEqual`, tokens are verified with `timingSafeEqual`, and the passcode is never stored or logged. Lockout is per cafe and in memory (a restart clears it).

### Questions went over the WebSocket, not HTTP

`passcode_status` and `passcode_check` are two pre-`hello` messages on the existing socket. Reasons: the origin check already covers them, no CORS preflight to open for a POST (the server's CORS is GET-only), and the tablet tests reuse the fake socket. The tablet uses a short-lived socket of its own for each question, so nothing shares the order connection.

## State map (T0-n → code → test)

The full table is `docs/build/order-ahead-tablet.md` §3.1. All of T0-2 to T0-14 and T0-17 are built and tested in `apps/tablet/src/passcode.test.tsx` (36 tests) and `packages/design-system/src/__tests__/PasscodeStep.test.tsx`; T0-15 and T0-16 are T1's states reached from the new flow (T0-16 tested: "Reconnecting…", then "Back online.").

Rules checked in tests: empty `role="alert"` slot in the page before use and text set after it; T0-17 opened already locked is static text outside the alert slot while T0-5 holds focus; the countdown is a sibling of the alert slot and never in `aria-describedby`; toggle usable while checking and locked and keeps focus; no `maxlength`, paste works; `autocomplete="current-password"`; field cleared only after a server-rejected passcode; same text twice cleared and set again; T0-11 banner removed at 0 moves focus to the field; T0-12 is `role="status"` and never moves focus; one title for the step; no offline banner or retry on sign-out; sign-out removes screens, an open dialog and every customer name from the page, stops the reminder sound, and drops the in-flight tap (no second request is ever sent).

## "Done means" checklist

| Criterion | How it is met |
| --- | --- |
| All states mapped with exact copy | §3.1 of the tablet notes; copy keys tested against `passcode.md` |
| Wrong passcode | `passcode.test.ts` (gate and wire), `passcode.test.tsx` T0-9, e2e |
| Lockout, 5 tries / 1 minute, per cafe | `passcode.test.ts` ("lockout… per cafe", gate unit tests with a fake clock), `passcode.test.tsx` T0-10, T0-12, e2e |
| Reload during lockout | `passcode.test.tsx` ("a reload during a lockout opens the step already locked, with the time left"), server "arrives already locked", e2e |
| 9+ digit paste | `passcode.test.tsx` T0-7 ("9 or more digits… never cut off", nothing sent), server `invalid` is not a try |
| Token revoked by restart | `passcode.test.ts` (same DB: same passcode keeps the token, new passcode revokes), `passcode.test.tsx` T0-5, e2e (restart with another passcode) |
| Start-up refusal | `passcode.test.ts` ("start-up rules"): exact UX §7 wording for no passcode on a non-loopback host and for a malformed passcode (never repeating it) |
| Server never logs digits or tokens | `passcode.test.ts`: gate log and full-server log checked for the passcode, wrong entries, tokens |
| Root test count | `pnpm test`: orders 591, server 125, design system 227, phone 184, tablet 154 = **1281** (1176 before) |
| typecheck / lint / build / tokens | all pass; lint 0 errors and the same 19 known warnings (all in `apps/phone`) |
| e2e 19 of 19, default run | `pnpm test:e2e`: 19 passed (`e2e/runs/2026-12-10_0540_f27ce14`, clean tree; an earlier run `2026-12-10_0534_43af27b` also 19) |
| Also run | `pnpm test:e2e:passcode`: 4 passed, 6 of 6 repeated runs stable after fixing one flaky wait in my own spec |

## Check against the design

I built the tablet into a scratch folder with a passcode server and took screenshots at 1194 and 390 px (T0-4, T0-7, T0-9, T0-10, T0-11) and compared them with `passcode.html`. Layout, order of parts, the toggle beside the field and the blocked field and button match. Not compared: 200% text frames and the on-screen keyboard frames (needs a real device). Deviations:

1. **T0-2 uses its own small block** (spinner and words, left aligned as in the frame) instead of `LoadingBlock`, which is centered and has `role="status"`. The spec says mode None.
2. The field's flex floor of 8 body-size units is a hand-written utility (`secret-field`), with a comment saying what the 8 counts (DS review item 4).

## What I could not check (needs a device or QA)

- **Browser save-password prompt (UX Q7).** I cannot see browser UI from automation, so **this is unverified**. Expect it: with `autocomplete="current-password"` and a form that goes away after a successful submit, Chrome and Safari (iPadOS) may offer "Save password?". It would save the cafe passcode in that browser's password manager. On a shared counter tablet the token is already in that browser, so it adds little exposure, but the prompt is an extra tap for the barista once. QA to check on the real tablet browser; if it is intrusive, that is a UX decision (the alternatives are weaker for WCAG 3.3.8).
- VoiceOver (iPadOS Safari), TalkBack, NVDA: double reading of the alert plus the field description. I did not build the pre-approved fallback (components.md §2 rule 4) because nothing was observed.
- The on-screen keyboard keeping field, message and "Show orders" visible together; full screen and sound after the passcode submit on a real tablet (sound unlock runs synchronously in the submit tap, before the network answer; full screen is requested after the answer).
- The QA suite (`tests/qa`) was **not run**: its runner writes into `docs/qa/`, which is QA's. Its tablet specs click "Show orders", which now appears after the passcode check (a moment on a loopback server); Playwright waits for it, but QA should re-run `order-ahead-tablet`.

## Design gaps and decisions for owners

| # | Item | Owner | What I did | Recommended |
| --- | --- | --- | --- | --- |
| 1 | A tablet that **never had a token** meets a server that now wants a passcode (it was started without one, then the server restarted with one). UX covers "a stored token rejected" only. | UX | Shows the step as T0-4 (no "You've been signed out.") unless the order list had loaded, then T0-5 | Accept, or say T0-5 always |
| 2 | `passcode.signed_out.body` says "…Enter it to carry on." The repo's US-English test (contract revision 5) bans "carry on". | UX | Used the words exactly; exempted that one key in `strings.test.ts` with a comment | Change to "continue" if UX agrees |
| 3 | The wrong-try count never expires on its own: it resets after a lockout or a correct passcode, so five stray typos over weeks cause a lockout. | UX / owner | Built as specified (one count per cafe) | Ask whether it should reset after some idle time |
| 4 | The lockout is in memory: a server restart clears it. | owner | Accepted (restarting needs access to the machine) | Note only |
| 5 | With a passcode, **the phone's `?dev` panel stops working** (dev messages need a signed-in tablet) and a customer snapshot says `devTools: false`. This follows your decision "dev messages from non-barista rejected". | CoS | Built; documented | Note only |
| 6 | The tablet's `?dev` side channel now connects as a barista with its token when it has one, so while that socket is open it counts as a tablet for the pause logic. Dev only, passcode on only. | CoS | Built | Note only |
| 7 | `tests/qa/lib/stack.ts` does not clear `BARISTA_PASSCODE`, so a value in the shell would turn the QA stack into a passcode run. The e2e harness now clears it. | CoS / QA | Not changed (fixed setup) | Add `BARISTA_PASSCODE: ''` to the server env there |

## Other things to know

- Existing tablet tests keep a stored token by default in `test/harness.tsx` (`renderApp` seeds `'test-token'`), so T0 is T0-1 at once; the new tests pass `tokens: memoryTokenStore()`. No existing test was changed except `config.test.ts` (its `HOST=0.0.0.0` case now needs a passcode, which is the new rule) and the "carry on" exemption in `strings.test.ts`. Nothing was skipped, disabled or deleted.
- I ran `prettier --write` inside the design-system package once, which reformatted the generated token files; I regenerated them with `pnpm tokens` and `tokens:check` passes with no diff.
- An empty file `/tmp/dbg.test.tsx` was created by a shell slip of mine. It is outside the repo and I did not delete it; remove it if you like.
- No secrets in the repo; the only new variable is `BARISTA_PASSCODE` (placeholder, empty, in `.env.example`).
- Commits on the branch (not pushed), after `83d0909`: `b39277a` protocol, copy and server; `ee68981` design system 0.7.0; `43af27b` tablet; `4bb1cbe` e2e passcode run; `f27ce14` docs; then the spec fix, this report and the e2e run records.

## Follow-up (2026-12-10, after the decisions on the gaps above)

| # | Decision | What changed |
| --- | --- | --- |
| 1 | T0-4 vs T0-5 for a tablet that never had a token | Accepted as built; recorded in `docs/build/order-ahead.md` section 4 |
| 2 | `passcode.signed_out.body` is now "This tablet needs the passcode again. Enter it to continue." | `packages/orders/src/strings.ts`; the exemption in `strings.test.ts` is removed, so the US-English test now covers every key. No other test or snapshot quoted the words |
| 3 | The wrong-try count resets after 15 minutes with no wrong try | `PasscodeGate` in `apps/server/src/passcode.ts` (time from the injected `now`, which is the server's wall clock, so tests move it); two new tests in `passcode.test.ts` (4 wrong tries then 15 minutes counts as the first try; 1 ms short of 15 minutes is still the fifth; the 15 minutes run from the latest wrong try). Documented in `docs/build/order-ahead.md` section 4 and the README |
| 4 | Server restart clears the count and lockout; the phone `?dev` panel doesn't work with a passcode | Documented in `docs/build/order-ahead.md` and the README |
| 5 | QA stack could become a passcode run from a shell value | `tests/qa/lib/stack.ts` sets `BARISTA_PASSCODE: ''`; one clause added to `tests/qa/README.md`. `e2e/support/server.ts` already cleared it |
| 6 | UX revision reference | `docs/build/order-ahead-tablet.md` section 9 now says 2026-12-10d |

Gap 6 (tablet `?dev` side channel) and gap 7 are now closed or note-only. Results: `pnpm test` all green (per package: 591, 127, 227, 184, 154 tests, 1283 in total), typecheck clean, lint 0 errors (19 warnings, as before), build and `tokens:check` green, `pnpm test:e2e` 19 of 19, `pnpm test:e2e:passcode` 4 of 4. The repo needs Node 22 (`nvm use 22`); Node 20 fails the server tests on `Map.groupBy`.

## QA fixes (2026-12-10, from `docs/qa/order-ahead-tablet/reviews/2026-12-10-passcode.md`)

| QA issue | Cause | Fix | Tests |
| --- | --- | --- | --- |
| 1 Major: 186 px sideways overflow at 390 px, 200% text | The step's 12-column grid has 11 gaps of `--layout-grid-gap`, which is rem-based and doubles with the text; `col-span-full` made the block as wide as all columns plus gaps (576 px). `main` and the form were also plain `grid` (`auto` column, minimum = widest control). | `PasscodeStep` and `PasscodeWaiting`: `grid-single-column` (new utility, `minmax(0, 1fr)`) on `main`, the grid and the form; the 12-column grid and gap start at `tablet-min:`. No raw values; no change to patterns.md §20 (the block already "takes the width between the page margins" at 390 px). | DS `PasscodeStep.test.tsx` (class contract; jsdom has no layout); QA "T0-3 then T0-4", "T0-6, T0-7, T0-9", "T0-10, T0-11, T0-12", "T0-5 and T0-16" pass |
| 2 Major: second identical invalid entry, no focus move and no new write | `useLiveSlotText` set the slot to `null` and then, in a frame callback, back to the text. In Chromium the callback can run before React renders the `null`, the two updates merge, state is unchanged and nothing is written (jsdom's timers hid it). The controller already bumped `messageKey` each time. | `useLiveSlotText` commits the clear with `flushSync` before scheduling the text. T0-13 and T0-14 use the same path and are fixed with it. | `passcode.test.tsx`: three identical T0-7, T0-13 and T0-14 results, each written 3 times with focus in the field; DS test with a frame callback that runs before the render; `e2e/tests-passcode` (real Chromium, 3 submits, 3 writes, focus in the field). The QA "T0-7 focus rule" failed without the change (1 write) and passes with it |
| 3 Minor: log injection | `clientId.slice(0, 8)` and `origin.slice(0, 100)` logged raw | `logSafe()` in `logger.ts` replaces control characters and line separators with `?`; used in the "refused a tablet connection", "connected" and "refused a WebSocket from origin" lines | `passcode.test.ts` (`logSafe`, and a client id with a line break leaves no line starting `FAKE`) |
| 4 Minor: unlimited unauthenticated sockets | No idle close or rate cap | Idle close after 30 s with no accepted `hello` (code 4004); 20 messages per 10 s while not in a role, then close (1008). Both injectable through `startServer(config, { preHello })`. Documented in `docs/build/order-ahead.md` §9.3a | `passcode.test.ts` (idle close, kept after hello, burst closed, window restarts, no limit once in a role) |

Results (Node 22.23.5): `pnpm test` green (DS 229, server 132, and the other packages unchanged), typecheck clean, lint 0 errors (19 warnings, as before), build and `tokens:check` green, `pnpm test:e2e` 19 of 19, `pnpm test:e2e:passcode` 5 of 5. I ran `npm --prefix tests/qa run qa -- order-ahead-tablet`: 39 of 39 (the 7 failing checks now pass); `order-ahead` (cross-device): 66 of 67 on the first run, the one failure ("S5 (tablet side)", the "Tablet offline" status not found within 5 s of the drop) passed when run alone (2.1 min); I think it is timing, not these changes, but QA should say. The QA run folders are QA's and are not committed.

## Bug: stuck on "Getting ready…" (2026-12-10)

Reported by the user: the tablet app stays on T0-2 ("Getting ready…") when run with `pnpm dev`.

### Cause (reproduced, with evidence)

React StrictMode, which `apps/tablet/src/main.tsx` turns on, mounts every component, cleans up, and mounts again, but only in the Vite dev server. In `App.tsx` the cleanup effect calls `services.passcode.dispose()`. That set `PasscodeController.disposed = true` for good, and the controller object is kept (`useState`), so the second mount's `begin()` asked the server, the server answered, and `ask()` threw the answer away because `disposed` was true. The face stayed `checking` for ever.

Evidence: a Playwright script against the unmodified tablet on `pnpm dev` with the repo's `.env` (no `BARISTA_PASSCODE`, no `ALLOWED_ORIGINS`, `HOST=127.0.0.1`) showed two sockets, each sending `passcode_status` and receiving `passcode_state required:false`, both closing normally, and the page text still "Getting ready…". The server was fine. The production build (`vite preview`, used by `pnpm test:e2e`, the QA harness and `pnpm test:e2e:passcode`) does not run StrictMode's double mount, and the unit tests did not use StrictMode, so no automated run saw it. Server setup (passcode or not, ports, origins, HOST) is not a factor.

The same cleanup also removed `FocusTracker`'s document listeners for good (a smaller dev-only effect on focus tracking); fixed the same way.

Things I checked and ruled out: stale server (nothing old is on port 8787; PID 51391, a `tsx src/index.ts` started at 05:36 without `--env-file`, listens on a random port 50154 and is not in the way; I did not touch it), `ALLOWED_ORIGINS` (localhost is always allowed; the phone and tablet origins in `pnpm dev` are localhost), LAN/`HOST=0.0.0.0` (the passcode is then required and the same question is asked), and the pre-hello limits (one message per socket, far below them).

### Fix

- `apps/tablet/src/passcode/controller.ts`: `begin()` re-arms the controller (`disposed = false`). Answers to the first question are still dropped by the epoch, so only the second question's answer counts.
- `apps/tablet/src/app/focus.ts`: new `attach()` (safe to repeat), called from the same effect in `App.tsx`.
- T0-2 can no longer wait for ever, whatever the cause: the controller has its own deadline, `STATUS_DEADLINE_MS` = 10 s (the API already times out at 8 s). When it passes, the face becomes `unreachable` (T0-3, the existing offline banner) and the tablet asks again by itself with backoff; a later reply recovers to T0-1 or the step. No new states or copy, so no UX change is needed. Recommended default if UX wants a different time: say so and it is a one-constant change.
- An old server that does not know `passcode_status` answers with an `error` (`bad_message`) or nothing: both end in T0-3, not in T0-1. I did not fall back to "no passcode" for an old server: the tablet cannot tell an old server from a new one that failed, and skipping the step against a server that needs it would be unsafe. The cost is that a tablet pointed at an old server shows T0-3 until the server is restarted on the current code.

### Tests

- `passcode.test.tsx` (RTL, tablet): under StrictMode the answer to the second question ends T0-2 (no passcode needed, and passcode needed); no reply from an open socket gives T0-3 after the API's 8 s and then recovers when a later question is answered; an API that never settles gives T0-3 at the controller's 10 s deadline; an `error`/`bad_message` reply gives T0-3. `test/harness.tsx` `renderApp({ strict: true })` wraps the app in StrictMode.
- `e2e/tests-passcode/dev-server.spec.ts` (real Chromium, the Vite dev server like `pnpm dev`, a real server): no passcode leaves T0-2 for "Show orders", and with a passcode the step shows. Both fail without the fix (stay on "Getting ready…") and pass with it; the two StrictMode RTL tests fail without it too.
- No server test: the server was correct.
- Results (Node 22.23.5): `pnpm test` green (tablet 162 + 6 new), `pnpm typecheck` clean, `pnpm lint` 0 errors (19 warnings, as before), `pnpm build` and `pnpm tokens:check` green, `pnpm test:e2e` 19 of 19, `pnpm test:e2e:passcode` 7 of 7. I also ran the dev tablet and a server with the repo's `.env` (on other ports, 5199 and 8791): "Show orders" with no passcode, "Barista passcode" with one.

### How to verify by hand

`pnpm dev`, open http://localhost:5174. Expected: "Show orders" (or "Barista passcode" if `BARISTA_PASSCODE` is set), never a permanent "Getting ready…". To see T0-3: stop the server and reload; the offline banner shows and the tablet recovers by itself when the server is back (within about 10 s of the server returning).

### What the user should do

Pull or switch to this branch's fix, stop `pnpm dev` and start it again (Vite hot-reload also picks up the change; a reload of the page is enough). Nothing in `.env` needs to change. No server restart is needed for this bug.


## iPad over LAN (2026-12-10)

**Report:** the tablet opened from an iPad at `http://192.168.68.56:5174` showed a blank page.

**Setup was correct.** Tablet Vite listened on `*:5174`, the server on `*:8787`, `.env` had `HOST=0.0.0.0` and `ALLOWED_ORIGINS` set, and `curl` from the Mac to both LAN addresses worked (`/health` ok).

**Root cause (reproduced in Chromium against the live LAN URL):** `http://<LAN IP>` is not a secure context, so `crypto.randomUUID` is undefined (Safari gates it the same way). `stableClientId` in `apps/tablet/src/config.ts` called `crypto.randomUUID()` while the app was first rendering, so React threw `crypto.randomUUID is not a function` and the page stayed blank (empty `#root`). The same call was also used for request ids in the passcode API, connection, actions, dev channel and the two Mark unavailable dialogs. The phone already had a fallback (`newId`); the tablet did not.

**Fix:** `newId()` in `apps/tablet/src/config.ts` (randomUUID, else `getRandomValues` hex, else time plus `Math.random`); all seven `crypto.randomUUID()` uses in the tablet now call it. Tests: three unit tests (`unit.test.ts`: no randomUUID, no crypto, `stableClientId`) and an App test (`App.test.tsx`: start screen shows, not a blank page, with randomUUID removed).

**Other checks:** no `crypto.subtle`, `structuredClone`, `AbortSignal.timeout`, `.at()`, lookbehind or top-level await in the tablet. The design system CSS uses `@layer` (Safari 15.4+), `:has()` (15.4+) and `dvh` (15.4+), so an iPad older than iPadOS 15.4 would still show unstyled or broken layout; unverified, we need the iPadOS version. `requestFullscreen` is guarded (iPad Safari lacks it for elements) and wake lock is guarded. WebKit is not installed here, so iPad Safari itself was not run.

**Results (Node 22.23.5):** `pnpm test` green (tablet 166), typecheck clean, lint 0 errors, build and `tokens:check` green, `pnpm test:e2e` 19 of 19.


## Passcode check fails over LAN (2026-12-10)

**Report:** iPad (iPadOS 26.2, Safari) at `http://192.168.68.56:5174`: the passcode step shows, but the correct passcode gives "Couldn't check the passcode. The tablet is offline. ..." (T0-13).

**Not reproduced.** Everything below passed, so the cause is not in the code paths I could run:

- Own server (`HOST=0.0.0.0`, test passcode, `ALLOWED_ORIGINS=http://192.168.68.56:<port>`) and own tablet Vite (`--host`), page opened at the LAN IP (`isSecureContext` is false, so `crypto.randomUUID` is missing). Chromium, WebKit 27 (installed with `playwright install webkit`), and WebKit with the iPad Pro 11 profile (touch, taps, typed digits, the "Show orders" button) all end on the orders list. Also with a 35 s wait on the step, and with a wrong passcode ("That passcode isn't right. 4 tries left.").
- The same with a copy of the user's database and the user's `.env` (DEV_TOOLS=1, the real passcode, never printed): accepted, list shown.
- The user's own running server on `:8787` (not touched, only connected to with `ws` and the allowed origin): `passcode_status` answers `passcode_state` in 5 ms and `passcode_check` with the right passcode answers `passcode_result` / `accepted` in 5 ms; the socket stays open, no close.
- Server frames seen in the browser repro, in order: `passcode_state` (x2, StrictMode), then for the check `passcode_result {kind:'accepted'}`, then a new socket with `hello` (role barista, deviceToken) answered by `snapshot`. No `error`, no close code from the server.
- Checked and ruled out: the fallback id (`newId()`: 32 hex, or time-and-random) passes the server schema (`requestId` is 1 to 100 chars, no format); both calls use the same URL resolver (`SYNC_URL` through `createSocket(url)`); no other `randomUUID`, `crypto.subtle`, `structuredClone` or `AbortSignal.timeout` in `apps/tablet` or `packages/*`; the token store and `localStorage` access are guarded; pre-hello caps (20 per 10 s, 30 s to hello) are far above one message per socket; the origin check is the same one the status question already passes.
- `netstat` on the Mac showed the iPad (192.168.68.60) opening several connections to `:8787` (TIME_WAIT), so its checks do reach the server.

**What I found that is wrong and changed (it hides the real reason, it is not proven to be this bug):**

1. `controller.submit` showed "offline" (T0-13) for ANY exception, including a plain `TypeError` thrown inside the app. Only a lost connection or no reply is offline now; an error the server sent or an unexpected throw is T0-14 (`passcode.failed`). Copy unchanged.
2. A throw inside the socket `onmessage` handler left the promise open until the 8 s timeout, then "offline". It now fails at once as T0-14.
3. A server `error` without a `requestId` was ignored (8 s wait, then "offline"). It is now T0-14 at once.
4. `PasscodeError` carries a `detail` (for example `passcode_check: the connection closed before a reply (code 1006 )`, or `no reply in 8000 ms`, or `send failed: ...`), and the controller writes it to `console.warn` as `[passcode] the check did not reach a verdict (...)`. No passcode or token is ever in it. On the iPad this shows in Web Inspector (Mac Safari, Develop menu, the iPad).

**Tests (fail without the change, pass with it; 4 new):** `unit.test.ts` (close code in the detail, a throwing reply reader fails at once, request ids of every `newId()` shape pass the server schema for `passcode_check` and `passcode_status`); `passcode.test.tsx` (an unexpected throw is T0-14 and logged without the passcode; a server error with no requestId is T0-14 at once).

**Results (Node 22.23.5):** `pnpm test` green (tablet 171), typecheck clean, lint 0 errors, build and `tokens:check` green, `pnpm test:e2e` 19 of 19, `pnpm test:e2e:passcode` 7 of 7. Note: while the developer's own `pnpm dev` ran, `dev-server.spec.ts` failed with "vite dev exited early" (Vite 8 allows one dev server per project) and the leaked test server broke the next three specs; the spec now starts Vite with `--bypass-lock`.

**Open question for UX:** T0-13/T0-14 cannot tell "the server refused the socket (403 origin, 503)" from a lost connection; both close with no reply and read as offline. If that matters, UX could add a state ("The tablet can't reach the cafe server"), but I did not change copy.

**What to ask the user (needed to find the cause):**
1. The terminal output of the server process right after one failed try. Expected lines for a correct entry: `barista passcode accepted; a device token was issued`. `barista passcode: wrong try` means the typed digits differ from `BARISTA_PASSCODE`. `refused a WebSocket from origin ...` means the iPad's origin is not in `ALLOWED_ORIGINS`. Nothing at all means the iPad's request never arrived.
2. Whether the message appears instantly or after about 8 seconds.
3. After a hard reload of the iPad page (so it runs the new code), the iPad Web Inspector console line `[passcode] the check did not reach a verdict ...`.
