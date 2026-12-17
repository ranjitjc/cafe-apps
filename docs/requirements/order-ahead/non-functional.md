# Non-functional requirements: order-ahead

Status: proposed draft, 2026-12-17. Found in the code, tests, README and config on `main`. Each group names its focus track (quality, security or eco).

## Accessibility: WCAG 2.2 AA on both apps (track: quality)

Both apps and the design system SHALL meet WCAG 2.2 AA. Status SHALL never be shown by color alone (contract ground rule 7).

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-A11Y-01 | Every screen and design-system component SHALL pass an axe-core scan with no violations. | Found in code and docs | must | proposed | Axe scans, QA checks, manual |
| NFR-A11Y-02 | Status changes SHALL be announced to assistive technology with the priority set in the phone flow §5.4 (Ready urgent, most changes polite); refusals that take focus SHALL not also be sent to a live region. | Found in code and docs | must | proposed | Axe scans, QA checks, manual |
| NFR-A11Y-03 | Controls that can't be used SHALL stay focusable with `aria-disabled` and a visible, linked reason. | Found in code and docs | must | proposed | Axe scans, QA checks, manual |
| NFR-A11Y-04 | Layouts SHALL reflow at 320 px width and at 200% text without clipping; focus SHALL never be hidden under sticky parts. | Found in code and docs | must | proposed | Axe scans, QA checks, manual |
| NFR-A11Y-05 | Motion SHALL stop under reduced-motion preferences. | Found in code and docs | must | proposed | Axe scans, QA checks, manual |
| NFR-A11Y-06 | The 5-minute choice window MAY rely on the WCAG 2.2.1 real-time exception, as contract §5.1 records. | Found in code and docs | could | proposed | Axe scans, QA checks, manual |

How measured: Automated axe-core scans in component and app tests; QA Playwright checks for target size, visible focus, 320 px reflow and large text; manual screen-reader and voice-control checks listed in the README.

Evidence: `packages/design-system/src/__tests__/Button.test.tsx`, `packages/design-system/src/__tests__/Banner.test.tsx`, `apps/phone/src/App.test.tsx`, `tests/qa/order-ahead-phone/large-text.spec.ts`, `tests/qa/order-ahead-tablet/narrow-large-text.spec.ts`, `tests/qa/order-ahead-phone/option-row-focus.spec.ts`.

Note: Manual checks (VoiceOver, TalkBack, NVDA, voice control, real devices) are listed in the README as open for a person; they are not automated.

## Consistency: the phone and tablet always agree (track: quality)

The phone and tablet SHALL always show the same status, flags, item states and amounts for an order (brief goal; contract ground rules 1 to 4).

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-CONSIST-01 | The server SHALL be the only source of truth; neither app SHALL change an order locally first. | Found in code and docs | must | proposed | Server and e2e tests |
| NFR-CONSIST-02 | Every change that affects the other side SHALL reach it (mirror table, contract §4). | Found in code and docs | must | proposed | Server and e2e tests |
| NFR-CONSIST-03 | Flags SHALL be derived from the order's data on every change or timer, never set by hand. | Found in code and docs | must | proposed | Server and e2e tests |
| NFR-CONSIST-04 | One orders package (`packages/orders`) SHALL hold the types, state machine, wording and protocol used by both apps and the server. | Found in code and docs | must | proposed | Server and e2e tests |

How measured: Server `sync.test.ts` walks every contract §4 and §5 row with two protocol clients; the e2e suite (19 tests) drives a real phone and tablet through the real server and checks they agree after each step.

Evidence: `apps/server/src/sync.test.ts`, `e2e/tests/lifecycle.spec.ts`, `e2e/tests/connection.spec.ts`, `packages/orders/src/machine.ts`.

## Reliability: durable, atomic changes (track: quality)

No accepted change SHALL be lost or half-applied.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-REL-01 | Every change (order rows, access, checkout, menu, push rows and the cached reply) SHALL be written in one SQLite transaction; only after commit SHALL memory change and anything be broadcast. | Found in code and docs | must | proposed | Server tests |
| NFR-REL-02 | Requests SHALL be applied one at a time in arrival order. | Found in code and docs | must | proposed | Server tests |
| NFR-REL-03 | SQLite SHALL run in WAL mode with foreign keys on. | Found in code and docs | must | proposed | Server tests |
| NFR-REL-04 | A restart SHALL catch up every timed rule that fell due while the server was down. | Found in code and docs | must | proposed | Server tests |

How measured: `persistence.test.ts` (restart, memory matches SQLite, rollback, migrations) and `scheduler.test.ts` (catch-up after restart).

