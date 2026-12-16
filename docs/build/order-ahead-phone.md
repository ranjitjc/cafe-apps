# Build notes: order-ahead phone app (`apps/phone`, Phase 5 step 3)

The customer phone app: every screen and state of the phone flow, on the real sync server (build notes `order-ahead.md` §4 and §9). Read with `docs/build/order-ahead.md` (workspace, protocol, server, dev tools).

**Rebrand (2026-12-14):** design system 0.8.0, name "LEVEL Brew", real app icon, self-hosted fonts: see `docs/build/order-ahead.md` §13 and the Home Screen section below. **Built from:** phone flow `docs/ux/order-ahead-phone/flow.md` rev **2026-12-09a** (the cart before the first snapshot, P3-12 to P3-12b; before that 2026-12-07e); order contract **revision 5**; designs `docs/ui/order-ahead-phone/`; design system **0.6.10** in code (docs at 0.6.11 or later; the code can trail the docs for wording-only changes), first built on 0.6.6 docs, on `@levelbrew/design-system` and `@levelbrew/orders` as updated by stage A (`docs/build/order-ahead.md` §11, commit `4747288`). US conventions throughout (`lang="en-US"`, dollars, 12-hour `en-US` time through `formatTime`, "cart", "Canceled"); the cafe time zone comes from the snapshot's `timeZone`.

## 1. Run it

Needs Node 22 (`nvm use`).

```sh
pnpm install
cp .env.example .env                     # placeholders; never commit .env
pnpm dev                                 # repo root: phone 5173, tablet 5174, server 8787
pnpm --filter @levelbrew/phone dev           # the phone alone (needs the server)
pnpm --filter @levelbrew/phone test          # Vitest + RTL + axe (184 tests)
pnpm --filter @levelbrew/phone typecheck
pnpm --filter @levelbrew/phone lint
pnpm --filter @levelbrew/phone build         # dist/
pnpm --filter @levelbrew/phone icons         # regenerate icons, manifest, head tags
pnpm --filter @levelbrew/phone icons:check   # drift check (also a test)
```

- **Developer panel:** open the app with `?dev` (for example `http://localhost:5173/?dev`). It is rendered only with `?dev` **and** a server started with `DEV_TOOLS=1` (the snapshot says `devTools: true`), or in a Vite dev build (`pnpm dev`). In a built app with the server's dev tools off, `?dev` shows nothing. In a dev build with them off, the panel says "Server dev tools are OFF" and the server refuses each action. `.env.example` ships `DEV_TOOLS=0`: set `DEV_TOOLS=1` in `.env` to use the panel.
- **On a real phone over the LAN:** start the server with `HOST=0.0.0.0` (it prints its LAN addresses), run `pnpm --filter @levelbrew/phone dev:lan`, and open `http://<computer's IP>:5173` on the phone (same Wi-Fi). `VITE_SYNC_URL` can stay `ws://localhost:8787/ws`: when the page host is not localhost, the app swaps in the page's host (`src/config.ts`). Push needs HTTPS on a phone (§5).
- **Environment:** `VITE_SYNC_URL` (default `ws://<page host>:8787/ws`) and `CAFE_TIME_ZONE` (the same variable the server reads; an invalid name falls back to `defaultConfig.timeZone` with a console warning). Both are read from the root `.env`. No secrets live in the app.

## 2. Code layout

