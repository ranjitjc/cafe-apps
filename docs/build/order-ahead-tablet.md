# Build notes: counter tablet (`apps/tablet`, `@levelbrew/tablet`)

**Status:** Phase 5 stage B, tablet app brought in line with the US conventions and the latest design decisions: every state in the tablet inventory is built and wired to its real trigger against the order server, or listed below as a gap with its owner.
**Rebrand (2026-12-14):** design system 0.8.0, name "LEVEL Brew counter", fonts and the favicon: see `docs/build/order-ahead.md` §13. The tablet clock and the order number use Public Sans with tabular figures (Fraunces has none); the first name on a card is a Title word in Fraunces. **Built from:** tablet flow rev **2026-12-07e** (US dollars and 12-hour `en-US` clock, "Canceled", §2.5 cues and sounds, §2.15 inline order messages and focus rules 1 to 5, §4.5 page titles); order contract **revision 5**; design system **0.6.10** in code (docs at 0.6.11 or later; the tablet's rules date from 0.6.6, and 0.6.7 to 0.6.10 did not change tablet screens) (`@levelbrew/design-system`; patterns.md §1, §12.1, §16, §18, components.md §7 and §9, `features/order-ahead-tablet.md`); UI designs in `docs/ui/order-ahead-tablet/`; shared packages as of stage A (`docs/build/order-ahead.md` §11).
**Shared notes:** `docs/build/order-ahead.md` (workspace, protocol §4, server §9, gap decisions §10).

---

## 1. Run it

Node 22 (`nvm use`; the default shell Node 20 has no `node:sqlite` for the server).

```sh
pnpm install
cp .env.example .env            # once; placeholders only, never commit .env
pnpm dev                        # repo root: phone 5173, tablet 5174, server 8787
pnpm --filter @levelbrew/tablet dev # the tablet alone (needs the server running)
```

Open `http://localhost:5174/`, tap **Show orders**. Add `?dev` for the dev panel (section 6).

| Command (`pnpm --filter @levelbrew/tablet …`) | What it does |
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
2. `pnpm --filter @levelbrew/server dev` and `pnpm --filter @levelbrew/tablet dev:lan`. The server prints `on the local network: ws://<ip>:8787/ws`; Vite prints `Network: http://<ip>:5174/`.
3. On the tablet (same Wi-Fi), open `http://<ip>:5174/` in the browser, landscape, and tap **Show orders**. That tap unlocks sound, asks for full screen and asks to keep the screen awake.
4. If the computer's firewall asks, allow incoming connections for Node.

`http://<ip>` is not a secure context, so the browser won't grant a screen wake lock there (section 4). For a full day's service either serve over HTTPS (a locally trusted certificate or a tunnel, with the server on `wss://`) or set the tablet's own auto-lock to "Never" while it's on charge.

---

## 2. Code layout (`apps/tablet/src`)

| Path | What it does |
| --- | --- |
| `App.tsx` | Providers (design system with `toastPlacement="end"`, router), T0, routes. The T0 tap calls `sound.unlock()`, `screen.enter()` and `conn.start()`; a reload on any route starts on T0 and then goes to T1. |
| `app/services.ts` | Long-lived services (connection, alerts, actions, holds, sound, screen) and hooks; `usePageTitle` (§4.5). |
| `app/format.ts` | Deleted (phase 5 follow-up). The US money and clock defaults are in `@levelbrew/orders`. |
| `app/navigation.ts`, `app/focus.ts`, `app/session.ts` | Paths and links (keeps `?dev`), focus helpers, the session-only Later today state (TA8). |
| `passcode/` | `api.ts` (the one-shot socket for `passcode_status` / `passcode_check`; `offline` vs `failed`), `controller.ts` (`PasscodeController`: the faces of T0, submit rules, lockout timers, sign-out), `tokens.ts` (device token in localStorage; a memory fallback). |
| `screens/PasscodeScreen.tsx` | `PasscodeChecking` (T0-2, T0-3) and `PasscodeScreen` (T0-4 to T0-14, T0-17) around the design system's `PasscodeStep`. |
| `sync/connection.ts` | `TabletConnection`: hello, snapshot, version-checked updates, requests with `requestId` and a reply timeout, ping/pong, reconnect backoff, phases `loading` / `first_load_offline` / `online` / `offline` / `refreshing`, the 2-minute paused line by the tablet's own count, back-online wording from the fetched pause state, clock offset. |
| `actions/actions.ts` | `ActionsController`: every barista, acknowledge and menu request; in-progress state; refusals and failures via `baristaRefusalLines()` (card or page level, cleared on the next action, never on a timer); "Try again" repeats the same `requestId`; re-check before another tap when the result is unknown; OC-34 settling from the reconnect snapshot. |
| `alerts/alerts.ts` | Cues through the shared cue helper (`syncCues`, `touchOrder`, `loadCueRecord`, `saveCueRecord`), arrival and change sounds, the 60-second reminder, polite announcements. |
| `board/stable.ts` | "Nothing moves under a finger": touched, pending and Undo-counting orders keep their slot while others re-sort. |
| `components/` | `TabletOrderCard` (DS `OrderCard` + `BaristaActions`), `Banners` (connection banner, sound-off notice, page-level message, inline order message), `SubPage.tsx` was deleted in the phase 5 follow-up; the tablet uses the shared page header. |
| `screens/` | `OrderList` (T1), `OrderDetail` (T2), `MarkUnavailableOrderDialog` (T3), `FinishedToday` (T4), `MenuScreen` (T5), `MarkUnavailableMenuDialog` (T6), `affected.ts` (T3/T6 preview, TA6). |
| `device/sound.ts` | Sounds A and B from patterns.md §12.1 (Web Audio), with the no-overlap queue. |
| `device/screen.ts` | Full screen and screen wake lock with fallbacks. |
| `dev/DevPanel.tsx`, `dev/devChannel.ts` | The `?dev` panel and its side channel. |
| `test/harness.tsx` | Fake server socket, message builders, orders built with the real state machine, `renderApp`, `startWith`, `reply`. `renderApp` gives the tablet a stored device token by default (so T0 is T0-1 at once, as the order tests expect); pass `tokens: memoryTokenStore()` for a tablet with none. |
| `*.test.ts(x)` | `App` (T0, T1, dev panel), `actions`, `alerts`, `screens` (T2 to T6), `states` (card states), `unit` (connection, reminder, stability, config, money). |

Copy: every visible and announced string comes from `tabletCopy` / `tabletText` / `baristaRefusalLines` in `@levelbrew/orders` (or from design-system components that read the same keys). The only tablet strings added in this step are the §4.5 page titles (`app.title`, `title.format`, `title.orders`, `title.order`, `title.finished`, `title.menu`), word for word from the deck, with a test in `packages/orders/src/strings.test.ts` that reads the flow file. The dev panel's own words are developer text, shown only with `?dev`.

---

## 3. State inventory → code → how to trigger

"Dev" means the `?dev` panel with the server on `DEV_TOOLS=1`. "Phone" means a customer action from the phone app (or any customer client). Test files are under `apps/tablet/src`.

### 3.1 App, list, connection, menu

| ID | Where | Trigger in the running app | Test |
| --- | --- | --- | --- |
| T0-1 | `App.tsx` `Start` (DS `StartScreen`) | Open or reload the app with a stored device token, or with a server that needs no passcode. | `App.test.tsx`, `passcode.test.tsx` |
| T0-2 | `screens/PasscodeScreen.tsx` `PasscodeChecking` (DS `PasscodeWaiting`), `passcode/controller.ts` face `checking` | Open the app with no stored token (clear `kirks.tablet.deviceToken` in the browser's storage): the tablet asks `passcode_status`. The block shows after `--loading-show-delay`; empty before. | `passcode.test.tsx` ("T0-2"), DS `PasscodeStep.test.tsx` |
| T0-3 | as T0-2, face `unreachable` | T0-2 never waits for ever: no answer within 10 s (`STATUS_DEADLINE_MS`; the API's own limit is 8 s), or an error reply from an old server, shows T0-3. As T0-2 with the server stopped. Banner Offline (polite), asks again by itself (backoff), and at once when the browser says it is online. | `passcode.test.tsx` ("T0-3", "no reply in time", StrictMode, deadline), `e2e/tests-passcode/dev-server.spec.ts` |
| T0-4 | `screens/PasscodeScreen.tsx` `PasscodeScreen` (DS `PasscodeStep`, `TextInput` secret entry) | Server with `BARISTA_PASSCODE`, no stored token. Focus on the empty masked field; title "Barista passcode · LEVEL Brew counter". | `passcode.test.tsx` ("T0-4"), `e2e/tests-passcode` |
| T0-5 | `PasscodeStep` `signedOut`; `connection.ts` `auth_required` → `onSignedOut`; `controller.ts` `signOut` | A stored token is refused: at load (tap Show orders) or on a mid-session reconnect (restart the server with another `BARISTA_PASSCODE`). The list, T2 to T6 and dialogs unmount, a toast is dismissed, the reminder sound stops (`AlertsController.pause`), taps in flight are dropped (`ActionsController.signOut`). Focused Warning banner, four lines (the "paused" line stays: UX open question 5 is answered yes, see the passcode notes in `order-ahead.md` §9.3a). | `passcode.test.tsx` ("T0-5": at load, mid-session, dialog open, reminder sound, never had a token) |
| T0-6 | `PasscodeStep` (toggle keeps the same `<input>`, switches `password` / `text`) | Type, paste or tap Show passcode. | `passcode.test.tsx`, DS `PasscodeStep.test.tsx` |
| T0-7 | `controller.ts` `submit` (nothing sent, not a try), `TextInput` `liveMessage` | Submit fewer than 6 or more than 8 characters, or a letter. A 9+ digit paste is never cut off. | `passcode.test.tsx` ("T0-7") |
| T0-8 | `PasscodeStep` `checking` (Button loading, busy text; field `readonly` + `aria-disabled`) | Submit a valid entry. Show/Hide stays usable. | `passcode.test.tsx` ("T0-8") |
| T0-9 | `controller.ts` outcome `wrong`; `passcode.*` copy `wrong` / `wrong_last` | Enter a wrong passcode. The field is cleared; the count is the server's (per cafe). | `passcode.test.tsx` ("T0-9") |
| T0-10 | `PasscodeStep` lockout `inline`; `controller.ts` outcome `locked` | The fifth wrong try. Countdown from the server's time left, once a second, a sibling of the alert slot. | `passcode.test.tsx` ("T0-10"), `passcode.test.ts` (server) |
| T0-11 | `PasscodeStep` lockout `banner` | Reload (or open another tablet or browser) during a lockout: `passcode_state` says `lockedForMs`. Error banner, focused; at 0 it is removed and focus moves to the field. | `passcode.test.tsx` ("T0-11", reload), `e2e/tests-passcode` |
| T0-12 | `PasscodeStep` `unlocked` (status slot) | The countdown reaches 0. Goes on the first keystroke or the next submit. | `passcode.test.tsx` ("T0-10 … ended", "T0-11 … ends") |
| T0-13, T0-14 | `controller.ts` (`PasscodeError` `offline` / `failed`), `TextInput` message without `aria-invalid` | Drop the connection (or no reply in 8 s) after submitting; or the server answers `error`. The entry is kept. | `passcode.test.tsx` ("T0-13", "T0-14") |
| T0-15 | `services.ts` `onSignedIn` (screen, `conn.start`, bridge `started`) | A correct passcode: the token is stored, T1-1 loads. The "Show orders" tap unlocked sound at submit. | `passcode.test.tsx` ("T0-15") |
| T0-16 | `connection.ts` `start()` after sign-out: phase `refreshing` when the list had loaded | Sign in again after T0-5 mid-session: "Reconnecting…", then "Back online." The held orders are kept in memory only so this is a normal reconnect (alerts compare against them); nothing renders them while signed out. | `passcode.test.tsx` ("T0-16") |
| T0-17 | `PasscodeStep` lockout `static` (opened locked) or `inline` (started on screen) under the signed-out banner | Sign-out and lockout together. Opened already locked: static text outside the alert slot. | `passcode.test.tsx` ("T0-17") |
| T1-1 | `OrderList.tsx` (`LoadingBlock`), `connection.ts` phase `loading` | Tap Show orders; shows until the snapshot arrives. | `App.test.tsx` |
| T1-2 | `OrderList.tsx`, phase `first_load_offline` | Server stopped, or Dev "Drop everyone for 30 s", then reload and Show orders. Retries by itself; no "Last updated"; no back-online message when it loads. | `App.test.tsx`, `unit.test.ts` |
| T1-3 | `OrderList.tsx` (`EmptyState`) | No open orders; also after the closing sweep. | `App.test.tsx`, `alerts.test.tsx` |
| T1-4 | `OrderList.tsx` | Only scheduled orders before their start-by. | `App.test.tsx` |
| T1-5 | `OrderList.tsx` (`groupBoard`, `BoardMemory`) | Any open orders. | `App.test.tsx` |
| T1-6 | `connection.ts` phase `refreshing`, `Banners.tsx` | Reconnect: connected, snapshot not yet in. Actions show `blocked.refreshing`. | `actions.test.tsx`, `unit.test.ts` |
| T1-7 | (nothing extra, by design: `ordering_updated` changes no tablet element) | Dev "To ordering end". | `App.test.tsx` ("T1-7 ordering hours end, then start: nothing extra ...": the page text, the polite region and the sound are unchanged); server side `sync.test.ts` ("S9 / T1-7") |
| T1-8 | `Banners.tsx` `SoundOffBanner`, `device/sound.ts` | Browser refuses audio after the T0 tap (for example a strict autoplay setting). "Turn on sounds" retries from that tap. | `App.test.tsx` |
| T1-9 | `OrderList.tsx` | One or two of Received, Being made, Ready empty. | `App.test.tsx` |
| T1b-1, T1b-2 | `OrderList.tsx` header | Phone cancels, swaps or refunds; tap the summary to open the next marked order. | `App.test.tsx` ("T1b-2: counts orders, not changes"), `states.test.tsx` ("OC-45": the summary counts the order once) |
| T1c-1 to T1c-3 | `OrderList.tsx` (DS `CollapsibleGroup`), `app/session.ts` | Scheduled order before its start-by. Collapsed on load, kept for the session. | `App.test.tsx` ("T1c-1/T1c-2", "a change waiting in collapsed Later today"), `alerts.test.tsx` ("OC-2") |
| T1d-1, T1d-2 | `connection.ts`, `Banners.tsx` `ConnectionBanner` | Dev "Drop this tablet" (reconnects at once) or "Drop this tablet for 2.5 min". | `actions.test.tsx`, `unit.test.ts` |
| T1d-3 | `connection.ts` (`pausedLine` after 2 min by its own count) | Dev "Drop this tablet for 2.5 min" and wait 2 minutes (real time). | `states.test.tsx`, `unit.test.ts` |
| T1d-4 | `connection.ts` (`backOnline: 'resumed'`) | As T1d-3, then let it reconnect: the server paused ordering after 2 minutes without a tablet. | `actions.test.tsx` |
| T1d-5 | `connection.ts` (`backOnline: 'plain'`) | Dev "Drop this tablet" (short drop). | `actions.test.tsx` |
| T1f-1 | `actions.ts` (`nextInlineMessages`, `shouldClearInlineMessage`), `Banners.tsx` | Inline order messages (OC-16, OC-20, OC-34, OC-48, T3-6): one per order, shared by the card and T2, `role="alert"`, never focused (rule 1). Cleared only when the next action on that order succeeds or the order changes so the message is no longer true; opening T2, acting on another order, taps on blocked controls and timers never clear it; a reload does. OC-31 is the page-level message (focused, no role, rule 3). OC-34: focused if focus was still on that order's card when it appeared, else `role="alert"` with no tabindex, chosen once. Rule 5 on a card leaving the board: `focusAfterCardLeaves()` using the group and position remembered per card; group headings and the T1 `<h1>` have `tabindex="-1"`. | `messages.test.tsx`, `actions.test.tsx`, browser run 7.2 |
| T3-6 | `actions.ts` `markUnavailable`, `OrderDetail.tsx` | Mark unavailable from T2 refused because the order changed first: dialog closes, inline message in T2 (no separate route), focus on "Got it" or the main action (rule 2). Real server: send a customer cancel while the dialog is open (needs the reply held; see gap New-1). | `screens.test.tsx`, browser run 7.2 |
| T1f-2 | `actions.ts` (duplicate: nothing shown) | Repeat a request already applied. | `actions.test.tsx` |
| T1f-3 | `actions.ts` | A server error or no reply within 8 s while connected. | `actions.test.tsx` |
| T1f-4 | `OrderDetail.tsx`, `actions.ts` (toast with "Make available") | Confirm T3. | `screens.test.tsx` |
| T4-1, T4-2 | `FinishedToday.tsx` | Nothing finished / Picked up, acknowledged cancellations, swept orders. | `screens.test.tsx`, `states.test.tsx` |
| T5-1, T5-2 | `MenuScreen.tsx` | The menu arrives with the snapshot: loading until then; T5-2 when the first load is offline. | `screens.test.tsx` ("T5-1 Loading": opened before the snapshot; "T5-2 Load error": the first load drops, the message is a polite status with "Try again") |
| T5-3 to T5-8 | `MenuScreen.tsx` (DS `MenuEntryRow`) | Menu link; Mark unavailable; Make available; server error; offline. | `screens.test.tsx` |
| T6-1 to T6-5 | `MarkUnavailableMenuDialog.tsx`, `affected.ts` | Mark unavailable on a Menu entry, with or without matching open orders. | `screens.test.tsx` |

### 3.2 Order card and detail

| ID | Trigger | Test |
| --- | --- | --- |
| OC-1, OC-2 | Phone pays ASAP or scheduled. "Just in" and the arrival sound. | `alerts.test.tsx` ("OC-1 ...", the first test of the reload group; "OC-2 a scheduled order arrives": the sound, "Just in" once Later today is expanded, and the Received group when already past start-by), browser run 1 |
| OC-3 | An order paid before an availability change: the server makes it Unavailable on arrival; renders as OC-36 plus "Just in". | `alerts.test.tsx` ("OC-3": "Just in" with the flag, one Unavailable item) and `states.test.tsx` (flag) |
| OC-4 | Dev clock to a scheduled order's start-by (S8). | `alerts.test.tsx` ("OC-4" live; and the reload case "a Later today order that reached start-by during the reload"), browser run 2 |
| OC-5, OC-6, OC-21, OC-35 | No tablet change by design (no order, refused cancel, notification setting): the server sends the tablet nothing. There is no tablet code to test; the proof is on the server. | `apps/server/src/sync.test.ts`: "C2 / OC-5" and "C2a / OC-6" (no `order_updated` reaches the tablet), "B1 ... OC-21" (the refused cancel adds no tablet message), "C7 / OC-35" (the tablet sees nothing) |
| OC-7 to OC-10 | Start making, Undo, wait 10 s (or Dev "+10 s"). | `actions.test.tsx` ("B1 Start making" OC-7 and OC-8, "B2 Undo" OC-9, "OC-10": Being made once the countdown is over, no Undo) |
| OC-11 to OC-14 | Mark ready, Undo, ready confirmed after 10 s (Dev "+10 s"). | `states.test.tsx`, browser run 1 |
| OC-15 | Undo reaches the server after the window (Dev "+10 s" then Undo before the update lands). | `actions.test.tsx` |
| OC-16 | Undo crossed with S1 or a phone action. | `actions.test.tsx` ("OC-16": the Undo refused with `conflict` while the sweep cancelled the order: the page-level "Order {n} changed before your tap went through. It's now Canceled."); the same path as OC-20 |
| OC-17, OC-18 | Mark picked up. | `actions.test.tsx` ("B5 Mark picked up (OC-17 in progress): ... (OC-18)": "Updating…", not tappable twice, then the card leaves with the toast), browser run 1 |
| OC-19, OC-20 | Phone cancels a Received order; tap Start making at the same moment for OC-20. | `alerts.test.tsx` ("OC-19: a customer cancel (C3) plays the change sound ..."), `actions.test.tsx` ("T1f-1 / OC-20"), browser run 1 |
| OC-22 to OC-24 | Got it; server error for OC-24. | `actions.test.tsx` ("T1f-1 / OC-20" ends with Got it in progress, OC-22, and its success, OC-23; "T1f-3 / OC-24") |
| OC-25 to OC-27 | Dev "+15 min" (Running late), Add 5 min. | `App.test.tsx` ("OC-25 Running late"), `actions.test.tsx` ("B7 Add 5 min (OC-26 in progress) ... (OC-27)"), `states.test.tsx`, browser run 1 |
| OC-28 | Mark ready, then Dev "+15 min" twice (15 min after Ready). | `states.test.tsx` |
| OC-29, OC-30, OC-31 | Dev "To closing". | `alerts.test.tsx`, `states.test.tsx`, `actions.test.tsx`, browser run 2 |
| OC-32 | Phone refunds an item: T2 shows the payment state and totals. | `states.test.tsx` |
| OC-33, OC-34 | Dev "Drop this tablet"; tap an action just before a drop for OC-34. | `actions.test.tsx` |
| OC-36, OC-37, OC-39 | Mark unavailable from T3 or T6. | `states.test.tsx`, `screens.test.tsx` |
| OC-38 | Mark unavailable, Dev "+1 min" four times (about 1 min left), then Dev "Drop this tablet for 2.5 min" and wait for the window to end. | `actions.test.tsx`, browser run 2 |
| OC-40 to OC-46 | Phone swaps, refunds, or lets the window end (Dev "+5 min"); refund every item for OC-43; cancel while flagged for OC-44. | `states.test.tsx` (one test per ID; "OC-45" is a swap plus a refund on one order, one Got it sending both change IDs) |
| OC-47 | Make available: no change to open orders. The card reads only the order, never the menu. | `states.test.tsx` ("OC-47": a `menu_updated` with the item available again leaves the flagged card's text, Unavailable item, window and blocked Mark ready unchanged, with no sound) |
| OC-48 | Mark ready crossed with Mark unavailable (server reply `blocked: 'mark_ready'`). Two lines in one inline message, cleared together. Real server: a second barista marks the item unavailable while the tablet's messages are held, then tap Mark ready. | `actions.test.tsx`, `messages.test.tsx`, browser run 7.2 |
| T2-1 | `screens/OrderDetail.tsx` | The order is Received or Being made and an item is Normal or Swapped: a "Mark unavailable" button on that item (to T3) | Open an order from the board (Received or Being made) | `screens.test.tsx` ("opens from the open link ... Mark unavailable per item (T2-1)") |
| T2-2 | `screens/OrderDetail.tsx` (`markable`, no button and nothing to explain) | The item is Unavailable or Refunded, or the order is Ready, Picked up or Canceled | Open such an order; or Mark ready on an open order and watch the buttons go | `screens.test.tsx` ("T2-2: no Mark unavailable on Unavailable items, or on a Ready or Canceled order") |
| T3-1 to T3-6 | Mark unavailable on an item in T2. | `screens.test.tsx` |

---

## 4. Sounds, full screen and keeping the screen awake

- **Sounds (patterns.md §12.1; flow §2.5).** Made with the Web Audio API (no files, no dependency). **A** (arrival and start-by): sine, 660 Hz for 180 ms, 20 ms gap, 990 Hz for 280 ms, gain 0.4. **B** (change to check, and the 60-second reminder): triangle, 880 / 660 / 440 Hz for 160 / 160 / 300 ms, 30 ms gaps, gain 0.3. Every note: 15 ms attack, then an exponential fall. They never overlap; if both are due, B plays, then A starts 250 ms after B ends. The reminder restarts from the last B. Nothing plays when cues are restored on a reload. The T0 tap creates and resumes the `AudioContext` and plays a silent buffer (needed by Safari); if it still isn't running, T1 shows "Order sounds are off." with "Turn on sounds". Tested with a fake audio context (`unit.test.ts`, `messages.test.tsx`) and measured at the oscillator in the browser run (7.2).
- **Cues through a reload (rule 8, TA9).** `localStorage` key `kirks.tablet.cues.v1` via `webCueStorage`; ignored on another business day (cafe time zone); with no record, nothing already open gets a cue or a sound.
- **Full screen.** `requestFullscreen({navigationUI: 'hide'})` (or the `webkit` form) from the T0 tap. Refused or unsupported (iPhone Safari, some kiosk browsers): the app carries on in the normal window, nothing shown. On iPad, adding the site to the Home Screen gives a full-screen window.
- **Screen awake.** `navigator.wakeLock.request('screen')` from the T0 tap and again whenever the page becomes visible (the browser releases it when hidden). Needs a secure context (HTTPS or `localhost`); on `http://<LAN ip>` it is refused silently. Fallback: set the tablet's auto-lock to "Never" while on charge.

---

## 5. Accessibility

- Page titles (§4.5): `usePageTitle` in a layout effect on T0/T1, T2, T4, T5, so the title is set in the same commit as the screen's focus; T3 and T6 leave it alone; never announced. `index.html` says "LEVEL Brew counter" (renamed from "Kirk's Cafe counter" in the 2026-12 rebrand).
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

Shown only with `?dev` in the URL (kept across in-app links) **and** the server's snapshot saying `devTools: true` (`DEV_TOOLS=1` in `.env`; `.env.example` ships `DEV_TOOLS=0`), or in a Vite dev build; otherwise nothing is rendered (`DevPanelGate`). In a dev build with the server's `DEV_TOOLS` off it says "Dev tools are off on the server. Start it with DEV_TOOLS=1." and every button reports the same. Server-wide actions go over a short-lived side socket, so "Restore connections" works while the tablet itself is offline.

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
| `pnpm --filter @levelbrew/tablet typecheck` | pass |
| `pnpm --filter @levelbrew/tablet lint` | pass (ESLint 0 problems, Prettier clean) |
| `pnpm --filter @levelbrew/tablet test` | **118 passed** in 7 files (state-ID audit additions: OC-1 to OC-4 arrivals, OC-10, OC-16, OC-45, OC-47, T1-7, T5-1, T5-2; OC-17, OC-22, OC-25, OC-26 gained assertions) |
| `pnpm --filter @levelbrew/tablet build` | pass |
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
### 7.2 Stage B browser run against the real server

Production build in headless Chromium (browser time zone Europe/London, cafe zone America/New_York), against `apps/server` on a fresh SQLite file with `DEV_TOOLS=1`; customers played over the real protocol; the oscillators were logged in the page. Final run: **all checks passed, no console errors, no horizontal overflow at 1194, 1024, 1366 or 200% text.** Checked: 12-hour clock in the snapshot's zone; "Just in" and Sound A per arrival (sine 660 then 990, no overlap); Later today collapsed with "Next start by"; every barista action (Start making, Undo, Mark ready, Undo, ready confirmed, Mark picked up, Add 5 min, Got it, Mark unavailable); OC-48 with both lines inline on the card and in T2 (one message, no tabindex, focus stays on the blocked Mark ready, kept by a tap on the blocked button, kept by Close and by opening T2, cleared together when the customer swapped, which also played Sound B 880/660/440); T3-6 inline in T2 (dialog closed, `role="alert"`, focus on "Got it"); rule 5 (focus to the next Ready card after Mark picked up; to the group heading or T1 `<h1>` when the group or board empties); reconnect with a change and an arrival (B, then A 250 ms after B ends); reload (kept cues silent, a new order alerts once); closing sweep (no sound, a canceled order stays until Got it); T4. Screenshots (session scratchpad, not in the repo): `tablet-shots-b/` for T0, T1-5, OC-48 card and T2, T3-6, T5-4, T4 and the reload cues, each at the four sizes; compared with the previews. The 60-second reminder and the mid-run focus-in-card OC-34 "alert" mode are covered by the unit tests only.



---

## 8. Gaps, mismatches and open questions

### 8.1 Design gaps

| # | Gap | Owner | Status |
| --- | --- | --- | --- |
| #1 (sounds) | Sounds not defined | Design Systems | **Resolved** (patterns.md §12.1, built in `device/sound.ts`). |
| DS-1 | `TabletPage` had no leading slot | Design Systems | **Resolved** (`leading`, `clock`): T1, T2, T4, T5 use `TabletPage`. |
| DS-2 | Zero offset utilities missing | Design Systems | **Resolved**: local utilities removed from `index.css`. |
| #3, #4 | US money, `formatTime`, "Canceled" | Chief of Staff | **Resolved** by stage A. |
| DS-T2-cue | Cue tag position in T2 | Design Systems | **Resolved** (0.6.6) and built: the cue tag is first in the main column on T2, on its own line above the order status, filled from the order's current cue (nothing when none); the attention edge and fill follow the cue level. The `TODO(design-gap DS-T2-cue)` marker was still in `OrderCard.tsx` and was removed in the Checkpoint 6 fixes (QA review 1 issue 12). |
| Q1 (time zone) | Zone from `.env` | Chief of Staff | **Resolved**: read from the snapshot's `timeZone`. |
| New-1 | `mark_unavailable` with `fromOrder` on an order that is already canceled or picked up gets `refusal: invalid` ("unknown order") from the shared machine (it only searches open orders), while the build notes (`order-ahead.md` §4) expect `conflict`. | Chief of Staff (shared `@levelbrew/orders` `markUnavailable`) | Tablet reads `invalid` plus an order that is canceled or picked up as a conflict (`actions.ts`, test in `screens.test.tsx`), so T3-6 works now. If the shared machine returns `conflict`, the tablet code is simply not reached. |
| New-2 | `app/format.ts` and `components/SubPage.tsx` are unused. | Chief of Staff | Deleted (approved, phase 5 follow-up). |

### 8.2 Mismatches with the designs

None known after the stage B comparison with the previews, including M7: frame T1-5 used to say "1 change to check" where the copy deck says "1 order to check"; the preview has since been fixed and now reads "1 order to check" (no "change to check" remains in `docs/ui/order-ahead-tablet/`). Nothing open. Earlier M1 to M6 are gone with the shared parts (`TabletPage`, `CollapsibleGroup`, summary `OrderCard`, `BaristaActions layout="detail"`, US formats).

### 8.3 Open questions

| # | Question | Owner | Default used |
| --- | --- | --- | --- |
| Q3 | `packages/orders/src/strings.test.ts` checks the §4.5 title rows against the tablet flow, which must be committed. | UX / Chief of Staff | Checked in this tree. |
| Q5 | Delete `app/format.ts` and `components/SubPage.tsx`? | Chief of Staff | Approved and deleted. |
| Q6 | Fix `markUnavailable` to answer `conflict` for a canceled or picked-up order (New-1)? | Chief of Staff | Tablet workaround. |

### 8.4 Other notes for QA


- Every key control has a stable accessible name ("Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}", "Undo, Order {n}, {s} seconds left", "Add 5 min, Order {n}", "Got it, Order {n}", "Mark unavailable, {menu item}", "Make available, {option}", "{count} orders to check", "Later today ({count})"). The only test id is the design system's `live-polite` region.
- A shared option such as "Oat milk" appears under every menu item that offers it on T5, so `Make available, Oat milk` matches several buttons (as designed, menu.html notes); use `.first()`.
- T3's radio inputs are visually hidden behind their labels; click the label text ("Oat milk only").
- The dev panel sits below the page container, so the sticky header scrolls away when you scroll down to it (dev only).

**Design system 0.6.10 (2026-12-09).** The package is now 0.6.10: a button label wraps between words only. The tablet's "Turn on sounds" banner action, the order card actions row and the inline dialog row use `button-box` (rows wrap, a button drops to its own line before a word breaks). Measurements and one open item (the tablet banner at 320 px / 200% text overflows by 23 px) are in `docs/build/order-ahead.md` §12.10.

---

## 9. Barista passcode (2026-12-10)

Built from `docs/ux/order-ahead-tablet/passcode.md` (revision 2026-12-10d) and design system 0.7.0 (`PasscodeStep`, `PasscodeWaiting`, the secret-entry `TextInput`, `WaitCountdown`). The state map is in §3.1 (T0-2 to T0-17). Server rules and the protocol: `docs/build/order-ahead.md` §4 and §9.3a. All wording is `tabletCopy['passcode.*']` and `['title.passcode']` in `@levelbrew/orders`, checked word for word against `passcode.md` section 4.1 by `strings.test.ts`.

- **Where the token lives.** `localStorage` key `kirks.tablet.deviceToken` (`passcode/tokens.ts`); never shown or logged. Clearing the browser's data signs the tablet out. A dead token is removed when the server refuses it.
- **How the tablet asks.** Each question uses a short-lived socket of its own with no `hello` (`passcode/api.ts`), so nothing about the passcode shares the order connection. A reply that doesn't come in 8 s (`REQUEST_TIMEOUT_MS`), a refused or dropped socket, counts as offline (T0-3, T0-13); an `error` reply counts as a server failure (T0-14).
- **Sound.** The tap on "Show orders" on the passcode step calls `sound.unlock()` synchronously at submit, inside the gesture, before the network answer (so it still works if the check takes a moment). Full screen is requested after a correct passcode, which browsers usually still allow within the same gesture window; T1-8 and the existing fallbacks cover a browser that refuses either. **Not tried on a real tablet.**
- **Signed out mid-session.** `TabletConnection` stops for good on `auth_required` (no retries, no offline banner) and sets `signedOut`. `App.tsx` stops rendering the routes (every screen and dialog unmounts), dismisses an open toast, `AlertsController.pause()` stops the reminder sound, `ActionsController.signOut()` drops pending taps and messages and ignores answers to taps sent before (nothing is retried). The held orders stay in the connection's memory only, so signing in again is a normal reconnect (T0-16); they are not rendered while signed out, and a test checks the page holds no customer name.
- **A tablet that never had a token** and meets a server that now wants one (it was started without a passcode, then the server was restarted with one) sees the step without the "You've been signed out." block (T0-4), unless the list had loaded, in which case it sees T0-5. UX didn't say; flagged in the build report.
- **Dev panel.** Its side channel connects as a barista with the tablet's token when it has one (a passcode is set); otherwise as before. The phone's `?dev` panel does not work with a passcode (dev messages need a signed-in tablet).
- **Repeated messages (QA 2026-12-10).** The same words twice in a row (T0-7, T0-13, T0-14) are written into the alert slot again and focus goes to the field. In a real browser the clear and the set could be merged by React (the frame callback ran before the clear was rendered) and nothing was written the second time; `useLiveSlotText` now commits the clear with `flushSync` before the frame callback sets the text. Tests: `passcode.test.tsx` ("the same message twice in a row", three repeats each of T0-7, T0-13, T0-14) and `e2e/tests-passcode` (a real browser).
- **Large text at 390 px (QA 2026-12-10).** `PasscodeStep` and `PasscodeWaiting` are a single shrinkable column (`grid-single-column`, `minmax(0, 1fr)`) up to `tablet-min`, and the 12-column grid with `--layout-grid-gap` starts at `tablet-min`. Before, the 11 gaps of the 12-column grid grew with the text size (rem) and were wider than the screen, which pushed the page 186 px sideways at 200% text. The block still takes the width between the page margins at 390 px (patterns.md §20, "Block width"), so the documented pattern is unchanged. The start screen (T1-0 `StartScreen`) uses the same 12-column grid; not changed here (not in the QA finding).
- **Tests.** `passcode.test.tsx` (36), design system `PasscodeStep.test.tsx`, server `passcode.test.ts`, and `pnpm test:e2e:passcode` (5, a real server with a passcode: first visit, wrong try, lockout and reload, revoke by restart, phone untouched, a token-less script refused).
- **For QA on a device.** VoiceOver on iPadOS Safari (double reading of the alert plus the field's description; the pre-approved fallback in components.md §2 is not built because nothing was observed), TalkBack, NVDA; the on-screen keyboard with the field, message and "Show orders" visible together; whether the browser's save-password prompt appears and how intrusive it is; fullscreen and sound after a correct passcode.


## QA fixes 2026-12-14

- T2 heading "Order {n}, {first name}": the number is a `Numeral` span (`font-base font-numeric`) inside the Fraunces `h1` (0.8.0 numerals rule); accessible name unchanged. Test: `App.test.tsx`.