Evidence: `apps/server/src/persistence.test.ts`, `apps/server/src/scheduler.test.ts`, `apps/server/src/store.ts`.

Note: The payment stub is synchronous. A real, asynchronous provider would need a per-checkout-key lock (noted in `payment.ts`).

## Payment integrity: no double order or charge (track: quality)

A customer SHALL never be charged twice or get two orders for one checkout, and SHALL never be charged when the order is refused.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-REL-05 | The server SHALL create at most one order and one charge per checkout key, also across a restart. | Found in code and docs | must | proposed | Server and e2e tests |
| NFR-REL-06 | Every refusal before payment SHALL say "You haven't been charged." and charge nothing. | Found in code and docs | must | proposed | Server and e2e tests |
| NFR-REL-07 | A lost checkout result SHALL be recovered by asking with the same key, never assumed. | Found in code and docs | must | proposed | Server and e2e tests |

How measured: `sync.test.ts` 5.7; e2e `checkout.spec.ts` double tap and double send; `persistence.test.ts` repeat after restart.

Evidence: `apps/server/src/sync.test.ts`, `e2e/tests/checkout.spec.ts`, `apps/server/src/persistence.test.ts`.

## Security: who may connect and what each role sees (track: security)

Only allowed pages SHALL open the sync connection, and each role SHALL use only its own messages and see only its own data.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-SEC-01 | Browser origins SHALL be accepted only for localhost and 127.0.0.1 (any port) and the ALLOWED_ORIGINS list; others SHALL get 403. Clients with no Origin header (tests, scripts) are accepted. | Found in code and docs | must | proposed | Server tests |
| NFR-SEC-02 | Each role SHALL be kept to its own message types. | Found in code and docs | must | proposed | Server tests |
| NFR-SEC-03 | A phone SHALL see only orders it holds a guest access token for (32 random URL-safe characters, never in the order, never logged). | Found in code and docs | must | proposed | Server tests |
| NFR-SEC-04 | Customer copies SHALL never carry tablet-only data. | Found in code and docs | must | proposed | Server tests |

How measured: `protocol.test.ts` origin check and role tests; `passcode.test.ts` role enforcement.

Evidence: `apps/server/src/protocol.test.ts`, `apps/server/src/passcode.test.ts`, `apps/server/src/server.ts`.

Note: Inferred risk: a non-browser client with no Origin can still connect as a customer; on a network with a passcode it cannot take the barista role.

## Security: passcode, tokens and log hygiene (track: security)

Secrets SHALL never appear in logs or messages, and client values SHALL not be able to forge log lines.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-SEC-05 | The server SHALL never log a passcode (right or wrong), an entry or a device token, and its start-up error SHALL never repeat the passcode. | Found in code and docs | must | proposed | Server and script tests |
| NFR-SEC-06 | Client-supplied values in the log SHALL have line breaks and control characters removed and be cut to length. | Found in code and docs | must | proposed | Server and script tests |
| NFR-SEC-07 | The passcode check SHALL send the reason for a failure to the console, never the passcode. | Found in code and docs | must | proposed | Server and script tests |
| NFR-SEC-08 | Real secrets SHALL live only in the uncommitted `.env`; `.env.example` holds placeholders. | Found in code and docs | must | proposed | Server and script tests |

How measured: `passcode.test.ts` (never logs, logSafe, start-up message); `scripts/lan.test.ts` (banner never prints env values).

Evidence: `apps/server/src/passcode.test.ts`, `apps/tablet/src/unit.test.ts`, `scripts/lan.test.ts`, `.env.example`.

## Security: limits against misuse (track: security)

The server SHALL limit what an unauthenticated or hostile client can do.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-SEC-09 | A WebSocket message SHALL be at most 64 KiB. | Found in code and docs | must | proposed | Server and package tests |
| NFR-SEC-10 | A socket with no accepted `hello` SHALL be closed after 30 seconds, or after more than 20 messages in 10 seconds; sockets in a role are not limited. | Found in code and docs | must | proposed | Server and package tests |
| NFR-SEC-11 | Passcode guessing SHALL be limited to 5 wrong tries, then a 1-minute lockout for the whole cafe. | Found in code and docs | must | proposed | Server and package tests |
| NFR-SEC-12 | Push endpoints SHALL be https on a public host name of a known push service (or an allowed suffix), rechecked at send time; an order SHALL keep at most 5 subscriptions. | Found in code and docs | must | proposed | Server and package tests |
| NFR-SEC-13 | Quantity (1 to 10) and first name (1 to 20 characters) SHALL be enforced by the server, not only the phone. | Found in code and docs | must | proposed | Server and package tests |