| Path | What |
| --- | --- |
| `src/App.tsx` | Routes (P1 `/`, P2 `/item/:id`, P3 `/basket`, P2 edit `/basket/:lineId/edit`, P4 `/pickup`, P5 `/pay`, P6 `/order/:orderId`, P6-S `/order/:orderId/swap/:itemId`, P2 swap `/order/:orderId/swap/:itemId/:menuItemId`), the design-system provider (assertive region on), `?dev` panel. |
| `src/sync/SyncClient.ts` | WebSocket client (§3). |
| `src/app/PhoneProvider.tsx` | App state, connection and ordering announcements, P7-7 pruning, push renewal, PN-8. |
| `src/app/checkout.ts` | Checkout states and outcomes (§4). |
| `src/app/orderSessions.ts`, `orderEffects.ts` | Live order changes → announcements, outcome messages, focus, Ready alert; customer actions in flight. |
| `src/state/saved.ts`, `lib/storage.ts` | What the phone stores (basket, pickup choice, first name, order links, pending checkout, notifications choice). |
| `src/state/menuModel.ts` | Prices, availability and swap candidates from the live menu. |
| `src/screens/*` | One file per screen; `NotificationsCard.tsx`, `DevPanel.tsx`, `YourOrders.tsx`. |
| `src/ui/screen.tsx` | Page titles and focus on screen change (`useScreen`). `ui/parts.tsx`: Back link, P0 banners, pay-block reasons. |
| `src/push/push.ts`, `public/sw.js` | Web push (§5). |
| `scripts/` | Icon, manifest and head-tag generator with a drift check (§6). |
| `src/test/harness.tsx` | The real app and SyncClient on a scripted fake socket; orders made by the real `@levelbrew/orders` machine. |

## 3. Sync client (build notes §9.3)

- Stable `clientId` in localStorage (`kirks.phone.client.v1`). `hello` first, with every saved `{orderId, token}` (up to 50). Every snapshot replaces all state and is compared with what was on screen (reconnect announcements).
- `order_updated` applies only when `version` is higher; `seq` is ignored. Replies that carry an order merge by version too.
- Each request has a fresh `requestId` and is settled by the one reply with that id, including `error`. A close before the reply rejects with `ConnectionLostError` (the caller keeps its progress until the next snapshot decides: P6-N4, Checking payment). Nothing is queued while offline.
- After checkout the order comes from `checkout_result.outcome.order`.
- Close codes 1001, 4000 and 4001 (and any other) are normal drops: offline, then reconnect with `reconnectDelay(attempt)`. Ping every 10 s; no pong in 5 s, or no snapshot 8 s after opening, counts as a drop. The browser's `online` event and the tab becoming visible retry at once.
- States: `connecting` (first load), `online`, `offline`, `reconnecting`, `unreachable` (the phone has a network but three attempts in a row never reached a snapshot).
- Guest access: order links saved per business day (cafe time zone, server clock); orders from earlier days and orders the server no longer returns are forgotten quietly (P7-7).

## 4. State map

"Dev" = what to press in the `?dev` panel (server with `DEV_TOOLS=1`) or do on the tablet. Every row is covered by a test in the file named, unless marked.

