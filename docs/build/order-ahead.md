# Build notes: order-ahead

**Status:** Phases 5 and 6. Phase 6 (QA Checkpoint 6 fixes, design system 0.6.7 to 0.6.10, the cart before the first snapshot: **§12.6 to §12.10**) follows Phase 5 step 4 (shared fix, end-to-end test: **§12**) on top of the phone and tablet apps. Earlier: Phase 5 step 1 (foundation) and step 2 (sync server, §9) done, brought in line with the step 1 and step 2 gap decisions (design system 0.3.2, flows 2026-12-05b; §10), then with the US conventions and the 0.5.0 to 0.6.3 design-system decisions (**stage A, §11**). Stage B (phone and tablet apps) builds on §11. App agents connect to the server using §4 and §9 only.
**Built from:** **LEVEL Brew rebrand (2026-12-14): design system 0.8.0 in code, see §13** (the rest of this line describes the earlier 0.6.10 build). Design system **0.6.10 in code** (package and `DESIGN_SYSTEM_VERSION`; the docs in `docs/design-system/` are at 0.6.11 or later, and the code can trail them for wording-only changes) ( `tokens.css` unchanged since 0.3.1, its header still reads 0.3.1), order contract **revision 5** with its Phase 4 and Phase 5 clarifications (including §5.6 checkout `invalid`), phone flow rev **2026-12-09a** (the cart before the first snapshot, P3-12 to P3-12b; copy from 07c, 07d and 07e change announcements and focus only), tablet flow rev **2026-12-07e** (§2.15), glossary, UI designs in `docs/ui/order-ahead-phone/` and `docs/ui/order-ahead-tablet/`.
**Stack (fixed by the brief and the user's Phase 5 choices):** TypeScript, React 19, Vite 8, Tailwind CSS 4 (default theme off), pnpm 12 workspaces, Node 22, `ws`, `node:sqlite`, `web-push`, Zod 4, Vitest 5 + Testing Library + axe-core, Playwright (installed, used in step 4), ESLint 9 + Prettier.

Contents: 1 Workspace and commands · 2 Token pipeline and Tailwind mapping · 3 `@levelbrew/orders` API · 4 Sync protocol · 5 `@levelbrew/design-system` API · 6 App and server shells · 7 What steps 2 and 3 must do · 8 Gaps, assumptions and open questions · 9 Order server (step 2) · 10 Gap decisions applied (DS 0.3.2, flows 2026-12-05b): what step 3 wires in · 11 Stage A: US conventions and design system 0.6.3 (what stage B wires in) · 12 Phase 5 step 4 and Phase 6 (end-to-end test, QA fixes, design system 0.6.6 to 0.6.10).

---

## 1. Workspace and commands

```
package.json            root scripts; packageManager pnpm@12.26.0; engines node 22
pnpm-workspace.yaml     packages/*, apps/*; allowBuilds: esbuild
tsconfig.base.json      strict, Bundler resolution, .ts imports allowed, noEmit
eslint.config.js        typescript-eslint, react-hooks, jsx-a11y (DS and apps)
.prettierrc.json        .prettierignore keeps docs/, .claude/, tests/qa/ and generated tokens untouched
.env.example            one root .env for the server and both apps (placeholders only)
packages/orders         @levelbrew/orders
packages/design-system  @levelbrew/design-system (version 0.6.10, the version of the system it implements; the docs may be ahead for wording-only changes)
apps/phone              @levelbrew/phone  (Vite, port 5173)
apps/tablet             @levelbrew/tablet (Vite, port 5174; <html data-device="tablet">)
apps/server             @levelbrew/server (tsx in dev, tsup bundle for build)
```

Packages are consumed as TypeScript source (`exports` point at `src/*.ts`); Vite, Vitest and tsx compile them, and tsup bundles `@levelbrew/orders` into the server build. No package needs a build step before another can use it.

| Command (repo root) | What it does |
| --- | --- |
| `pnpm install` | Installs everything. Step 3 agents must not need to add dependencies. |
| `pnpm dev` | `dev` in every app in parallel (phone 5173, tablet 5174, server). |
| `pnpm dev:lan` | Server and both apps for the local network in one command (`scripts/dev-lan.ts`): finds the LAN IPv4 (`en0` first; `LAN_IP=` overrides), runs the server with `HOST=0.0.0.0` and `ALLOWED_ORIGINS` (the two app origins merged with any already set), apps with `vite --host`, prints the URLs. Refuses without `BARISTA_PASSCODE` or a LAN address; never edits `.env`. `--dry-run` prints the plan. Pure parts tested in `scripts/lan.test.ts` (`pnpm test:scripts`, part of `pnpm test`). |
| `pnpm --filter @levelbrew/phone dev:lan` | One app on the local network (`vite --host`); the manual route: server `HOST=0.0.0.0`, `BARISTA_PASSCODE` and `ALLOWED_ORIGINS` in `.env`. |
| `pnpm test` | All unit tests, one package at a time. Includes the token drift check and the Tailwind token checks. |
| `pnpm typecheck` | `tsc` in every package. |
| `pnpm lint` | `eslint . && prettier --check .` |
| `pnpm build` | `tsc` + `vite build` for the apps; `tsup` for the server; `tsc` for the packages. |
| `pnpm test:e2e:install` / `pnpm test:e2e` | Download Chromium once / run the end-to-end test (§12). Not part of `pnpm test`. |
| `pnpm tokens` / `pnpm tokens:check` | Regenerate / verify `packages/design-system/src/tokens/` from `docs/design-system/tokens.css`. |
| `pnpm --filter @levelbrew/server vapid` | Print a new VAPID key pair as `.env` lines (never commit them). |
| `pnpm --filter @levelbrew/server start` | Run the built server (`node dist/index.js`, after `pnpm build`); `start:src` runs the source with tsx, no watch. |

Installed for later steps: `react-router` (apps), `ws`, `web-push`, `zod` (server), `@playwright/test` (root; browsers are not downloaded yet: step 4 runs `pnpm exec playwright install chromium`), `tsx`, `tsup`. No service-worker tooling: web push needs only the browser's Push API and a plain `apps/phone/public/sw.js` (step 3).

**SQLite driver: `node:sqlite`** (Node's built-in `DatabaseSync`, unflagged since Node 22.13). Why: no native module to compile or download and no install script to allow-list (pnpm 12 blocks build scripts by default), nothing tied to the Node ABI, and a synchronous API like `better-sqlite3`'s, which suits a single small server. Trade-off: it is still marked experimental in Node 22 and prints one `ExperimentalWarning` at start; the API surface we need (`prepare`, `run`, `get`, `all`, `exec`, manual `BEGIN`/`COMMIT`) is stable in practice. Keep storage behind a small repository module so swapping to `better-sqlite3` later is a one-file change. A test in `apps/server` proves the driver works on the pinned Node.

**Troubleshooting: the tablet or phone is blank on a real device over the LAN (`pnpm dev:lan`).** Plain `http://<LAN IP>:5174` is not a secure context, so `crypto.randomUUID`, service workers, notifications and wake lock are missing or limited there. Symptom: a completely blank page (empty `#root`) on an iPad or phone, while `localhost` on the computer works. Cause (found 2026-12-10): the tablet called `crypto.randomUUID()` directly and threw `crypto.randomUUID is not a function` at start. Fix: use `newId()` from `apps/tablet/src/config.ts` (the phone has the same helper in `lib/storage.ts`); never call `crypto.randomUUID` in an app. Easiest: `pnpm dev:lan` (README "Running the apps"). Manual setup for a LAN run: `.env` `HOST=0.0.0.0`, `BARISTA_PASSCODE` and `ALLOWED_ORIGINS=http://<LAN IP>:5173,http://<LAN IP>:5174`, restart the server, then `pnpm --filter @levelbrew/tablet dev:lan` and `pnpm --filter @levelbrew/phone dev:lan`. If the page shows but says offline, the cause is the server (loopback `HOST`, or the origin missing from `ALLOWED_ORIGINS`), not the app. Web push needs https and will not work over plain LAN http. Tablet passcode step: only a lost connection or no reply shows "The tablet is offline" (T0-13); an error from the server or an unexpected exception in the app shows T0-14. The reason is written to the browser console as `[passcode] the check did not reach a verdict (...)` (never the passcode), for example in Web Inspector on an iPad.

---

## 2. Token pipeline and Tailwind mapping

**Source of truth:** `docs/design-system/tokens.css` (Design Systems owns it). `packages/design-system/scripts/generate-tokens.ts` (`pnpm tokens`) writes three files to `packages/design-system/src/tokens/`, never edited by hand:

| File | Contents |
| --- | --- |
| `tokens.css` | The source **byte for byte**, below a 5-line provenance comment. Imported by the apps, so the phone defaults, the `:root[data-device="tablet"]` size overrides and the `prefers-reduced-motion` overrides (all durations 0 ms) apply unchanged. |
| `tokens.ts` | `TOKENS_VERSION` (`'0.3.1'`, the version in the `tokens.css` header; `DESIGN_SYSTEM_VERSION` (now `'0.6.6'`) lives in `src/version.ts`), `tokens` (every role token as `var(--name)`, camelCased: `colorTextMuted`), `roleTokenNames`, raw values per block (`rootValues`, `tabletOverrides`, `reducedMotionOverrides`), `breakpointPhoneMax = 599`, `breakpointTabletMin = 1024`, and `timing` (`toastDuration` 6000, `loadingShowDelay` 300, `bannerAutoClearDuration` 6000, `countdownLowThresholdUndo` 3 s, `countdownWarningThresholdChoice` 1 min). |
| `theme.css` | The Tailwind v4 theme (below). |

**Drift check:** `pnpm tokens:check` exits 1 if any generated file differs from a fresh generation; the same check runs in `pnpm test` (`packages/design-system/src/tailwind.test.ts`), plus a byte comparison of `tokens.css` with the source and a check that the `tokens.css` header version is 0.3.1 and reduced motion is kept. A second test keeps `DESIGN_SYSTEM_VERSION` equal to `package.json` and requires a changelog row for it in the README; the README may be ahead of the code (a later version not yet built), never behind.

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

**Hand-written utilities** (`src/styles/utilities.css`, token values only): `focus-ring`, `focus-ring-inverse`, `focus-ring-within`, `focus-ring-programmatic`, `icon-stroke`, `transition-colors-fast`, `transition-highlight-slow`, `enter-base`, `animate-spinner` (static ring under reduced motion), `underline-token`, `badge-box`, `tag-box`, `tag-box-edged` (the 0.3.1 wrap rule: min-height, computed block padding, never nowrap), `icon-first-line`, `icon-status-first-line`, `icon-body-first-line`, `bottom-sticky-offset`, `pb-safe-area`, `size-radio-dot` (0.3.2: `calc(var(--icon-size) / 2)`), `min-h-viewport` (`100dvh`, the start screen's full-height page; the CSS check allows `100dvh` like `100%`, other viewport units stay refused). `@source not inline(...)` blocks the bare utilities that carry raw values even with the theme off (`border`, `ring`, `outline`, `shadow`, `rounded`, `rounded-full`, `divide-*`).

**No arbitrary or raw values: the CSS check.** `scripts/css-check.ts`, run by `pnpm test`, scans every `.ts`/`.tsx` in `packages/design-system/src`, `apps/phone/src` and `apps/tablet/src` (not tests), compiles the classes found with the token theme, and fails on: any arbitrary value or variant (`p-[13px]`, `bg-[var(--x)]`, `[&>*]:`), any raw length, time, percentage or colour (`border-2`, `duration-200`, `opacity-50`, `#fff`), and bare numbers for `z-index`, `opacity`, `line-height`, `font-weight` (`z-10`, `leading-none`). Allowed: `0`, `100%` (`w-full`), Tailwind's own `sr-only`. A second check fails on utility-looking classes that compile to nothing (typos, or classes from Tailwind's default theme). **Step 3 agents get this check for free: just run `pnpm test`.** Inline `style` is only for data (for example the Undo bar's width) and runtime measurements.

**Runtime values, not tokens:** `--sticky-top-offset`, `--sticky-bottom-offset` (set by `useStickyOffsets`) and `--toast-offset` (set by the toast region) feed `scroll-padding-top/bottom` in `base.css`, plus the focus ring width and offset (patterns.md §1, WCAG 2.4.11).

---

## 3. Package API: `@levelbrew/orders`

`import { ... } from '@levelbrew/orders'`. Pure TypeScript, no I/O; the server is the only caller that changes orders (ground rule 1). Test fixtures (menu from the designs, an order factory, fixed clock): `@levelbrew/orders/test-fixtures`.

### 3.1 Keys and types (`types.ts`)

Contract keys, snake case: `ORDER_STATUSES` (`received`, `being_made`, `ready`, `picked_up`, `cancelled`), `ACTIVE_STATUSES`, `MAKING_STATUSES` (`received`, `being_made`), `CHECKOUT_STATES` (`basket`, `paying`, `checking_payment`, `payment_failed`; phone and server only, never an order), `CANCELLATION_REASONS` (`customer`, `all_items_unavailable`, `not_made_before_closing`, `not_picked_up`), `ITEM_STATES` (`normal`, `unavailable`, `swapped`, `item_refunded`), `PAYMENT_STATES` (`paid`, `partly_refunded`, `refunded`, `refund_in_progress`), `FLAGS` in display order (`swap_or_refund_needed`, `running_late`, `pickup_overdue`), `CHANGE_KINDS` (`cancelled_by_customer`, `item_swapped`, `item_refunded`, `all_items_unavailable`).

`Order` (server record) fields, mapped to contract §3: `id` (order ID), `orderNumber`, `version` (+1 on every change), `customerFirstName`, `items: OrderItem[]`, `pickup` (`{kind:'asap'}` or `{kind:'scheduled', time}`), `readyBy`, `readyByMoved`, `startBy`, `status`, `cancellationReason`, `cancelledFromStatus`, `totalPaid`, `totalRefunded` (includes refunds in progress), `refundInProgress`, `placedAt`, `startedAt`, `readyAt`, `pickedUpAt`, `cancelledAt`, `undo` (`{action, expiresAt}` while the 10 s window is open), `readyConfirmed`, `pickupOverdueNotified`, `startByReached`, `flags` and `timeAdded` (worked out by the server, ground rule 8), `changesToCheck` (tablet "Got it" data, ground rule 4). `OrderItem`: `id`, `menuItemId`, `name`, `options` (`{optionId, groupId, name, price}` in menu order), `quantity`, `unitPricePaid` (net of swap differences already refunded), `state`, `swappedFrom` (`{menuItemId, name}` of the item originally ordered, never chains), `choiceWindowEndsAt`, `refundedBy`. Money is in US cents (type `Cents`, §11.1). Times are ISO UTC strings shown in the cafe's time zone.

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

Rules enforced (each has tests): Start making only from Received (either board group); Undo only within 10 s and only one step back, clearing `startedAt` / `readyAt`; ready confirmed only when the Mark ready window ends with the order still Ready (never after B4, never after B5 inside the window); Mark ready refused while any item is Unavailable, as `{kind:'conflict', status, blocked:'mark_ready'}` (OC-48, §10.3); Add 5 min only while Running late, +5 min, sets the time-added condition until the new time passes; customer cancel only while Received (including Later today and with Swap or refund needed), full refund, open windows close and items keep their states; B6/B8 mark every Normal or Swapped matching item in Received or Being made orders, each with a new 5-minute window (OQ 5, OQ 11); swap keeps quantity, unit price must be the same or lower, difference × quantity refunded, `swappedFrom` never chains; item refund = amount actually paid; the last item refunded (C6 or S1) cancels with All items unavailable; Pickup overdue at the later of Ready + 15 min or pickup + 15 min, one push; start-by = pickup − 10 min; closing sweep: Received/Being made → Not made before closing (full refund), Ready → Not picked up (no refund), with no "Got it".

`Refusal` kinds and the words to show (strings in §3.4):

| `kind` | When | Shown |
| --- | --- | --- |
| `duplicate` | Repeat of something already done (§5.7) | Nothing; show the current state |
| `conflict` (`status`) | The order changed first (§5.8) | Tablet `refusal.barista` "Order {n} changed before your tap went through. It's now {status}." |
| `undo_too_late` (`status`) | Undo after its 10 s window | Tablet `undo.too_late` |
| `cancel_too_late` (`status`) | Cancel once Being made or later (C4) | Phone `cancel.too_late` |
| `order_cancelled` (`reason`) | Swap/refund/cancel after a cancellation | Phone `conflict.system_cancelled` when `reason` ≠ `customer`, then the Canceled view |
| `already_refunded` (`itemName`) | Choice crossed with the window end | Phone `refund.already` |
| `invalid` (`detail`) | Requests the apps never send (dearer swap, wrong ids) | No customer copy |

The protocol adds `failed` (server error: tablet `action.failed` / `menu.failed` with "Try again") and `not_found`.

`DomainEvent` (`events.ts`), sent with every update: `order_created`, `status_changed` (`from`, `to`, `undo`), `ready_confirmed`, `undo_closed`, `time_added`, `acknowledged`, `item_unavailable`, `item_swapped`, `item_refunded` (`by`), `order_cancelled` (`reason`, `sweep`), `refund_confirmed`, `flag_started` / `flag_stopped`, `pickup_overdue_started`, `start_by_reached`, `menu_changed`. **Push per event** (contract §6, OQ 6): `ready_confirmed` (`push.ready`), `item_unavailable` (`push.item_unavailable`, one per item), `item_refunded` by system on an order not cancelled (`push.window_ended`), `order_cancelled` with reason `all_items_unavailable` after S1 (`push.window_ended_last`) or `sweep` (`push.closing_sweep`), `pickup_overdue_started` (`push.pickup_overdue`). Nothing else pushes.

### 3.3 Checkout, ordering hours, board (`checkout.ts`, `board.ts`, `derive.ts`, `menu.ts`)

- `checkCheckout(request, {now, config, menu, paused})`: R1 (closed, with `opensAt`), R2 (paused), R3 (`first` affected item or option, `lineIndexes` of every affected line), R4 (pickup time), then G1 (`problems` for first name and quantities); `invalid` for malformed requests. The order in the code is R1, R2, `invalid` (empty cart, then lines that can't be priced), R3, R4, G1 (so an empty cart while closed or paused says closed or paused; fixed in the Checkpoint 6 batch, QA review 1 issue 15). On success: priced `lines` and `total`. Runs **before** payment.
- `createOrder({id, orderNumber, request, priced, now, activeOrders, config, itemId})`: the Received order (A2 ready-by rule; start-by for scheduled orders; `startByReached` already true if placed after start-by).
- `orderingState(now, config, paused)` → `{open, paused, opensAt, orderingEndsAt, closesAt}`; `pickupSlots(now, config)` (15-minute steps, earliest +15 min, latest 30 min before closing); `isValidPickupTime`; `readyByFor`.
- `boardGroup(order, now)` → `later_today | received | being_made | ready | finished_today`; `groupBoard(orders, now)` sorted per tablet flow §2.3; `compareInGroup`; `ordersWithChanges(orders)`. Canceled orders waiting for "Got it" stay in the group they were in.
- `computeFlags`, `computeTimeAdded`, `refreshDerived`, `isRunningLate`, `pickupOverdueAt`, `soonestWindowEnd`, `hasItemToMake`, `isMaking`.
- Menu (`Menu`, `MenuItem`, `OptionGroup`, `MenuOption`; one option record per shared option): `resolveOptions` (validate choices, unit price), `firstUnavailable`, `itemMatchesTarget`, `isTargetAvailable`, `setTargetAvailability`, `unavailableCount` ("Menu ({count} unavailable)"), `fromPrice` / `hasPriceOptions` ("from {amount}"), `findMenuItem`, `targetName`. `UnavailableTarget` = `{kind:'menu_item', menuItemId}` or `{kind:'option', optionId}`.
- `OrdersConfig` / `defaultConfig` / `makeConfig()`: time zone, opening hours, and every contract duration (undo 10 s, choice window 5 min, Add 5 min, grace 15 min, pause after 2 min offline, prep 10 min + 2 min per order, pickup step 15 min, quantity 1 to 10, first name 20).
- Time and money: `minutesLeft` (rounded up, never 0 while time remains), `secondsLeft`, `formatTime(iso, {timeZone})`, `formatMoney(cents)` (US dollars, "$4.60", §11.1), `paymentState(order)`, `businessDay`, `zonedParts`, `zonedTime`, `atClockTime`, `toIso`, `addMs`.

### 3.4 Wording (`strings.ts`)

`phoneCopy` (phone copy deck §5.1 + §5.2) and `tabletCopy` (tablet copy deck §4.1 to §4.3), keyed **exactly** as the decks key them (`'status.being_made'`, `'blocked.offline'`, `'a11y.arrived'`). Keys ending `.a11y` (and `common.back.*`) are the accessible names the decks give in their notes ("Choose a swap for {item}", "Refund this item, {item}", "Start making, Order {n}", "Undo, Order {n}, {s} seconds left"). `fill(template, values)` fills the decks' own placeholder names (`{ 'first name': 'Sam', n: 42 }`) and throws on a missing value. Helpers: `phoneText(key, values)`, `tabletText(key, values)`, `statusLabel`, `reasonLabel(reason, audience)` ("Canceled by you" / "Canceled by customer"), `customerDescription`, `flagLabel`, `itemStateLabel`, `paymentStateLabel`, `baristaNextAction`, `baristaRefusalLines` (tablet message strip, §10.3). Phone screen-reader announcements (§5.4, rev 2026-12-05a): the nine `a11y.*` keys word for word, `phoneAnnouncements` (every key the phone may announce, with `priority` polite/assertive and `delivery` live_region/focus), `announcementPriority(key, {status})` (`a11y.status` is assertive only for Ready), `statusChangeAnnouncementKey(before, after)` (rule 2) and `ANNOUNCEMENT_RULES` (the four usage rules, word for word). `push.title` "Order {n}" (§10.4). A test checks that every string appears word for word in its flow document.

---

## 4. Sync protocol (`protocol.ts`)

One WebSocket per app tab to `ws://<server>:8787/ws` (`SYNC_PATH`; `VITE_SYNC_URL` in `.env`). JSON messages, validated with Zod on both sides (`parseClientMessage`, `parseServerMessage`; schemas exported). `PROTOCOL_VERSION = 1`.

**Principles (contract §1, §5.5, §5.7):** the server is the only source of truth; clients send requests and render what the server sends back. Clients never change an order locally and never queue order actions while offline (controls are blocked instead). Every reconnect gets a full snapshot, not a replay. Every request carries a `requestId`; the server answers each with exactly one `result` (or `checkout_result`) and should cache answers by `requestId` so a repeated request gets the same answer. First request wins: the server applies requests to one order one at a time, in arrival order.

**Client → server**

| `type` | Who | Fields | Server does |
| --- | --- | --- | --- |
| `hello` | both | `protocol`, `role` (`customer` / `barista`), `clientId`, `orders?` (phone: `[{orderId, token}]` saved today), `deviceToken?` (tablet, added with the passcode; ignored when the server has no passcode) | Replies `snapshot`. A barista connection counts as "tablet online" for the ordering pause (S5/S6). **With a barista passcode** (§9.3a) a `role: "barista"` hello without a valid `deviceToken` gets `auth_required` and the socket is closed (code 4003); it is never a barista and never counts as a tablet. |
| `passcode_status` | any, before `hello` | `requestId` | Replies `passcode_state` (`required`, `lockedForMs`): the only two facts it tells. Used by the tablet's "Getting ready…" (T0-2). |
| `passcode_check` | any, before `hello` | `requestId`, `passcode` (as typed; spaces are ignored; at most 100 characters on the wire) | Replies `passcode_result`. Never logged. |
| `watch_order` | phone | `access` | Adds the order to this connection; sends `order_updated`. |
| `checkout` | phone | `requestId`, `checkoutKey`, `customerFirstName`, `pickup`, `lines` | `checkCheckout`, then the payment stub, then `createOrder`. Idempotent per `checkoutKey`. Replies `checkout_result`. |
| `checkout_status` | phone | `requestId`, `checkoutKey` | Checking payment (§5.6): replies the stored outcome for that key, or `unknown` if the server never received it. |
| `customer_action` | phone | `requestId`, `access`, `action` (`cancel` / `choose_swap` / `refund_item`) | `applyCustomer`; replies `result`. |
| `push_subscribe` / `push_unsubscribe` | phone | `requestId`, `access[]`, `subscription` / `endpoint` | Stores the PushSubscription per order (C7). |
| `barista_action` | tablet | `requestId`, `orderId`, `action`, `expectedStatus` | `applyBarista`; replies `result`. |
| `acknowledge` | tablet | `requestId`, `orderId`, `changeIds` | `acknowledge`; replies `result`. |
| `mark_unavailable` | tablet | `requestId`, `target`, `fromOrder?` | `markUnavailable`; replies `result`; broadcasts `menu_updated` and each changed order. |
| `make_available` | tablet | `requestId`, `target` | `makeAvailable`; same. |
| `dev` | either, `?dev` panel (with a passcode: a signed-in tablet only) | `requestId`, `action`: `fail_next_payment`; `advance_clock {ms}` (1 ms to 24 h); `reset_clock`; `drop_connections {target: self/customers/baristas/all, refuseReconnectMs?}`; `restore_connections` | Only when `DEV_TOOLS=1`; else `error not_allowed` (with `requestId`). Replies `result ok`. Details in §9.7. The apps can still simulate offline on their own by closing the socket. |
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
| `error` | `code` (`bad_message`, `protocol_mismatch`, `not_allowed`, `server_error`), `message`, `requestId?` | Malformed or wrong-version messages, a message before `hello`, a message the role may not send, `dev` with dev tools off, `watch_order` with a wrong token. `requestId` is set when the refused message had one, so the client can settle that request. |
| `pong` | `at`, `serverTime` | Keepalive and clock offset. |
| `passcode_state` | `requestId`, `required`, `lockedForMs` | Answer to `passcode_status`. `lockedForMs` is the lockout time left (0 = none). |
| `passcode_result` | `requestId`, `outcome`: `accepted {token}` / `wrong {triesLeft}` / `locked {lockedForMs}` / `invalid` / `not_required` | Answer to `passcode_check`. `invalid` = not 6 to 8 digits (not a try). `locked` is also the answer to the fifth wrong try, and to any entry during a lockout (it is not looked at). `not_required`: no passcode on this server. |
| `auth_required` | `reason`: `token_rejected` / `passcode_required` | Instead of a snapshot, then the server closes the socket (4003). The tablet stops retrying and shows the passcode step (T0-5). |

**Barista passcode messages (2026-12-10):** all additive; `PROTOCOL_VERSION` stays 1 (an old client never sends them, and the server only changes behavior for a barista `hello` when `BARISTA_PASSCODE` is set). The shared limits (`PASSCODE_MIN_LENGTH`, `PASSCODE_MAX_LENGTH`, `PASSCODE_MAX_TRIES`, `PASSCODE_LOCKOUT_MS`, `normalizePasscode`) are in `protocol.ts`.

**Versioning and ordering:** `seq` increases by one for every server message that changes state, per server process; a client ignores an `order_updated` whose `order.version` is not higher than the one it holds. A new server process restarts `seq` but sends a snapshot first, so clients reset.

**Reconnection:** clients ping every `PING_INTERVAL_MS` (10 s); no `pong` within `PONG_TIMEOUT_MS` (5 s), or a socket close, means offline. Retry with `reconnectDelay(attempt)` (exponential, full jitter, 0.5 s base, 10 s cap). On reconnect: `hello` → `snapshot` → compare with what was on screen to raise offline-time alerts (tablet) and to resolve actions whose result never arrived (phone P6-N4, tablet OC-34). The tablet shows "Reconnecting…" while socket-connected but before the snapshot (T1-6, `blocked.refreshing`). Ordering pause: the server pauses ordering when no barista connection has been open for 2 minutes and resumes when the tablet reconnects and has its snapshot; the tablet's own 2-minute count drives only its paused line (S5).

**Clock:** every message carries `serverTime`. Clients keep `offset = serverTime − Date.now()` and pass it to `useNow(interval, offset)`, so countdowns follow the server clock, including the dev panel's "move the clock forward".

---

## 5. Package API: `@levelbrew/design-system`

`import { ... } from '@levelbrew/design-system'`; CSS: `@import '@levelbrew/design-system/styles.css';` plus `@source './';` in each app's CSS entry (the shells already do this). Test helpers: `@levelbrew/design-system/test-utils` (`renderWithProviders`, `expectNoAxeViolations`, `axeViolations`; axe colour contrast is off in jsdom, contrast comes from the README token pairs).

**Setup:** wrap each app once in `<DesignSystemProvider timeZone={cafeTimeZone} assertive /* phone only */ toastPlacement="end" /* tablet */>`. It provides `useFormat()` (`time(iso)`, `money(cents)`), the live regions (`useAnnounce()(message, 'polite' | 'assertive')`, batched, in their own host outside dialogs' inert background) and the toast region (`useToast().show({message, action?})`). The tablet sets `data-device="tablet"` on `<html>` (done in `apps/tablet/index.html`).

Hooks: `useNow(intervalMs, offsetMs)`, `useLoadingDelay(active)` (`--loading-show-delay`), `useStickyOffsets({top, bottom})` (already used by the page layouts), `useStableId`.

| components.md | Export | Key props and behaviour |
| --- | --- | --- |
| §1 Button | `Button`, `ButtonLink`, `BlockedReason` | `variant` primary/secondary/quiet/destructive; `icon`; `fullWidth`; `blocked` + `describedBy` ("can't be used": `aria-disabled`, focusable, grey, taps ignored); `pending` (another action loading: taps ignored, grey only after the delay, no reason); `loading` + `loadingLabel` ("Paying…") or `busyText` ("Updating…"); `inverse` (toast). `ButtonLink` = as-link option; blocked → no `href`, `role="link"`, `aria-disabled`, `tabIndex 0`. Pass deck accessible names as `aria-label`. |
| §2 Text input | `TextInput` | `label`, `hint`, `error` (also "at length limit"), `blocked` + `blockedReasonId`; pass `autoComplete="given-name"`, `autoCapitalize="words"`, `maxLength={20}` on P5. |
| §3 Option chooser | `RadioGroup`, `CheckboxGroup`, `SelectField` | Radio dot (0.3.2): `size-radio-dot`, centred in the `size-icon-size` ring, `bg-selected-border`. `options: ChoiceOption[]` (`label`, `secondary`, `unavailable` → tag + name "{option}, unavailable", `blockedReason`, `describedById` for P4-7); `legendContent` (P4 `<h1>` in the legend); `error`; `message` (P2-3 info banner); `firstInputRef` / `selectRef` for focus on submit errors. |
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
| Icons (README) | `Icon`, `icons` | Lucide 1.88 via `lucide-react`, canonical names only, as the README writes them (`'bell-ring'`, `'undo-2'`, `'triangle-exclamation-point'`; a test reads the README table); licence notice in `packages/design-system/ICONS-LICENSE.md`. |

**Order status (`OrderStatus`) inputs** (components.md §8, keys in snake case): `status`, `audience`, `variant` (full/compact), `cancellationReason`, `flags`, `pickup`, `readyBy`, `timeAdded`, `unavailableItems` (`[{itemId, name, windowEndsAt}]`), `connection`, `firstName`, `totalRefunded` ({amount} in cancellation descriptions), `timestamps` (from the card), `now`, `readyAlert`, `noticeActions` (`chooseSwapHref`, `onChooseSwap`, `onRefund`, `refundingItemId`, `blockedReasonId`). `OrderCard` fills all of these from an `OrderView`, so screens normally use `OrderCard`; use `OrderStatus` directly only for compact rows (P7: `variant="compact" audience="customer"`). Behaviour: slot 1 badge (fill + icon + label); slot 2 audience reason label; slot 3 customer description (scheduled variant; cancellation descriptions with Total refunded); slot 4 pickup line always; slot 5 only while Received or Being made, time-added line replaces "Ready around" on ASAP and sits under "Pickup at" on scheduled; slot 6 flags in order with the contract's audience wording (label with a full stop when detail follows; barista minutes from the soonest window; barista offline time's-up two lines); slot 7 customer notices (one warning banner per Unavailable item with its time left, 1-minute warning with `timer`, offline note, offline time's-up line, "Choose a swap" / "Refund this item" with names "Choose a swap for {item}" / "Refund this item, {item}"), and the Pickup overdue info notice; slot 8 every timestamp in time order, gap only, "Started" for the barista only. Cancelled orders drop the flag and notices but keep item states. Not a live region. Ready alert (customer, full, Ready, after ready confirmed): success highlight, fades in over `--duration-slow`, instant under reduced motion; the app adds vibration and the assertive announcement.

**Patterns** (`patterns.md`): `PhonePage` (header, sticky banner strip, content column, sticky bottom bar with safe area, sticky offsets), `TabletPage` + `Clock` (sticky header with `<h1>`, header items, banner strip, board area), `EmptyState`, `CollapsibleGroup` (Later today), `StartScreen` (T0; 0.3.2 layout: the tablet 12-column grid with `--layout-grid-gap` and `--space-page-margin`, block in columns 5 to 8, centred vertically in a `min-h-viewport` page, as `docs/ui/order-ahead-tablet/preview.css` `.app-main.start` / `.cols--start`). Composed in screens from the parts above: forms and validation (§2), loading (§4: `LoadingBlock`, button loading), error (§5: `Banner` error/offline with `role` rules), outcomes (§6), Undo (§7: `BaristaActions`), confirmations (§8: `Dialog`), offline/closed/paused/sound off (§9: `Banner` tones), checkout states (§10), timed choice (§11: `OrderStatus` notices, blocked `NavigationRow`s), attention (§12: `OrderCard` `cue`, `changedItemIds`), announcements (§13: `useAnnounce` with the decks' `a11y.*` strings), lists of orders (§14: `groupBoard` + `OrderCard`), blocked controls (§15: `blocked` + `BlockedReason` with one id, replaced in place), tablet message strip (§18: `useToast` for confirmations, `Banner` error for refusals).

Tests (0.3.2): 171 in the package. At step 1: 154 component and pattern tests (variants, states, keyboard and focus, accessible names in the "{label}, {target}" form, axe) and 11 token and Tailwind checks.

---

## 6. App and server shells

- `apps/phone`: Vite + React + Tailwind (via `@tailwindcss/vite`) wired to the design-system stylesheet; `DesignSystemProvider` with the assertive region; `react-router` with one placeholder route rendering `PhonePage` + `EmptyState` (marked `TODO(phase5-step3)`). One test (renders, assertive region present, axe).
- `apps/tablet`: same, `<html data-device="tablet">`, toasts bottom right; renders the real `StartScreen` (T0) then a placeholder `TabletPage`. One test (focus on "Show orders", axe, placeholder board, no assertive region).
- `apps/server`: built in step 2, see §9. Scripts read the root `.env` (`--env-file-if-exists=../../.env`); Vite reads it too (`envDir: '../..'`, `VITE_*` only).

No visual comparison with the designs was possible in this step: there are no screens yet (only placeholders). Steps 3 and 4 compare each screen with `docs/ui/` at 390 × 844 (phone) and 1194 × 834 (tablet).

---

## 7. What steps 2 and 3 must do (pointers)

**Step 2 (server): done, see §9.** The original pointer list: implement §4 with `ws` on `SYNC_PATH`; store `Order` JSON plus indexed columns (id, business day, number, status) in SQLite; one in-process queue per order (first request wins); cache results by `requestId` and checkouts by `checkoutKey`; order numbers restart per `businessDay`; schedule `tick` at `nextTimerAt` for every open order and `closingSweep` at `closesAt`; call `confirmRefund` right after any refund (stub); seed the menu from a JSON file with the design items (fixtures in `@levelbrew/orders/test-fixtures` match the designs); payment stub with `fail_next_payment`; dev clock offset added to every `now`; ordering pause after 2 minutes without a barista connection; web push with `web-push` and the VAPID env keys per the push table in §3.2; access tokens of at least 16 random characters per order, never logged.

**Step 3 (apps):** build every state in the flows from the components above, never re-typing contract words (use `phoneCopy` / `tabletCopy` keys and the `OrderCard`/`OrderStatus` keys). Keep a socket client that follows §4 (no queued actions, snapshot on reconnect, `useNow` with the server offset). Phone: basket, first name and order access in `localStorage` (today only, U3 to U5), service worker `public/sw.js` for push, Ready alert + `navigator.vibrate` + assertive announcement on `ready_confirmed`, focus rules from the phone flow §6. Tablet: wake lock, sound unlock on T0, two sounds and the 60-second reminder, "Just in" / "Time to start" kept through a reload with the cue helper (§10.2), Later today collapsed on load, nothing moves under a finger (hold positions while touched or in Undo), message strip via toasts and banners. Dev panel only with `?dev`. Run `pnpm test`: the CSS check covers app classes automatically.

---

## 8. Gaps, assumptions and open questions

| # | Gap or assumption | Owner | What the code does now |
| --- | --- | --- | --- |
| 1 | In the pinned Lucide (1.88.0) the canonical name of `triangle-alert` is now `triangle-exclamation-point`; `triangle-alert` survives only as an alias. Every other README icon name is canonical. | Design Systems (README "Icons" table) | **Resolved (DS 0.3.2):** canonical `triangle-exclamation-point` / `TriangleExclamationPoint` in `icons.tsx`, the flag map and the warning banner. |
| 2 | components.md doesn't size the radio dot (option chooser, selected) or set the start screen block width. | Design Systems | **Resolved (DS 0.3.2):** dot = `calc(var(--icon-size) / 2)` (`size-radio-dot`), centred, `--color-selected-border`; start screen on the 12-column grid, columns 5 to 8, centred vertically; `max-w-layout-content-max-width` and `pt-7` removed. |
| 3 | "{count} changes to check" (T1b): count of orders with changes, or of changes? Tablet flow §2.1 says "a count of orders with changes". | UX | **Resolved (tablet 2026-12-05a):** counts orders; `changes.one` "1 order to check", `changes.many` "{count} orders to check". `ordersWithChanges()` unchanged. |
| 4 | Phone announcement wording is given as examples ("Order 42, Being made.", "Order 42, Cancelled, Cancelled by you."), not keys. | UX | **Resolved (phone 2026-12-05a, copy deck §5.4):** `a11y.status_with_label` replaced by `a11y.cancelled`, `a11y.unavailable`, `a11y.running_late`, `a11y.time_added`, `a11y.pickup_overdue`, `a11y.payment`, `a11y.back_online`, `a11y.basket_unavailable`; `a11y.status` kept; priorities and the four rules as data (§3.4). |
| 5 | The closing sweep cancels orders that still have changes waiting for "Got it"; §5.4 sends swept orders straight to Finished today with no "Got it". | UX | **Resolved:** confirmed by the contract's Phase 5 clarification (2026-12-05). The sweep clears `changesToCheck`; an order already Cancelled before closing is not swept and stays marked until "Got it". Tested in `machine.test.ts`, the server's S4 test and `persistence.test.ts` (cleared state survives a restart and a tablet reload). The code was already right; no fix needed. |
| 6 | Should "Just in" / "Time to start" survive a tablet reload? Ground rule 4 stores only "Got it" on the server. | UX | **Resolved (tablet 2026-12-05a, §2.5 rule 8, TA9):** kept in the tablet's browser storage for today, restored silently after a reload; no record means no arrival or start-by cues. Helper `cues.ts` (§10.2). The earlier plan to mark every unseen Received order "Just in" is dropped. |
| 7 | A Mark ready that crosses with B6/B8 is refused with the general refusal, which reads "It's now Being made." (the status didn't change; an item did). | UX | **Resolved (tablet 2026-12-05a, §2.15, OC-48):** `refusal.barista` then `blocked.mark_ready` as a second line; the refusal carries `blocked: 'mark_ready'` (§10.3). |
| 8 | Proposals applied as defaults: OQ 1, 2, 5, 6, 8, 9, 10, 11, 12, 13, 15 (contract still labels them proposals). OQ 3 follows the tablet flow (B6 applied as B8). | Chief of Staff / UX | All values in `OrdersConfig`, one place to change. |
| 9 | Opening hours (A1) are a placeholder: 07:30 to 17:00. Currency (A9) is US dollars (§11.1). Time zone (A8) confirmed by the user on 2026-12-07: the cafe is in New York, `America/New_York` (default in `OrdersConfig` and `.env.example`). | Chief of Staff (owner) | Env `CAFE_OPENS`, `CAFE_CLOSES`, `CAFE_TIME_ZONE`; currency is US dollars in `formatMoney` (§11.1). |
| 10 | `node:sqlite` is experimental in Node 22 (one warning at start). | Build (step 2) | Used; all SQL is in `apps/server/src/store.ts`. |
| 11 | No screens yet, so no comparison with `docs/ui/`. | Build (steps 3, 4) | Shell placeholders marked `TODO(phase5-step3)`. |

No question blocks step 3. Step 2's own gaps and assumptions are in §9.11.

---

## 9. Order server (`apps/server`, Phase 5 step 2)

The server is the only place orders live (contract ground rule 1). It speaks the protocol in §4 over one WebSocket per app tab, keeps every order in SQLite, runs every time-driven rule on its own clock, takes stubbed payments and sends web push. Step 3 agents should need only this section and §4.

### 9.1 Run it

Needs **Node 22** (`nvm use`; this machine's default shell Node is 20, which has no `node:sqlite`).

```sh
pnpm install
cp .env.example .env                    # placeholders only, never commit .env
pnpm dev                                # repo root: phone 5173, tablet 5174, server 8787 (tsx watch)
pnpm --filter @levelbrew/server dev         # the server alone
pnpm --filter @levelbrew/server vapid       # print VAPID .env lines (push on)
pnpm build && pnpm --filter @levelbrew/server start   # run the built bundle (node dist/index.js)
pnpm --filter @levelbrew/server test        # the server's tests only
```

Start-up log (one line each, prefixed `[server]`): protocol version; database path, schema version, order count and menu size; `push: on` or `push: off (set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT to turn it on)`; `dev tools: on (DEV_TOOLS=1), server clock …, offset … ms` or `dev tools: off`; cafe hours and whether ordering is open now; `listening on ws://127.0.0.1:8787/ws (health http://127.0.0.1:8787/health)`. With `HOST=0.0.0.0` it also prints `on the local network: ws://<ip>:8787/ws` for each LAN address. While running it logs orders created, actions applied (by event type), menu changes, refused checkouts (code only), tablet connects and disconnects, pause and resume, pushes sent, and dev actions. It never logs access tokens, push endpoints (host only) or keys. Node prints one `ExperimentalWarning` for SQLite at start; that's expected. Ctrl+C (SIGINT) or SIGTERM closes every socket with code 1001, waits up to 2 s for pushes in flight, closes the database and logs `stopped`.

Reset all data: stop the server and delete `apps/server/data/orders.db*` (gitignored). The menu is re-seeded on the next start.

### 9.2 Environment variables (root `.env`; placeholders in `.env.example`)

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `8787` | HTTP and WebSocket port. |
| `HOST` | `127.0.0.1` | This computer only. `0.0.0.0` also serves the local network (phones and tablets on the same Wi-Fi; set the apps' `VITE_SYNC_URL` to `ws://<computer's IP>:8787/ws`). |
| `DATABASE_PATH` | `apps/server/data/orders.db` | SQLite file. A relative path is read from the repo root. `:memory:` for a throwaway run. |
| `CAFE_TIME_ZONE` | `America/New_York` | Cafe time zone, IANA name (A8; confirmed by the user 2026-12-07). |
| `CAFE_OPENS` / `CAFE_CLOSES` | `07:30` / `17:00` | Opening hours (A1, placeholders). Ordering ends 30 min before closing (OQ 15); the closing sweep runs at closing. |
| `BARISTA_PASSCODE` | empty | The cafe's barista passcode, 6 to 8 digits, numbers only (§9.3a). Empty or unset = none, allowed only when `HOST` is `127.0.0.1`, `localhost` or `::1`. Set = the barista role needs a device token, in every mode. Change it and restart to sign every tablet out. Never logged. |
| `DEV_TOOLS` | off | `1` accepts `dev` messages (§9.7) and applies the stored dev clock offset, and lets the apps show their `?dev` panel (§9.7). `.env.example` ships `DEV_TOOLS=0`; turn it on yourself, only for local development, and never with `HOST=0.0.0.0` on a network you don't control. |
| `ALLOWED_ORIGINS` | empty | Browser pages allowed to open the WebSocket, besides `http(s)://localhost:<any port>` and `http(s)://127.0.0.1:<any port>`, which are always allowed. Comma-separated **full origins**, no wildcards, no path or trailing slash, for example `http://192.168.1.20:5173,http://192.168.1.20:5174` when the apps are opened by this computer's address on the LAN. Checked at start-up (§9.2a). |
| `PUSH_ALLOWED_HOST_SUFFIXES` | empty | Extra host-name suffixes a web push endpoint may use, on top of the known push services (§9.8). Comma-separated, for example `push.example.com`. Checked at start-up. Leave empty for the browsers' own push services. |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | empty | Web push. Push is on only when all three are set (§9.8). Never commit real keys. |
| `VITE_SYNC_URL` | `ws://localhost:8787/ws` | Read by the apps, not the server. |

**Start-up checks (§9.2a).** The server refuses to start, with a one-line message naming the variable, for: a `PORT` that isn't a whole number from 1 to 65535; a `CAFE_TIME_ZONE` that `Intl` doesn't know; a `CAFE_OPENS` or `CAFE_CLOSES` that isn't `HH:MM` (24-hour, `00:00` to `23:59`); a `CAFE_CLOSES` at or before `CAFE_OPENS`; an `ALLOWED_ORIGINS` entry that isn't a full `http:` or `https:` origin (a wildcard, a path, a trailing slash or no scheme); a `PUSH_ALLOWED_HOST_SUFFIXES` entry that isn't a lower-case host-name suffix (§9.8); a `BARISTA_PASSCODE` that isn't 6 to 8 digits (`BARISTA_PASSCODE must be 6 to 8 digits, numbers only. The server did not start.`, never repeating the value); and **no passcode when `HOST` isn't loopback** (`BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.`; `apps/server/src/index.ts` prints the message without a stack trace and exits 1). The rule lives in `validateOrdersConfig` (`@levelbrew/orders`, also run by `makeConfig`) and `parseAllowedOrigins` (`apps/server/src/config.ts`) and, for the passcode, `parseBaristaPasscode` and `requirePasscodeForHost` (`apps/server/src/passcode.ts`); tests in `config.test.ts` and `passcode.test.ts`.

Every other contract duration (Undo 10 s, choice window 5 min, grace 15 min, pause after 2 min, prep 10 min + 2 min per order) is in `OrdersConfig` (§3.3), not env.

### 9.3 Connecting from an app (what step 3 builds against)

1. **Open** `VITE_SYNC_URL` (`ws://<host>:8787/ws`). Any other path is refused (HTTP 404). A browser page whose `Origin` is not allowed (§9.3a) is refused with HTTP 403 before the socket opens.
2. **Send `hello`** first: `{type:'hello', protocol:1, role, clientId, orders?}`. `clientId` must be stable per browser (`localStorage`): it scopes the reply cache (step 6) and the dev "drop self" action. The phone sends every `{orderId, token}` it saved today; entries with a wrong token are silently left out. Anything other than `hello` or `ping` before it gets `error bad_message "Send hello first"`.
3. **Receive `snapshot`** and replace all local state with it (orders, menu, ordering, `pushPublicKey`, `devTools`, `serverTime`, and `timeZone`, the cafe's IANA time zone, e.g. `America/New_York`: format every `{time}` in it; optional in protocol 1, always sent by this server; §11.1). Barista: every order of the current business day (cafe time zone) plus any order still open. Customer: only the orders it has access to. This happens on **every** `hello`, so do it on every reconnect, then compare with what was on screen (§4 Reconnection).
4. **Keep the clock offset** from every message's `serverTime` (§4 Clock). After a dev clock move every client gets an `ordering_updated` carrying the new `serverTime`.
5. **Apply `order_updated`** only if `order.version` is higher than the one held. `seq` is one counter per server process shared by all clients, so a phone sees gaps; don't use it for ordering, use `version`. A new server process restarts `seq` and every client gets a fresh snapshot after reconnecting.
6. **Requests** carry a `requestId` (a fresh UUID per user action; reuse it only to retry the same action). The server answers each with exactly one reply. A repeated `requestId` from the same `clientId` gets the stored reply and is never applied twice, also after a server restart (replies are kept 2 days). On the requesting socket the broadcast `order_updated` (if anything changed) arrives **before** the `result`, so when the result arrives local state is already current.
7. **Roles:** a phone may send `watch_order`, `checkout`, `checkout_status`, `customer_action`, `push_subscribe`, `push_unsubscribe`; a tablet `barista_action`, `acknowledge`, `mark_unavailable`, `make_available`. Both may send `ping` and `dev`. The wrong role gets `error not_allowed` with the `requestId`.

| Request | Reply | Also broadcast |
| --- | --- | --- |
| `checkout` | `checkout_result` with `created {access, order}`, `payment_failed`, or `refused {refusal}` (R1, R2, R3, R4, G1 or `invalid`, §3.3). Checked before payment; never charged unless created. `invalid` (contract §5.6 Phase 5 clarification) is checked after R1 and R2 and before R3: an empty cart, or lines that can't be priced against the current menu; it carries `lineIndexes` (every failing line; optional in protocol 1) and `detail` (logs only). The phone runs the same check itself, `cartLineProblems(menu, lines)`, and shows `refusal.invalid` (P3-11, those lines marked Unavailable) or `refusal.invalid_unknown` (P3-11a) via `checkoutInvalidKey(count)`. | `order_updated` (event `order_created`) to tablets. The phone that checked out now watches the order (no separate `order_updated` for the creation: use `outcome.order`). |
| `checkout` again with the **same** `checkoutKey` | The same outcome (for `created`, the same `access` and the order **as it is now**). Never a second charge or order. | Nothing. |
| `checkout_status` | Stored outcome for the key (including `refused invalid`), or `unknown` (the server never received it: back to the cart, "connection dropped" message). A `created` reply also makes this socket watch the order. | Nothing. |
| `customer_action` (`cancel`, `choose_swap`, `refund_item`) | `result ok` with the customer view, or `ok:false` with `refusal` (`CUSTOMER_ACTION_REFUSAL_KINDS`: `duplicate`, `cancel_too_late`, `order_cancelled`, `already_refunded`, `invalid`, `failed`, `not_found`). With the current customer view except `failed` and `not_found`, which come with **no** order. A wrong token or unknown order gets `not_found` (existence is never revealed). Phone copy for the last three (phone flow 2026-12-07c, P6-27 to P6-29): `customerActionRefusalKey(refusal, after?)` gives `action.not_applied` (`invalid`), `action.failed` or `action.not_applied` (`failed`: fetch the order again first with `watch_order`, then pass `{stillOffered}`: whether the same action is still offered), `action.order_not_found` (`not_found`: drop the order from this phone, P7-7). `isCustomerChangeNotApplied(r)` picks those three out. | The order to tablets and to every phone watching it. |
| `barista_action` | `result` with the barista view; refusals `duplicate`, `conflict {status}`, `undo_too_late {status}`, `invalid` (an `expectedStatus` the action never expects), `not_found`. | Same. |
| `acknowledge` | `result`; `duplicate` if those change ids are already acknowledged. | Same (customers get it without the `acknowledged` event). |
| `mark_unavailable` | `result`, with `order` (barista view) only when `fromOrder` was given; refusals `duplicate` (already unavailable, Menu screen), `conflict`/`invalid` (from an order), `invalid` (unknown menu item or option). | Each changed order, then `menu_updated` to everyone. |
| `make_available` | `result`; `duplicate` if already available. | `menu_updated` to everyone. Open orders don't change (B9). |
| `push_subscribe` | `result ok` if at least one access is valid, else `not_found`. Stored per order. | Nothing (C7). |
| `push_unsubscribe` | `result ok` (removes that endpoint for every order). | Nothing. |
| `watch_order` (no `requestId`) | `order_updated` with the customer view and `events: []`, or `error not_allowed` for a wrong token. | Nothing. |
| `dev` | `result ok`, or `error not_allowed` when dev tools are off. | See §9.7. |
| `ping` | `pong {at, serverTime}`. | Nothing. |

**Server errors:** if a handler throws, requests that expect a `result` get `result ok:false refusal {kind:'failed'}` with no order (tablet `action.failed` / `menu.failed` with "Try again"; phone P6-28, see `customer_action` above); `checkout`, `checkout_status` and `dev` get `error server_error` with the `requestId` (phone: treat as Checking payment and ask `checkout_status`). Failed replies are not cached, so the same `requestId` can be retried.

**Events to customers:** phones get the same events as tablets except `acknowledged` and `start_by_reached` (tablet-only). Every event the app reacts to arrives with the order it describes: `ready_confirmed` (in-page Ready alert, vibration, assertive announcement), `item_unavailable`, `item_swapped`, `item_refunded {by}`, `order_cancelled {reason, sweep}`, `status_changed {undo}`, `time_added`, `flag_started/stopped`, `pickup_overdue_started`, `refund_confirmed`, `undo_closed`.

**Refunds:** the stub confirms instantly, so a refund and its confirmation arrive in **one** update: `refundInProgress` is already `false` and the events hold both `item_refunded`/`order_cancelled`/`item_swapped` and `refund_confirmed`. "Refund in progress" is never shown with the stub (contract S7, A7).

**Socket close codes:** `1001` server shutting down; `4000` dropped by the dev panel; `4001` reconnect refused by the dev panel (sent in reply to `hello`, before any snapshot). Treat all three like any other drop: offline, then reconnect with `reconnectDelay`. The server also pings each socket every 30 s and closes one that missed the previous ping.

**Ordering pause (S5, S6):** the server counts barista connections that have had their snapshot. When there are none for 2 minutes (on the server clock, so a dev clock move counts), it pauses ordering and broadcasts `ordering_updated {paused:true}`; checkouts then get R2. When a tablet's `hello` has been answered with its snapshot, ordering resumes and everyone gets `ordering_updated {paused:false}`. That tablet's own snapshot still says `paused:true`; the resume message follows straight after (tablet "Back online. Customers can order again."). The count also starts at server start: with no tablet connected, ordering pauses 2 minutes after the server starts.

**Ordering hours (S9):** `ordering_updated` is broadcast at the opening time, when ordering ends (30 min before closing) and at closing.

### 9.3a Who may connect: origin check and roles (QA code review issue 1)

- **Origin check.** Browsers send an `Origin` header on every WebSocket upgrade and a web page cannot change it. The server accepts the upgrade only when `Origin` is `http(s)://localhost:<any port>`, `http(s)://127.0.0.1:<any port>`, or one of the `ALLOWED_ORIGINS` (§9.2). Anything else, including `null` and a look-alike such as `http://localhost.evil.example`, gets `HTTP 403 Forbidden` and the socket never opens (logged as a warning with the origin). This stops another web page in a visitor's browser (on the same computer or the same Wi-Fi) from talking to the server as that visitor.
- **A request with no `Origin` is allowed.** A non-browser client (the server tests, the e2e harness, the QA stack, `curl`-style tools) sends none. **The origin check only constrains browsers.** A program on a machine that can reach the server can connect and say anything. It is not a login.
- **Roles and the barista passcode (2026-12-10; docs/ux/order-ahead-tablet/passcode.md).** Before this, the client chose its own role in `hello` and the server believed it. With `BARISTA_PASSCODE` set, the barista role needs a **device token**:
  - **Getting one.** The tablet asks `passcode_status` ("is a passcode needed? is the cafe locked out?", the only two facts it reveals), then sends `passcode_check` with the digits. A correct passcode returns a token; the tablet keeps it in `localStorage` (`kirks.tablet.deviceToken`) and sends it as `hello.deviceToken`. Phones never need it. A phone (or any client) that asks for `role: "barista"` without a valid token gets `auth_required` and is closed; barista-only messages from a customer were already refused, and **`dev` messages from a non-barista are refused when a passcode is set** (the phone's `?dev` panel therefore doesn't work with a passcode, and its snapshot says `devTools: false`).
  - **How tokens work (`apps/server/src/passcode.ts`).** No token table. A 32-byte random **secret** is made once and kept in the database (`meta.barista_token_secret`); it is not derived from the passcode, so a captured token or a copy of the database cannot be used to guess a 6-digit passcode offline. The signing key is `HMAC-SHA256(secret, passcode)`; a token is `v1.<random nonce>.<HMAC(key, nonce)>`. A changed passcode gives a different key, so **every token stops verifying at once on restart**; restarting with the same passcode keeps them all. Tokens never expire. The passcode itself is never stored: an entry is compared as `HMAC(secret, entry)` against `HMAC(secret, passcode)` with `timingSafeEqual`, and tokens are checked with `timingSafeEqual` too.
  - **Lockout.** Per cafe, in memory: 5 wrong tries, then 1 minute in which every entry is refused without being looked at (so it is no oracle for the right digits), then 5 tries again. The count of wrong tries (one for the whole cafe) goes back to zero in three cases: a lockout ends, a correct passcode is entered, or **15 minutes pass with no wrong try** (measured from the latest wrong try, using the server's wall clock passed to `PasscodeGate` as `now`, so tests move time; `passcode.test.ts` checks 4 wrong tries then a wrong try 15 minutes later counting as the first, and 1 ms short of 15 minutes still counting as the fifth). A server restart clears the count and any lockout (a restart needs access to the machine anyway). **Recorded as decided (2026-12-10d):** a tablet that never had a token shows T0-4, or T0-5 if its order list had loaded (as built); the phone's `?dev` panel does not work while a passcode is set. One log line per wrong try ("wrong try (n left)") and one when a lockout starts, never any digits or tokens (`passcode.test.ts` checks the log). A refused tablet connection is logged with the client id's first 8 characters.
  - **No passcode, loopback `HOST`.** Behaves as before: `required: false`, no token, the tablet never shows the passcode step. A non-loopback `HOST` without a passcode refuses to start (§9.2a).
  - **Ordering pause (UX open question 5).** The pause counts barista connections that have a snapshot (`OrderService.baristaJoined`). A connection that fails the token check never becomes a barista, so **a tablet without a valid token counts as "no tablet"**: after 2 minutes customers see the paused banner, and signing in again resumes ordering. Test: `passcode.test.ts` ("a revoked tablet does not count…"). So the T0-5 line "If this tablet isn't back within 2 minutes, customers can't order ahead." is true and stays.
  - **Plain HTTP.** On `ws://` the passcode and the token cross the network unencrypted, so use HTTPS (`wss://`) if the network isn't yours alone; the passcode is a barrier against casual misuse, not strong protection on an untrusted network. The origin check above is unchanged. `.env` holds the passcode in plain text: keep it out of source control and shared folders.
  - **The browser's save-password prompt.** The field has `autocomplete="current-password"` (UX decision, WCAG 3.3.8). A browser may offer to save the passcode; that is the browser's choice and was not checked on a real tablet (see `docs/reviews/order-ahead-passcode/05-build.md`).
  - **Before a socket has a role (QA review 2026-12-10, issues 4 and 5).** (a) *Logs:* every client-supplied value that reaches the log (the first 8 characters of a `clientId`, the `Origin` cut to 100 characters) goes through `logSafe` (`apps/server/src/logger.ts`): control characters, line breaks and U+2028/2029 become `?`, so a client can't forge a log line. (b) *Idle close:* a socket with no accepted `hello` is closed with code 4004 after **30 s** (`helloTimeoutMs`). The tablet's passcode questions use a socket each and finish in seconds (8 s timeout), a phone or tablet says `hello` at once, so normal use never meets it. (c) *Rate cap:* a socket not yet in a role may send at most **20 messages per 10 s** (`maxMessages`, `windowMs`; every message counts, valid or not); the 21st closes it with code 1008 and one log line (no client text). A socket that is in a role (after a `hello` that was accepted) is not limited by this. A barista `hello` that fails the token check is closed anyway. (d) *Injectable:* `startServer(config, { preHello: { helloTimeoutMs, maxMessages, windowMs } })`, defaults in `DEFAULT_PRE_HELLO_LIMITS` (`server.ts`); tests in `passcode.test.ts` (log line, idle close, burst, no limit once in a role). Not limited: the number of simultaneous sockets from one address (each still dies after 30 s without a hello); guessing is still capped by the lockout (5 per minute for the cafe).
- Tests: `apps/server/src/protocol.test.ts` ("WebSocket origin check"); `apps/server/src/passcode.test.ts` (start-up rules, lockout, tokens, revoke by restart, the log); `apps/tablet/src/passcode.test.tsx` (every passcode state); `pnpm test:e2e:passcode`.

### 9.4 HTTP endpoints (same port)

| Path | Reply |
| --- | --- |
| `GET /health` | `{ok:true, protocol, serverTime, push, devTools}` |
| `GET /push/public-key` | `{publicKey}` (VAPID public key, or `null` when push is off). The snapshot carries the same value as `pushPublicKey`. |

CORS is open (`*`, GET only); responses are `no-store`. Nothing else is served.

### 9.5 Storage (SQLite, `src/store.ts`)

`PRAGMA journal_mode=WAL`, `foreign_keys=ON`. The schema version is `PRAGMA user_version`; `MIGRATIONS` in `store.ts` is a list, one entry per version, applied in order in a transaction at start (never edit a shipped entry; add a new one). A database newer than the server is refused.

| Table (schema v1) | Columns | Holds |
| --- | --- | --- |
| `orders` | `id` PK, `business_day`, `order_number` (unique per day), `status`, `version`, `body` (the full `Order` JSON), `updated_at` | Every order. The JSON is the truth; the other columns are for indexes and inspection. |
| `order_access` | `order_id` PK → orders, `token` | The guest access token per order (32 random URL-safe characters). Never in the order, never logged. |
| `checkouts` | `checkout_key` PK, `outcome` JSON, `order_id`, `created_at` | One row per checkout attempt: the outcome replayed for repeats and `checkout_status`. |
| `request_results` | `request_key` PK (`clientId:requestId`), `reply` JSON, `created_at` | The reply cache; rows older than 2 days are deleted at start. |
| `menu` | `id`=1, `body` JSON, `updated_at` | The menu with its availability. Seeded once from `apps/server/seed/menu.json`. |
| `push_subscriptions` | (`endpoint`, `order_id`) PK, `subscription` JSON, `created_at` | Web push subscriptions per order. |
| `meta` | `key` PK, `value` | `clock_offset_ms` (dev clock). |

**Memory and disk agree:** the service loads every order, access token and the menu at start. Every change (the order rows, plus access, checkout, menu, push rows and the cached reply) is written in **one** transaction; only after the commit does the in-memory copy change, and only then is anything broadcast. Node runs each message to completion and every handler is synchronous (`node:sqlite` and the payment stub are synchronous), so requests are applied one at a time in arrival order (first request wins, §5.8) with no extra queue.

**Menu seed** (`seed/menu.json`): the ten menu items of `docs/ui/order-ahead-phone/p1-menu.html` in its order and prices, with the options of `p2-item-options.html`. The seven items in `@levelbrew/orders/test-fixtures` are copied exactly (a test keeps them identical). See §9.11 for the three items whose options the designs don't show.

### 9.6 Scheduler rules (server clock) mapped to the contract

One timer (`src/scheduler.ts`) sleeps until the soonest of: every open order's `nextTimerAt` (§3.2), every open order's closing time, the next ordering-hours change and the pause deadline. It wakes at least every 30 s, at once after any request that changed something, and at once after a dev clock move. Every rule reads the server clock (`wall clock + dev offset`), so after a restart or a clock jump everything already due is applied on the first run, before any client gets a snapshot.

| Rule | Contract | How |
| --- | --- | --- |
| Undo window ends; ready confirmed if still Ready | B2, B4, S10, OQ 1 | `tick` at `undo.expiresAt`. Ready confirmed push. |
| Choice window ends with no choice: system refund; last item cancels | S1, §5.1, OQ 5 | `tick` at each `choiceWindowEndsAt`; refund through the stub, then `confirmRefund`. |
| Running late starts (and the time-added line ends) | S2, §5.3, B7 | `tick` just after `readyBy`. |
| Pickup overdue, once | S3, §5.4, OQ 13 | `tick` just after the later of Ready + 15 min or pickup + 15 min. One push. |
| Start-by reached (Later today → Received group) | S8, §2.2, OQ 10 | `tick` at `startBy`. Event to tablets only. |
| Closing sweep | S4, §5.4, OQ 4 | `closingSweep` for every open order once its business day's closing time has passed (also orders left open from an earlier day). No "Got it", clears pending changes, push. |
| Ordering hours end and start | S9, OQ 15 | `ordering_updated` at opening, ordering end and closing. |
| Ordering paused after 2 min without a tablet; resumes on its snapshot | S5, S6, OQ 8 | See §9.3. |
| Refund confirmed | S7 | Not timed: straight after every refund (stub). |
| Requests judged against the order as it is now | §5.8 | Every machine call applies what's due first; a refusal's ticked order is saved and broadcast too. |

### 9.7 Dev tools (`DEV_TOOLS=1` only; the apps' `?dev` panel)

| `action` | Effect |
| --- | --- |
| `fail_next_payment` | The next charge is declined (Payment failed); later charges succeed. |
| `advance_clock {ms}` | Moves the server clock forward (stored in SQLite, so it survives a restart while dev tools stay on). Runs every due rule at once, then broadcasts `ordering_updated` to everyone with the new `serverTime`. Reaches "Time's up" (5 min), Running late (10 min + per order), Pickup overdue (15 min after Ready), start-by, ordering end (16:30) and the closing sweep (17:00). |
| `reset_clock` | Offset back to 0. Moving back can leave times in the future; dev only. |
| `drop_connections {target, refuseReconnectMs?}` | Replies `ok`, then closes the matching sockets with code 4000: `self` (every socket with the sender's `clientId`), `customers`, `baristas` or `all`. With `refuseReconnectMs`, matching `hello`s are answered by a close with 4001 for that long (wall clock); with `all`, new sockets are refused at the HTTP upgrade (503). Use it for offline, "Reconnecting…", the 2-minute pause and the reconnect alerts. |
| `restore_connections` | Ends any refusal at once. |

**The `?dev` panel is gated twice** (QA code review issue 4). Each app renders it only when the URL has `?dev` **and** the server's `snapshot.devTools` is `true`, or the app is a Vite dev build (`import.meta.env.DEV`). A production build opened with `?dev` against a server with dev tools off renders nothing, not even the "off" note (`DevPanelGate` in `apps/phone/src/screens/DevPanel.tsx` and `apps/tablet/src/dev/DevPanel.tsx`). `devTools` was already in the snapshot; no protocol change. Until the first snapshot arrives the panel is hidden.

With `DEV_TOOLS` off every `dev` message gets `error not_allowed` (with `requestId`) and changes nothing, the snapshot says `devTools:false`, and a clock offset stored by an earlier dev session is ignored (logged as a warning).

### 9.8 Web push

- **Keys:** `pnpm --filter @levelbrew/server vapid` prints `VAPID_PUBLIC_KEY=…`, `VAPID_PRIVATE_KEY=…`, `VAPID_SUBJECT=mailto:you@example.invalid`. Paste into the root `.env` (gitignored), set a real contact in `VAPID_SUBJECT` if you like, restart. The log says `push: on`. Without all three keys push is quietly off and everything else works.
- **Endpoint rules (QA code review issues 2 and 13).** The server sends a request to each stored endpoint, so `push_subscribe` is refused (`error bad_message`) unless `subscription.endpoint` passes two checks. (1) Shape (`isPublicPushEndpoint`, in the message schema): `https:`, no credentials, and a host that is a name on the public internet: not an IP address (IPv4 in any form, or IPv6), not `localhost`, not a single-label name, and not ending in `.local`, `.internal` or `.localhost`. (2) **Allow-list** (`isAllowedPushEndpoint(endpoint, extraSuffixes)` in `protocol.ts`, called by `server.ts` for `push_subscribe`, and again by `PushService` before every send, so a stored endpoint that is no longer allowed is skipped and logged): the host must equal, or be a sub-domain of, a known push service in `KNOWN_PUSH_HOST_SUFFIXES` (five entries, verified 2026-12-09, table below) or a suffix added with **`PUSH_ALLOWED_HOST_SUFFIXES`** (comma-separated, for example `push.example.com`; empty by default). The match is on whole labels, so `fcm.googleapis.com.evil.example` and `notfcm.googleapis.com` are refused. A public name that is not trusted by name can no longer be used to make the server call an internal address, and an added suffix never makes an unsafe shape pass. The setting is checked at start-up (`parsePushHostSuffixes`): lower-case host-name suffixes with at least two labels, no wildcard, scheme, port, path or IP address, otherwise the server refuses to start naming the variable. Tests use their own hosts only through the test server's `pushAllowedHostSuffixes` option (`example.com`, `example.invalid`); `loadConfig` never adds them, and a test checks a production-style server refuses them. **Redirects:** `web-push` sends with Node's `https.request`, which never follows redirects, and the library has no redirect option; a 3xx answer is an error (logged, the update is not affected). An order keeps at most **5** subscriptions (`MAX_PUSH_SUBSCRIPTIONS_PER_ORDER` in `store.ts`); a sixth replaces the oldest, and subscribing again with a known endpoint refreshes it. The allow-list checks the name, not the address it resolves to; with the name trusted (the push services above, or a suffix the owner adds) that is the intended trust boundary.
- **Phone side (step 3):** read `pushPublicKey` from the snapshot (or `GET /push/public-key`); if `null`, don't offer notifications. Register `public/sw.js`, call `pushManager.subscribe({userVisibleOnly: true, applicationServerKey: pushPublicKey})`, then send `push_subscribe` with every saved order access and `subscription.toJSON()`. Send it again after each new order (subscriptions are stored per order). `push_unsubscribe {endpoint}` when the customer turns notifications off (C7).
- **What is sent:** only the push-worthy events (§3.2 push table): Ready on ready confirmed (urgency high), one per item marked unavailable, a system refund when the order is not cancelled, the cancellation when S1 refunds the last item (instead of the refund push), each closing-sweep cancellation, and Pickup overdue once. Customer actions never push. Payload (JSON): `{key, title, body, orderId, orderNumber, tag, renotify}`, where `title` is `push.title` "Order 1", `body` is the copy deck text (`push.ready` "Order 1 is ready. Pick it up at the counter."), `tag` is `order-{orderId}` (one notification per order for every kind; `pushTag()` in `push.ts` is the only place it is built) and `renotify` is `true` (§10.4). TTL 1 hour. A subscription the push service reports gone (404/410) is deleted; other failures are logged and never affect the order update.
- **Push host list, verified 2026-12-09.** Browsers treat endpoints as opaque and can change host; the sources are in the comment above `KNOWN_PUSH_HOST_SUFFIXES` (`protocol.ts`). No MDN page (Push API, `PushSubscription.endpoint`) names any host.

  | Entry | Browsers | Evidence | Confirmed? |
  | --- | --- | --- | --- |
  | `fcm.googleapis.com` | Chrome, Opera, Brave, Samsung Internet and other Chromium browsers; Edge when it uses Google's service | Chromium's `push_messaging_constants.cc` (`https://fcm.googleapis.com/fcm/send/`, seen in an old branch on chromium.googlesource.com); Pushpad's browser push services list | Yes for Chrome. Samsung Internet, Opera, Brave and Edge use it per third-party sources only. |
  | `jmt17.google.com` (new) | Chromium Beta, Dev, Canary and unbranded builds (not Stable) | Third-party reports quoting `push_messaging_constants.cc` (a Chrome Beta 158 and Canary subscription was refused by an allow-list without it) | **Not confirmed** against Chromium's current source (not reachable from here). Added because it is a Google host and refusing it silently stops notifications for those channels. Remove it if only Stable matters. |
  | `push.services.mozilla.com` | Firefox | Mozilla autopush docs and Mozilla's VAPID blog post: `https://updates.push.services.mozilla.com/wpush/...` (a sub-domain of the entry) | Yes. Mozilla's stage and dev hosts (`mozaws.net`) are not production and not listed. |
  | `push.apple.com` (was `web.push.apple.com`) | Safari on macOS 13+; iOS and iPadOS 16.4+ Home Screen web apps | Apple's Web Push documentation and the WebKit blog (13878): allow `*.push.apple.com` | Yes for the `push.apple.com` domain. The exact `web.push.apple.com` name is from third-party sources; the wider suffix covers it and any other Apple sub-domain. |
  | `notify.windows.com` | Windows push (WNS); Edge per third-party reports | Microsoft's WNS overview: a channel must be on `notify.windows.com`, the sub-domain changes (one reported Edge endpoint: `wns2-par02p.notify.windows.com`) | Yes for WNS. That Edge uses WNS for web push is third-party only; Edge on Chromium may use `fcm.googleapis.com`. Both are listed. |

  Tests (`protocol.test.ts`): the real endpoint shapes above are allowed; look-alikes (`jmt17.google.com.evil.example`, `evilpush.apple.com`, `evilnotify.windows.com`, `google.com`, `www.google.com`, `notfcm.googleapis.com`, a name inside a path or user-info) are refused. A browser on another host needs `PUSH_ALLOWED_HOST_SUFFIXES`.
- **Testing on a computer:** Chrome or Firefox on `http://localhost:5173` (localhost counts as a secure context). Allow notifications, place an order, then on the tablet Start making, Mark ready and wait 10 s (or `advance_clock` 10 s).
- **Testing on an iPhone:** web push works only for a site **added to the Home Screen** (iOS 16.4 or later) and served over **HTTPS**. A LAN address like `http://192.168.x.x:5173` is not a secure context, so push can't be tested on an iPhone with the plain dev setup: serve the phone app over HTTPS (for example a tunnelling tool or a locally trusted certificate) with the server reachable over `wss://`. Then: open the site in Safari, Share → Add to Home Screen, open it **from the Home Screen icon**, and only then ask for notification permission (the request must come from a tap). Android Chrome needs HTTPS too but no home-screen step. In-app status and the in-page Ready alert work everywhere without push (contract 5.9).

### 9.9 Code layout (`apps/server/src`)

| File | What it does |
| --- | --- |
| `index.ts` | Entry: config from env, start, LAN addresses, SIGINT/SIGTERM shutdown. |
| `config.ts` | `loadConfig(env)` (§9.2). |
| `server.ts` | `startServer(config, deps)`: HTTP endpoints, upgrade on `/ws`, validation, hello/snapshot, roles, reply cache lookup, broadcast, dev tools, heartbeat, `stop()`. |
| `service.ts` | `OrderService`: in-memory state + SQLite commits, checkout, customer/barista/menu/push handlers, `runDue`, `nextWakeAt`, ordering pause. All order rules come from `@levelbrew/orders`. |
| `scheduler.ts` | The one timer. |
| `store.ts` | SQLite schema, migrations, queries. The only file with SQL. |
| `payment.ts` | `PaymentStub` (charge once per key, `failNextPayment`, instant refund). Synchronous on purpose; a real (async) provider needs a per-checkout-key lock. |
| `push.ts` | `pushTag(orderId)`, `pushMessagesFor(order, events)` and `PushService` (web-push). |
| `clock.ts`, `logger.ts`, `menu-seed.ts`, `scripts/vapid.ts` | Server clock with dev offset; log lines; seed loader; key generator. |
| `test/harness.ts` | Test server on a random port with a temp SQLite file, and `TestClient` (validates every server message with Zod, holds state like an app, `agree()` for two-client checks). |

### 9.10 Tests (`pnpm --filter @levelbrew/server test`: 102 tests, about 2.5 s; counts per file refreshed 2026-12-09)

Every test runs a real server on a random port with a temporary SQLite file; every message a client receives is validated against the server-message schema, and `agree()` checks the phone's copy equals the tablet's (customer projection) and the server's record at the same version.

| File | Tests | Covers |
| --- | --- | --- |
| `sync.test.ts` | 39 | Contract §4 and §5 rows with a phone and a tablet (table below). |
| `protocol.test.ts` | 17 | Bad JSON, schema errors, protocol mismatch, hello first, roles, HTTP endpoints and other paths, snapshot contents, tablet sees all and phone sees its own, tokens, customer views without tablet data, `watch_order`, `serverTime` and `seq`, repeated `requestId` per client. |
| `scheduler.test.ts` | 9 | Each timed rule firing on its own with short durations (S10, S1, S2, S3, S4 + S9, S5), and restart catch-up (sweep after closing, ready confirmed and late Undo after restart, dev clock offset kept). |
| `persistence.test.ts` | 8 | Restart keeps orders, menu, "Got it" state, access and numbering; the closing sweep's cleared "Got it" survives a restart while a Cancelled order stays marked; repeated `requestId` and checkout key after restart; memory equals SQLite; other days stored but not in the tablet snapshot; migrations and rollback. |
| `dev-tools.test.ts` | 6 | Off: every dev action refused, stored offset ignored. On: fail next payment once, clock move and reset (applied once per `requestId`), drop and refuse by role, `self`, `all` refused at upgrade. |
| `push.test.ts` | 15 | web-push mocked: off without keys; keys used and published; every push-worthy event with its exact text; title `Order {n}`, tag `order-{orderId}` and `renotify` on every kind; no push for Mark ready itself, B5, customer actions; Pickup overdue once; sweep reasons; per-order subscriptions; 410 removes; failures don't break updates; the endpoint allow-list at subscribe time (look-alikes, known hosts, a production server with no extra suffixes) and again at send time (a stored subscription whose host is no longer allowed is skipped, the allowed one is still sent to). |
| `menu-seed.test.ts`, `config.test.ts` | 3 + 5 | Seed matches the designs and the fixtures; config defaults and the driver. |

**Contract §4 and §5 sync checklist, row by row** (test names in `sync.test.ts` start with the row):

| Rows | Covered by |
| --- | --- |
| B1, C4 | "B1 Start making …" (cancel after it is `cancel_too_late`) |
| B2, §5.2 undo interplay, §5.8 "undo / earlier cancel refused" | "B2 Undo Start making …" |
| B3, S10 | "B3 + S10 …"; push in `push.test.ts` |
| B4 | "B4 Undo Mark ready …" (Running late comes back) |
| B5, §5.8 "Mark ready window / picked up" | "B5 …"; no late push in `push.test.ts` |
| B6 (as B8, OQ 3), Mark ready blocked | "B6 …" |
| B7, §5.3 | "B7 Add 5 min …" (repeat tap, time passes again) |
| B8, R3 after it | "B8 …" (two phones, Ready order untouched) |
| B9 | "B9 …" |
| C1 (ASAP, scheduled, A2 estimate) | "C1 …" |
| C2, §5.6 payment failed | "C2 …" |
| C2a, R3, R4, G1, invalid | "C2a …" |
| C3, S7, "Got it" | "C3 + S7 …" |
| C5 | "C5 …" |
| C6, last item | "C6 …" |
| C7 | "C7 …" |
| S1, §5.1 last item | "S1 …" |
| S2 | "S2 …" |
| S3, §5.4 | "S3 …" |
| S4, §5.4, sweep clears pending "Got it", §5.8 "customer cancelled first: sweep skips" | "S4 …" |
| S5, S6, R2, §5.8 checkout vs pause | "S5 + S6 …" |
| S8 | "S8 …" |
| S9, R1, §5.8 checkout vs hours end, A3 numbering | "S9 …" |
| §5.1 OQ 11 (swapped item unavailable again) | "5.1 a swapped item …" |
| §5.1 / §5.8 choice vs window end | "5.1 conflict …" |
| §5.5 phone offline, windows keep running | "5.5 phone offline …" |
| §5.5 tablet offline, orders and cancellations while offline, "Got it" survives reload | "5.5 tablet offline …" |
| §5.5 action sent just before dropping | "5.5 action sent just before dropping …" |
| §5.6 Checking payment (created, payment failed, refused, unknown) | "5.6 Checking payment …" |
| §5.7 checkout key, declined key | "5.7 Duplicate submit …" |
| §5.7 barista double tap; customer repeat | "5.7 Duplicate barista taps …"; repeat cancel in "C3 + S7" |
| §5.8 cancel vs Start making (customer first) | "5.8 … customer cancels first" |
| §5.8 customer action vs closing sweep | "5.8 … system cancels first (closing sweep)" |
| §5.8 customer action vs S1 last item | "5.8 … after S1 cancelled the order" |
| §5.8 sweep vs Mark picked up | "5.8 … closing sweep first" |
| §5.8 late Undo | "5.8 … Undo after its 10 s window" |
| §5.8 Undo after another change | "5.8 … Undo inside the window after the order moved on" |
| §5.9 push not available | `push.test.ts` "push off" |

**Not server-testable (client-only), with reason:** §5.1 "Time's up" while offline, §5.5 offline first load, "Reconnecting…", "Last updated", "Back online" wording and "Server unreachable for both" are what an app shows when it can't hear the server; the server's part (windows keep running, the snapshot on reconnect) is covered above, and step 4's end-to-end test covers the screens. §5.6 "payment taken before a pause, then created" can't happen as a race here: checks and payment run in one synchronous step, so a checkout is either refused before payment or created.

### 9.11 Step 2 gaps, assumptions and open questions

| # | Gap or assumption | Owner | What the code does now |
| --- | --- | --- | --- |
| S1 | The designs show three menu items only on the menu list with a "from" price, not their options: "Iced caramel oat-milk macchiato with cold foam" (from $4.60), "Hot chocolate" (from $3.20); "Grilled ham and cheese" ($5.50) has no options shown. | UX / Chief of Staff (menu content is the owner's) | **Resolved (phone 2026-12-05b, §2.1):** UX recorded the same sample menu; no change. Seed data only: macchiato = Size + Extras, hot chocolate = Size + Milk, toastie none, prices as designed. Edit `seed/menu.json` (and delete the database) to change. |
| S2 | The copy deck gives push **bodies** but no notification **title**, and no tap target. | UX | **Resolved (phone 2026-12-05b, §4.15):** title `push.title` "Order {n}" in the payload, tag `order-{orderId}` with `renotify: true`; tap rules for `sw.js` in §10.4. |
| S3 | The ordering pause also counts from server start, so ordering pauses 2 minutes after the server starts if no tablet connects. The contract speaks of the tablet "offline for more than 2 minutes". | UX (confirm) | **Resolved (2026-12-05b, phone F15, tablet §2.14 step 6):** confirmed as built; no change. |
| S4 | iPhone push needs HTTPS and a home-screen install; the local dev setup is plain HTTP on the LAN. | Chief of Staff (accepted limited reach, OQ 7) | Documented in §9.8; no HTTPS tooling added (it would be a new dependency). |
| S5 | Every order is loaded into memory at start (fine for one cafe; grows by days). | Build (later) | Add pruning or load-by-day when hosting is chosen. |
| S6 | The payment stub is synchronous; a real provider will be async. | Build (when a provider is chosen) | Documented in `payment.ts`: add a per-checkout-key lock around charge and create. |
| S7 | The tsup bundle stripped the `node:` prefix, so `node dist/index.js` (step 1 config) failed to import `sqlite`. | Build | Fixed: `removeNodeProtocol: false` in `tsup.config.ts`. |

### 9.12 Changes to the protocol and to `@levelbrew/orders` in step 2

Both additive; `PROTOCOL_VERSION` stays 1; all 447 `@levelbrew/orders` tests pass (one new).

- `devSchema` gains `drop_connections {target, refuseReconnectMs?}` and `restore_connections` (§9.7). Step 1's note that dropping the connection is client-side only no longer holds: the server can do it too.
- `errorSchema` gains optional `requestId`.
- Clarified (no schema change): `checkout` and `checkout_status` are idempotent by `checkoutKey` and always answer with the current order, rather than replaying a cached reply by `requestId`; `mark_unavailable`'s `result` has `order` only with `fromOrder`; customers don't get the `acknowledged` and `start_by_reached` events; `watch_order` with a wrong token gets `error not_allowed`; close codes 4000, 4001 and 1001.

---

## 10. Gap decisions applied (DS 0.3.2, flows 2026-12-05b): what step 3 wires in

Design Systems settled gaps 1 and 2 in **0.3.2** (README changelog, components.md §3, §8, §9, patterns.md §17); UX settled gaps 3 to 7 in flows **2026-12-05a** and step 2's S1 to S3 in **2026-12-05b** (tablet §10, phone §11 change logs; contract "Phase 5 clarification (2026-12-05)"). All are now in code with tests; §8 and §9.11 mark each one resolved. Note: the design-system README has since moved to **0.4.0** (new patterns.md §19, phone app icon, manifest and notification icons). Nothing in 0.4.0 changes the shared packages, so `@levelbrew/design-system` stays 0.3.2; 0.4.0 is phone-app work for step 3.

### 10.1 Design system 0.3.2 in code

| Decision | Code | Test |
| --- | --- | --- |
| Canonical Lucide `triangle-exclamation-point` | `src/icons.tsx`, `Tags.tsx` (`flagIcon.swap_or_refund_needed`), `Banner.tsx` (warning) | `Icons.test.tsx` (canonical, no alias; every README "Icons" name is in the map), `Tags.test.tsx`, `Banner.test.tsx` |
| Radio dot `calc(var(--icon-size) / 2)`, centred, `--color-selected-border` | `OptionChooser.tsx` (`size-radio-dot`), `styles/utilities.css` | `OptionChooser.test.tsx`; `tailwind.test.ts` (compiled CSS, token-only check passes) |
| Start screen on the tablet 12-column grid, columns 5 to 8, centred vertically | `patterns/StartScreen.tsx` (`grid min-h-viewport content-center px-page-margin pt-5 pb-6` > `grid-cols-layout-tablet-columns gap-x-layout-grid-gap` > `col-start-5 col-span-4`), as `preview.css:111, 114, 122-126` | `Patterns.test.tsx` (classes, no `max-w-layout-content-max-width` / `pt-7`, axe) |

### 10.2 Tablet cues through a reload (`@levelbrew/orders` `cues.ts`)

Tablet §2.5 rule 8, §2.2 entry 1, TA9. Pure functions; storage behind an interface. The server stores nothing for these cues ("Check this order" still comes from the server's `changesToCheck`).

```ts
interface CueStorage { load(): string | null; save(value: string): void }
webCueStorage(window.localStorage, key = CUE_STORAGE_KEY /* 'kirks.tablet.cues.v1' */): CueStorage
loadCueRecord(storage, businessDay): CueRecord | null   // null = no record (none, unreadable, other day)
saveCueRecord(storage, record): void
syncCues(record | null, orders: {id, status, startByReached}[], businessDay)
  -> { record, alerts: {orderId, cue: 'arrival' | 'start_by'}[], changed }
touchOrder(record, orderId): CueRecord                   // first touch clears both cues on that order
cuesFor(record, orderId): ('arrival' | 'start_by')[]     // what OrderCard's `cue` shows
emptyCueRecord(businessDay)
```

How the tablet wires it (step 3):

1. On start: `record = loadCueRecord(storage, businessDay(serverNow, timeZone))`.
2. On **every** snapshot (first load, reload, reconnect) call `syncCues(record, snapshot.orders, day)`; on every `order_updated` call it with that order. Save when `changed`. For each entry in `alerts`, play the arrival or start-by sound and announce it as for a live arrival or S8. Never play anything for cues that `syncCues` restores: it returns no alert for them.
3. Rules the helper applies: an order the record already holds keeps its cues as recorded (no sound); an open order the record has never seen (arrived during the reload, or offline) gets the normal arrival alert and "Just in"; a recorded order that reached start-by in the meantime and is still Received gets the start-by alert and "Time to start"; **with no record**, every open order is recorded with **no** arrival or start-by cue and no sound, and later arrivals alert as normal. It never marks every unseen Received order "Just in".
4. On first touch of an order (open it, or tap any of its actions): `record = touchOrder(record, id)`, then save.
5. A record from another business day is ignored and replaced.

Tests: `packages/orders/src/cues.test.ts` (15).

### 10.3 Mark ready refused by an item becoming Unavailable (OC-48)

- **Server:** when Mark ready reaches an order with an Unavailable item (it crossed with B6/B8), the reply is `{type:'result', ok:false, refusal:{kind:'conflict', status, blocked:'mark_ready'}, order}`. `blocked` is optional in `refusalSchema` and only ever `'mark_ready'`; a plain conflict has no `blocked`. Additive, `PROTOCOL_VERSION` stays 1.
- **Tablet message strip rule (tablet §2.15):** show `baristaRefusalLines(refusal, order)` from `@levelbrew/orders`: `refusal.barista` "Order {n} changed before your tap went through. It's now {status}." then, when `blocked === 'mark_ready'`, `blocked.mark_ready` "Can't mark ready until {first name} chooses a swap or refund." as a **second line** of the same message. It clears on the barista's **next action**, never on a timer. `baristaRefusalLines` also gives `undo.too_late` and `action.failed`, and `null` for a duplicate (nothing shown).
- Tests: `machine.test.ts`, `protocol.test.ts`, `strings.test.ts`, and the server's B6 test in `sync.test.ts` (over the wire, then rendered).

### 10.4 Push title and tag (phone §4.15)

- Payload: `{key, title, body, orderId, orderNumber, tag, renotify: true}`. `title` = `push.title` "Order {n}" (new phone key, in `phoneCopy`), the same for every kind; `body` = the locked `push.*` text; `tag` = `pushTag(orderId)` = `order-{orderId}`, defined once in `apps/server/src/push.ts`.
- `sw.js` (step 3) uses the payload as sent and never builds its own tag or title: `showNotification(title, {body, tag, renotify, data: {orderId}})`. On tap: close the notification; focus a window already on that order's page, otherwise open a new window on it. When an order page becomes visible, close that order's notifications (`getNotifications({tag})`). No announcement and no in-page Ready alert on arrival from a tap. Icons per design system 0.4.0 patterns.md §19.
- Tests: `push.test.ts` (full payload for Ready; one tag, one title and `renotify` across four kinds on one order).

### 10.5 Closing sweep and "Got it"

Already correct in step 2; now covered explicitly. `closingSweep` sets `changesToCheck: []` on the orders it cancels, and the server stores the order, so a reload or restart doesn't bring the change back. Orders already Cancelled are skipped, so one still waiting for "Got it" stays marked until the barista taps it. Tests: `machine.test.ts` ("closing sweep and Got it"), `sync.test.ts` S4, `persistence.test.ts` (sweep, restart, reload, then "Got it").

### 10.6 Test counts after this change

`@levelbrew/orders` 486, `@levelbrew/server` 86, `@levelbrew/design-system` 171, phone shell 1, tablet shell 1: 745 in total, all passing. (Stage A counts: §11.6.)

### 10.7 Open items

- Resolved 2026-12-07: the user confirmed the cafe is in New York. `CAFE_TIME_ZONE` is `America/New_York` in `.env.example` and as the `OrdersConfig` default (replacing the `Europe/London` placeholder and the invalid local edit `United States/New_York`).
- Design system 0.4.0 (phone app icon, manifest, notification icons) is not in `@levelbrew/design-system`; it is step 3 phone-app work.

---

## 11. Stage A: US conventions and design system 0.6.3 (2026-12-07)

Shared code only (`packages/orders`, `packages/design-system`, `apps/server`). `apps/phone` and `apps/tablet` are not touched: stage B wires the APIs below in and removes the apps' local patches. Sources: contract rev 5 (changelog: 18 locked strings old to new; §3 `{time}` and `{amount}`; §5.6 checkout `invalid`), phone flow 2026-12-07e, tablet flow 2026-12-07e §2.15, glossary, DS 0.6.3 (README changelog 0.5.0 to 0.6.3, reuse-ladder tables, components.md §6 to §9, patterns.md §1, §16, §18).

### 11.1 `@levelbrew/orders` and the server

| Item | What changed | API for stage B |
| --- | --- | --- |
| Copy | Every string matches the decks word for word ("Canceled", "Canceling…", "cart", "Back to cart", "Your cart is saved", "anymore", "to continue", …). Keys unchanged (`basket.*`, `status.cancelled`, `checkout.back_to_basket`; data keys `cancelled`, `cancelledAt`, internal `Basket`). Five new phone keys: `refusal.invalid`, `refusal.invalid_unknown`, `action.not_applied`, `action.failed`, `action.order_not_found`. `strings.test.ts` reads the current flow files and checks every row. Phone announcements follow 07e: `swap.success` (P6-14) and `refund.item_success` (P6-16) are urgent with delivery `focus`. | `phoneCopy`, `tabletCopy` as before; `checkoutInvalidKey(failingLineCount)`, `customerActionRefusalKey(refusal, {stillOffered})`; `phoneAnnouncements`, `announcementDelivery()` |
| Money | `formatMoney` defaults to `en-US` / `USD`: "$4.60", "$1,020.00", never "US$". New `formatPriceDelta` gives "+$0.50". Type `Cents` (minor units); The old `Pence` alias is removed (phase 5 follow-up). | `formatMoney(cents)`, `formatPriceDelta(cents)`, `CAFE_LOCALE`, `CAFE_CURRENCY`, type `Cents` |
| Time | `formatTime` is always 12-hour `en-US` in the cafe's time zone: "7:30 AM", no leading zero, with U+202F (`TIME_SPACE`) before AM/PM on every engine (some give a plain space). The old `locale` and `hour12` options are removed (phase 5 follow-up). Internal parsing (`zonedParts`) stays 24-hour and never reaches the screen. | `formatTime(iso, {timeZone})`, `TIME_SPACE` |
| Push | Bodies use the new text ("Order 1 was canceled: …", "$7.60"); server push tests updated. | none |
| Menu seed | `semi` "2% milk", `soya` "Soy milk", `toastie` "Grilled ham and cheese"; ids unchanged. | none |
| Checkout `invalid` | Refused before payment (after R1, R2; before R3), never charged; `lineIndexes` lists every failing line; `checkout_status` returns the same outcome. | `cartLineProblems(menu, lines)`, `cartLineProblem(menu, line)`, `CheckoutWireRefusal` |
| Customer-action refusals | Typed for the phone (§9.3 table). | `CUSTOMER_ACTION_REFUSAL_KINDS`, `CustomerActionRefusal`, `isCustomerActionRefusal`, `CUSTOMER_CHANGE_NOT_APPLIED_KINDS`, `CustomerChangeNotApplied`, `isCustomerChangeNotApplied` |
| Tablet inline messages | `inline-messages.ts` (tablet flow §2.15, DS patterns.md §18): one message per order; cleared by the next successful (or quietly duplicate) action on that order, replaced by a refused or failed one, kept while it runs; cleared by an order change only when the message is no longer true (status differs from the one it names, or for OC-48 "Mark ready" no longer blocked); never a timer; app keeps it in memory only, so a reload clears it. `shouldClearInlineMessage(message, nextOrder)` compares against the status stored in the message, so it needs no previous order. | `nextInlineMessages(state, event)`, `shouldClearInlineMessage`, `inlineMessageFromRefusal`, `inlineMessageLines`, `isMarkReadyBlocked` |
| Tablet focus | Focus rule 2 (07d): `mainAction(actions)` picks usable primary, then "Got it", then blocked primary, then the first other action; `null` means the "Order {n}" link (T1) or T2 `<h1>`. Focus rule 5 (07e): `focusAfterCardLeaves({removedIndex, groupAfter, groupRendered})` gives the next card in the group, else the previous, else the group heading, else the list heading. | `mainAction`, `focusAfterCardLeaves`, `FocusableAction`, `CardLeftFocusTarget` |
| Time zone | The snapshot has an optional `timeZone` (IANA, validated with `Intl`); the server always sends `config.orders.timeZone` (`CAFE_TIME_ZONE`, default `America/New_York`). Protocol stays 1. Answers tablet Q1. | `SnapshotMessage['timeZone']`, `isTimeZone` |

### 11.2 `@levelbrew/design-system` 0.6.3

`DESIGN_SYSTEM_VERSION` and the package version are `0.6.3`; `tokens.css` is unchanged (header 0.3.1), so `pnpm tokens:check` stays in sync.

| DS rule | In code | API for stage B |
| --- | --- | --- |
| Zero offsets (README rule 1, 0.6.0) | Generated `@utility` classes in `theme.css` (`token-pipeline.ts` `zeroUtilities`): `top-0`, `right-0`, `bottom-0`, `left-0`, `start-0`, `end-0`, `inset-0`, `inset-x-0`, `inset-y-0`, and `m-0`/`mx-0`/…, `p-0`/`px-0`/…, `gap-0`, `gap-x-0`, `gap-y-0`. The token-only check accepts them; other raw offsets still fail. | Stage B removes the apps' own `@utility top-0` etc. in `apps/*/src/index.css` and the tablet `SubPage.tsx` |
| `NavigationRow` at large text (§6) | Wrapping flex row, `gap-3`, `py-3`; leading content `row-leading` (`flex: 1 1 calc(var(--type-body-size)*8)`, `min-inline-size: min(100%, …)`); trailing group (price or text plus chevron) `flex-none ms-auto`. | unchanged props; `data-part="row-leading"` / `"row-trailing"` |
| List inside a card (§6) | `<List inCard>`: rows `px-0`, `bg-transparent`, hover fill and block padding kept, the standard ring outside (`--focus-ring-offset`). | `List` prop `inCard` |
| `ItemRow` actions placement (§6) | `actionsPlacement: 'below' \| 'trailing'`; trailing = item text (grows), price, actions (`ms-auto`, wrap under at the end when narrow). | `ItemRow` prop `actionsPlacement` |
| `TabletPage` (patterns.md §1) | Sticky surface bar (`top-0`, `z-banner`, `bg-surface`, bottom `border-b-base border-border-subtle`); header row `flex-wrap items-center gap-target-gap py-3 px-page-margin`: leading slot, `<h1>`, clock, `flex-1` spacer, trailing items; banners on the bar (`gap-3 px-page-margin pb-3`). `Clock` is now a `<p>` with the time in `TimeText`. | `TabletPage` props `leading`, `heading`, `headingId`, `headingRef`, `headingFocusable` (`tabindex="-1"` and ring), `clock`, `headerItems`, `banners`. T1 passes the clock as `clock`, not in `headerItems` |
| `OrderCard` detail (§7, T2) | `header="detail"`: no heading inside; `aria-labelledby={headingId}` (the page `<h1>`; `aria-label` fallback). Two columns as a wrapping flex row: `detail-col-main` (status, start-by, items with `trailing` actions) and `detail-col-side` (money, `refusal`, `actions`), `gap-6` between, `gap-5` within; one column when two card minimums plus the gap don't fit. | Put the `<h1>` "Order {n}, {first name}" in `TabletPage` and pass its id as `headingId`; pass `<BaristaActions layout="detail">` |
| `OrderCard` phone header (§7, M-1) | `flex-col gap-1`; "for {first name}" a `<p>` at `text-title font-regular leading-heading`. | unchanged props |
| `OrderCard` summary (§7, M3) | One link, `gap-3`, `hover:bg-surface-sunken`; "Order {n}" `text-display font-bold font-numeric`; name `text-title font-semibold`; compact status; finishing time; `chevron-right` in `text-action-primary` at the end (`aria-hidden`). | unchanged props |
| `BaristaActions` (§7, M5) | One wrapping row `justify-end gap-target-gap`: Undo (`me-auto`), the blocked reason (`blocked-reason-beside`: `flex: 1 1 0`, `min-width: calc(var(--type-body-size)*6)`), "Got it", "Add 5 min", primary. `layout="detail"`: a lone button is full width (as the T2 previews draw; not when a reason sits beside it). | `BaristaActions` prop `layout` |
| Dialog blocked reason (§7) | Inline layout: the reason takes its own line (`basis-full text-end`) above the buttons. | none |
| `CollapsibleGroup` (patterns.md §16, M4) | `<h2>`, then the summary `<p>` and the cue tag in one wrapping row (`gap-y-2 gap-x-target-gap`). | new prop `toggleRef` (focus rule 5 step 3); build `summary` with `fillTime` |
| Times on one line (§8) | `TimeText` wraps only the time value in `whitespace-nowrap`; `fillTime(template, values)` fills a sentence and wraps just `{time}`. Used for pickup, ready-by, timestamps (slot 8), start-by, the summary time and the clock. Badges, tags and flags never get it. | `TimeText`, `fillTime`. Tests: a line holding a time is now split across elements, so `getByText('Pickup at …')` fails; use `toHaveTextContent` on the line (it normalizes U+202F to a space; compare raw `textContent` with `\u202F`) |
| `Banner` (§9, 0.6.2) | `announce: 'focus' \| 'alert' \| 'status' \| 'off'`. Focus: `tabindex="-1"`, ring, no role, no `aria-live`, no name. Alert / status: the role, never focusable. Off: no role. Default: alert for error and warning, status for the rest. The deprecated `live` and `focusable` props are removed (phase 5 follow-up); use `announce`. | `Banner` prop `announce`; `bannerAnnounceMode()` |
| Test utils | `renderWithProviders` uses the app defaults: `en-US`, 12-hour, USD (only `timeZone: 'UTC'` is set). `DesignSystemProvider` no longer takes `locale` or `hour12` (removed in the phase 5 follow-up). | `renderWithProviders` |

### 11.3 Gaps resolved by this stage

Phone notes (`docs/build/order-ahead-phone.md` §8): **design-gap #1** (zero utilities), **design-gap #2** (navigation row at 200% text), **M-1** (P6 first name under the heading), **M-2** (P7 rows flush in the card), **G-3** (copy for `invalid` / `failed` / `not_found` and checkout `invalid`: keys and helpers above), **M-3** (times now always `en-US` 12-hour). Tablet notes (`docs/build/order-ahead-tablet.md` §8): **DS-1** (`TabletPage` leading slot), **DS-2** (zero utilities), **M1** (header bar), **M2** (T2 two columns), **M3** (T4 summary look), **M4** ("Next start by" beside the heading), **M5** (blocked reason beside the buttons), **M6** and gap **3** (12-hour times without a leading zero, USD), gap **4** ("Canceled" strings), **Q1** (time zone in the snapshot), **Q2** (shared packages updated). Each is resolved in the shared code; the app side lands in stage B.

### 11.4 Open items

- **DS-T2-cue (resolved, 0.6.6):** the cue tag is first in the main column on T2, above the order status. The `TODO(design-gap DS-T2-cue)` marker is removed from `OrderCard.tsx`.
- **T2 lone button full width:** components.md §7 says "the primary action is full width of the column"; the previews draw it full width only when it is alone (a blocked primary with its reason is not). Code follows the previews. Design Systems to confirm the wording.
- **`Pence` alias and deprecated options** (`formatTime` `locale`/`hour12`, provider `locale`/`hour12`, `Banner` `live`/`focusable`): removed in the phase 5 follow-up, after a repo search showed nothing used them. `formatMoney`'s own `locale` option stays (it was not part of the approval).
- The S5 + S6 server sync test (2-minute pause) timed out once under a parallel run (`timed out waiting for a message (customer)`) and passed on three reruns and in the final run: a timing flake in the test harness, not a product change. Watch it.

### 11.5 What stage B must change (tests that now fail)

Run against this stage, without app changes: phone 24 of 135 tests fail (menu, basket, pay, order and swap screens), tablet 18 of 84 (actions, alerts, App, screens, states). Causes: "Cancelled" / "basket" / "£" expectations, 24-hour times ("10:20" vs "10:20 AM"), lines split by `TimeText` (`getByText` on a whole line), T2 now labeled by the page `<h1>` (no heading in the card), the tablet `MessageBanner` OC-31 now has no `role="alert"` when focused, and the new header and group layout. Both apps still typecheck.

### 11.6 Test counts (stage A)

`@levelbrew/orders` 555 (9 files), `@levelbrew/server` 90 (8 files), `@levelbrew/design-system` 193 (14 files): 838, all passing. `pnpm tokens:check` in sync. Typecheck and build pass for the three packages; ESLint and Prettier clean on them.

---

## 12. Phase 5 step 4: shared fix, version 0.6.6, end-to-end test (2026-12-07)

### 12.1 Shared bug: Mark unavailable from a Canceled or Picked up order

Symptom: `mark_unavailable` with `fromOrder` on an order that was already Canceled or Picked up got `refusal: invalid` ("unknown order") instead of `conflict {status}` (§4; tablet T3-6).

Cause: not the state machine. `markUnavailable` in `@levelbrew/orders` already answers `conflict {status}` for any order it is given that is not Received or Being made (a test now pins this for `cancelled` and `picked_up`, `machine.test.ts`). The server (`apps/server/src/service.ts` `markUnavailable`) passed it only the open orders (`ACTIVE`), so a closed order was "unknown" to it. Fix: the server also passes the order named in `fromOrder`, whatever its status. Menu-screen use (no `fromOrder`) is unchanged. New test in `apps/server/src/sync.test.ts` (B6 from a Canceled and from a Picked up order: `conflict` with the real status, menu untouched); it fails without the fix.

Left in place on purpose: the tablet's workaround in `apps/tablet/src/actions/actions.ts` (reads `invalid` plus a canceled or picked-up order as a conflict, test in `screens.test.tsx`). It is now never reached with the real server and can be removed later (tablet notes New-1, Q6). No tablet test broke.

### 12.2 Version 0.6.6

`@levelbrew/design-system` `package.json` and `DESIGN_SYSTEM_VERSION` are `0.6.6`, matching `docs/design-system/README.md`; the version test in `tailwind.test.ts` says 0.6.6 (it still requires the README to carry a changelog row for it). `tokens.css` is unchanged (header 0.3.1). `.vitest/` is in `.gitignore`.

One more fix found by `pnpm test`, already failing at the tablet commit: the CSS check (`tailwind.test.ts`, "no class used anywhere ... breaks the rule") reported `.container` (`max-width: 1024px`) because the word "container" appears in app code (a variable name in `apps/tablet/src/app/focus.ts` and the test harnesses). Tailwind's scanner took it as the `container` utility. `container` is now in the `@source not inline(...)` list in `packages/design-system/src/styles/utilities.css`, with the other bare utilities that are never generated.

### 12.3 End-to-end test (`e2e/`)

A real phone and a real tablet in two browser contexts, open together, through the real server. After each action it checks that the two apps agree with each other and with the contract wording.

**Run it**

```sh
nvm use                       # Node 22
pnpm install
pnpm test:e2e:install         # once: downloads Chromium (pnpm exec playwright install chromium)
pnpm test:e2e                 # about 35 s in total, including building both apps
pnpm test:e2e -g "C4"         # one test by name
E2E_DUMP=1 pnpm test:e2e      # debug aid: print each app's visible text where a test calls dump()
pnpm exec tsc -p e2e          # type-check the e2e code
```

**What the harness does**

| Piece | File | What |
| --- | --- | --- |
| Config | `e2e/playwright.config.ts` | One worker (every test restarts the server on the one port the apps were built for), no retries, headless Chromium, browser time zone `Europe/London` on purpose (times must follow the snapshot's `America/New_York`). |
| Global setup | `e2e/global-setup.ts` | Picks three free ports (server, phone, tablet) by binding port 0. Builds both apps with `vite build` into a temporary folder (the apps' own `dist/` is untouched), with `VITE_SYNC_URL` and `CAFE_TIME_ZONE` set in the process environment (this wins over the user's root `.env`, which is never read or edited). Serves them with `vite preview`. Teardown stops them and deletes the folder. Production builds, as in the app runs of §7 of the app notes. |
| Server | `e2e/support/server.ts` | Per test: `apps/server/src/index.ts` through tsx, a fresh SQLite file in the temporary folder, `DEV_TOOLS=1`, `TZ` and `CAFE_TIME_ZONE` `America/New_York`, push off, on the port from the setup. Stopped and its file deleted after the test. Nothing else is reused between tests. |
| Clock | `e2e/support/devtools.ts` | Before the pages open, moves the server clock (dev tool `advance_clock`, over a bare WebSocket) to the next 10:00 in the cafe zone, so every test starts at the same time of day whenever it runs (the cafe is open 7:30 AM to 5:00 PM and a night-time run would otherwise find ordering closed). A tablet-role socket stays open during the jump so the 2-minute "no tablet" pause does not fire. |
| Pages | `e2e/support/fixtures.ts`, `apps.ts` | Fixture `cafe`: server, a phone page (390x844) and a tablet page (1194x834) in separate contexts, and a check that neither app threw an uncaught error. `PhoneApp` and `TabletApp` find everything by role and accessible name (the app notes' lists); no test ids, no CSS. |
| Wire control | `e2e/support/hold.ts` | A pass-through for the phone's WebSocket (`page.routeWebSocket`, built into Playwright) that can hold back `order_updated` messages (to reproduce "the customer has not heard yet" for C4) and send each `checkout` twice (the wire-level double send for §5.7). Replies, snapshots, pongs and closes pass straight through. |

No fixed sleeps: every wait is an assertion on visible state. The only real-time waits are Playwright's own polling. Ten-second Undo windows and five-minute windows are passed with the apps' dev panels ("+10 s", "+5 min", "+15 min", "To closing"), as a person would. Offline is the dev panels' "Drop me and refuse reconnects for 30 s" and "Drop tablets for 30 s", then "Restore connections".

**Row coverage** (`pnpm test:e2e`, 19 tests; contract rev 5 §4 and §5)

| Rows | Test (file) | What is checked on both apps |
| --- | --- | --- |
| C1, B1, B3, S10, B5 | Happy path (`lifecycle`) | Phone places; tablet "Just in" in Received; Start making: Being made on both, no Cancel order; Mark ready: Ready, ready-by line gone; "+10 s": Undo gone, still Ready; Mark picked up: off the board, phone Picked up, in Finished today. Prices in dollars, 12-hour cafe-zone times (10:00 AM, 10:10 AM) on both. |
| B2 | Undo Start making (`lifecycle`) | Back to Received on both, Cancel order offered again, ready-by line present. |
| B2, B3, B4 | Undo windows (`lifecycle`) | Start making Undo gone after 10 s; Mark ready then Undo: Being made, "Ready around 10:10 AM" back on both, the first window does not return. |
| C3, S7 | Cancel while Received (`cancel`) | Dialog "Cancel order N? We'll refund $3.80."; phone "Canceled", "Canceled by you", "You canceled this order. We've refunded $3.80.", Refunded; tablet "Canceled", "Canceled by customer", "Check this order", "1 order to check"; Got it; Finished today. |
| C4, 5.8 | Cancel too late (`cancel`) | Phone held on the old state, cancel confirmed: the locked too-late sentence, then Being made on the phone, unchanged and unmarked on the tablet. |
| B6, C5 | Swap (`unavailable`) | Tablet marks "Oat milk only"; tablet "Swap or refund needed. Waiting for Sam", "Can't mark ready until Sam chooses a swap or refund." with Mark ready disabled; phone choice with the 5 min line; swap to Americano ("We'll refund the difference of $0.90."); both show Swapped from Latte, Partly refunded, refunded $0.90; tablet "Check this order" and Mark ready enabled; Got it; Ready. |
| B6, C6 | Refund (`unavailable`) | "Refund this item, Latte" then "We've refunded $3.80 for Latte."; tablet Mark ready enabled; order carries on to Ready. |
| B6, C6, 5.1 | Refund the last item (`unavailable`) | Canceled with "All items unavailable" on both. |
| S1 | Choice window ends (`unavailable`) | "+5 min": system refund on both, Mark ready enabled. |
| S2, B7, 5.3 | Running late and Add 5 min (`time`) | "+15 min": "Running late." and "We're working on it." (phone), "Running late" tag (tablet); Add 5 min twice: "Ready around 10:15 AM" then "Now ready around 10:20 AM.", flag and button gone on both. |
| S3, 5.4 | Pickup overdue (`time`) | "+15 min" after Ready: tablet "Pickup overdue", phone "Your order is waiting at the counter."; cleared on pickup. |
| S4, 5.4 | Closing sweep (`time`) | "To closing": Not made before closing (refunded $3.00) and Not picked up (no refund, locked sentence) on the phone; both in Finished today on the tablet. |
| S5, S6, S9 | Pause, resume, closing (`time`) | Tablet dropped, "+4 min": phone "Ordering ahead is paused right now..."; tablet back: "Ordering ahead is back on..." and "Back online. Customers can order again."; "To closing": "We're closed. Ordering ahead opens at 7:30 AM." |
| 5.5 | Phone offline (`connection`) | "You're offline. Last updated ...", Cancel order disabled with its reason; order goes Ready while away (stale Received shown meanwhile); reconnect snapshot: Ready, offline gone, no ready-by line; next change arrives live. |
| 5.5, C1, C3 | Tablet offline (`connection`) | "Tablet offline. Last updated ... Orders may be out of date.", Start making disabled with "Can't be used while the tablet is offline."; phone cancels A and places B; reconnect: B with "Just in", A "Canceled by customer" and "Check this order"; next action live. |
| 5.7 | Double tap (`checkout`) | Two taps on Pay: one order, number 1; the next order is number 2 and the board holds exactly two. |
| 5.7 | Double send on the wire (`checkout`) | The same checkout message sent twice: one order, the next is number 2. |
| C2, 5.6 | Payment failure (`checkout`) | "Fail the next payment": the locked "Your payment didn't go through..." sentence; no card on the tablet; Try again: order 1 on both. |
| Copy | US wording (`copy`) | "from $3.40", "$2.50", "Cart" and "Your cart", "Total $3.80"; Later today slots start at "10:30 AM" (a London render would say 3:30 PM) and none is 24-hour; "Canceled" on both apps; no "Cancelled", "basket", "£". |

**Rows the e2e test deliberately does not cover** (the server's `sync.test.ts` covers every §4 and §5 row against two protocol clients, and each app's own tests cover its screens):

| Rows | Why |
| --- | --- |
| B8, B9 | Menu screen (T5, T6) and the phone menu reacting; the e2e would add UI paths only. Covered by `sync.test.ts` (B8, B9) and the tablet `screens.test.tsx`. |
| C2a (R1 to R4, G1, `invalid`) | Refusals before payment need a menu or hours change during checkout; covered by `sync.test.ts` and phone `pay.test.tsx`. The phone notes (§7) record a real-server run of `invalid`. |
| C7, 5.9 | Push needs a browser push service; headless Chromium has none. Unit tests only (phone `push.test.tsx`, server `push.test.ts`). |
| S7 (as its own row), 5.1 refund in progress | The stub confirms refunds instantly, so "Refund in progress" never shows; refund amounts are asserted in the swap and refund tests. |
| S8 | Start-by reached has no customer-visible change; a tablet cue only, covered by tablet `alerts.test.tsx`. |
| 5.2 beyond C3, 5.8 beyond C4 | Other crossed requests (OC-15, OC-16, OC-20, OC-34, OC-48) need two baristas or sub-second timing; `sync.test.ts` and tablet `actions.test.tsx` cover them with the server's real reply shapes. |
| 5.6 outcomes other than declined | "Checking payment" after a drop mid-checkout (`checkout_status`) and the never-arrived outcome: `sync.test.ts` and phone `pay.test.tsx`. |
| Sounds, vibration, screen wake, time zones | Out of scope for this test (sounds A and B: tablet `unit.test.ts`; time zone: shown through the London browser in every time assertion). |

**Known limits.** No real push (see above). No real devices: headless Chromium only, at one phone size and one tablet size; touch is enabled but there is no iOS Safari or Android Chrome. One server per test on one port means no parallel workers (about 35 s in total). The tablet app is the production build, served by `vite preview`; the sync server runs from source through tsx, not the tsup bundle. The apps' hidden radio and checkbox inputs are set with `check({ force: true })` (phone notes, QA item). Times read from the page are compared with `\s` before AM and PM because the apps use U+202F there (`TIME_SPACE`, §11.1); Playwright's string matching normalizes it, regexes do not.

**Results.** See §12.4.

### 12.4 Test counts (step 4)

| Check | Result |
| --- | --- |
| `pnpm typecheck` | pass (all five packages); `pnpm exec tsc -p e2e` pass |
| `pnpm test` | **1102 passed**: `@levelbrew/orders` 556 (+1), `@levelbrew/server` 91 (+1), `@levelbrew/design-system` 193, phone 159, tablet 103. The phone's `menu.test.tsx` "P0-6 server unreachable" failed once in one full run (timing) and passed in 5 later runs, alone and in full (watch it). |
| `pnpm build` | pass |
| `pnpm tokens:check` | in sync |
| `pnpm lint` | ESLint 0 errors, 19 warnings (all `react-refresh/only-export-components` in `apps/phone/src`, not touched in step 4); Prettier clean |
| `pnpm test:e2e` | **19 passed in each of 3 runs in a row** (36.3 s, 34.5 s, 36.3 s; wall time about 35 to 37 s with the app builds), no retries, no flaky marks |

### 12.5 Phase 5 follow-up: cleanup, flaky phone test, versioned e2e runs

**Deletions (approved).** `apps/tablet/src/components/SubPage.tsx`, the empty `apps/tablet/src/app/format.ts`, and the deprecated compatibility names: `Pence`, the `locale` and `hour12` options of `formatTime` and `DesignSystemProvider`, and the `Banner` props `live` and `focusable` (use `announce`). A repo search (apps, packages, e2e, tests, docs) found no remaining use first. `formatMoney`'s own `locale` option stays (it was not on the list). The tablet's invalid-as-conflict workaround in `actions.ts` stays.

**The flaky phone test.** Cause: the phone test harness runs fake timers with `shouldAdvanceTime: true`, so the fake clock also follows real time, and it gave the sync client a reconnect jitter of 0, so every retry was due at once. "P0-6 server unreachable" (and "P5-10 / P5-11" in `pay.test.tsx`) assert the banner right after the third failed reconnect. On a busy machine a few real milliseconds passed between the last `drop()` and the assertion, the zero-delay retry fired, the status went back to "reconnecting" and the banner said "Reconnecting…" instead of the server message. Reproduced with 10 busy-loop processes running (about 1 run in 3 failed). Fix: the harness `setup()` takes `random` (default unchanged, 0); those two tests pass `() => 1`, so after three failures the next retry is 10 s away. The tests still check exactly the same thing: three failed reconnects with a network show the server message.

**Run history.** `pnpm test:e2e` (`e2e/run.ts`) runs the whole suite into a new folder, `pnpm test:e2e -g "C4"` runs part of it (marked "partial" in the index), `pnpm test:e2e:latest` prints the newest run's summary (the first row of the index).

| Topic | Rule |
| --- | --- |
| Folder name | `e2e/runs/<YYYY-MM-DD>_<HHMM>_<short-git-sha>/`, in the local time of the machine that ran it. If the name is taken (same minute and commit) a counter is added: `..._<sha>-2`, `-3`. The folder is created without overwrite; a run never touches or deletes another run's folder. |
| In each folder, committed | `summary.md` (counts, duration, commit and whether the working tree was clean, Node, Playwright and Chromium versions, and every test with its contract rows and result); `results.json` (Playwright JSON); `results.xml` (JUnit); `report/index.html` (the Playwright HTML report). |
| Size limit | The committed report (everything in `report/` except `data/`) is about 0.6 MB for a passing run. If it is over 2 MB, the script writes a `.gitignore` containing `*` inside `report/`, says so in `summary.md`, and the report stays local. |
| Not committed (`.gitignore`) | `e2e/runs/*/artifacts/` and `e2e/runs/*/report/data/`: traces, videos and screenshots, which exist only for failed tests (`trace: retain-on-failure`, `screenshot: only-on-failure`). Open a failed run's report locally with `pnpm exec playwright show-report e2e/runs/<folder>/report`. |
| Index | `e2e/runs/README.md`: one row per run, newest first: date, commit (`(dirty)` if the working tree had uncommitted changes outside `e2e/runs`), result, passed, failed, flaky, skipped, duration, link to the run's `summary.md`. The script adds the new row on top and never rewrites older rows. |
| Exit code | `pnpm test:e2e` exits non-zero if any test failed (or Playwright could not run), and still records the run: a run with no results says so in `summary.md` and shows `-` in the index. |
| Adding a run | `pnpm test:e2e`, then `git add e2e/runs/README.md e2e/runs/<new folder>` and commit. Runs on a clean tree after the code was committed are the useful ones: the commit in the name is then the code that ran. |
| Other output | A plain `pnpm exec playwright test --config e2e/playwright.config.ts` (no run folder) still writes to the old, ignored `e2e/test-results/`. |

First recorded runs (see `e2e/runs/README.md`): three clean-tree runs on commit `9de5ff3` (19 passed each, 35 to 37 s), plus one earlier trial run on `9ee457c` made while the run script was being written (tree not clean, also 19 passed). Phase 6 added five more, all 19 passed: 2026-12-08 21:40, 2026-12-09 06:13, 06:48, 07:09 and 07:23 (the latest, `2026-12-09_0723_f466a57`, at design system 0.6.10). The index in `e2e/runs/README.md` is the full list.

**Test counts after this change.** `pnpm typecheck` pass; `pnpm test` **1101 passed** (`@levelbrew/orders` 556, `@levelbrew/server` 91, `@levelbrew/design-system` 192 (one test of the removed `focusable` alias was removed with it), phone 159, tablet 103); `pnpm build` pass; `pnpm tokens:check` in sync; `pnpm lint` 0 errors, 19 warnings (the known `react-refresh` ones in the phone app), Prettier clean; phone suite run 10 times in a row with 10 busy processes running: 10 of 10 passed (before the fix about 1 in 3 failed under the same load).

### 12.6 Phase 6: fixes from QA code review 1 (2026-12-08)

| Review issue | What changed | Where |
| --- | --- | --- |
| 1 Major, WebSocket origin and role | Origin allow-list on the upgrade (403 otherwise; no `Origin` stays allowed), `ALLOWED_ORIGINS` env checked at start-up. The barista role is still client-chosen: the passcode question is open for the owner (§9.3a). | `server.ts`, `config.ts`; §9.2, §9.3a; `.env.example`, README |
| 2 Major, push endpoint | `https:` and a public host name only; at most 5 subscriptions per order, oldest replaced. Tightened in the Checkpoint 6 fixes (rerun issue 13): allow-list of push service hosts plus `PUSH_ALLOWED_HOST_SUFFIXES`. | `protocol.ts` (`isPublicPushEndpoint`, `isAllowedPushEndpoint`), `server.ts`, `push.ts`, `store.ts`; §9.8 |
| 3 `.env.example` | Ships `DEV_TOOLS=0` with a comment on how to turn it on. README and phone and tablet notes say `DEV_TOOLS=1` is needed for the panel. The root `pnpm dev` scripts read `.env` and set nothing themselves. | `.env.example`, README |
| 4 `?dev` panel | Rendered only with `?dev` and `snapshot.devTools` (or a Vite dev build). No protocol change (`devTools` was already in the snapshot). | `DevPanelGate` in both apps; §9.7 |
| 5 Config validation | Bad time zone, `CAFE_OPENS` or `CAFE_CLOSES` not `HH:MM`, close at or before open, bad `PORT` or `ALLOWED_ORIGINS` fail at start-up with a message naming the variable. | `validateOrdersConfig`, `parseAllowedOrigins`; §9.2 |
| 6 Stale notes | US dollars and cents, "Canceled", one OC-48 row, M7 closed. | this file, the tablet and phone notes |
| 7 Checkout key | `checkoutKey` (on `checkout` and `checkout_status`) must be 16 to 100 characters. The phone sends a UUID, or 32 hex characters from `crypto.getRandomValues` on plain http (the LAN case, where `randomUUID` doesn't exist); without any `crypto` (not a real browser) a 19-character time-and-`Math.random` id is the last resort. The server tests' key is now a UUID. | `protocol.ts`, `apps/phone/src/lib/storage.ts` |
| 8 Preview T1-5 | Not a defect: the preview already reads "1 order to check". No action. | |
| 9 Tablet offline banner | Unreachable: the `offline` phase is only set after a snapshot, which also sets the time; a failed first load is `first_load_offline`, with its own text. Two tests pin it; the empty-time branch stays as a defensive fallback with a comment. No new copy needed. | `Banners.tsx`, `states.test.tsx` |

Origin checks, endpoint rules and keys only constrain what a program or page can do through the apps' own door. They don't make the server safe on an untrusted network: there is still no login (§9.3a).

**Test counts after this phase.** `pnpm test` **1117 passed** (`@levelbrew/orders` 558, `@levelbrew/server` 98, `@levelbrew/design-system` 192, phone 161, tablet 108). Typecheck, lint (0 errors, the 19 known `react-refresh` warnings), `pnpm build` and `pnpm tokens:check` pass. New tests: origin (4), config start-up checks (2), push endpoint rules (1 in `@levelbrew/orders`) and subscription cap (1), checkout key (1 in `@levelbrew/orders`), dev-panel gating (2 phone, 3 tablet), offline banner time (2).

### 12.7 Phase 6: fixes from QA Checkpoint 6 (2026-12-09)

Fixes for QA's code review rerun (issues 10 to 15) and the sync check (issue 1), plus QA stack setup issue S-3. QA's specs, runs and reviews were not touched.

| Source | What changed | Where |
| --- | --- | --- |
| Sync check issue 1 (minor) | Before the first snapshot the cafe's day is unknown (the phone's own clock can be a day off), so the order page keeps every saved order and never concludes "not found" from a day comparison. Server unreachable, browser online: P6-0b ("Can't load your order right now. We'll keep trying.") with the automatic retry; browser offline: P6-0a; P6-0c only when the server answers "not found" or the order isn't saved here. After the snapshot the day comparison applies as before. Reproduced with a throwaway Playwright script (phone clock 36 h ahead, server refusing connections): it showed P6-0c before the fix and P6-0b, then the order by itself, after. | `useSavedOrders({ keepBeforeSnapshot })` in `PhoneProvider.tsx`, used by `OrderScreen.tsx`; tests in `order.test.tsx` (3, using the harness option `savedDay`) |
| Review 1 issue 10 (major) | The Banner is now a wrapping row: the message group (icon and text) uses the `row-leading` utility (128 px at 100% text, 256 px at 200%, capped at the row), so "Close" wraps under the message at the inline start when it doesn't fit. Long words in the message break (`wrap-anywhere`), because a host name such as `127.0.0.1:49327` widened the banner at 320 px. Close keeps its full touch target; the announcement modes are unchanged. Measured with the throwaway script on P6-N9: overflow 0 at 390 and 320 wide with 200% text (was 93 and 161); at 100% text Close sits beside the message. | `Banner.tsx`; `Banner.test.tsx` (3 new) |
| Review 1 issue 11 (minor) | The option group (`fieldset`) had the browser's default `min-width: min-content`, which made the Size and Milk rows wider than the column. It now has `min-w-0`; the row label breaks long words (`wrap-anywhere`) and the price keeps its width (`shrink-0`). P2 at 320 px with 200% text: overflow 0 (was 63). | `OptionChooser.tsx`; `OptionChooser.test.tsx` (1 new) |
| Review 1 issue 12 (minor) | `TODO(design-gap DS-T2-cue)` removed from `OrderCard.tsx`; the cue tag stays first in the T2 main column above the order status (DS 0.6.6). Tablet notes §8 now say what is built. | `OrderCard.tsx`, `order-ahead-tablet.md` |
| Review 1 issue 13 (minor) | Push endpoint allow-list and `PUSH_ALLOWED_HOST_SUFFIXES` (§9.8, §9.2). Redirects: the library can't follow them (see §9.8). | `protocol.ts`, `config.ts`, `server.ts`, `push.ts`, `.env.example`; tests in `protocol.test.ts` (2), `config.test.ts` (1), `push.test.ts` (2) |
| Review 1 issue 14 (minor) | Rows for T2-1 and T2-2 (tablet notes §3.2) and P6-11b and P6-12a (phone notes §4). P6-12a had no test of its own; one was added. | notes; `order.test.tsx` |
| Review 1 issue 15 (minor) | `checkCheckout` now checks R1, R2, then `invalid` (empty cart first), as §3.3 and §4 say; before, the empty cart was refused first. Test added for an empty cart while closed and while paused. Contract §5.6 says only that `invalid` is "before payment" and doesn't give its place among R1 to R4: UX may want to add "after R1 and R2" (not edited here). | `checkout.ts`, `checkout.test.ts` |
| Setup S-3 and sync check note 1 | QA stack: the cause of `phone preview exited early (1)` was Vite's per-project lock (a second build or preview of the same app exits with "Found another Vite build/preview process"); builds and previews now pass `--bypass-lock`. Also: previews' and builds' output kept in the run's server log, 3 start attempts with fresh ports and folder, ports from 20000 to 29999 checked free, a `TMPDIR` per run, the summary's `Target` says "running apps (real stack ...)" when the `stack` fixture was used. Shown with a throwaway spec: 12 pairs of concurrent runs (24 stack starts, 2 workers each) all passed with no retry; in a first trial with retries but without `--bypass-lock`, 10 of 12 runs failed all 3 attempts (the printed output named the lock). | `tests/qa/lib/stack.ts`, `summary-reporter.ts`, `tests/qa/README.md` |

**Test counts after this batch.** `pnpm test` **1131 passed** (`@levelbrew/orders` 561, `@levelbrew/server` 101, `@levelbrew/design-system` 196, phone 165, tablet 108). Typecheck, lint (0 errors, the 19 known warnings), `pnpm build` and `pnpm tokens:check` pass.

### 12.8 Phase 6: follow-up batch (2026-12-09)

| What | Change | Where |
| --- | --- | --- |
| DS 0.6.7 rows with no large-text rule | **Item row, actions `below`** (phone cart P3, order items): the line is now a wrapping row (`flex-wrap`, gap `--space-3`); the text uses `row-leading`; the price is `flex-none ms-auto`, so it wraps under the text at the inline end. **Menu entry row (T5):** wrapping row; the title group uses `row-leading`; the button sits in a `flex-none ms-auto` wrapper (`data-part="entry-action"`), so it wraps under the title at the inline end. Both keep every button at `--target-min`. The DS text says "inline end"; the brief said "inline start": the DS text was followed. | `ListRow.tsx` (`ItemRow`, `MenuEntryRow`); 2 new tests in `ListRow.test.tsx` |
| Push host allow-list | Verified against official and third-party sources; `jmt17.google.com` added (not confirmed against Chromium's current source), `web.push.apple.com` widened to `push.apple.com` (Apple's own guidance). Table in §9.8. | `protocol.ts`, `protocol.test.ts` (new allowed and refused hosts) |

**Measured overflow** (throwaway Playwright script outside the repo, production builds, real server, root font size 200%): phone menu, P2 option rows, cart (two items, with Change and Remove) and order page with the P6-N9 banner, each at 390 and 320 wide: **0 px**. Tablet T2 and T5 at 1024 wide: **0 px**. At 1024 px and 200% text the T5 "Mark unavailable" button is as wide as the row, so it sits under the title and fills the row.

**Test counts.** `pnpm test` **1133 passed** (`@levelbrew/orders` 561, `@levelbrew/server` 101, `@levelbrew/design-system` 198, phone 165, tablet 108). Typecheck, lint (0 errors, 19 known warnings), build and `tokens:check` pass. `pnpm test:e2e` was not run (QA is re-running).

### 12.9 Phase 6: QA final re-check fixes (2026-12-09)

Design system **0.6.8** (README changelog row of 2026-12-09).

| What | Change | Where |
| --- | --- | --- |
| N1 (minor): cart page said "Your cart is empty." on first load | Before the first snapshot the cafe's day isn't known (the phone's clock may be a day off), so `useBasket` now reads the saved cart whatever day it carries (`readBasket(null)`) and compares days only after the first snapshot, as `useSavedOrders({ keepBeforeSnapshot })` does for orders. The flow has no loading state for the cart page, so with no menu yet it showed the heading and the saved lines' cart bar, never the empty cart. UX then added the loading states P3-12, P3-12a and P3-12b (flow 2026-12-09a), which replace that interim behaviour and are built (below). | `PhoneProvider.tsx`, `state/saved.ts`; test `basket.test.tsx` "F7: a cart saved under another day ..." (fails without the fix) |
| N2 (minor): focus partly hidden on P2 at 320 px / 200% text | `OptionChooser` rows: the hidden input is anchored at the row's top (`top-0 start-0`), the row has `scroll-margin-ring` (`--focus-ring-width` + `--focus-ring-offset`, a new utility), and a keyboard focus calls `scrollIntoView({ block: 'nearest' })` on the whole row, which uses the page's measured scroll padding (components.md §3 "Focus scrolls the whole row into view", 0.6.8). The 44 px target and the hidden-input rule are unchanged. Test setups got a no-op `scrollIntoView` (jsdom has none). | `OptionChooser.tsx`, `utilities.css`, the three `test-setup` files; test `OptionChooser.test.tsx` |
| "Received" badge split mid-word at 320 px / 200% text | `badge-box`, `tag-box-edged` and `tag-box` now wrap (`flex-wrap`), and the label has the new `badge-text` utility (flex basis `min-content`, `overflow-wrap: break-word`): the label wraps at word boundaries, and when its longest word doesn't fit beside the icon it drops under the icon. A word longer than the whole box still breaks as a last resort. A multi-word tag with room still sits on one line beside its icon. Raised to Design Systems as a question (a one-line rule for components.md §8). | `utilities.css`, `Tags.tsx`; test `Tags.test.tsx` |
| Version | Package, `DESIGN_SYSTEM_VERSION` and the `index.ts` header: 0.6.8. | `package.json`, `version.ts`, `index.ts`, `tailwind.test.ts` |
| Push send-time recheck | New test: the database holds two subscriptions; the server restarts with a narrower `PUSH_ALLOWED_HOST_SUFFIXES`; only the still-allowed one is sent to. It fails if the recheck in `PushService.send` is removed. | `push.test.ts` |
| Stale notes | Test counts in §9.10 (server 102; `push.test.ts` 15), phone notes (166) and tablet notes (108) refreshed. | notes |

**Measured in a browser** (throwaway Playwright script outside the repo, production builds, real server, root font size 200%). N2: Tab through P2 (Latte) at 390 and 320 wide: every option row's top edge is at or below the header's bottom edge plus the ring (the 320 px Extra shot and Vanilla syrup rows are 468 and 564 px tall, taller than the 381 px clear area, so their top edge aligns to the header; before the fix their tops were at 36 px and -12 px, under an 80 px header); at 390 both rows end above the bottom bar. N1: `/basket` with the server refusing connections and the phone clock a day ahead and a day behind: no "empty" text, and the saved Latte shows once the server answers. Badge: "Received" at 320 wide: 192 px wide, 116 px tall, "Recei / ved" before, no mid-word break after, on the order page and the Your orders card; 233 px, one line, at 390; "Swap or refund needed" is one line (221 px) with room.

**Test counts.** `pnpm test` **1137 passed** (`@levelbrew/orders` 561, `@levelbrew/server` 102, `@levelbrew/design-system` 200, phone 166, tablet 108). Typecheck, lint (0 errors, 19 known warnings), build and `tokens:check` pass. `pnpm test:e2e`: 19 passed, run `e2e/runs/2026-12-09_0648_c8e8df8`.

**State-ID audit** (throwaway script; every state ID in the state tables of the two flows against the notes' state maps and `apps/*/src`; ranges such as "P3-2 to P3-9" count as covered). Phone: 150 IDs (P0 to P7, P6-C, P6-N, P6-S, P6-P, PN); tablet: 95 IDs (T0 to T6, OC-1 to OC-48). None is missing from the notes (71 phone and 84 tablet are named in a row; 77 phone and 11 tablet are covered by a range row). IDs with no literal reference in `apps/<app>/src` (code or test), listed in the hand-off report.

**State-ID audit, follow-up (2026-12-09).** Every ID the audit flagged now has a code reference (a header comment in the screen or card that renders it) and a test reference in `apps/<app>/src`, except OC-5, OC-6, OC-21 and OC-35 on the tablet, which are "nothing reaches the tablet" states by design and are tested on the server (`apps/server/src/sync.test.ts`, titles "C2 / OC-5", "C2a / OC-6", "B1 ... OC-21", "C7 / OC-35"). New tests: phone P0-1a, P1-9, P5-14, P6-21, P6-C8, P6-P4 and P6-P5 (scripted refund state), P6-S3, P7-4; tablet OC-2, OC-3, OC-4 (live), OC-10, OC-16, OC-45, OC-47, T1-7, T5-1, T5-2, plus assertions for OC-17, OC-25, OC-26. The state maps in both build notes name the test for each. The phone's P3-12, P3-12a and P3-12b (the cart loading states UX added after this audit, flow 2026-12-09a) are built: strings and announcements in `@levelbrew/orders` (commit `5b94293`), `BasketScreen.tsx` and its tests in `basket.test.tsx` (commit `9cbbc97`). With saved lines and no menu yet, the cart shows P3-12 (loading), then P3-12a (offline, "Try again") or P3-12b (server failure, "Try again"), with "Choose pickup time" blocked while the menu is missing (`blocked.basket_loading`); the cart is "empty" (P3-3) only when it has no saved lines. See the phone notes section 9.

### 12.10 Phase 6: button labels wrap between words only (design system 0.6.10, QA N1, 2026-12-09)

Design system **0.6.10** (package, `DESIGN_SYSTEM_VERSION`, the `index.ts` header and `tailwind.test.ts`; `tokens.css` is unchanged). Cause of "Try aga / in" at 320 px / 200% text: the banner's message column carries `wrap-anywhere`, which the actions group and the button inherited, and the button had `min-w-target-min` only, so `overflow-wrap: anywhere` shrank the label's `min-content` to one letter.

| What | Change | Where |
| --- | --- | --- |
| Button box | New utility `button-box` replaces `min-h-control-height min-w-target-min`: `min-block-size: var(--control-height)` (one line at 100% text keeps the same height), `min-inline-size: max(var(--target-min), min-content)`, `max-inline-size: 100%`, `white-space: normal`, `flex: 0 1 auto`. `gap-2` moved to the content wrapper. | `utilities.css`, `Button.tsx` |
| Button label | New utility `button-label` (`text-align: center`, `overflow-wrap: break-word` as the last resort). The icon or spinner and the label sit in an inner `inline-flex items-start` wrapper (`data-part="button-content"`), the icon with `icon-first-line`, so it aligns to the first line. `anywhere` and `break-all` are not used on a button label. | `Button.tsx` |
| Banner actions group | New utility `banner-actions` (`flex: 0 1 auto`, `min-inline-size: min-content`, `max-inline-size: 100%`) on the actions wrapper (`data-part="banner-actions"`), which also keeps `flex-wrap` and `gap-target-gap`. The message column keeps `wrap-anywhere` (long host names); an action inside it no longer inherits it, because the button label sets `overflow-wrap: break-word` itself. | `Banner.tsx`, `utilities.css` |
| Button rows | Tablet dialog row (`data-part="dialog-actions"`) and the order card actions row were already `flex-wrap` with `gap-target-gap` and no `overflow: hidden`; each button is now `flex: 0 1 auto` through `button-box`, so a button drops to its own line before a label breaks a word. The phone dialog stays stacked full width; buttons grow taller. | `Dialog.tsx` (data-part), `OrderCard.tsx` unchanged |
| Version | 0.6.10 | `package.json`, `version.ts`, `index.ts`, `tailwind.test.ts` |

**Tests.** `Button.test.tsx` (4 variants: classes, no banned classes, label part, icon alignment; the utilities' CSS rules read from `utilities.css`: min-content floor, `break-word`, no `anywhere` or `break-all`, `banner-actions` has no `min-inline-size: 0` or `flex-shrink: 0`), `Banner.test.tsx` (actions group), `Overlays.test.tsx` (inline dialog row), `OrderCard.test.tsx` (row and buttons). Two old assertions on `min-h-control-height` and `min-w-target-min` now check `button-box`. jsdom has no layout, so the wrapping itself is measured in a browser.

**Measured in a browser** (throwaway Playwright script outside the repo, production builds, real server, root font size 200%; every letter's line was read with a `Range`, a word is "broken" when its letters sit on different lines). No label broke a word and nothing scrolled horizontally in these:

| Case | 320 px | 390 px |
| --- | --- | --- |
| P3-12b cart banner "Try again" | 2 lines, button 148 x 100, no horizontal scroll | 2 lines, 193 x 100, no scroll |
| Menu P1-7 "Try again" | 2 lines, 148 x 100, no scroll | 2 lines, 193 x 100, no scroll |
| P6-N9 "Close" | 1 line, 188 x 48, no scroll | 1 line, 203 x 48, no scroll |
| Tablet "Turn on sounds" | **overflows by 23 px (see below)**, label 3 lines, no mid-word break | 3 lines, 187 x 166, no scroll |

At 1024 px wide with 200% text: the order card actions row (Undo, Mark ready) and the tablet dialog row ("Keep item", "Mark unavailable", on T2) each hold every button on one line, 60 px tall, no scroll (card row 832 px wide; dialog buttons 230 and 339 px).

**Open: tablet banner at 320 px, 200% text.** The banner's content box is only 156 px wide there (4 px edge, 16 px padding at 200%, tablet side margins), the icon and gap take 72, and "Turn on sounds" needs 187 px for its longest word plus the button's padding. A word that doesn't fit its row can't both keep `min-inline-size: min-content` and fit, so the button extends 23 px past the banner. Before this change the label broke mid-word instead. 320 px is a phone width; the tablet app targets 1024 px and up. Question for Design Systems in the hand-off (recommended: say the tablet banner check starts at 390 px, or say which of case 4 or the overflow wins).

**Test counts.** `pnpm test` **1176 passed** (`@levelbrew/orders` 565, `@levelbrew/server` 102, `@levelbrew/design-system` 207, phone 184, tablet 118). Typecheck, lint (0 errors, 19 known warnings), build and `tokens:check` pass. `pnpm test:e2e`: 19 passed, run `e2e/runs/2026-12-09_0723_f466a57`.

### 12.11 Barista passcode (design system 0.7.0, 2026-12-10)

The tablet needs a passcode for the barista role. Server: `apps/server/src/passcode.ts` (start-up rules, `PasscodeGate`: lockout and tokens), wired in `server.ts`; the rules and the protocol are in §4 and §9.3a. Shared: the `passcode.*` copy keys and `title.passcode` in `strings.ts` (checked against `docs/ux/order-ahead-tablet/passcode.md` 4.1), the additive messages and limits in `protocol.ts`. Design system **0.7.0**: `TextInput` secret-entry options (`beside`, `liveMessage`, `invalid`, `afterMessage`), `WaitCountdown`, `PasscodeStep` and `PasscodeWaiting` (patterns.md §20), `useLiveSlotText`, the `secret-field` utility; version bumped in `version.ts`, `package.json`, `index.ts` and the two literals in `tailwind.test.ts` (`tokens.css` untouched). Tablet: see `docs/build/order-ahead-tablet.md` §3.1 and §9.

**Decisions made in code (the user's brief left the choice).** Questions go over the existing WebSocket as two pre-`hello` messages (not an HTTP endpoint): the origin check already covers them, there is no CORS to open for a POST, and the tests reuse the fake socket. Tokens are HMACs keyed by a stored random secret and the passcode (§9.3a); the secret, not the passcode, is what a database copy would hold.

**Test counts.** `pnpm test`: see the build report `docs/reviews/order-ahead-passcode/05-build.md` for the final numbers. `pnpm test:e2e` (default, no passcode): 19 passed. `pnpm test:e2e:passcode`: 4 passed.

## 13. LEVEL Brew rebrand: design system 0.8.0 (2026-12-14)

Brand direction A "Roast", product name "LEVEL Brew". Built from design system 0.8.0 (`docs/design-system/`, `docs/reviews/level-brew-brand/07-design-systems-apply.md`), the UX rename list (`docs/ux/order-ahead/rename-to-level-brew.md`) and the brand values (`docs/brand/level-brew/direction-a-final-values.md`). Full report: `docs/reviews/level-brew-brand/08-build-rebrand.md`.

- **Tokens and version.** `pnpm tokens` regenerated `src/tokens/*` from `tokens.css` 0.8.0. `token-pipeline.ts` maps `--font-family-display` to `--font-heading` (utility `font-heading`; not `font-display`, which is also a CSS property). `DESIGN_SYSTEM_VERSION`, `package.json` and `TOKENS_VERSION` are all `0.8.0`. `--color-brand-accent` becomes the colour utilities like the other roles.
- **Fonts.** Self-hosted variable woff2 in `packages/design-system/src/fonts/` (Public Sans `wght` 400 to 700, 22,772 B; Fraunces `wght` 600 to 700, `SOFT` 100 pinned, `opsz` kept, 50,364 B; OFL texts and a README with the subset commands). `src/styles/fonts.css` has the `@font-face` rules (`font-display: swap`) and the three fallback faces (numbers are estimates). `pnpm fonts` copies the files to `apps/*/public/fonts/` (fixed names; `pnpm fonts:check`; the apps' `dev` and `build` run it first). Both `index.html` files preload both files with `crossorigin`; the phone service worker caches both (`FONT_CACHE` `level-brew-fonts-v1`; no other caching). `base.css`: `h1` and `h2` use the display family with `SOFT` 100 and auto optical size. **Decision F1:** the order number and the tablet clock use `font-base font-numeric` (Public Sans, tabular), because Fraunces has no tabular figures (checked: `docs/reviews/level-brew-brand/06-build-fonts.md`); the first name on tablet order cards uses `font-heading`.
- **Icons and manifest.** `apps/phone/scripts/icons.ts` exports the PNGs and the ICO from the four SVG sources in `docs/brand/level-brew/icon/` (Chromium through Playwright, no new dependency). The tablet gets the two favicon files and links. Manifest `name` and `short_name` "LEVEL Brew", `theme_color` and `background_color` `#F8F0E0`. **Drift check** (`icons:check`, in `pnpm tokens:check` and `App.test.tsx`): see `order-ahead-phone.md` §6.
- **Name.** `app.name`, `app.short_name` and the phone `app.title` are "LEVEL Brew"; the tablet `app.title` is "LEVEL Brew counter". README, NOTICE (the trademark sentence names LEVEL Brew; both OFL notices added), page titles and tests follow.
- **Package scope.** `@kirks/*` became `@levelbrew/*` in its own commit. Storage keys (`kirks.phone.*`, `kirks.tablet.*`), database file names and protocol names are unchanged on purpose, so devices already in use stay signed in and keep their carts.
- **One component fix.** `OptionChooser`: the 1 px hidden input moved from `start-0` to `start-4`. With the 12 px radius the old spot was outside the row's rounded corner, so a scripted `check({ force: true })` hit the page behind it (17 of 19 e2e tests failed on the first run). Real taps were not affected.
- **Test counts.** `pnpm test`: orders 591, server 132, design-system 242, phone 188, tablet 171, `test:scripts` 9. `pnpm test:e2e`: 19 passed; `pnpm test:e2e:passcode`: 7 passed.

