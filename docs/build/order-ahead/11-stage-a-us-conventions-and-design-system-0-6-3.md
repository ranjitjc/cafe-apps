> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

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