| State IDs | File | Trigger (real cause) | How to reach it | Test |
| --- | --- | --- | --- | --- |
| P0-1, P0-1a, P1-10 | `ui/parts.tsx` | `ordering.open` false (server S9) | Dev: move the clock past 30 min before closing; "To opening" ends it | `menu.test.tsx` ("P0-1 closed ...", "P0-1a ordering hours start ...") |
| P0-2, P0-3 | `ui/parts.tsx` | `ordering.paused` (no tablet 2 min), then resumed for customers who saw it | Dev: "Drop tablets for 2.5 min", then "+4 min"; "Restore connections" and reopen the tablet | `menu.test.tsx` |
| P0-4, P0-5, P0-6 | `ui/parts.tsx`, `SyncClient.ts` | Socket dropped / retrying / three failed attempts | Dev: "Go offline (this phone only)", "Drop my connection", "Drop me and refuse reconnects for 30 s" | `menu.test.tsx`, `SyncClient.test.ts` |
| P1-1 to P1-9 | `MenuScreen.tsx` | Snapshot, `menu_updated`, first-load failures | Tablet: mark items unavailable; stop the server for P1-8 | `menu.test.tsx` ("P1-9 refreshing ...": back online, the menu stays, availability updates quietly, only "Back online." is announced) |
| P2-1 to P2-7 | `ItemScreen.tsx` (add, edit) | Menu and options from the live menu | Tablet: mark an option or item unavailable while P2 is open | `basket.test.tsx` |
| P2-8 to P2-12, P6-13 | `ItemScreen.tsx` (swap) | Swap mode for an Unavailable item | Tablet: mark an item unavailable; "Choose a swap"; dev "+5 min" for P2-10 | `swap.test.tsx` |
| P3-1 to P3-10 | `BasketScreen.tsx` | Basket in localStorage, live availability, checkout outcomes | R1: dev clock to closing during pay; R2: pay while paused; R3: tablet marks unavailable while paying | `basket.test.tsx`, `pay.test.tsx` |
| P3-12, P3-12a, P3-12b | `BasketScreen.tsx` (early return when `!s.menu` with saved lines); strings `basket.loading`, `basket.first_load_offline`, `basket.first_load_server`, `blocked.basket_loading` and the two failure keys in `phoneAnnouncements` (`packages/orders/src/strings.ts`) | Saved lines (read whatever day they carry before the first snapshot, `useBasket`) and no snapshot yet: P3-12 loading (`LoadingBlock`); `firstLoadError` `offline` is P3-12a, `server` is P3-12b (the same value P1-7 and P1-8 use), each in an on-page `Banner` (`role="status"`, one element, so polite and once; a retry that fails again keeps it) with "Try again" (`client.retryNow()`); "Choose pickup time" blocked with `blocked.basket_loading` as its description in all three. No lines, prices, total, P0-4 banner or "Last updated". The cart is P3-3 only with no saved lines. The first snapshot gives P3-1 or P3-4 | Open `/basket` with a saved cart. P3-12: stop the server's answer (a socket that never replies). P3-12b: dev "Drop me and refuse reconnects for 30 s", or stop the server. P3-12a: turn the phone's network off. Saved cart from another day: set the phone clock a day off | `basket.test.tsx` ("P3-12 / P3-12a / P3-12b Your cart before the first snapshot": ten tests, state IDs in the titles); `strings.test.ts` (copy deck keys and the announcement list) |
| P3-11, P3-11a | `BasketScreen.tsx`, `app/checkout.ts` | Checkout refused as `invalid`: `cartLineProblems` marks lines (P3-11) or finds none (P3-11a); `checkoutInvalidKey` picks the copy | Marked lines are Unavailable, "Choose pickup time" blocked; the next payment uses a new key | `pay.test.tsx` |
| P6-27, P6-28, P6-29, P6-C9, P2-13 | `OrderScreen.tsx`, `orderSessions.ts`, `orderEffects.ts`, `SyncClient.ts` (`fetchOrder`) | Customer action refused `invalid` (P6-27 `action.not_applied`), `failed` or `error` (P6-28: keep progress, `watch_order`, then success, `action.failed` or `action.not_applied`), `not_found` (P6-29, order leaves "Your orders"); routes from cancel dialog (P6-C9) and swap (P2-13) | Not reachable with the real server except by a forged request; mocked replies in tests | `order.test.tsx`, `swap.test.tsx`, `App.test.tsx`, `SyncClient.test.ts` |
| P4-1 to P4-7 | `PickupScreen.tsx` | Slots from `pickupSlots` on the server clock | Dev: clock near closing for P4-4; R4 from the server | `basket.test.tsx`, `pay.test.tsx` |
| P5-1 to P5-15 | `PayScreen.tsx`, `app/checkout.ts` (outcome routing; its header comment names P5-5, P5-13, P5-14, P5-15) | Checkout replies; drops during Paying; reopen with a pending checkout (E2) | Dev: "Fail the next payment" (P5-12); "Drop my connection" while paying (P5-6, P5-7) | `pay.test.tsx`. P5-13: one test per refusal ("P5-13 R1 → P3-8", "R2 → P3-9", "R3 → P3-10", "R4 → P4-6", "invalid → P3-11", "invalid ... → P3-11a"). P5-14: "P5-14 paid just before a pause" (`created` while ordering pauses goes to P6 Received as normal). P5-15: "E2 ... P5-15 unknown → P3-7" |
| P6-0 to P6-0c | `OrderScreen.tsx` | First load (offline / server error / unknown order) | Open `/order/<anything>` for P6-0c | `order.test.tsx` ("P6 first load": P6-0, P6-0a, P6-0b, P6-0c; PN-6 and PN-7 land here too) |
| P6-1 to P6-10 | `OrderScreen.tsx` + design-system `OrderCard` | `order_updated` events | Tablet: Start making, Undo, Mark ready (wait 10 s or dev "+10 s"), Picked up | `order.test.tsx` ("P6 first load" P6-1, P6-2; "status changes and announcements" P6-3 to P6-10) |
| P6-11 to P6-21 | `OrderScreen.tsx`, `orderSessions.ts` | B6/B8, S1, S2, B7, S3 | Tablet: mark unavailable; dev "+4 min" (P6-11a), "+5 min" (P6-17), "+15 min" (P6-19), tablet Add 5 min (P6-20); P6-9: Ready then "+15 min" | `order.test.tsx` ("P6-11", "P6-11a", "P6-12a", "P6-19 / P6-20", "P6-21 two flags at once" with Swap or refund first), `swap.test.tsx` ("P6-12") |
| P6-11b | `YourOrders.tsx` (the P7 panel; the order page itself shows per-item notices) | An open order has Swap or refund needed (B6/B8); the soonest window shows as "Choose within {m} min" | Tablet: mark an item unavailable, then open the menu (P1) and read "Your orders" | `menu.test.tsx` ("P7-2 several orders ... P7-3 / P6-11b swap flag with "Choose within {m} min"") |
| P6-12a | `OrderScreen.tsx` (no code of its own: the order reads only the order, never the menu) | B9: the item is made available again while it is Unavailable on this order. Nothing changes; the notice and its window carry on | Tablet: Menu, "Make available" on the item while the phone shows the order | `order.test.tsx` ("P6-12a"; added in the Checkpoint 6 fixes) |
| P6-S1 to P6-S5 | `SwapPickerScreen.tsx` | Swap candidates from the live menu; P6-S3 "Loading swaps…" while the order or menu has not loaded | "Choose a swap"; dev drop for P6-S5 | `swap.test.tsx` (one test per ID, "P6-S3 Loading" included) |
| P6-22 to P6-26 | `OrderScreen.tsx` | C3, last item refunded, closing sweep, refusals `order_cancelled` | Cancel; refund the last item; dev clock to 17:00 for the sweep | `order.test.tsx`, `swap.test.tsx` |
| P6-C1 to P6-C8 | `OrderScreen.tsx` | Cancel dialog; P6-C8 an item becomes Unavailable while it is open (the dialog stays, P6-11 appears behind it, announced urgently) | Tablet Start making while the dialog is open (P6-C4); tablet marks an item unavailable while it is open (P6-C8); dev drop (P6-C7) | `order.test.tsx` ("P6-C1 to C3", "P6-C4", "P6-C5", "P6-C6 / P6-26", "P6-C7", "P6-C8") |
| P6-P1 to P6-P5 | design-system `OrderCard` (`paymentStateLabel`); P6-P5's announcement in `orderEffects.ts` (`refund_confirmed`) | Payment state on the order | Refund, cancel, swap with a difference. P6-P4 "Refund in progress" never shows with the instant stub (build notes §9.3), so it is tested with a scripted order | `order.test.tsx`: P6-P1 in "P6-1 Received ... P6-P1 Paid" and "P6-25"; P6-P2 in "P6-15 / P6-16 ... P6-P2 Partly refunded"; P6-P3 in "P6-C1 to C3 ... P6-P3 Refunded" and "P6-24"; P6-P4 and P6-P5 in "P6-P payment state" (the cancel is applied without the instant confirmation: "Refund in progress", "Total refunded {amount}", then the S7 update shows Refunded and announces "Order 42, Refunded." politely) |
| P6-N1 to P6-N4 | `OrderScreen.tsx`, `orderSessions.ts` | Connection states on the order page | Dev: drop; cancel then "Drop my connection" (P6-N4) | `order.test.tsx` |
| P6-N5 to P6-N9 | `NotificationsCard.tsx`, `OrderScreen.tsx` | Push key in the snapshot, browser support and permission | Server with VAPID keys; P6-N9 after placing | `push.test.tsx`, `pay.test.tsx` |
| P7-1 to P7-7 | `YourOrders.tsx` | Saved order links + live orders | Place orders on this phone | `menu.test.tsx` ("P7-1" with Received then Being made, "P7-4 an order that is Ready", "P7-2 ... P7-3 ... P7-6", "P7-5", "P7-7") |
| PN-1 to PN-10 | `public/sw.js`, `push/push.ts`, `PhoneProvider.tsx` | Server push payload; tap; order page visible | Server with VAPID keys, Chrome on localhost | `push.test.tsx` ("PN-1 / PN-2": the `order-{orderId}` tag replaces the older push and `renotify` alerts again). PN-6 and PN-7 are the order page's P6-0c and P6-0a / P6-N1 reached by the tapped link, tested in `order.test.tsx` |

