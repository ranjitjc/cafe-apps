# Build notes: order-ahead

**Status:** Phase 5 step 1 (foundation) done: workspace, `@kirks/orders`, `@kirks/design-system`, app shells, server shell. Steps 2 (server), 3 (phone and tablet screens) and 4 (end-to-end sync test) build on the APIs below.
**Built from:** design system **0.3.1** (`docs/design-system/`), order contract **revision 4** with its Phase 4 clarification, phone flow rev **2026-12-04e**, tablet flow rev **2026-12-04d**, UI designs in `docs/ui/order-ahead-phone/` and `docs/ui/order-ahead-tablet/`.
**Stack (fixed by the brief and the user's Phase 5 choices):** TypeScript, React 19, Vite 8, Tailwind CSS 4 (default theme off), pnpm 12 workspaces, Node 22, `ws`, `node:sqlite`, `web-push`, Zod 4, Vitest 5 + Testing Library + axe-core, Playwright (installed, used in step 4), ESLint 9 + Prettier.

Contents: 1 Workspace and commands · 2 Token pipeline and Tailwind mapping · 3 `@kirks/orders` API · 4 Sync protocol · 5 `@kirks/design-system` API · 6 App and server shells · 7 What steps 2 and 3 must do · 8 Gaps, assumptions and open questions.

---

## 1. Workspace and commands

```
package.json            root scripts; packageManager pnpm@12.26.0; engines node 22
pnpm-workspace.yaml     packages/*, apps/*; allowBuilds: esbuild
tsconfig.base.json      strict, Bundler resolution, .ts imports allowed, noEmit
eslint.config.js        typescript-eslint, react-hooks, jsx-a11y (DS and apps)
.prettierrc.json        .prettierignore keeps docs/, .claude/, tests/qa/ and generated tokens untouched
.env.example            one root .env for the server and both apps (placeholders only)
packages/orders         @kirks/orders
packages/design-system  @kirks/design-system (version 0.3.1, same as the system)
apps/phone              @kirks/phone  (Vite, port 5173)
apps/tablet             @kirks/tablet (Vite, port 5174; <html data-device="tablet">)
apps/server             @kirks/server (tsx in dev, tsup bundle for build)
```

Packages are consumed as TypeScript source (`exports` point at `src/*.ts`); Vite, Vitest and tsx compile them, and tsup bundles `@kirks/orders` into the server build. No package needs a build step before another can use it.

| Command (repo root) | What it does |
| --- | --- |
| `pnpm install` | Installs everything. Step 3 agents must not need to add dependencies. |
| `pnpm dev` | `dev` in every app in parallel (phone 5173, tablet 5174, server). |
| `pnpm --filter @kirks/phone dev:lan` | Serve an app on the local network (`vite --host`). Server: `HOST=0.0.0.0`. |
| `pnpm test` | All unit tests, one package at a time. Includes the token drift check and the Tailwind token checks. |
| `pnpm typecheck` | `tsc` in every package. |
| `pnpm lint` | `eslint . && prettier --check .` |
| `pnpm build` | `tsc` + `vite build` for the apps; `tsup` for the server; `tsc` for the packages. |
| `pnpm tokens` / `pnpm tokens:check` | Regenerate / verify `packages/design-system/src/tokens/` from `docs/design-system/tokens.css`. |
| `pnpm --filter @kirks/server vapid` | Print a new VAPID key pair for `.env` (never commit it). |

Installed for later steps: `react-router` (apps), `ws`, `web-push`, `zod` (server), `@playwright/test` (root; browsers are not downloaded yet: step 4 runs `pnpm exec playwright install chromium`), `tsx`, `tsup`. No service-worker tooling: web push needs only the browser's Push API and a plain `apps/phone/public/sw.js` (step 3).

**SQLite driver: `node:sqlite`** (Node's built-in `DatabaseSync`, unflagged since Node 22.13). Why: no native module to compile or download and no install script to allow-list (pnpm 12 blocks build scripts by default), nothing tied to the Node ABI, and a synchronous API like `better-sqlite3`'s, which suits a single small server. Trade-off: it is still marked experimental in Node 22 and prints one `ExperimentalWarning` at start; the API surface we need (`prepare`, `run`, `get`, `all`, `exec`, manual `BEGIN`/`COMMIT`) is stable in practice. Keep storage behind a small repository module so swapping to `better-sqlite3` later is a one-file change. A test in `apps/server` proves the driver works on the pinned Node.

---

## 2. Token pipeline and Tailwind mapping

**Source of truth:** `docs/design-system/tokens.css` (Design Systems owns it). `packages/design-system/scripts/generate-tokens.ts` (`pnpm tokens`) writes three files to `packages/design-system/src/tokens/`, never edited by hand:

| File | Contents |
| --- | --- |
| `tokens.css` | The source **byte for byte**, below a 5-line provenance comment. Imported by the apps, so the phone defaults, the `:root[data-device="tablet"]` size overrides and the `prefers-reduced-motion` overrides (all durations 0 ms) apply unchanged. |
| `tokens.ts` | `DESIGN_SYSTEM_VERSION` (`'0.3.1'`), `tokens` (every role token as `var(--name)`, camelCased: `colorTextMuted`), `roleTokenNames`, raw values per block (`rootValues`, `tabletOverrides`, `reducedMotionOverrides`), `breakpointPhoneMax = 599`, `breakpointTabletMin = 1024`, and `timing` (`toastDuration` 6000, `loadingShowDelay` 300, `bannerAutoClearDuration` 6000, `countdownLowThresholdUndo` 3 s, `countdownWarningThresholdChoice` 1 min). |
| `theme.css` | The Tailwind v4 theme (below). |

**Drift check:** `pnpm tokens:check` exits 1 if any generated file differs from a fresh generation; the same check runs in `pnpm test` (`packages/design-system/src/tailwind.test.ts`), plus a byte comparison of `tokens.css` with the source and a check that the version is 0.3.1 and reduced motion is kept.

**Tailwind default theme is off.** `src/styles/index.css` imports only `tailwindcss/preflight.css` and `tailwindcss/utilities.css` (never `theme.css`), and `theme.css` is `@theme inline reference { --*: initial; ... }`: every default (palette, spacing scale, font sizes, radii, shadows, breakpoints) is cleared, and each line maps one **role** token. `inline` makes a utility compile to `var(--role-token)` directly; `reference` stops Tailwind emitting its own variables, so the role tokens in `tokens.css` stay the only definitions and the tablet and reduced-motion overrides work. Palette tokens are never mapped. `bg-red-500`, `p-13`, `text-xl` compile to nothing (tested).

| Role tokens | Tailwind classes (examples) |
| --- | --- |
| `--color-{role}` | `bg-{role}`, `text-{role}`, `border-{role}`: `bg-surface`, `text-text-muted`, `border-border-control`, `bg-status-being-made`, `bg-item-unavailable-bg` |
| `--space-1` … `--space-7`, `--space-page-margin`, `--space-card-padding`, `--space-target-gap` | `p-4`, `gap-2`, `px-page-margin`, `p-card-padding`, `gap-target-gap` |
| `--target-min`, `--control-height`, `--icon-size`, `--icon-size-status`, `--status-badge-min-height`, `--tag-min-height`, `--countdown-bar-height`, `--spinner-size`, `--layout-grid-gap`, `--layout-order-card-min-width` | `min-w-target-min`, `min-h-control-height`, `size-icon-size`, `h-countdown-bar-height`, `gap-layout-grid-gap`, `min-w-layout-order-card-min-width` |
| `--layout-content-max-width`, `--dialog-max-width`, `--toast-max-width` | `max-w-layout-content-max-width`, `max-w-dialog-max-width`, `max-w-toast-max-width` |
| `--type-{caption,body,label,title,heading,display}-size` (+ line heights) | `text-caption` … `text-display` (line height from the matching `--line-height-*`) |
| `--line-height-*`, `--font-weight-*`, `--font-family-base` | `leading-body`, `font-semibold`, `font-base` |
| `--radius-*` | `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill` |
| `--border-width`, `--border-width-{control,accent,attention}` | `border-base`, `border-control`, `border-s-accent`, `border-s-attention` |
| `--shadow-*`, `--z-*`, `--easing-*` | `shadow-raised`, `z-dialog`, `ease-standard` |
| `--duration-*`, `--font-numeric`, `--layout-tablet-columns` | generated utilities `duration-fast/base/slow`, `font-numeric`, `grid-cols-layout-tablet-columns` |
| `--breakpoint-tablet-min` | `tablet-min:` variant (raw value copied by the generator; media queries can't read custom properties) |

**Hand-written utilities** (`src/styles/utilities.css`, token values only): `focus-ring`, `focus-ring-inverse`, `focus-ring-within`, `focus-ring-programmatic`, `icon-stroke`, `transition-colors-fast`, `transition-highlight-slow`, `enter-base`, `animate-spinner` (static ring under reduced motion), `underline-token`, `badge-box`, `tag-box`, `tag-box-edged` (the 0.3.1 wrap rule: min-height, computed block padding, never nowrap), `icon-first-line`, `icon-status-first-line`, `icon-body-first-line`, `bottom-sticky-offset`, `pb-safe-area`. `@source not inline(...)` blocks the bare utilities that carry raw values even with the theme off (`border`, `ring`, `outline`, `shadow`, `rounded`, `rounded-full`, `divide-*`).

**No arbitrary or raw values: the CSS check.** `scripts/css-check.ts`, run by `pnpm test`, scans every `.ts`/`.tsx` in `packages/design-system/src`, `apps/phone/src` and `apps/tablet/src` (not tests), compiles the classes found with the token theme, and fails on: any arbitrary value or variant (`p-[13px]`, `bg-[var(--x)]`, `[&>*]:`), any raw length, time, percentage or colour (`border-2`, `duration-200`, `opacity-50`, `#fff`), and bare numbers for `z-index`, `opacity`, `line-height`, `font-weight` (`z-10`, `leading-none`). Allowed: `0`, `100%` (`w-full`), Tailwind's own `sr-only`. A second check fails on utility-looking classes that compile to nothing (typos, or classes from Tailwind's default theme). **Step 3 agents get this check for free: just run `pnpm test`.** Inline `style` is only for data (for example the Undo bar's width) and runtime measurements.

**Runtime values, not tokens:** `--sticky-top-offset`, `--sticky-bottom-offset` (set by `useStickyOffsets`) and `--toast-offset` (set by the toast region) feed `scroll-padding-top/bottom` in `base.css`, plus the focus ring width and offset (patterns.md §1, WCAG 2.4.11).

---

## 3. Package API: `@kirks/orders`

`import { ... } from '@kirks/orders'`. Pure TypeScript, no I/O; the server is the only caller that changes orders (ground rule 1). Test fixtures (menu from the designs, an order factory, fixed clock): `@kirks/orders/test-fixtures`.

### 3.1 Keys and types (`types.ts`)

Contract keys, snake case: `ORDER_STATUSES` (`received`, `being_made`, `ready`, `picked_up`, `cancelled`), `ACTIVE_STATUSES`, `MAKING_STATUSES` (`received`, `being_made`), `CHECKOUT_STATES` (`basket`, `paying`, `checking_payment`, `payment_failed`; phone and server only, never an order), `CANCELLATION_REASONS` (`customer`, `all_items_unavailable`, `not_made_before_closing`, `not_picked_up`), `ITEM_STATES` (`normal`, `unavailable`, `swapped`, `item_refunded`), `PAYMENT_STATES` (`paid`, `partly_refunded`, `refunded`, `refund_in_progress`), `FLAGS` in display order (`swap_or_refund_needed`, `running_late`, `pickup_overdue`), `CHANGE_KINDS` (`cancelled_by_customer`, `item_swapped`, `item_refunded`, `all_items_unavailable`).

`Order` (server record) fields, mapped to contract §3: `id` (order ID), `orderNumber`, `version` (+1 on every change), `customerFirstName`, `items: OrderItem[]`, `pickup` (`{kind:'asap'}` or `{kind:'scheduled', time}`), `readyBy`, `readyByMoved`, `startBy`, `status`, `cancellationReason`, `cancelledFromStatus`, `totalPaid`, `totalRefunded` (includes refunds in progress), `refundInProgress`, `placedAt`, `startedAt`, `readyAt`, `pickedUpAt`, `cancelledAt`, `undo` (`{action, expiresAt}` while the 10 s window is open), `readyConfirmed`, `pickupOverdueNotified`, `startByReached`, `flags` and `timeAdded` (worked out by the server, ground rule 8), `changesToCheck` (tablet "Got it" data, ground rule 4). `OrderItem`: `id`, `menuItemId`, `name`, `options` (`{optionId, groupId, name, price}` in menu order), `quantity`, `unitPricePaid` (net of swap differences already refunded), `state`, `swappedFrom` (`{menuItemId, name}` of the item originally ordered, never chains), `choiceWindowEndsAt`, `refundedBy`. Money is in pence. Times are ISO UTC strings shown in the cafe's time zone.

`OrderView` = `Order` + `paymentState`. Send with `toCustomerView(order)` (no `changesToCheck`, no `startBy`) or `toBaristaView(order)`. Never put the guest access token or payment details in an order.

### 3.2 State machine (`machine.ts`)

Every function first applies what is already due at `now` (Undo window ending and ready confirmed, choice windows ending with the system refund, start-by reached), then the request, then recomputes flags and bumps `version` once. **A refusal still returns the ticked `order` and its `events`: save them.**

| Function | Contract rows | Returns |
| --- | --- | --- |
| `applyBarista(order, action, ctx)` with `action` = `start_making`, `undo_start_making`, `mark_ready`, `undo_mark_ready`, `mark_picked_up`, `add_time` | B1 to B5, B7, OQ 1, OQ 12, §5.7, §5.8 | `CommandResult` |
| `acknowledge(order, changeIds, ctx)` | "Got it", ground rule 4 | `CommandResult` |
| `applyCustomer(order, cmd, {...ctx, menu})` with `cmd` = `{type:'cancel'}`, `{type:'choose_swap', itemId, menuItemId, optionIds}`, `{type:'refund_item', itemId}` | C3 to C6, §5.1, §5.2, OQ 2 | `CommandResult` |
| `markUnavailable(menu, orders, target, ctx, fromOrder?)` | B8; B6 when `fromOrder` is given (applied exactly as B8, tablet flow §2.7, OQ 3) | `MenuChangeResult` (`menu`, changed `orders`, `events`, `refusal?`) |
| `makeAvailable(menu, target)` | B9 (menu only) | `MenuChangeResult` |
| `affectedByUnavailable(orders, target)` | T3/T6 preview (TA6) | `[{orderId, orderNumber, customerFirstName, itemIds}]` |
| `tick(order, ctx)` | S1, S2, S3, S8, S10, Undo end | `{order, events}` |
| `nextTimerAt(order, config)` | when to call `tick` next | epoch ms or `null` |
| `confirmRefund(order, ctx)` | S7 (call straight after any refund: the stub confirms instantly) | `{order, events}` |
| `closingSweep(order, ctx)` | S4, OQ 4, §5.4 | `{order, events}` |

`ctx: MachineContext = { now: Date, config: OrdersConfig, newId: () => string }`. `EXPECTED_STATUS[action]` lists the status each barista action expects.

Rules enforced (each has tests): Start making only from Received (either board group); Undo only within 10 s and only one step back, clearing `startedAt` / `readyAt`; ready confirmed only when the Mark ready window ends with the order still Ready (never after B4, never after B5 inside the window); Mark ready refused while any item is Unavailable; Add 5 min only while Running late, +5 min, sets the time-added condition until the new time passes; customer cancel only while Received (including Later today and with Swap or refund needed), full refund, open windows close and items keep their states; B6/B8 mark every Normal or Swapped matching item in Received or Being made orders, each with a new 5-minute window (OQ 5, OQ 11); swap keeps quantity, unit price must be the same or lower, difference × quantity refunded, `swappedFrom` never chains; item refund = amount actually paid; the last item refunded (C6 or S1) cancels with All items unavailable; Pickup overdue at the later of Ready + 15 min or pickup + 15 min, one push; start-by = pickup − 10 min; closing sweep: Received/Being made → Not made before closing (full refund), Ready → Not picked up (no refund), with no "Got it".

`Refusal` kinds and the words to show (strings in §3.4):

| `kind` | When | Shown |
| --- | --- | --- |
| `duplicate` | Repeat of something already done (§5.7) | Nothing; show the current state |
| `conflict` (`status`) | The order changed first (§5.8) | Tablet `refusal.barista` "Order {n} changed before your tap went through. It's now {status}." |
| `undo_too_late` (`status`) | Undo after its 10 s window | Tablet `undo.too_late` |
| `cancel_too_late` (`status`) | Cancel once Being made or later (C4) | Phone `cancel.too_late` |
| `order_cancelled` (`reason`) | Swap/refund/cancel after a cancellation | Phone `conflict.system_cancelled` when `reason` ≠ `customer`, then the Cancelled view |
| `already_refunded` (`itemName`) | Choice crossed with the window end | Phone `refund.already` |
| `invalid` (`detail`) | Requests the apps never send (dearer swap, wrong ids) | No customer copy |

The protocol adds `failed` (server error: tablet `action.failed` / `menu.failed` with "Try again") and `not_found`.

`DomainEvent` (`events.ts`), sent with every update: `order_created`, `status_changed` (`from`, `to`, `undo`), `ready_confirmed`, `undo_closed`, `time_added`, `acknowledged`, `item_unavailable`, `item_swapped`, `item_refunded` (`by`), `order_cancelled` (`reason`, `sweep`), `refund_confirmed`, `flag_started` / `flag_stopped`, `pickup_overdue_started`, `start_by_reached`, `menu_changed`. **Push per event** (contract §6, OQ 6): `ready_confirmed` (`push.ready`), `item_unavailable` (`push.item_unavailable`, one per item), `item_refunded` by system on an order not cancelled (`push.window_ended`), `order_cancelled` with reason `all_items_unavailable` after S1 (`push.window_ended_last`) or `sweep` (`push.closing_sweep`), `pickup_overdue_started` (`push.pickup_overdue`). Nothing else pushes.

### 3.3 Checkout, ordering hours, board (`checkout.ts`, `board.ts`, `derive.ts`, `menu.ts`)

- `checkCheckout(request, {now, config, menu, paused})`: R1 (closed, with `opensAt`), R2 (paused), R3 (`first` affected item or option, `lineIndexes` of every affected line), R4 (pickup time), then G1 (`problems` for first name and quantities); `invalid` for malformed requests. On success: priced `lines` and `total`. Runs **before** payment.
- `createOrder({id, orderNumber, request, priced, now, activeOrders, config, itemId})`: the Received order (A2 ready-by rule; start-by for scheduled orders; `startByReached` already true if placed after start-by).
- `orderingState(now, config, paused)` → `{open, paused, opensAt, orderingEndsAt, closesAt}`; `pickupSlots(now, config)` (15-minute steps, earliest +15 min, latest 30 min before closing); `isValidPickupTime`; `readyByFor`.
- `boardGroup(order, now)` → `later_today | received | being_made | ready | finished_today`; `groupBoard(orders, now)` sorted per tablet flow §2.3; `compareInGroup`; `ordersWithChanges(orders)`. Cancelled orders waiting for "Got it" stay in the group they were in.
- `computeFlags`, `computeTimeAdded`, `refreshDerived`, `isRunningLate`, `pickupOverdueAt`, `soonestWindowEnd`, `hasItemToMake`, `isMaking`.
- Menu (`Menu`, `MenuItem`, `OptionGroup`, `MenuOption`; one option record per shared option): `resolveOptions` (validate choices, unit price), `firstUnavailable`, `itemMatchesTarget`, `isTargetAvailable`, `setTargetAvailability`, `unavailableCount` ("Menu ({count} unavailable)"), `fromPrice` / `hasPriceOptions` ("from {amount}"), `findMenuItem`, `targetName`. `UnavailableTarget` = `{kind:'menu_item', menuItemId}` or `{kind:'option', optionId}`.
- `OrdersConfig` / `defaultConfig` / `makeConfig()`: time zone, opening hours, and every contract duration (undo 10 s, choice window 5 min, Add 5 min, grace 15 min, pause after 2 min offline, prep 10 min + 2 min per order, pickup step 15 min, quantity 1 to 10, first name 20).
- Time and money: `minutesLeft` (rounded up, never 0 while time remains), `secondsLeft`, `formatTime(iso, {timeZone, locale?, hour12?})`, `formatMoney(pence)` (GBP placeholder, A9), `paymentState(order)`, `businessDay`, `zonedParts`, `zonedTime`, `atClockTime`, `toIso`, `addMs`.

### 3.4 Wording (`strings.ts`)

`phoneCopy` (phone copy deck §5.1 + §5.2) and `tabletCopy` (tablet copy deck §4.1 to §4.3), keyed **exactly** as the decks key them (`'status.being_made'`, `'blocked.offline'`, `'a11y.arrived'`). Keys ending `.a11y` (and `common.back.*`) are the accessible names the decks give in their notes ("Choose a swap for {item}", "Refund this item, {item}", "Start making, Order {n}", "Undo, Order {n}, {s} seconds left"). `fill(template, values)` fills the decks' own placeholder names (`{ 'first name': 'Sam', n: 42 }`) and throws on a missing value. Helpers: `phoneText(key, values)`, `tabletText(key, values)`, `statusLabel`, `reasonLabel(reason, audience)` ("Cancelled by you" / "Cancelled by customer"), `customerDescription`, `flagLabel`, `itemStateLabel`, `paymentStateLabel`, `baristaNextAction`. A test checks that every string appears word for word in its flow document.

---

## 4. Sync protocol (`protocol.ts`)

One WebSocket per app tab to `ws://<server>:8787/ws` (`SYNC_PATH`; `VITE_SYNC_URL` in `.env`). JSON messages, validated with Zod on both sides (`parseClientMessage`, `parseServerMessage`; schemas exported). `PROTOCOL_VERSION = 1`.

**Principles (contract §1, §5.5, §5.7):** the server is the only source of truth; clients send requests and render what the server sends back. Clients never change an order locally and never queue order actions while offline (controls are blocked instead). Every reconnect gets a full snapshot, not a replay. Every request carries a `requestId`; the server answers each with exactly one `result` (or `checkout_result`) and should cache answers by `requestId` so a repeated request gets the same answer. First request wins: the server applies requests to one order one at a time, in arrival order.

**Client → server**

| `type` | Who | Fields | Server does |
| --- | --- | --- | --- |
| `hello` | both | `protocol`, `role` (`customer` / `barista`), `clientId`, `orders?` (phone: `[{orderId, token}]` saved today) | Replies `snapshot`. A barista connection counts as "tablet online" for the ordering pause (S5/S6). |
| `watch_order` | phone | `access` | Adds the order to this connection; sends `order_updated`. |
| `checkout` | phone | `requestId`, `checkoutKey`, `customerFirstName`, `pickup`, `lines` | `checkCheckout`, then the payment stub, then `createOrder`. Idempotent per `checkoutKey`. Replies `checkout_result`. |
| `checkout_status` | phone | `requestId`, `checkoutKey` | Checking payment (§5.6): replies the stored outcome for that key, or `unknown` if the server never received it. |
| `customer_action` | phone | `requestId`, `access`, `action` (`cancel` / `choose_swap` / `refund_item`) | `applyCustomer`; replies `result`. |
| `push_subscribe` / `push_unsubscribe` | phone | `requestId`, `access[]`, `subscription` / `endpoint` | Stores the PushSubscription per order (C7). |
| `barista_action` | tablet | `requestId`, `orderId`, `action`, `expectedStatus` | `applyBarista`; replies `result`. |
| `acknowledge` | tablet | `requestId`, `orderId`, `changeIds` | `acknowledge`; replies `result`. |
| `mark_unavailable` | tablet | `requestId`, `target`, `fromOrder?` | `markUnavailable`; replies `result`; broadcasts `menu_updated` and each changed order. |
| `make_available` | tablet | `requestId`, `target` | `makeAvailable`; same. |
| `dev` | either, `?dev` panel | `requestId`, `action` (`fail_next_payment`, `advance_clock {ms}`, `reset_clock`) | Only when `DEV_TOOLS=1`; else `error not_allowed`. Dropping or restoring the connection is client-side (close the socket, stop reconnecting). |
| `ping` | both | `at` | `pong`. |

**Server → client**

| `type` | Fields | Notes |
| --- | --- | --- |
| `snapshot` | `protocol`, `seq`, `serverTime`, `orders` (`OrderView[]`: barista = the whole business day, customer = its orders), `menu`, `ordering` (`OrderingState`), `pushPublicKey`, `devTools` | After every `hello`. Replace all local state with it. |
| `order_updated` | `seq`, `serverTime`, `order`, `events` | To the tablet and to every phone watching that order. Customer copies via `toCustomerView`. |
| `menu_updated` | `seq`, `serverTime`, `menu`, `events` | To everyone (phone menu, basket labels; tablet Menu screen). |
| `ordering_updated` | `seq`, `serverTime`, `ordering` | Closed/open (S9), paused/resumed (S5, S6). |
| `result` | `requestId`, `ok`, `order?`, `refusal?` | Refusal kinds in §3.2 plus `failed`, `not_found`. On a refusal, `order` is the current state. |
| `checkout_result` | `requestId`, `checkoutKey`, `outcome`: `created {access, order}` / `payment_failed` / `refused {refusal}` / `unknown` | `refusal` = R1 to R4, G1 or `invalid` (§3.3). |
| `error` | `code` (`bad_message`, `protocol_mismatch`, `not_allowed`, `server_error`), `message` | Malformed or wrong-version messages. |
| `pong` | `at`, `serverTime` | Keepalive and clock offset. |

**Versioning and ordering:** `seq` increases by one for every server message that changes state, per server process; a client ignores an `order_updated` whose `order.version` is not higher than the one it holds. A new server process restarts `seq` but sends a snapshot first, so clients reset.

**Reconnection:** clients ping every `PING_INTERVAL_MS` (10 s); no `pong` within `PONG_TIMEOUT_MS` (5 s), or a socket close, means offline. Retry with `reconnectDelay(attempt)` (exponential, full jitter, 0.5 s base, 10 s cap). On reconnect: `hello` → `snapshot` → compare with what was on screen to raise offline-time alerts (tablet) and to resolve actions whose result never arrived (phone P6-N4, tablet OC-34). The tablet shows "Reconnecting…" while socket-connected but before the snapshot (T1-6, `blocked.refreshing`). Ordering pause: the server pauses ordering when no barista connection has been open for 2 minutes and resumes when the tablet reconnects and has its snapshot; the tablet's own 2-minute count drives only its paused line (S5).

**Clock:** every message carries `serverTime`. Clients keep `offset = serverTime − Date.now()` and pass it to `useNow(interval, offset)`, so countdowns follow the server clock, including the dev panel's "move the clock forward".

---

## 5. Package API: `@kirks/design-system`

`import { ... } from '@kirks/design-system'`; CSS: `@import '@kirks/design-system/styles.css';` plus `@source './';` in each app's CSS entry (the shells already do this). Test helpers: `@kirks/design-system/test-utils` (`renderWithProviders`, `expectNoAxeViolations`, `axeViolations`; axe colour contrast is off in jsdom, contrast comes from the README token pairs).

**Setup:** wrap each app once in `<DesignSystemProvider timeZone={cafeTimeZone} assertive /* phone only */ toastPlacement="end" /* tablet */>`. It provides `useFormat()` (`time(iso)`, `money(pence)`), the live regions (`useAnnounce()(message, 'polite' | 'assertive')`, batched, in their own host outside dialogs' inert background) and the toast region (`useToast().show({message, action?})`). The tablet sets `data-device="tablet"` on `<html>` (done in `apps/tablet/index.html`).

Hooks: `useNow(intervalMs, offsetMs)`, `useLoadingDelay(active)` (`--loading-show-delay`), `useStickyOffsets({top, bottom})` (already used by the page layouts), `useStableId`.

| components.md | Export | Key props and behaviour |
| --- | --- | --- |
| §1 Button | `Button`, `ButtonLink`, `BlockedReason` | `variant` primary/secondary/quiet/destructive; `icon`; `fullWidth`; `blocked` + `describedBy` ("can't be used": `aria-disabled`, focusable, grey, taps ignored); `pending` (another action loading: taps ignored, grey only after the delay, no reason); `loading` + `loadingLabel` ("Paying…") or `busyText` ("Updating…"); `inverse` (toast). `ButtonLink` = as-link option; blocked → no `href`, `role="link"`, `aria-disabled`, `tabIndex 0`. Pass deck accessible names as `aria-label`. |
| §2 Text input | `TextInput` | `label`, `hint`, `error` (also "at length limit"), `blocked` + `blockedReasonId`; pass `autoComplete="given-name"`, `autoCapitalize="words"`, `maxLength={20}` on P5. |
| §3 Option chooser | `RadioGroup`, `CheckboxGroup`, `SelectField` | `options: ChoiceOption[]` (`label`, `secondary`, `unavailable` → tag + name "{option}, unavailable", `blockedReason`, `describedById` for P4-7); `legendContent` (P4 `<h1>` in the legend); `error`; `message` (P2-3 info banner); `firstInputRef` / `selectRef` for focus on submit errors. |
| §4 Quantity stepper | `QuantityStepper` | `value`, `onChange`, `min`/`max` (1/10), `mode` add/edit (minimum reason), `blocked`; names "Decrease quantity" / "Increase quantity"; announces "Quantity {quantity}". |
| §5 Card | `Card` | `title` (real heading, `headingLevel` 2/3, `titleId`), `variant` default/flat, `footer`. |
| §6 List row | `List`, `NavigationRow`, `ItemRow`, `MenuEntryRow` | Navigation: `state` default / `unavailable` (P1-4) / `blocked` (P6-S5, with `blockedReasonId`), `accessibleName` ("View order {n}"), `trailing`, `trailingText`, `itemKey` (focus by identity). Item: `quantity`, `name`, `options`, `price`, `state`, `swappedFrom`, `unavailableOption` (P3-4 line), `changed` (tablet), `actions`. Menu entry: `name`, `kind`, `available`, `onToggle`, `loading`, `blocked`, nested children; names "Mark unavailable, {x}" / "Make available, {x}". |
| §7 Order card | `OrderCard`, `BaristaActions` | `OrderCard`: `order` (an `OrderView`), `audience`, `variant` full/summary, `header` phone / board / detail, `now`, `connection`, `showMoney`, `href` + `onOpen` (board open link, summary link), `cue` (`arrival` / `start_by` / `change`; drives the attention level), `changedItemIds`, `readyAlert`, `noticeActions`, `actions`, `refusal` (inline error banner above actions), `itemActions` (T2 "Mark unavailable"), `itemExtra`. `BaristaActions`: `order`, `now`, `connection` online/offline/refreshing, `pendingAction`, `onAction('start_making' \| 'mark_ready' \| 'mark_picked_up' \| 'undo' \| 'add_time' \| 'acknowledge')`; lays out the one primary, "Add 5 min", "Got it", quiet "Undo" + "{s} s left" on the opposite side, and the one blocked reason (offline, refreshing, or "Can't mark ready until {first name} chooses a swap or refund."). |
| §8 Order status | `OrderStatus`, `StatusBadge`, `FlagTag`, `ItemStateTag` | The shared component, 8 slots, same on both apps (details below). |
| §7 cue tag | `CueTag` | `cue` arrival/start_by/change, text from the deck. |
| §9 Banner | `Banner` | `tone` info/closed/success/warning/sound_off/error/offline/paused; `title`; `lines`; `actions`; `onDismiss` (visible "Close", name "Close message"); `live` status/alert/off (default alert for error and warning, else status); `focusable` (refusal outcomes; focus it from the app); `loading` ("Reconnecting…"); `onPage` (offline banner on the page background). |
| §10 Dialog | `Dialog` | `open`, `title`, body `children`, `content` (T3 chooser, affected lists), `error` (banner), `variant` confirm/destructive, labels, `onConfirm`, `onDismiss`, `confirming` + `confirmingLabel`/`busyText`, `confirmBlockedReason`, `confirmPending`, `initialFocus`, `layout` stacked (phone) / inline (tablet). Focus rules, Escape, no scrim close, focus trap, inert background, focus return all built in. |
| §11 Toast | `ToastProvider` (in the provider), `useToast` | One at a time, ≥ `--toast-duration`, paused on hover/focus, never steals focus, adds its height to `scroll-padding-bottom`; optional one action with `ariaLabel`. |
| §12 Live region | `LiveRegionProvider` (in the provider), `useAnnounce` | Polite always; assertive only with `assertive` (phone). Same text twice re-announces; messages within 150 ms batch. |
| §13 Countdown | `MinutesCountdown`, `SecondsCountdown` | Minutes: `format` barista "({m} min left)" / customer "Choose within {m} min or we'll refund it." / summary "Choose within {m} min"; `role="timer"`, never 0, renders nothing once ended. Seconds: "{s} s left" + decorative bar, low from 3 s. |
| §14 Loading indicator | `Spinner`, `LoadingBlock` | Spinner aria-hidden, static ring under reduced motion. `LoadingBlock label="Loading orders…"` shows after the delay. |
| Icons (README) | `Icon`, `icons` | Lucide 1.88 via `lucide-react`, names as the README writes them (`'bell-ring'`, `'undo-2'`); licence notice in `packages/design-system/ICONS-LICENSE.md`. |

**Order status (`OrderStatus`) inputs** (components.md §8, keys in snake case): `status`, `audience`, `variant` (full/compact), `cancellationReason`, `flags`, `pickup`, `readyBy`, `timeAdded`, `unavailableItems` (`[{itemId, name, windowEndsAt}]`), `connection`, `firstName`, `totalRefunded` ({amount} in cancellation descriptions), `timestamps` (from the card), `now`, `readyAlert`, `noticeActions` (`chooseSwapHref`, `onChooseSwap`, `onRefund`, `refundingItemId`, `blockedReasonId`). `OrderCard` fills all of these from an `OrderView`, so screens normally use `OrderCard`; use `OrderStatus` directly only for compact rows (P7: `variant="compact" audience="customer"`). Behaviour: slot 1 badge (fill + icon + label); slot 2 audience reason label; slot 3 customer description (scheduled variant; cancellation descriptions with Total refunded); slot 4 pickup line always; slot 5 only while Received or Being made, time-added line replaces "Ready around" on ASAP and sits under "Pickup at" on scheduled; slot 6 flags in order with the contract's audience wording (label with a full stop when detail follows; barista minutes from the soonest window; barista offline time's-up two lines); slot 7 customer notices (one warning banner per Unavailable item with its time left, 1-minute warning with `timer`, offline note, offline time's-up line, "Choose a swap" / "Refund this item" with names "Choose a swap for {item}" / "Refund this item, {item}"), and the Pickup overdue info notice; slot 8 every timestamp in time order, gap only, "Started" for the barista only. Cancelled orders drop the flag and notices but keep item states. Not a live region. Ready alert (customer, full, Ready, after ready confirmed): success highlight, fades in over `--duration-slow`, instant under reduced motion; the app adds vibration and the assertive announcement.

**Patterns** (`patterns.md`): `PhonePage` (header, sticky banner strip, content column, sticky bottom bar with safe area, sticky offsets), `TabletPage` + `Clock` (sticky header with `<h1>`, header items, banner strip, board area), `EmptyState`, `CollapsibleGroup` (Later today), `StartScreen` (T0). Composed in screens from the parts above: forms and validation (§2), loading (§4: `LoadingBlock`, button loading), error (§5: `Banner` error/offline with `role` rules), outcomes (§6), Undo (§7: `BaristaActions`), confirmations (§8: `Dialog`), offline/closed/paused/sound off (§9: `Banner` tones), checkout states (§10), timed choice (§11: `OrderStatus` notices, blocked `NavigationRow`s), attention (§12: `OrderCard` `cue`, `changedItemIds`), announcements (§13: `useAnnounce` with the decks' `a11y.*` strings), lists of orders (§14: `groupBoard` + `OrderCard`), blocked controls (§15: `blocked` + `BlockedReason` with one id, replaced in place), tablet message strip (§18: `useToast` for confirmations, `Banner` error for refusals).

Tests: 154 component and pattern tests (variants, states, keyboard and focus, accessible names in the "{label}, {target}" form, axe) and 11 token and Tailwind checks.

---

## 6. App and server shells

- `apps/phone`: Vite + React + Tailwind (via `@tailwindcss/vite`) wired to the design-system stylesheet; `DesignSystemProvider` with the assertive region; `react-router` with one placeholder route rendering `PhonePage` + `EmptyState` (marked `TODO(phase5-step3)`). One test (renders, assertive region present, axe).
- `apps/tablet`: same, `<html data-device="tablet">`, toasts bottom right; renders the real `StartScreen` (T0) then a placeholder `TabletPage`. One test (focus on "Show orders", axe, placeholder board, no assertive region).
- `apps/server`: `src/config.ts` (`loadConfig(env)`: `PORT` 8787, `HOST` 127.0.0.1, `DATABASE_PATH` default `apps/server/data/orders.db` (gitignored), VAPID keys (push off unless all three are set), `DEV_TOOLS`, `CAFE_TIME_ZONE`, `CAFE_OPENS`, `CAFE_CLOSES`); `src/index.ts` placeholder (`TODO(phase5-step2)`); tests for config and the SQLite driver. Scripts read the root `.env` (`--env-file-if-exists=../../.env`); Vite reads it too (`envDir: '../..'`, `VITE_*` only).

No visual comparison with the designs was possible in this step: there are no screens yet (only placeholders). Steps 3 and 4 compare each screen with `docs/ui/` at 390 × 844 (phone) and 1194 × 834 (tablet).

---

## 7. What steps 2 and 3 must do (pointers)

**Step 2 (server):** implement §4 with `ws` on `SYNC_PATH`; store `Order` JSON plus indexed columns (id, business day, number, status) in SQLite; one in-process queue per order (first request wins); cache results by `requestId` and checkouts by `checkoutKey`; order numbers restart per `businessDay`; schedule `tick` at `nextTimerAt` for every open order and `closingSweep` at `closesAt`; call `confirmRefund` right after any refund (stub); seed the menu from a JSON file with the design items (fixtures in `@kirks/orders/test-fixtures` match the designs); payment stub with `fail_next_payment`; dev clock offset added to every `now`; ordering pause after 2 minutes without a barista connection; web push with `web-push` and the VAPID env keys per the push table in §3.2; access tokens of at least 16 random characters per order, never logged.

**Step 3 (apps):** build every state in the flows from the components above, never re-typing contract words (use `phoneCopy` / `tabletCopy` keys and the `OrderCard`/`OrderStatus` keys). Keep a socket client that follows §4 (no queued actions, snapshot on reconnect, `useNow` with the server offset). Phone: basket, first name and order access in `localStorage` (today only, U3 to U5), service worker `public/sw.js` for push, Ready alert + `navigator.vibrate` + assertive announcement on `ready_confirmed`, focus rules from the phone flow §6. Tablet: wake lock, sound unlock on T0, two sounds and the 60-second reminder, "Just in" / "Time to start" cleared on first touch (tablet-local, see gap 6), Later today collapsed on load, nothing moves under a finger (hold positions while touched or in Undo), message strip via toasts and banners. Dev panel only with `?dev`. Run `pnpm test`: the CSS check covers app classes automatically.

---

## 8. Gaps, assumptions and open questions

| # | Gap or assumption | Owner | What the code does now |
| --- | --- | --- | --- |
| 1 | In the pinned Lucide (1.88.0) the canonical name of `triangle-alert` is now `triangle-exclamation-point`; `triangle-alert` survives only as an alias. Every other README icon name is canonical. | Design Systems (README "Icons" table) | Uses the alias `TriangleAlert` (same glyph). No placeholder. |
| 2 | components.md doesn't size the radio dot (option chooser, selected) or set the start screen block width. | Design Systems | Dot = `--space-2`; start screen block = `--layout-content-max-width`. Both existing tokens; easy to change. |
| 3 | "{count} changes to check" (T1b): count of orders with changes, or of changes? Tablet flow §2.1 says "a count of orders with changes". | UX | `ordersWithChanges()` counts orders. |
| 4 | Phone announcement wording is given as examples ("Order 42, Being made.", "Order 42, Cancelled, Cancelled by you."), not keys. | UX | Keys `a11y.status` "Order {n}, {status}." and `a11y.status_with_label` "Order {n}, {status}, {label}." built from those examples (marked as derived in `strings.ts` and its test). |
| 5 | The closing sweep cancels orders that still have changes waiting for "Got it"; §5.4 sends swept orders straight to Finished today with no "Got it". | UX (confirm) | The sweep clears `changesToCheck`. |
| 6 | Should "Just in" / "Time to start" survive a tablet reload? Ground rule 4 stores only "Got it" on the server. | UX | Not stored on the server; the tablet keeps first-touch state for the session. Step 3 should mark every Received order it hasn't seen as "Just in" after a reload unless UX says otherwise. |
| 7 | A Mark ready that crosses with B6/B8 is refused with the general refusal, which reads "It's now Being made." (the status didn't change; an item did). | UX | Uses `refusal.barista` as §5.8 says. |
| 8 | Proposals applied as defaults: OQ 1, 2, 5, 6, 8, 9, 10, 11, 12, 13, 15 (contract still labels them proposals). OQ 3 follows the tablet flow (B6 applied as B8). | Chief of Staff / UX | All values in `OrdersConfig`, one place to change. |
| 9 | Opening hours (A1), currency (A9), time zone (A8) are placeholders: 07:30 to 17:00, GBP, Europe/London. | Chief of Staff (owner) | Env `CAFE_OPENS`, `CAFE_CLOSES`, `CAFE_TIME_ZONE`; currency in `formatMoney`. |
| 10 | `node:sqlite` is experimental in Node 22 (one warning at start). | Build (step 2) | Chosen; keep storage behind one module. |
| 11 | No screens yet, so no comparison with `docs/ui/`. | Build (steps 3, 4) | Shell placeholders marked `TODO(phase5-step3)`. |

No question blocks steps 2 or 3. Not done in this step on purpose: the server, the screens, Playwright browsers and end-to-end tests.