How measured: `passcode.test.ts` (idle and message limits), `push.test.ts` and `protocol.test.ts` (push endpoint rules), `config.test.ts`.

Evidence: `apps/server/src/passcode.test.ts`, `apps/server/src/push.test.ts`, `packages/orders/src/protocol.test.ts`, `packages/orders/src/checkout.test.ts`.

## Security: transport on a network (track: security)

The apps SHOULD be served over HTTPS on any network not used only by the cafe.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-SEC-14 | On plain HTTP the passcode and device token cross the network unencrypted; the README SHALL warn of this, and HOST SHALL default to 127.0.0.1. | Found in code and docs | must | proposed | Doc review |
| NFR-SEC-15 | DEV_TOOLS SHALL default to off and SHOULD never be on with HOST=0.0.0.0 on an untrusted network. | Found in code and docs | should | proposed | Doc review |
| NFR-SEC-16 | Web push SHALL be offered only where the browser supports it, which needs HTTPS (and on iPhone, the Home Screen app). | Found in code and docs | must | proposed | Doc review |

How measured: Documentation review (README "Security on a network"); no automated check.

Evidence: `README.md`, `.env.example`.

Note: Inferred: HTTPS serving is not implemented in the repo; deployment and hosting are out of scope (brief decision 1). This is a documented limitation, not a tested property.

## Responsiveness and connection timing (track: quality)

Both apps SHALL notice a lost connection quickly and SHALL not flash loading states.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-PERF-01 | Clients SHALL ping every 10 seconds; no pong within 5 seconds SHALL count as offline. The server SHALL send a heartbeat every 30 seconds. | Found in code and docs | must | proposed | Unit tests |
| NFR-PERF-02 | A connect that never reaches a snapshot SHALL time out; a phone order fetch SHALL time out after 10 seconds. | Found in code and docs | must | proposed | Unit tests |
| NFR-PERF-03 | Reconnects SHALL back off with jitter and a cap. | Found in code and docs | must | proposed | Unit tests |
| NFR-PERF-04 | Loading text SHALL appear only after the design system's loading-show delay. | Found in code and docs | must | proposed | Unit tests |
| NFR-PERF-05 | The e2e suite SHOULD finish in about 35 seconds and the server unit tests in about 2.5 seconds (build notes). | Found in code and docs | should | proposed | Unit tests |

How measured: `SyncClient.test.ts` and tablet `unit.test.ts` (ping, pong, backoff, timeouts); design-system loading-delay tests.

Evidence: `apps/phone/src/sync/SyncClient.test.ts`, `apps/tablet/src/unit.test.ts`, `packages/design-system/src/__tests__/Countdown.test.tsx`.

Note: Inferred: no load or latency target exists (one cafe, one tablet); the timings above are the only performance rules in the code.

## Maintainability and quality gates (track: quality)

The code SHALL stay typed, linted, formatted and tested, with design tokens generated from one source.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-MAINT-01 | TypeScript SHALL type-check in every package and app. | Found in code and docs | must | proposed | Local commands |
| NFR-MAINT-02 | ESLint and Prettier SHALL pass with no errors (19 known `react-refresh/only-export-components` warnings in `apps/phone/src`). | Found in code and docs | must | proposed | Local commands |
| NFR-MAINT-03 | Generated tokens, font copies and phone icons SHALL match `docs/design-system/tokens.css` and the copy deck (drift checks). | Found in code and docs | must | proposed | Local commands |
| NFR-MAINT-04 | Every change SHALL reach `main` through a pull request. | Found in code and docs | must | proposed | Local commands |
| NFR-MAINT-05 | Each e2e run SHALL be recorded under `e2e/runs/` and never overwritten. | Found in code and docs | must | proposed | Local commands |