Also tested: announcements (§5.4; every status, flag, outcome and connection key with its priority, plus rules 1 to 3) in `order.test.tsx`, `swap.test.tsx`, `menu.test.tsx`, `App.test.tsx`; page titles (§5.5) on every screen and unchanged by dialogs and states; focus (§6 item 6) on screen change, refusals, dialogs, messages and P6-S5 back online; axe on P1, P2, P3, P5, P6, P6-S.

## 5. Push (phone §4.15, build notes §9.8, §10.4)

- Server: `pnpm --filter @levelbrew/server vapid`, paste the three `VAPID_*` lines into the root `.env`, restart (`push: on`). Without a key the snapshot's `pushPublicKey` is `null` and the phone shows nothing about notifications.
- Phone: `sw.js` is registered at start (push only, no offline caching). "Turn on notifications" asks permission (from the tap), subscribes with the server's key and sends `push_subscribe` with every order saved today; again after each new order and on every reconnect. "Turn off" sends `push_unsubscribe` and drops the browser subscription.
- `sw.js` shows exactly the payload's `title` ("Order {n}"), `body`, `tag` (`order-{orderId}`) and `renotify: true`, with `icon-192.png` and `badge-96.png`, no `vibrate`. Tap: closes it, focuses a window already on that order page, otherwise opens one; other windows are left alone. The order page closes its order's notification when shown or made visible (PN-8). No announcement or Ready alert on arrival.
- iPhone Safari outside a Home Screen app shows P6-N8 with no install prompt. iPhone push needs HTTPS plus Home Screen; Android needs HTTPS. Desktop Chrome on `http://localhost:5173` works for testing.

