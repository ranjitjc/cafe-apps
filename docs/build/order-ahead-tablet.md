# Build notes: counter tablet (`apps/tablet`, `@kirks/tablet`)

**Status:** Phase 5 step 3, tablet app complete: every state in the tablet inventory is built and wired to its real trigger against the order server, or listed below as a gap with its owner.
**Built from:** tablet flow rev **2026-12-05c**, plus the tablet-only parts of **2026-12-07a** (US dollars) and **2026-12-07b** (`lang="en-US"`, en-US 12-hour clock); order contract **revision 4** with its Phase 4 and Phase 5 clarifications. Contract **revision 5** / flow 2026-12-07b's copy changes ("Canceled" and three related strings) and the "7:30 AM" time format live in the shared packages and are **not** applied yet (section 8.1, gap #4); UI designs in `docs/ui/order-ahead-tablet/`, design system **0.3.2** (`@kirks/design-system` 0.3.2; the docs README is at 0.4.0, which adds phone-only work and changes nothing the tablet uses).
**Shared notes:** `docs/build/order-ahead.md` (workspace, protocol §4, server §9, gap decisions §10).

---

## 1. Run it

Node 22 (`nvm use`; the default shell Node 20 has no `node:sqlite` for the server).

```sh
pnpm install
cp .env.example .env            # once; placeholders only, never commit .env
pnpm dev                        # repo root: phone 5173, tablet 5174, server 8787
pnpm --filter @kirks/tablet dev # the tablet alone (needs the server running)
```

Open `http://localhost:5174/`, tap **Show orders**. Add `?dev` for the dev panel (section 6).

| Command (`pnpm --filter @kirks/tablet …`) | What it does |
| --- | --- |
| `dev` | Vite on port 5174 (this computer only). |
| `dev:lan` | Vite on port 5174 on every network address (`--host`), for a real tablet. |
| `typecheck` | `tsc -p tsconfig.json`. |
| `lint` | ESLint (`src`, `vite.config.ts`) and Prettier check. |
| `test` | Vitest + Testing Library + axe (jsdom). |
| `build` | Type-check, then `vite build` to `apps/tablet/dist`. |
| `preview` | Serve the built app on port 5174. |

**Environment** (root `.env`, read by Vite with `envDir: '../..'`):

| Variable | Used for |
| --- | --- |
| `VITE_SYNC_URL` | The order server's WebSocket, e.g. `ws://localhost:8787/ws`. If it says `localhost` but the page was opened from another device, the app swaps in the page's own host (`src/config.ts`), so a tablet on the LAN reaches the server on the computer serving the app. |
| `CAFE_TIME_ZONE` | The cafe's time zone for times on screen and the business day of the cue record. Exposed to the app through `envPrefix` (not a secret). Must be an IANA name; anything else falls back to the shared default (`defaultConfig.timeZone`, now `America/New_York`) with a console warning. |

### 1.1 On a real tablet over the local network