How measured: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm tokens:check`, `pnpm test:e2e`, run locally.

Evidence: `package.json`, `packages/design-system/src/tailwind.test.ts`, `packages/design-system/src/fonts.test.ts`, `e2e/run.ts`.

Note: Inferred gap: the repo has no CI workflow (no `.github/`), so these gates run only when someone runs them locally.

## Runtime and supported platforms (track: quality)

The project SHALL run on the pinned toolchain and the target browsers.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-PLAT-01 | Node.js >=22.13 <23 and pnpm 12 SHALL be required; the server uses `node:sqlite`. | Found in code and docs | must | proposed | Config review, e2e |
| NFR-PLAT-02 | The phone app SHALL work as a mobile website; the tablet app full screen in a landscape tablet browser (brief decisions 9 and 11). | Found in code and docs | must | proposed | Config review, e2e |
| NFR-PLAT-03 | Both apps SHALL work on plain HTTP over a LAN, where secure-context browser features are missing. | Found in code and docs | must | proposed | Config review, e2e |

How measured: `engines` and `packageManager` in `package.json`; `.nvmrc`; e2e runs in headless Chromium at 390 x 844 and 1194 x 834.

Evidence: `package.json`, `.nvmrc`, `apps/server/src/config.test.ts`, `apps/tablet/src/unit.test.ts`.

Note: Inferred: iOS Safari, Android Chrome and real devices are named only as manual checks; automated tests use Chromium only.

## Privacy: collect little, keep it scoped (track: security)

The system SHALL collect only what an order needs.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-PRIV-01 | A customer SHALL need only a first name (max 20 characters); no account, email, phone number or card details are collected (stubbed payment). | Found in code and docs | must | proposed | Code review, tests |
| NFR-PRIV-02 | A phone SHALL see only its own orders, through a per-order access token. | Found in code and docs | must | proposed | Code review, tests |
| NFR-PRIV-03 | The request reply cache SHALL drop rows older than 2 days at start. | Found in code and docs | must | proposed | Code review, tests |
| NFR-PRIV-04 | The phone SHALL keep its cart and saved orders per business day and prune other days. | Found in code and docs | must | proposed | Code review, tests |

How measured: Code review of the protocol and store; `protocol.test.ts` customer-view tests; `persistence.test.ts` storage tests.

Evidence: `packages/orders/src/protocol.test.ts`, `apps/server/src/store.ts`, `apps/phone/src/state/saved.ts`.

Note: Inferred gap: orders, first names and push subscriptions from earlier days are kept in SQLite with no retention limit.

## Resource efficiency (track: eco)

The apps SHOULD load little and request nothing they don't need.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-ECO-01 | Fonts SHALL be self-hosted Latin subsets (two files); the apps SHALL request no third-party fonts. | Found in code and docs | must | proposed | Code review, tests |
| NFR-ECO-02 | The service worker SHALL cache only the two font files. | Found in code and docs | must | proposed | Code review, tests |
| NFR-ECO-03 | Animations SHALL stop under reduced motion. | Found in code and docs | must | proposed | Code review, tests |
| NFR-ECO-04 | The tablet SHOULD hold a screen wake lock only while the app is in use. | Found in code and docs | should | proposed | Code review, tests |

How measured: Code review; `fonts.test.ts` and the service-worker tests.

Evidence: `packages/design-system/src/fonts.test.ts`, `apps/phone/src/push/push.test.tsx`, `apps/tablet/src/device/screen.ts`.

Note: Inferred: no bundle-size or energy budget is set; this NFR records what the code already does.

## Locale and time zone (track: quality)

All times and amounts SHALL follow the cafe, not the device.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-LOCALE-01 | Times SHALL be in the cafe's IANA time zone from the snapshot (default America/New_York), DST aware, whatever the device's zone. | Found in code and docs | must | proposed | Unit and e2e tests |
| NFR-LOCALE-02 | Money SHALL be US dollars; text SHALL be US English (contract revision 5). | Found in code and docs | must | proposed | Unit and e2e tests |

How measured: `time.test.ts`, `money.test.ts`, e2e with the browser in Europe/London checking New York times.

Evidence: `packages/orders/src/time.test.ts`, `packages/orders/src/money.test.ts`, `e2e/tests/copy.spec.ts`.

Note: One cafe, one currency and one language are assumptions (contract A8 to A10).

## Licensing and third-party notices (track: quality)

Code SHALL be Apache-2.0; bundled fonts and icons SHALL carry their notices.

| ID | Requirement | Source | Priority | Status | How measured |
|---|---|---|---|---|---|
| NFR-LIC-01 | The repository SHALL be licensed Apache-2.0 with a NOTICE file. | Found in code and docs | must | proposed | Files, app test |
| NFR-LIC-02 | Fonts SHALL ship with their OFL licenses; icons with the Lucide notice; the app icon is own artwork. | Found in code and docs | must | proposed | Files, app test |
| NFR-LIC-03 | The LEVEL Brew name, sample menu and logo SHALL not be licensed as trademarks. | Found in code and docs | must | proposed | Files, app test |

How measured: `App.test.tsx` notices test; LICENSE and NOTICE files.

Evidence: `LICENSE`, `NOTICE`, `apps/phone/src/App.test.tsx`, `packages/design-system/src/fonts/OFL-PublicSans.txt`.