## 6. Home Screen (design system 0.4.0 patterns.md §19)

- `public/manifest.webmanifest`: `name` and `short_name` "LEVEL Brew" (`app.name`, `app.short_name`), `theme_color` and `background_color` `#F8F0E0` (`--color-bg-page`), `display: standalone`, icons 192, 512 and maskable 512 (design system 0.8.0).
- Icons (0.8.0, replaces the 0.4.0 Lucide placeholder): the Apple touch icon, the three manifest icons, the notification badge and both favicons are exported by `scripts/icons.ts` from the four SVG sources in `docs/brand/level-brew/icon/` (rendered by Chromium through Playwright, already a dev dependency; **no new dependency**; fixed PNG container and ICO writer in `scripts/raster.ts`). The head tags in `index.html` sit between `generated:head` markers; the two font preload links sit after them.
- Drift: `icons:check` (part of `pnpm tokens:check`, and a test in `App.test.tsx`) fails when a generated text file differs from a fresh generation, when the hex colors in the SVG sources, the manifest or the meta `theme-color` stop equalling the role tokens (`--color-surface-inverse`, `--color-text-inverse`, `--color-brand-accent`, `--color-bg-page`), when a source SVG changed since export (hashes in `scripts/icons.lock.json`), or when the exported PNG and ICO pixels (size, background, cup, level line, badge transparency and margin) no longer match. Notices (own artwork; Lucide ISC and Feather MIT for the in-app icons; fonts OFL): `public/ICONS-LICENSE.md`.

## 7. Real-server check (2026-12-07)