1. On the computer: in `.env` set `HOST=0.0.0.0` (server on the LAN) and keep `VITE_SYNC_URL=ws://localhost:8787/ws` (the app rewrites `localhost` to the page's host), or set it to `ws://<computer's IP>:8787/ws`.
2. `pnpm --filter @kirks/server dev` and `pnpm --filter @kirks/tablet dev:lan`. The server prints `on the local network: ws://<ip>:8787/ws`; Vite prints `Network: http://<ip>:5174/`.
3. On the tablet (same Wi-Fi), open `http://<ip>:5174/` in the browser, landscape, and tap **Show orders**. That tap unlocks sound, asks for full screen and asks to keep the screen awake.
4. If the computer's firewall asks, allow incoming connections for Node.

`http://<ip>` is not a secure context, so the browser won't grant a screen wake lock there (section 4). For a full day's service either serve over HTTPS (a locally trusted certificate or a tunnel, with the server on `wss://`) or set the tablet's own auto-lock to "Never" while it's on charge.

---

## 2. Code layout (`apps/tablet/src`)

| Path | What it does |
| --- | --- |
| `App.tsx` | Providers (design system with `toastPlacement="end"`, router), T0, routes. The T0 tap calls `sound.unlock()`, `screen.enter()` and `conn.start()`; a reload on any route starts on T0 and then goes to T1. |
| `app/services.ts` | Long-lived services (connection, alerts, actions, holds, sound, screen) and hooks; `usePageTitle` (§4.5). |
| `app/format.ts` | US English formats: the design-system provider runs in `en-US` with `USD` (money "$10.80", 12-hour clock); gap #3. |
| `app/navigation.ts`, `app/focus.ts`, `app/session.ts` | Paths and links (keeps `?dev`), focus helpers, the session-only Later today state (TA8). |
| `sync/connection.ts` | `TabletConnection`: hello, snapshot, version-checked updates, requests with `requestId` and a reply timeout, ping/pong, reconnect backoff, phases `loading` / `first_load_offline` / `online` / `offline` / `refreshing`, the 2-minute paused line by the tablet's own count, back-online wording from the fetched pause state, clock offset. |
| `actions/actions.ts` | `ActionsController`: every barista, acknowledge and menu request; in-progress state; refusals and failures via `baristaRefusalLines()` (card or page level, cleared on the next action, never on a timer); "Try again" repeats the same `requestId`; re-check before another tap when the result is unknown; OC-34 settling from the reconnect snapshot. |
| `alerts/alerts.ts` | Cues through the shared cue helper (`syncCues`, `touchOrder`, `loadCueRecord`, `saveCueRecord`), arrival and change sounds, the 60-second reminder, polite announcements. |
| `board/stable.ts` | "Nothing moves under a finger": touched, pending and Undo-counting orders keep their slot while others re-sort. |
| `components/` | `TabletOrderCard` (DS `OrderCard` + `BaristaActions`), `Banners` (connection banner, sound-off notice, message strip), `SubPage`. |
| `screens/` | `OrderList` (T1), `OrderDetail` (T2), `MarkUnavailableOrderDialog` (T3), `FinishedToday` (T4), `MenuScreen` (T5), `MarkUnavailableMenuDialog` (T6), `affected.ts` (T3/T6 preview, TA6). |
| `device/sound.ts` | Web Audio placeholder tones (gap #1). |
| `device/screen.ts` | Full screen and screen wake lock with fallbacks. |
| `dev/DevPanel.tsx`, `dev/devChannel.ts` | The `?dev` panel and its side channel. |
| `test/harness.tsx` | Fake server socket, message builders, orders built with the real state machine, `renderApp`, `startWith`, `reply`. |
| `*.test.ts(x)` | `App` (T0, T1, dev panel), `actions`, `alerts`, `screens` (T2 to T6), `states` (card states), `unit` (connection, reminder, stability, config, money). |

Copy: every visible and announced string comes from `tabletCopy` / `tabletText` / `baristaRefusalLines` in `@kirks/orders` (or from design-system components that read the same keys). The only tablet strings added in this step are the §4.5 page titles (`app.title`, `title.format`, `title.orders`, `title.order`, `title.finished`, `title.menu`), word for word from the deck, with a test in `packages/orders/src/strings.test.ts` that reads the flow file. The dev panel's own words are developer text, shown only with `?dev`.

---

## 3. State inventory → code → how to trigger

"Dev" means the `?dev` panel with the server on `DEV_TOOLS=1`. "Phone" means a customer action from the phone app (or any customer client). Test files are under `apps/tablet/src`.

### 3.1 App, list, connection, menu

| ID | Where | Trigger in the running app | Test |
| --- | --- | --- | --- |
| T0-1 | `App.tsx` `Start` (DS `StartScreen`) | Open or reload the app. | `App.test.tsx` |
| T1-1 | `OrderList.tsx` (`LoadingBlock`), `connection.ts` phase `loading` | Tap Show orders; shows until the snapshot arrives. | `App.test.tsx` |
| T1-2 | `OrderList.tsx`, phase `first_load_offline` | Server stopped, or Dev "Drop everyone for 30 s", then reload and Show orders. Retries by itself; no "Last updated"; no back-online message when it loads. | `App.test.tsx`, `unit.test.ts` |
| T1-3 | `OrderList.tsx` (`EmptyState`) | No open orders; also after the closing sweep. | `App.test.tsx`, `alerts.test.tsx` |
| T1-4 | `OrderList.tsx` | Only scheduled orders before their start-by. | `App.test.tsx` |
| T1-5 | `OrderList.tsx` (`groupBoard`, `BoardMemory`) | Any open orders. | `App.test.tsx` |
| T1-6 | `connection.ts` phase `refreshing`, `Banners.tsx` | Reconnect: connected, snapshot not yet in. Actions show `blocked.refreshing`. | `actions.test.tsx`, `unit.test.ts` |
| T1-7 | (nothing extra, by design) | Dev "To ordering end". | n/a |
| T1-8 | `Banners.tsx` `SoundOffBanner`, `device/sound.ts` | Browser refuses audio after the T0 tap (for example a strict autoplay setting). "Turn on sounds" retries from that tap. | `App.test.tsx` |
| T1-9 | `OrderList.tsx` | One or two of Received, Being made, Ready empty. | `App.test.tsx` |
| T1b-1, T1b-2 | `OrderList.tsx` header | Phone cancels, swaps or refunds; tap the summary to open the next marked order. | `App.test.tsx`, `states.test.tsx` |
| T1c-1 to T1c-3 | `OrderList.tsx` (DS `CollapsibleGroup`), `app/session.ts` | Scheduled order before its start-by. Collapsed on load, kept for the session. | `App.test.tsx` |
| T1d-1, T1d-2 | `connection.ts`, `Banners.tsx` `ConnectionBanner` | Dev "Drop this tablet" (reconnects at once) or "Drop this tablet for 2.5 min". | `actions.test.tsx`, `unit.test.ts` |
| T1d-3 | `connection.ts` (`pausedLine` after 2 min by its own count) | Dev "Drop this tablet for 2.5 min" and wait 2 minutes (real time). | `states.test.tsx`, `unit.test.ts` |
| T1d-4 | `connection.ts` (`backOnline: 'resumed'`) | As T1d-3, then let it reconnect: the server paused ordering after 2 minutes without a tablet. | `actions.test.tsx` |
| T1d-5 | `connection.ts` (`backOnline: 'plain'`) | Dev "Drop this tablet" (short drop). | `actions.test.tsx` |
| T1f-1 | `actions.ts`, `Banners.tsx` `MessageBanner` | Conflicts (OC-16, OC-20, OC-31, OC-48). On the card; page level when the order has left the board. | `actions.test.tsx` |
| T1f-2 | `actions.ts` (duplicate: nothing shown) | Repeat a request already applied. | `actions.test.tsx` |
| T1f-3 | `actions.ts` | A server error or no reply within 8 s while connected. | `actions.test.tsx` |
| T1f-4 | `OrderDetail.tsx`, `actions.ts` (toast with "Make available") | Confirm T3. | `screens.test.tsx` |
| T4-1, T4-2 | `FinishedToday.tsx` | Nothing finished / Picked up, acknowledged cancellations, swept orders. | `screens.test.tsx`, `states.test.tsx` |
| T5-1, T5-2 | `MenuScreen.tsx` | The menu arrives with the snapshot: loading until then; T5-2 when the first load is offline. | `screens.test.tsx` |
| T5-3 to T5-8 | `MenuScreen.tsx` (DS `MenuEntryRow`) | Menu link; Mark unavailable; Make available; server error; offline. | `screens.test.tsx` |
| T6-1 to T6-5 | `MarkUnavailableMenuDialog.tsx`, `affected.ts` | Mark unavailable on a Menu entry, with or without matching open orders. | `screens.test.tsx` |

### 3.2 Order card and detail

| ID | Trigger | Test |
| --- | --- | --- |
| OC-1, OC-2 | Phone pays ASAP or scheduled. "Just in" and the arrival sound. | `alerts.test.tsx`, browser run 1 |
| OC-3 | An order paid before an availability change: the server makes it Unavailable on arrival; renders as OC-36 plus "Just in". | `alerts.test.tsx` (cue) and `states.test.tsx` (flag) |
| OC-4 | Dev clock to a scheduled order's start-by (S8). | `alerts.test.tsx`, browser run 2 |
| OC-5, OC-6, OC-21, OC-35 | No tablet change by design (no order, refused cancel, notification setting). | n/a |
| OC-7 to OC-10 | Start making, Undo, wait 10 s (or Dev "+10 s"). | `actions.test.tsx` |
| OC-11 to OC-14 | Mark ready, Undo, ready confirmed after 10 s (Dev "+10 s"). | `states.test.tsx`, browser run 1 |
| OC-15 | Undo reaches the server after the window (Dev "+10 s" then Undo before the update lands). | `actions.test.tsx` |
| OC-16 | Undo crossed with S1 or a phone action. | `actions.test.tsx` (same path as OC-20) |
| OC-17, OC-18 | Mark picked up. | `actions.test.tsx`, browser run 1 |
| OC-19, OC-20 | Phone cancels a Received order; tap Start making at the same moment for OC-20. | `actions.test.tsx`, browser run 1 |
| OC-22 to OC-24 | Got it; server error for OC-24. | `actions.test.tsx` |
| OC-25 to OC-27 | Dev "+15 min" (Running late), Add 5 min. | `actions.test.tsx`, `states.test.tsx`, browser run 1 |
| OC-28 | Mark ready, then Dev "+15 min" twice (15 min after Ready). | `states.test.tsx` |
| OC-29, OC-30, OC-31 | Dev "To closing". | `alerts.test.tsx`, `states.test.tsx`, `actions.test.tsx`, browser run 2 |
| OC-32 | Phone refunds an item: T2 shows the payment state and totals. | `states.test.tsx` |
| OC-33, OC-34 | Dev "Drop this tablet"; tap an action just before a drop for OC-34. | `actions.test.tsx` |
| OC-36, OC-37, OC-39 | Mark unavailable from T3 or T6. | `states.test.tsx`, `screens.test.tsx` |
| OC-38 | Mark unavailable, Dev "+1 min" four times (about 1 min left), then Dev "Drop this tablet for 2.5 min" and wait for the window to end. | `actions.test.tsx`, browser run 2 |
| OC-40 to OC-46 | Phone swaps, refunds, or lets the window end (Dev "+5 min"); refund every item for OC-43; cancel while flagged for OC-44. | `states.test.tsx` |
| OC-47 | Make available: no change to open orders. | `screens.test.tsx` |
| OC-48 | Mark ready crossed with Mark unavailable (server reply `blocked: 'mark_ready'`). Hard to time by hand; covered with the server's real reply shape. | `actions.test.tsx` |
| T2-1, T2-2 | Open an order. | `screens.test.tsx` |
| T3-1 to T3-6 | Mark unavailable on an item in T2. | `screens.test.tsx` |

---

## 4. Sounds, full screen and keeping the screen awake

- **Sounds (§2.5 rules 3, 4, 6; gap #1).** Two placeholder tones made with the Web Audio API (no files, no dependency): arrival and start-by = two rising notes; changes to check and the 60-second reminder = three falling notes. The T0 tap creates and resumes the `AudioContext` and plays a silent buffer (needed by Safari). If the context still isn't running, T1 shows "Order sounds are off." with "Turn on sounds". Arrival and start-by play once per alert from `syncCues`; restored cues after a reload never play.
- **Cues through a reload (rule 8, TA9).** `localStorage` key `kirks.tablet.cues.v1` via `webCueStorage`; ignored on another business day (cafe time zone); with no record, nothing already open gets a cue or a sound.
- **Full screen.** `requestFullscreen({navigationUI: 'hide'})` (or the `webkit` form) from the T0 tap. Refused or unsupported (iPhone Safari, some kiosk browsers): the app carries on in the normal window, nothing shown. On iPad, adding the site to the Home Screen gives a full-screen window.
- **Screen awake.** `navigator.wakeLock.request('screen')` from the T0 tap and again whenever the page becomes visible (the browser releases it when hidden). Needs a secure context (HTTPS or `localhost`); on `http://<LAN ip>` it is refused silently. Fallback: set the tablet's auto-lock to "Never" while on charge.

---

## 5. Accessibility

- Page titles (§4.5): `usePageTitle` in a layout effect on T0/T1, T2, T4, T5, so the title is set in the same commit as the screen's focus; T3 and T6 leave it alone; never announced. `index.html` says "Kirk's Cafe counter".
- Focus: T1 focuses the page heading on open, or the order's open link when returning from T2; an order that moves group keeps focus on its open link. T2, T4, T5 focus their heading; dialogs follow the DS dialog rules (T3-2 focuses the confirm; closing returns to the trigger or Close after a result).
- Live regions: one polite region from load (no assertive one, per the design); announcements per copy deck §4.3; countdowns never announced.
- Names: "{label}, {target}" for every repeated control ("Start making, Order 42", "Undo, Order 42, 9 seconds left", "Mark unavailable, Latte", "Make available, Oat milk", "Got it, Order 45").
- `aria-disabled` plus a visible reason (`blocked.offline`, `blocked.refreshing`, `blocked.mark_ready`, "Choose what can't be made first.") linked by `aria-describedby`.
- Scroll padding: the DS sets `scroll-padding-top/bottom` from the sticky header and toast heights (`useStickyOffsets`).
- Reduced motion: DS tokens and utilities (`prefers-reduced-motion`).
- 200% text: groups wrap onto new rows instead of overflowing (min card width token).
- axe checks in the tests on T0, T1 (empty, populated, sound off, offline), T2, T3, T4, T5, T6, the action states (Being made with Undo) and the card states in `states.test.tsx` (Ready with Undo, swap or refund needed).
- Document language `lang="en-US"` (flow 2026-12-07b).

---

## 6. Dev panel (`?dev`)

Shown only with `?dev` in the URL (kept across in-app links). With the server's `DEV_TOOLS` off it says "Dev tools are off on the server. Start it with DEV_TOOLS=1." and every button reports the same. Server-wide actions go over a short-lived side socket, so "Restore connections" works while the tablet itself is offline.

| Button | Server action | Reaches |
| --- | --- | --- |
| +10 s / +1 min / +5 min / +15 min | `advance_clock` | Undo expiry and ready confirmed; "{m} min left"; Time's up (5 min); Running late; Pickup overdue (15 min after Ready). |
| To ordering end / To closing | `advance_clock` to `orderingEndsAt` / `closesAt` + 1 s | S9 (nothing on the tablet), closing sweep. |
| Reset clock | `reset_clock` | Back to real time. |
| Drop this tablet | `drop_connections self` | T1d-1, T1d-2, then T1d-5. |
| Drop this tablet for 2.5 min | `drop_connections self, refuseReconnectMs 150000` | T1d-1, T1d-2, T1d-3, OC-38, then T1d-4 (the server pauses ordering after 2 min without a tablet). |
| Drop customers / Drop tablets for 30 s / Drop everyone for 30 s | `drop_connections` by target | Phone offline; tablet offline with refused reconnects; first-load offline (T1-2) after a reload. |
| Restore connections | `restore_connections` | Ends any refusal. |
| Fail the next payment | `fail_next_payment` | Phone's payment failed (OC-5: nothing on the tablet). |

---

## 7. Results (2026-12-07, Node 22)

| Check | Result |
| --- | --- |
| `pnpm --filter @kirks/tablet typecheck` | pass |
| `pnpm --filter @kirks/tablet lint` | pass (ESLint 0 problems, Prettier clean) |
| `pnpm --filter @kirks/tablet test` | **84 passed** in 6 files (`App` 14, `actions` 16, `alerts` 9, `screens` 17, `states` 11, `unit` 17) |
| `pnpm --filter @kirks/tablet build` | pass (JS 475 kB, 145 kB gzip) |
| `pnpm tokens:check` (root) | pass: "Tokens are in sync with docs/design-system/tokens.css." |

### 7.1 Browser runs against the real server

The production build (`vite build` + `vite preview`) in headless Chromium at 1194×834, against `apps/server` with `DEV_TOOLS=1` and a fresh SQLite file per run. A script played the customers over the real protocol (checkout, cancel, swap) and the dev actions. Scripts and screenshots are in the session scratchpad (`tablet-shots/`, `e2e/`), not in the repo.

| Run | What was exercised (all passed unless noted) |
| --- | --- |
| 1 | T0 → T1-3 empty; four orders paid (three ASAP, one scheduled): "Just in", Later today collapsed (T1c-1) and expanded (T1c-2); Start making → Undo countdown (OC-8) → Undo (OC-9); Mark ready → Undo on the card (OC-12) → real 10 s wait, Undo gone (OC-14); phone cancel → "Check this order", "1 order to check" (OC-19, T1b-2); Mark picked up → toast (OC-18); Got it (OC-23); T2 title; T3 Oat milk only → T1f-4 toast and OC-36 flag, Mark ready blocked with its reason; phone swap → "Swapped from Latte" (OC-40); "Menu (1 unavailable)"; T5 → T6-2 → T6-4; Make available (T5-6); T4; dev "+15 min" → Running late (OC-25); Add 5 min twice → "Now ready around" (OC-27: the first tap left the order still late, flow §2.9 step 3). The B6 also flagged the scheduled order's oat latte; after the clock move its window ended (S1) and "Check this order" showed on the collapsed Later today group. |
| 2 | T1-2 first load offline via "drop everyone, refuse 8 s" → list, **no** back-online message. Cues through a reload: the touched order stayed cleared, an untouched order kept "Just in", an order paid during the reload got "Just in", and exactly one arrival tone played (counted at the Web Audio oscillator). OC-37 "1 min left"; "Drop this tablet for 2.5 min": T1d-1, T1d-2, actions `aria-disabled`, OC-38 "Time's up. Waiting to reconnect." when the local countdown ended, T1d-3 after 2 min, T1d-4 "Back online. Customers can order again." with the offline-time S1 refund alerted ("Check this order", "Item refunded"); "Drop this tablet" → T1d-5 "Back online."; dev "To closing": the Ready order swept to Finished today, both already-Cancelled orders (a phone cancel, and an all-items-refunded order) stayed marked; after Got it on both, T1-3; T4 shows "Not picked up" and "Not made before closing". |
| 3 | OC-4 "Time to start" at the scheduled order's start-by via the dev clock, moved into Received with "Start by"; OC-28 Pickup overdue (Ready + 31 min); OC-33 visible reason "Can't be used while the tablet is offline."; T1d-2, T1d-3, T1d-4 again (screenshots). No page errors. |
| Layout | 1024×768, 1366×1024 and 1194×834 with the root font size at 200%: no horizontal overflow at any; at 200% the groups wrap to one column and a focused "Start making" button sits below the sticky header (not hidden). A 20-character first name and "10 x" fit. |

Expected console noise: HTTP 503s from the dev "refuse everyone" step while the tablet retries (T1-2).

---

## 8. Gaps, mismatches and open questions

### 8.1 Design gaps (placeholders in code)

| # | Gap | Owner | Placeholder |
| --- | --- | --- | --- |
| 1 | The order sounds themselves are not defined (§2.5: "sound and visuals are for Design"; DS has no audio tokens). | UX with Design Systems | `TODO(design-gap #1)` in `device/sound.ts`: two placeholder Web Audio tones. |
| DS-1 | DS `TabletPage` has no slot before its `<h1>`, but T2, T4 and T5 put "Close" / "Back to orders" first in the header (designs). | Design Systems | `components/SubPage.tsx` composes the same parts and classes as `TabletPage` with a leading slot (no new values). Replace with `TabletPage` once it has the slot. |
| DS-2 | `@kirks/design-system`: with Tailwind's default theme off, `top-0`, `inset-x-0` and `inset-0` compile to nothing, so the sticky header doesn't stick, toasts sit bottom left and the dialog scrim doesn't cover the screen. | Design Systems (package fix by Build in the shared package) | `TODO(design-gap #DS-2)` in `src/index.css`: zero offsets on `data-part` hooks only. |
| 3 | Money in US dollars (flow 2026-12-07a) and en-US 12-hour times "7:30 AM" (2026-12-07b), but the shared `formatMoney` defaults to `en-GB`/`GBP` and the shared `formatTime` uses `hour: '2-digit'` ("07:30 AM"). | Chief of Staff (shared packages `@kirks/orders`) | `TODO(design-gap #3)` in `app/format.ts`: the tablet runs the provider in `en-US` with `USD`. Money and the 12-hour clock are right; the leading zero remains until `formatTime` uses `hour: 'numeric'`. |
| 4 | Contract revision 5 / tablet flow 2026-12-07b change four existing strings: `status.cancelled` "Canceled", `reason.customer.barista` "Canceled by customer", `ts.cancelled` "Canceled {time}", `a11y.cancelled`. These are existing keys (the status label is shared with the phone), and this step may only **add** tablet strings. | Chief of Staff (shared `@kirks/orders` strings) | None: the tablet shows whatever `statusLabel` / `tabletCopy` return, so it follows the shared change with no tablet code change. Tablet tests that assert "Cancelled" text will need the same one-word update then. |

### 8.2 Mismatches with the designs (screenshots compared with every frame in `docs/ui/order-ahead-tablet/`)

| # | Where | Design | Build | Why / owner |
| --- | --- | --- | --- | --- |
| M1 | Header on every screen (T1, T2, T4, T5) | White header bar (`--color-surface`) with a bottom border; the clock right after "Orders"; banners on the bar | Header on the page background; the clock with the links on the right; banners without the grey fill | DS `TabletPage` has no slot beside the heading and no surface bar; `SubPage` copies it for T2/T4/T5. **Design Systems** (pattern vs UI frame). |
| M2 | T2 order detail | Two columns: items left (price and "Mark unavailable" on the item's row), payment and the main action right; "Close" and the heading in the header | DS `OrderCard` `header="detail"`: one column, the `h1` inside the card, "Mark unavailable" under each item, money and actions at the bottom | DS `OrderCard` detail layout. **Design Systems**. |
| M3 | T4 Finished today | Large "Order {n}" title and a trailing chevron on each card | DS summary card: smaller title, no chevron | DS `OrderCard` compact/summary. **Design Systems**. |
| M4 | Later today summary | "Next start by {time}" beside "Later today ({count})" | On its own line under it | DS `CollapsibleGroup`. **Design Systems**. |
| M5 | Card action area at narrow card widths | The blocked reason beside the disabled button | Wraps above the buttons | DS `BaristaActions` flex wrap. Minor. **Design Systems**. |
| M6 | Times | "10:32" (frames drawn in 24-hour) / flow 2026-12-07b "7:30 AM" | "01:36 PM" (en-US 12-hour with a leading zero) | Shared `formatTime` `hour: '2-digit'`; gap #3. **Chief of Staff** (shared package). |
| M7 | Changes summary label | Frame T1-5 says "1 change to check" | "1 order to check" | The copy deck (`changes.one`, flow 2026-12-05a) wins over the older frame. **UI** to refresh the frame. |

Matches: T0-1; T1-2 banner (placement, icon, spinner, text); T1d-1 to T1d-5 banner lines and order; card anatomy and tags (status, flags, cues, item states); T3 and T6 dialogs; T5 rows and info note.

### 8.3 Open questions

| # | Question | Owner | Default used |
| --- | --- | --- | --- |
| Q1 | The snapshot doesn't carry the cafe time zone, so the tablet reads `CAFE_TIME_ZONE` from the shared `.env`. Should the server send it in the snapshot (additive protocol change)? | Chief of Staff | Read from `.env`, falling back to `defaultConfig.timeZone`. |
| Q2 | Contract revision 5 / flow 2026-12-07b ("Canceled", "7:30 AM") arrived during this step, uncommitted. Should the shared `@kirks/orders` change (labels, `formatTime`, `formatMoney` default) be made once for both apps? | Chief of Staff | Tablet applied only its own parts (`lang`, en-US provider); gaps #3 and #4. |
| Q3 | `packages/orders/src/strings.test.ts` checks the §4.5 title rows against `docs/ux/order-ahead-tablet/flow.md`, whose §4.5 is not committed yet (UX's working-tree change). The test passes in this working tree but fails on a clean checkout until UX's flow change is committed. | Chief of Staff (commit UX's docs) | Left as is; Build doesn't stage `docs/ux/`. |
| Q4 | OC-48 (Mark ready crossing Mark unavailable) can't be timed by hand in the browser. | QA | Covered with the server's exact reply shape in `actions.test.tsx`; the server's own test covers the wire. |

### 8.4 Other notes for QA

- Every key control has a stable accessible name ("Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}", "Undo, Order {n}, {s} seconds left", "Add 5 min, Order {n}", "Got it, Order {n}", "Mark unavailable, {menu item}", "Make available, {option}", "{count} orders to check", "Later today ({count})"). The only test id is the design system's `live-polite` region.
- A shared option such as "Oat milk" appears under every menu item that offers it on T5, so `Make available, Oat milk` matches several buttons (as designed, menu.html notes); use `.first()`.
- T3's radio inputs are visually hidden behind their labels; click the label text ("Oat milk only").
- The dev panel sits below the page container, so the sticky header scrolls away when you scroll down to it (dev only).
