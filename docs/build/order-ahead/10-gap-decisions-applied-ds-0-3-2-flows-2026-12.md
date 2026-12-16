> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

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