The server ran with `DEV_TOOLS=1` and VAPID keys on its own port. Playwright drove Chromium at 390×844, and a Node WebSocket client acted as the counter tablet.

Tried and passed:
- Order with options; menu, basket, pickup (ASAP and Later today), then pay.
- Payment failure from the dev panel, then "Try again" with a new key.
- P6 with the title, focus on the heading and the phone in agreement with the tablet at each version.
- Being made, then marked unavailable from the order, the swap picker, swap mode and Swapped (the swap reached the tablet).
- Drop customers with reconnects refused: offline, then Reconnecting, then back online and agreeing.
- Clock moved forward: Running late, then Add 5 min, then Ready and ready confirmed, then Picked up.
- P7 panel.
- Cancel through the dialog.
- Item refund, then the 1-minute warning, then the window ended on the last item and the order was canceled as "All items unavailable".
- P6-0c.
- Tablets dropped and the clock moved: paused, then resumed.
- Clock moved to closing: closed on P1, P4 and P5 (pay blocked).
- 320 px on P1, P3, P5 and P6.
- 200% text on P1, P5 and P6.
- The `?dev` panel (not shown without `?dev`): reset clock, fail the next payment, and drop my connection, then back online.

No console errors.

Not shown in that browser: the P6-N5 offer. Headless Chromium has no usable push service, so the card showed P6-N8 (correct for that browser). The subscribe path is covered by unit tests.

## 7. Real-server check (2026-12-07, stage B)

The server ran with `DEV_TOOLS=1`, VAPID keys, `CAFE_TIME_ZONE=America/New_York` and a fresh SQLite file, on ports 18931 (server) and 18932 (phone dev server). Playwright drove Chromium at 390x844 (2x), and a Node WebSocket client acted as the counter tablet. Screenshots are in `scratchpad/phone-shots-b/` (43 files, including 320 wide and 200% text); the scripts are `run-phone-b.mjs` and `run-invalid.mjs` beside them.

Passed:
- Order with options, pickup (ASAP and Later today), pay; payment failure from the dev panel (P5-12 focused, no role), then "Try again". P6 title and focus on "Order {n}".
- Tablet agreement with the phone at each version: Received, Being made, Swapped (mark unavailable, "Choose a swap", swap mode, swap success P6-14 reached the tablet), offline then Reconnecting then back online, Running late, Add 5 min, Ready, Picked up.
- Cancel through the dialog (Canceled by you); item refund, the one-minute warning and the closing sweep (All items unavailable).
- P6-0c, P0 paused/resumed/closed, P4 and P5 closed, P7 on the menu page, the `?dev` panel.
- 320 wide on P1, P3, P5, P6 and 200% text on P1, P5, P6: no horizontal scroll.
- **Checkout `invalid`:** the phone's checkout was rewritten in the browser (Playwright `routeWebSocket`) to send an unknown menu item to the real server, which refused with `invalid`. The phone showed P3-11a (`refusal.invalid_unknown`) on the cart, focused, no role; the retry used a new `checkoutKey` and placed the order. I did not use a seed copy: the server loads its seed from a fixed path and the committed seed is untouched. P3-11 (marked lines) is covered by unit tests only.

No console errors. The screenshots look like the previews for the screens I compared (P1 with Your orders, P6 with the swap message).

Not shown in a browser: the P6-N5 offer (headless Chromium shows P6-N8, as before), P6-27, P6-28, P6-29 from a real refusal, and P3-11. They are covered by unit tests with mocked replies.

## 8. Resolved gaps, mismatches and open items

Resolved in stage B:

| # | What | How |
| --- | --- | --- |
| design-gap #1 | Zero-offset utilities | The design system now ships them; the local utilities and the `TODO` in `src/index.css` are gone. |
| design-gap #2 | 200% text on `NavigationRow` | Large text `NavigationRow` and `List inCard` are used in P7 and P1; no overflow at 200%. |
| M-1, M-2 | P6 header; P7 indent | `OrderCard` phone header ("for {name}" on its own line); `List inCard` in `YourOrders`. |
| G-3 | Refusals had no copy | P3-11, P3-11a, P6-27, P6-28, P6-29, P6-C9, P2-13 built with the locked copy. |
| M-3 | Times followed the device locale | `formatTime` (12-hour `en-US`, cafe time zone from the snapshot). |
| Banners | Announcements | `announce` modes per DS section 9 and flow 5.4 (focus, silent, none, polite); deprecated `live`/`focusable` removed. |

Still open:

| # | What | Owner | In code now |
| --- | --- | --- | --- |
| M-4 | JS chunk is 513 kB minified (154 kB gzip) | Build (later) | No code splitting. |
| QA | Design-system radios and checkboxes are hidden inputs under a label: Playwright needs `check({ force: true })`. | QA | None. |
| R-1 | P6-N5 and the push subscribe path cannot be shown in headless Chromium. | QA (real device) | Unit tests. |
| R-2 | P3-11, P6-27, P6-28 and P6-29 were not driven against a real refusal in a browser. | QA | Unit tests with mocked replies. |

## 9. Cart before the first snapshot (rev 2026-12-09a, QA Checkpoint 6 issue N1)

Design system **0.6.9** when this section was written; the package is now **0.6.10** (button labels wrap between words only: the P3-12b and P1-7 "Try again" no longer breaks mid-word at 320 px / 200% text, measured in `docs/build/order-ahead.md` §12.10).

- **What:** `BasketScreen.tsx` has three states for a cart with saved lines and no menu yet (state map, section 4). The `keepBeforeSnapshot` behaviour of `useBasket` (saved lines read whatever day they carry until the first snapshot) is unchanged; the cart is "empty" (P3-3) only when `lines.length` is 0. Stale lines from another day show P3-12, then clear to P3-3 when the snapshot arrives (accepted in the flow).
- **Strings:** `basket.loading`, `basket.first_load_offline`, `basket.first_load_server`, `blocked.basket_loading` word for word; the two failure keys are in `phoneAnnouncements` as polite, `live_region`. `common.try_again` already existed.
- **How "announced once, politely" is built:** one `Banner` (`role="status"`) in the same place; its own role announces it when it replaces the loading message. A retry that fails again leaves the element alone, so nothing is announced again. Nothing goes through `useAnnounce`. The loading message and the menu arriving are silent.
- **Focus:** on a first load of `/basket` focus is not moved (as on every phone screen); on arrival from another screen `useScreen` focuses the "Your cart" heading. Nothing in these states moves it.
- **Browser check (throwaway Playwright script on the real stack; phone clock a day ahead, a day behind and equal; server refusing connections for 12 s):** P3-12b showed straight away, never "empty", no "Last updated", "Choose pickup time" blocked with its description, then the saved Latte appeared once the server answered and the button was usable. P3-12 (a socket that never answers) and P3-12a (navigator offline, socket closed) at 320 and 390 px with 200% text: `scrollWidth` equals `clientWidth`, no horizontal scroll. This covers what `tests/qa/order-ahead-phone/first-load-cart.spec.ts` asserts (not "empty" while unreachable, the Latte shows after).
- **Open, not fixed here (Design Systems):** at 320 px with 200% text the `Banner` action button "Try again" wraps mid-word ("Try aga / in"). The menu's P1-7 does the same, so it is the `Banner` actions layout, not the cart. Nothing was changed in the component.

## QA fixes 2026-12-14

- Option rows (P2) now wrap: the price drops under the label at 320 px and 200% text instead of overflowing; a blocked option's name is drawn in `--color-text` on `--color-surface-disabled`, the reason muted, only the control and price disabled-colored. The order number heading ("Order 42") puts the number in a base-family tabular `Numeral` span. Details: `docs/reviews/level-brew-brand/08-build-rebrand.md`.
- Issue 8 (2026-12-14): the `Unavailable` tag in an option row may shrink and break its word as a last resort (`option-tag` utility), so a blocked option group no longer exceeds the screen at 320 px and 200% text. See `docs/reviews/level-brew-brand/08-build-rebrand.md`.
