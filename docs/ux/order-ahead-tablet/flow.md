# Counter tablet: order-ahead flow (`order-ahead-tablet`)

**Status:** Rebrand, revision 2026-12-12a (name "Kirk's Cafe" to "LEVEL Brew", name only; see the last change log row and [rename-to-level-brew.md](../order-ahead/rename-to-level-brew.md)). Previous: Phase 5, revision 2026-12-10d (passcode: `passcode.signed_out.body` now says "continue"; the wrong-try count also resets after 15 minutes with no wrong try; the no-token case and passcode question 5 recorded as decided; see the change log). Previous: 2026-12-10c (wording only: when an inline passcode lockout ends, "focus stays where it is"; T0-12 row). Previous: 2026-12-10b (passcode step aligned with the Design Systems passcode spec, five points decided by the Chief of Staff: focus when a lockout ends, signed out together with a lockout (new state T0-17), the "Show passcode" button stays usable while checking and locked out, T0-10 inline vs T0-11 banner; glossary terms "passcode" and "signed out" added; passcode open questions 1 to 4 and 6 to 10 answered, 5 open for Build; no order behavior, order copy or contract change, see the change log). Previous: 2026-12-10a (barista passcode on the start screen T0: new states T0-2 to T0-16, a page title, announcement and focus entries, all in [passcode.md](./passcode.md); additive, no order behavior, order copy or contract change). Previous: 2026-12-07e (where focus goes when a successful action takes the card off the board: new 2.15 focus rule 5, next card in the group, then previous card, then group heading, then list heading, as OC-18; OC-24 and OC-34 aligned; behavior only, no copy changed, see the change log). Previous: 2026-12-07d (where focus goes when the tapped control is gone: an order of preference in 2.15 focus rule 2, with "Got it" as the main action when there's no usable primary button; behavior only, no copy changed, see the change log). Previous: 2026-12-07c (what clears an inline order message, and where focus goes when one appears: 2.15; behavior only, no copy changed, see the change log). Previous: 2026-12-07b (US English and 12-hour times, contract revision 5: "Canceled" for "Cancelled", `{time}` as "7:30 AM" / "2:30 PM", "color", "period"; wording and format only); 2026-12-07a (money in US dollars: `{amount}` follows the phone flow's format rule, for example "Total $10.80"; no other wording changed); 2026-12-05c (a page title for every screen, WCAG 2.2 criterion 2.4.2: new copy deck 4.5 with the tablet's base title `app.title` "LEVEL Brew counter", **new app-name wording for the Chief of Staff to confirm**). Previous: 2026-12-05b (Build step 2 gaps: the ordering pause counted from server start confirmed, 2.14; sample menu recorded in the phone flow 2.1); 2026-12-05a (Build gaps 1, 3, 4 and 5 settled; see the change log). Matches order contract **revision 5** (US English wording and 12-hour times on top of revision 4; Checkpoint 1 signed off), including its Phase 4 clarification on the ready-by line and Total refunded and its Phase 5 clarification on the closing sweep and "Got it". Answers to the tablet UI open questions T1, T2, T5, T8 and the ready-by question are applied (change log, section 10). OQ 4, OQ 7 and OQ 14 are confirmed by the user; every other contract open question stands at its recommended default. The Chief of Staff has answered this flow's earlier open questions 1 to 9 (recorded in section 7). Answers to Design System 0.2.0 open questions 1 to 8 are applied (see the change log at the end).
**Sources:** [brief](../../briefs/order-ahead.md), [order contract](../order-ahead/order-contract.md) (called "the contract", sections as §n), [glossary](../order-ahead/glossary.md).
**Twin document:** the customer phone flow (`order-ahead-phone`) is built from the same contract. Anything here that touches the customer is quoted from the contract, never newly defined here.

How to read this file:

- **Contract copy (C)** is quoted word for word from the contract or glossary. It must not change in build or translation.
- **Tablet copy (T)** is new, screen-specific wording added here (the contract allows Phase 2 to add screen copy, §6). It never renames a status, flag, item state, reason or glossary term.
- This file describes what the barista needs to see and do. How it looks (layout, color, type, sound design) is for Design.
- `{amount}` (T2's "Total {amount}" and "Total refunded {amount}", and any other money the tablet shows) is in US dollars, formatted exactly as in the phone flow's "How to read this file" (2026-12-07a): "$10.80", "+$0.50", never "US$" or "USD". Both apps show the same amount the same way.
- **History note (rebrand):** change-log rows dated before 2026-12-12 keep "Kirk's Cafe" where they quote what the text said then. Live copy never does.
- `{time}` (every clock time: "Ready around {time}", "Now ready around {time}.", "Pickup at {time}", "Start by {time}", "Next start by {time}", "Last updated {time}", the timestamps, and the clock always shown on T1) is 12-hour `en-US` in the cafe's time zone, the same as the phone and contract §3 (revision 5, 2026-12-07b): "7:30 AM", "12:15 PM", "2:30 PM". No leading zero, always two-digit minutes ("7:00 AM"), a space, then capital "AM" or "PM". Never 24-hour. Example card lines: "Ready around 10:25 AM", "Pickup at 2:30 PM", "Start by 2:20 PM", "Placed 9:58 AM".
- Brand: name in the page title and Home Screen only; no in-app wordmark yet. The name is "LEVEL Brew" (rebrand 2026-12-12, name only). The brand boards' app bar (`docs/brand/level-brew/`) is illustrative only; it is not a requirement for this app.
- Copy is US English (contract A10, revision 5): "Canceled", "color", "anymore". The status key stays `cancelled` and the copy keys below keep their names (for example `status.cancelled`, `ts.cancelled`, `a11y.cancelled`); only the text changed.

---

## 1. Users and goals

### 1.1 Who uses the tablet

| | Barista at the counter |
| --- | --- |
| Who | Whoever is working the counter. Several baristas may share a shift; there is no individual sign-in and the tablet acts as "the barista" (contract A4). |
| Device | One shared landscape tablet, browser full screen, at the counter (brief decisions 9, 11). Assumed to stay on and plugged in all day (TA1). |
| Context | Standing, busy, making drinks between glances. Hands may be wet or full. The cafe can be loud (grinder, steam wand, music). The tablet is read from arm's length or further, not held. |
| Frequency | All day, dozens of glances an hour. Must be learnable in one shift and fast after a week. |
| What they know | The menu, the drinks, the cafe's routine. They don't know or care about payment, servers or push notifications. |
| Accessibility needs | Must work without sound (noise, hearing loss), without telling colors apart, with imprecise taps (wet or gloved hands), and at a glance from a distance. Screen-reader support is required (contract ground rule 7), although the main use is visual. |

### 1.2 Jobs to be done

1. When an order is paid, I want to notice it straight away without watching the screen, so I can fit it between walk-in drinks.
2. When I'm choosing what to make next, I want the orders in the order I should make them, so nobody's drink is late.
3. When an order is for later today, I want it out of my way until it's time, and a nudge when it's time to start.
4. When I start, finish or hand over an order, I want one obvious tap, and a quick way to fix a mis-tap, so the customer always sees the truth.
5. When we run out of something (a whole menu item or just oat milk), I want to tell every affected customer and stop new orders for it in one go, then carry on.
6. When it's back, I want to turn it back on quickly.
7. When a customer cancels, swaps or gets a refund, I want it to grab my attention and stay until I've seen it, so I never make something nobody wants.
8. When an order is running late, I want to give the customer an honest new time with one tap.
9. When a customer comes to the counter, I want to find their order by name or number and hand it over.
10. When the tablet loses connection, I want to know immediately, know what I can trust on screen, and know when it's back.

### 1.3 Success and giving up

- **Success:** every paid order is noticed, made in a sensible order and handed to the right person; the customer's phone showed the truth all along; nothing is made after it was canceled; customers can't order what the cafe can't make.
- **Gives up or works around the tablet when:** alerts are missed in the noise; the order they need moves while they're tapping; a mis-tap can't be fixed; they have to hunt for a change; buttons are too small for wet fingers; the screen shows stale data without saying so.

Evidence: the brief and the contract (A4, §2.5, §5). Anything beyond that is an assumption in section 6.

---

## 2. Flow

### 2.1 Screens and components

| ID | Screen or component | Purpose |
| --- | --- | --- |
| T0 | Start screen | Shown when the app opens. One tap lets the browser play order sounds (browsers block sound until someone taps) and opens the order list. **Passcode (2026-12-10a):** when the tablet has no valid device token and the server needs a passcode, T0 shows a passcode step before the list, with the same "Show orders" button; see [passcode.md](./passcode.md). |
| T1 | Order list (heading "Orders") | The main screen during service. All active orders, grouped and sorted (2.3), the changes summary, the connection banner, and links to Finished today and the Menu screen. |
| T1a | Order card | One order in the list: identity, pickup time, items, status, flags, the next action, Undo with its countdown, Got it, attention cue. |
| T1b | Changes summary | A persistent count of **orders** with changes waiting for "Got it" (an order counts once, however many changes it has, because one "Got it" clears them all); takes the barista to them. |
| T1c | Later today group | Scheduled orders whose start-by time hasn't arrived (§2.2 Later today rule). |
| T1d | Connection banner | First-load offline, offline, reconnecting, ordering paused, back online (§5.5). |
| T1f | Message strip | Short messages: refusals, failures, menu results. Confirmations clear by themselves; refusals and failures stay until the barista's next action, never on a timer (2.15). Never used for Undo (Undo lives on the card). |
| T2 | Order detail | Everything about one order, including "Mark unavailable" per item, timestamps and payment. |
| T3 | Mark unavailable from an order (dialog) | Asks whether the whole item or one option is out, names everything else it affects, then applies it (B6 under OQ 3). |
| T4 | Finished today | Today's Picked up and Canceled orders, view only (glossary). |
| T5 | Menu screen (heading "Menu") | Every menu item and option, with "Mark unavailable" or "Make available" at any time (B8, B9; confirmed OQ 14). |
| T6 | Mark unavailable from the Menu screen (dialog) | Names the open orders it affects before applying B8. |

Every screen other than T1 has one always-visible way back ("Back to orders" or "Close"). T1 is the home every path returns to.

### 2.2 Entry points

1. **Opening the app (start of day or after a reload):** T0 (with the passcode step first when the tablet has no valid token, passcode.md), then loading, then T1. The barista expects all open orders as the server has them, with unacknowledged changes still marked (acknowledgements are stored on the server, ground rule 4), and "Just in" and "Time to start" cues kept as they were before the reload (2.5 rule 8).
2. **An alert while working:** the barista glances at T1; the order carries its attention cue and is counted in the changes summary.
3. **A customer at the counter:** the barista looks in Ready (or Finished today if already handed over or canceled).
4. **Something runs out or comes back:** from an order (T2, then T3) or from the "Menu" link on T1 (T5).

### 2.3 Order list: grouping and sort order

Received, Being made, Ready and the changes summary must all be visible together without switching screens or tabs. Later today may be collapsed, but its count, the next start-by time and any change waiting for "Got it" in it stay visible. Later today is **collapsed when the app loads** and then stays as the barista left it (collapsed or expanded) for the rest of the session, that is until the app is reloaded and T0 shows again (DS 0.2.0 OQ 4; TA8).

| Group | What goes in it | Sort (top first) |
| --- | --- | --- |
| Received | ASAP orders with status Received, plus scheduled orders whose start-by time has arrived (S8), plus scheduled orders placed after their start-by time | Ready-by time, earliest first; ties by "Placed {time}". Running late orders rise to the top on their own. |
| Being made | Orders with status Being made | Ready-by time, earliest first; ties by "Started {time}". |
| Ready | Orders with status Ready | "Ready {time}", earliest first, so the longest-waiting order (and any Pickup overdue order) is at the top. |
| Later today | Scheduled orders with status Received whose start-by time hasn't arrived | Pickup time, earliest first. |

Rules:

1. **Canceled orders waiting for "Got it" stay where they were** (same group and position) with the Canceled label, reason label and attention cue (C3, §5.2). After "Got it" they move to Finished today.
2. **Picked up orders leave the list at once** (B5) and appear in Finished today.
3. **Closing-sweep cancellations go straight to Finished today**, with no alert and no "Got it" (S4, §5.4). If a swept order still had a change waiting for "Got it" (for example an unacknowledged swap or item refund), the sweep clears it too: the cue "Check this order" goes, the order stops counting in the changes summary, and the reminder sound stops if nothing else is waiting. The server records this, so a reload doesn't bring the change back (contract §5.4, Phase 5 clarification). Orders that were **already Canceled** and still waiting for "Got it" at closing (C3, or all items unavailable) are not swept: they stay in place, marked, until the barista taps "Got it", as in rule 1.
4. **Nothing moves under a finger.** An order being touched, or within its Undo countdown, keeps its place until the tap and the countdown are over. New arrivals and re-sorts must not shift the order being tapped. Re-sorts caused by "Add 5 min" happen after the tap completes.
5. **Status is always text** on every card (ground rule 7). Groups help, but they are never the only way status is shown.
6. **The current time is always visible** on T1, so "Ready around {time}", "Now ready around {time}." and "Start by {time}" can be compared at a glance.
7. **An empty group keeps its heading, with nothing under it** (UI T1). When Received, Being made or Ready has no orders but another group does, the group heading stays in its usual place so the layout doesn't jump, and no empty-state text is shown under it (T1-9). The heading alone, with no cards, is enough at a glance; the other groups show the service is running. When all three are empty, T1-3 or T1-4 applies instead.

### 2.4 Scheduled orders: Later today and start-by (§2.2 Later today rule, S8)

- A scheduled order is Received from the moment it's paid. It gets the arrival alert (C1) and waits in **Later today**, showing "Pickup at {time}" and "Start by {time}".
- **Start-by time** = pickup time minus the fixed preparation time (contract A2: placeholder 10 minutes). It never moves.
- At the start-by time (S8), the order moves into Received with the start-by alert. Its status stays Received and the customer sees nothing.
- If it's placed after its start-by time has passed, it goes straight into Received with the arrival alert only (one alert, not two).
- The barista can start a Later today order early with "Start making" (B1 is allowed in either group). Once the server accepts Start making, the customer can no longer cancel. They can cancel again only if the barista taps "Undo" (B2), which puts the order back in Received.
- Everything else (cancel, swap or refund, mark unavailable, Menu screen effects) works the same in Later today. Changes there appear in the changes summary even when the group is collapsed.

### 2.5 Alerts and attention (Phase 2 design choice, contract §4 "tablet alert")

The contract names which events get a tablet alert. This section defines what the alert must achieve; sound and visuals are for Design.

| Alert | Events (contract ref) | Visible cue text on the card (T) | Clears when |
| --- | --- | --- | --- |
| Arrival | C1; orders that arrived while offline (§5.5); orders created before a pause, shown on reconnect (§5.6); orders that arrived while the tablet was reloading (rule 8) | "Just in" | A barista first touches the order (opens it or taps an action). Kept through a reload (rule 8) |
| Start-by | S8, including an S8 that happened while the tablet was reloading (rule 8) | "Time to start" (with "Start by {time}") | A barista first touches the order. Kept through a reload (rule 8) |
| Change to check | C3; C5; C6; S1; last item refunded by C6 or S1 (treated like C3, §5.1); the same events made while offline (§5.5) | "Check this order" | A barista taps "Got it" on that order (stored on the server, ground rule 4) |

Requirements for every alert:

1. **Never sound alone, never color alone.** Each alert has a sound, a visual marker that works without color (Design chooses: shape, icon, motion or position), and the cue text above.
2. **Persistent until handled,** as in the table. One "Got it" per order acknowledges every change marked on it at that moment; a later change marks it again.
3. **Reminder sound every 60 seconds** while any change waits for "Got it" (confirmed by the Chief of Staff). Arrival and start-by sounds play once.
4. **Two distinct sounds:** one for arrival and start-by, one for changes to check.
5. **Announced to assistive technology** (ground rule 7). Every announcement gives the order number, the status label, and the reason or flag label where there is one (4.3).
6. **Sound unlock:** T0 lets the browser play sound. If sound is still blocked, T1 shows "Order sounds are off." until it's fixed.
7. **No alert** for Running late (S2), Pickup overdue (S3), the closing sweep (S4), ordering hours (S9), or items made Unavailable by the barista's own B6 or B8 (confirmed by the Chief of Staff; the contract gives them none).
8. **"Just in" and "Time to start" survive a reload** (Build gap 4; TA9). They are not stored on the server (ground rule 4 stores only "Got it"). The tablet keeps them in its own browser storage, for today only: which orders it has already shown, and which of their cues a barista has cleared by touching the order. After a reload (T0, then T1):
   - an order the tablet had already shown keeps its cue exactly as it was: a cue not yet cleared shows again, a cleared cue stays cleared. No sound is replayed for it;
   - an order the tablet had never shown (it arrived while the tablet was reloading) gets the normal arrival alert, sound and "Just in", like an order that arrived while offline (§5.5);
   - an order the tablet had shown in Later today and that reached its start-by time while the tablet was reloading gets the normal start-by alert and "Time to start";
   - if the tablet's own record is missing (browser data cleared, or a replacement tablet), it shows no "Just in" or "Time to start" on orders already open and plays no arrival sounds for them, so a reload never floods the list with cues. Orders that arrive after that get cues as normal. "Check this order" is unaffected, because it comes from the server.
   The record is cleared at the end of the day. Whether Later today is collapsed stays session-only (TA8).

### 2.6 Per-order flow on the tablet

Statuses and transitions are the contract's (§2.1); this shows what the barista sees and taps.

```mermaid
flowchart TD
    A["C1: order paid. Arrival alert, cue Just in"] --> B{"Scheduled and before its start-by time?"}
    B -- Yes --> LT["Later today group. Pickup at time, Start by time"]
    LT -- "S8: start-by time reached. Start-by alert, cue Time to start" --> R
    LT -- "Start making early (B1)" --> BM
    B -- No --> R["Received group. Button: Start making"]
    R -- "Start making (B1)" --> BM["Being made. Undo on the card with seconds countdown. Button: Mark ready"]
    BM -- "Undo within 10 s (B2)" --> R
    BM -- "Mark ready (B3), only without Swap or refund needed" --> RD["Ready. Undo on the card with seconds countdown. Button: Mark picked up"]
    RD -- "Undo within 10 s (B4)" --> BM
    RD -- "S10 ready confirmed: Undo goes" --> RD2["Ready. Button: Mark picked up"]
    RD -- "Mark picked up within 10 s (B5): no ready confirmed" --> FIN
    RD2 -- "Mark picked up (B5)" --> FIN["Leaves list. Finished today: Picked up"]
    R -- "Customer cancels (C3)" --> CX["Canceled, Canceled by customer. Change alert, cue Check this order. Stays in place"]
    CX -- "Got it" --> FIN2["Finished today: Canceled"]
    R -- "B6 or B8 makes an item Unavailable" --> UN["See 2.7"]
    BM -- "B6 or B8 makes an item Unavailable" --> UN
    R -- "Ready-by time passes (S2)" --> LATE["Running late. Button: Add 5 min"]
    BM -- "Ready-by time passes (S2)" --> LATE
    LATE -- "Add 5 min (B7)" --> NEWT["Now ready around time. No flag until the new time passes"]
    NEWT -- "New time passes (S2)" --> LATE
    RD2 -- "Grace period passes (S3)" --> OD["Pickup overdue. Mark picked up still available"]
    OD -- "Mark picked up (B5)" --> FIN
    R -- "Closing sweep (S4)" --> SW["Canceled, Not made before closing. Straight to Finished today, no alert"]
    BM -- "Closing sweep (S4)" --> SW
    RD2 -- "Closing sweep (S4)" --> SW2["Canceled, Not picked up. Straight to Finished today, no alert"]
```

Happy path, step by step (ASAP order):

1. Customer pays (C1). The arrival alert plays; a card appears in Received with "Just in", "Order {n}", first name, "ASAP", "Ready around {time}", items with options, "Received", "Placed {time}" and "Start making".
2. Barista taps "Start making" (B1). The button shows it's working and can't be tapped again (§5.7). Once accepted, the card shows "Being made", "Started {time}", "Mark ready", and "Undo" with a seconds countdown ("{s} s left") on the card.
3. Barista makes the drinks and taps "Mark ready" (B3). The card shows "Ready", "Ready {time}", "Mark picked up", and "Undo" with its countdown. When the countdown ends and the order is still Ready, the server sends ready confirmed (S10): Undo goes, and the customer gets the Ready push and in-page alert.
4. Customer arrives. Barista finds the card in Ready and taps "Mark picked up" (B5). No confirmation (Chief of Staff answer). The card leaves the list and appears in Finished today with "Picked up {time}". There is no Undo. If this happens within the Ready countdown, no ready confirmed is sent, so no late push (§5.8).

### 2.7 Item unavailable from an order (B6 under OQ 3), swap or refund

```mermaid
flowchart TD
    S["Order is Received or Being made"] --> D["Barista opens order detail T2"]
    D --> M["Taps Mark unavailable on an item that is Normal or Swapped"]
    M --> C["Dialog T3: What can't you make? Whole item or one option"]
    C -- "Keep item" --> D
    C -- "Chooses whole item or one option" --> P["T3 names the affected items on this order and the other affected open orders, and the menu effect"]
    P -- "Keep item" --> D
    P -- "Mark unavailable, primary button" --> APPLY["Server applies as B8: menu item or option unavailable for new orders; every matching item in Received or Being made orders becomes Unavailable"]
    APPLY --> F["Each affected order: Swap or refund needed. Waiting for first name, m min left. Each Unavailable item named in its own row. Mark ready blocked"]
    F --> W{"For each Unavailable item"}
    W -- "Customer swaps (C5)" --> SW["Change alert. New item, Swapped, Swapped from old item. Cue Check this order"]
    W -- "Customer refunds (C6) or choice window ends (S1)" --> IR["Change alert. Item refunded. Cue Check this order"]
    W -- "Customer cancels, Received only (C3)" --> CX["Canceled, Canceled by customer. Change alert"]
    IR --> Q2{"Any item left to make?"}
    Q2 -- No --> AU["Canceled, All items unavailable. Change alert. Stays until Got it"]
    Q2 -- Yes --> Q
    SW --> Q{"Any item still Unavailable?"}
    Q -- Yes --> F
    Q -- No --> OK["Flag gone. Mark ready can be used"]
    SW -- "Swapped-in item runs out too (OQ 11)" --> M
```

Steps:

1. The barista opens the order (T2). Each item that is Normal or Swapped has "Mark unavailable". Items that are Unavailable or Item refunded don't have it, and nor does any item in a Ready, Picked up or Canceled order (§5.1).
2. They tap "Mark unavailable". The dialog T3 asks "What can't you make?" and lists the choices: the whole menu item ("{menu item}, whole item") and each option on that item ("{option} only"). Nothing is selected yet, and "Mark unavailable" is blocked until a choice is made, with the reason shown. If the item has no options, the whole item is selected for them. For a swapped item, the menu item is the swapped-in one.
3. Once a choice is selected, T3 shows everything it will affect before anything happens (OQ 3):
   - the items on this order that will become Unavailable (more than one if, say, two items use oat milk);
   - the other open orders it affects, by order number and first name, or "No other open orders include it.";
   - the menu effect: customers can't order it until it's made available on the Menu screen.

   The list counts only items in Received or Being made orders whose item state is Normal or Swapped (§2.5).
4. The barista confirms with "Mark unavailable" (primary, not styled as destructive: Design Systems). Or they back out with "Keep item", which changes nothing.
5. The server applies it exactly as B8 (§2.5). Every affected order shows "Swap or refund needed. Waiting for {first name} ({m} min left)." once per order, using the window that ends soonest. Each Unavailable item is named in its own row with "Unavailable" (and "Swapped from {old item}" if it was swapped, §2.4). "Mark ready" is blocked, with the reason shown. The message strip confirms the menu result. The barista can keep making the other items. These orders get no alert, because the barista caused the change.
6. Outcomes per item:
   - **Swap (C5):** change alert. The item shows the new item, "Swapped" and "Swapped from {old item}", marked until "Got it".
   - **Item refund (C6), or no answer when the choice window ends (S1):** change alert. The item shows "Item refunded" and must clearly read as not to be made. The payment lines update ("Partly refunded", "Total refunded {amount}").
   - **Customer cancels (C3, Received only):** as 2.8.
7. When no item is Unavailable, the flag goes and "Mark ready" can be used.
8. If every item ends up Item refunded, the order is Canceled with "All items unavailable" and treated like C3: marked, kept in place until "Got it" (§5.1).
9. The menu item or option is made available again later on the Menu screen (2.11). That changes no open order (B9).

### 2.8 Customer cancellation and "Got it"

1. The customer cancels a Received order (C3). Change alert. The card stays where it was with "Canceled", "Canceled by customer", "Canceled {time}" and the cue "Check this order". "Start making" is replaced by "Got it" (§5.2, §6).
2. If the barista tapped "Start making" at the same moment and the cancel won (§5.8), they see the barista refusal message, "Order {n} changed before your tap went through. It's now Canceled.", and the same canceled card.
3. The barista taps "Got it". The acknowledgement is stored on the server (ground rule 4) and the order moves to Finished today. The customer sees nothing.

### 2.9 Running late and Add 5 min (§5.3)

1. The ready-by time passes on a Received or Being made order (S2). The card shows "Running late" and "Add 5 min" next to the main action. There is no alert.
2. The barista taps "Add 5 min" (B7). The ready-by time moves 5 minutes later. The flag goes and the card shows the time-added line "Now ready around {time}." On ASAP orders it replaces "Ready around {time}", so there is only ever one ready-by line. Scheduled orders keep "Pickup at {time}" with the time-added line under it (§3).
3. If the new time also passes, "Running late" and "Add 5 min" come back (S2) and the time-added line goes. On ASAP orders the ready-by line then shows "Ready around {time}" with the current (moved) ready-by time, alongside "Running late", so there is still exactly one ready-by line. Scheduled orders show "Pickup at {time}" only. There is no limit on taps.
4. If the barista does nothing, the flag stays until the order is Ready or Canceled.
5. Undoing Mark ready (B4) on an order past its ready-by time brings the flag back.

### 2.10 Pickup overdue (§5.4)

1. A Ready order passes the pickup grace period (S3). The card shows "Pickup overdue", and the sort already puts it at the top of Ready. There is no alert. The customer gets their reminder (contract S3).
2. When the customer arrives, the barista taps "Mark picked up" as normal. There is no other action, because the barista can't cancel (brief decision 5).
3. At closing, the sweep cancels the order with "Not picked up" (S4).

### 2.11 Menu screen: mark unavailable and make available (B8, B9; confirmed OQ 14)

1. **Entry:** "Menu" on T1. When anything is unavailable, the link shows the count: "Menu ({count} unavailable)".
2. **T5 lists every menu item, in menu order, each with its options.** Each menu item and each option shows "Unavailable" when it is off, and one button: "Mark unavailable" when it's available, "Make available" when it isn't. A single option (for example "Oat milk") is one entry, wherever it is offered (§2.5).
3. **Mark unavailable (B8):** the dialog T6 names the open orders it will affect, or says "No open orders include it.", then shows the menu effect. The barista confirms with "Mark unavailable" (primary) or backs out with "Keep available". On confirm:
   - the entry shows "Unavailable";
   - every affected order shows as in B6 (2.7 step 5), with no alert;
   - the message strip confirms the result.
4. **Make available (B9):** one tap, no dialog, because it is safe and changes no order. The button shows progress. On success the entry loses "Unavailable" and the strip shows "{menu item} is available again." or "{option} is available again." Items already Unavailable on open orders stay Unavailable and their choice windows carry on. T5 says so, so the barista doesn't expect otherwise.
5. Available at any time, with or without an order. While offline, the buttons can't be used (§5.5).
6. "Back to orders" returns to T1.

### 2.12 Undo (OQ 1, B2, B4, S10)

1. After "Start making" or "Mark ready" succeeds, the card itself shows "Undo" and a countdown, "{s} s left", from 10 to 0. Undo is never a toast or message strip (Design Systems). The countdown is text, so it doesn't rely on color or motion.
2. Tapping "Undo" (B2 or B4) moves the order back one step. "Started {time}" or "Ready {time}" is cleared. After B4 no ready confirmed is sent, so there is no Ready push.
3. Undo disappears when:
   - the countdown reaches 0;
   - ready confirmed arrives (S10, after Mark ready);
   - the order changes by another route (for example S1 cancels it, or "Mark picked up" is tapped during the Ready countdown);
   - the tablet goes offline.
4. If the Undo request reaches the server after the window has closed, the server refuses it and the card shows "Too late to undo. Order {n} is {status}." If the Undo is refused because the order moved on another way (for example it crossed with S1), the card shows the barista refusal message instead: "Order {n} changed before your tap went through. It's now {status}."
5. There is no Undo for "Mark picked up", "Mark unavailable", "Make available", "Add 5 min" or "Got it".

### 2.13 Ordering hours and closing sweep (S9, S4; proposal OQ 15, confirmed OQ 4)

1. **Ordering hours end** 30 minutes before closing, and start again at opening time (S9). The tablet shows nothing extra: its normal list, or its normal empty state when there are no orders (Chief of Staff answer). Existing orders carry on.
2. **At closing,** the sweep cancels every order not Picked up or Canceled (S4). Each goes straight to Finished today with "Canceled", "Not made before closing" or "Not picked up", and "Canceled {time}", with no alert and no "Got it" (§5.4). Any change still waiting for "Got it" on a swept order is cleared with it (2.3 rule 3); in Finished today its items keep their item states ("Swapped", "Swapped from {old item}", "Item refunded", "Unavailable") with no "Check this order" cue.
3. If the barista taps an action at the same moment and the sweep wins (§5.8), the message strip shows the barista refusal message ("Order {n} changed before your tap went through. It's now Canceled.") and the order is in Finished today. If "Mark picked up" won, the sweep skips the order.
4. After the sweep, T1 shows its normal empty state, unless an order that was already Canceled is still waiting for "Got it" (2.3 rule 3). That order stays in place with its cue, the changes summary and the 60-second reminder until the barista taps "Got it"; then T1 shows its empty state.

### 2.14 Offline, reconnecting and the ordering pause (§5.5, S5, S6)

```mermaid
flowchart TD
    FL["First load, can't reach server"] --> FLM["Can't load orders. The tablet is offline. Retries automatically"]
    FLM -- "Connected" --> ON
    ON["Online. Normal service"] -- "Connection lost" --> OFF["Tablet offline. Last updated time. Orders may be out of date. Order and menu actions can't be used. Undo removed"]
    OFF --> RC["Reconnecting… Retries automatically"]
    RC -- "Offline more than 2 min, tablet's own count" --> P["Adds: Customers can't order ahead until the tablet is back online. S5"]
    P --> RC
    RC -- "Connection back" --> FE["Fetch all open orders and stored acknowledgements. Actions still blocked until fetched"]
    FE --> AL["Arrivals, cancellations, swaps and refunds from the offline time get their normal alerts and cues"]
    AL --> BO{"Server pause state fetched on reconnect: was ordering paused?"}
    BO -- Yes --> M1["Back online. Customers can order again. S6"]
    BO -- No --> M2["Back online."]
    M1 --> ON
    M2 --> ON
```

1. **First load fails:** "Can't load orders. The tablet is offline." with automatic retry and no "Last updated" (§5.5).
2. **Goes offline:** the persistent banner shows "Tablet offline. Last updated {time}. Orders may be out of date." Every card stays visible.
   - **Can't be used, with the reason shown:** every order and menu action ("Start making", "Mark ready", "Mark picked up", "Undo", "Mark unavailable", "Add 5 min", "Make available") and "Got it" (contract §5.5).
   - **Still works:** opening orders, Finished today, the Menu screen (view only) and scrolling.
   - **Keeps counting locally:** "{m} min left" keeps counting down to each choice window's end time, which the tablet already has. The banner's "may be out of date" warns that the outcome may differ. When the local countdown reaches a window's end while offline, the minutes stop and the flag detail reads "Swap or refund needed. Waiting for {first name}" with "Time's up. Waiting to reconnect." as its next line (OC-38). The offline banner's "may be out of date" stays until reconnect. On reconnect, the tablet shows the server's result (swap, item refund or still waiting).
   - **Not refreshed:** Running late and Pickup overdue, because the server works out flags (ground rule 8). "May be out of date" covers this.
3. **Reconnecting:** "Reconnecting…" shows with the banner. It's automatic, and no actions are queued to send later (§5.5).
4. **Ordering paused:** after 2 minutes offline by the tablet's own count, it adds "Customers can't order ahead until the tablet is back online." (S5). This count drives only that line while offline. It never decides the back-online wording.
5. **Back online:**
   - the tablet fetches all open orders and the stored acknowledgements (not a replay). While it fetches (T1-6), the connection is back but the cards aren't current yet: the banner shows "Reconnecting…" without the "Tablet offline…" line (the paused line, if shown, stays until the fetch finishes, S6), and every order and menu action and "Got it" stay blocked with the reason "Can't be used until the tablet is back online." (`blocked.refreshing`), not the offline reason (UI T5). "Back online" in the glossary means connected **and** fetched, so this wording stays true. When the fetch finishes, the blocked reasons go and the back-online message shows;
   - offline-time arrivals get the arrival alert, and offline-time cancellations, swaps and item refunds get the change alert and cue until "Got it";
   - it then shows "Back online. Customers can order again." if the pause state it fetches from the server says ordering was paused (S6), or "Back online." if it wasn't.
   - An action sent just before the drop shows the server's state. If it didn't apply, the barista refusal message is shown (§5.5, §5.8). It never shows a success it didn't receive.
6. **When the order server starts (confirmed 2026-12-05b, Build S3):** until a tablet connects, the server counts the tablet as offline from the moment it starts. If no tablet connects within 2 minutes, ordering pauses (S5) and customers see the paused banner (phone P0-2; outside ordering hours they see the closed banner instead). This is intended: with no tablet, nobody would see paid orders.
   - **Tablet opened after that (T0, T1-1):** its first connection resumes ordering (S6), and customers who saw the paused banner get "Ordering ahead is back on…" on their phones. The tablet itself shows **no** back-online message: T1d-4 and T1d-5 are only for reconnecting after the list had loaded. The barista simply sees the list (T1-3 to T1-5), including any orders paid in the first 2 minutes, with their arrival alerts.
   - **Server restarted during the day while the tablet is open:** the tablet shows offline and "Reconnecting…" (T1d-1, T1d-2) and normally reconnects within seconds, so ordering doesn't pause. If the server was down long enough for the tablet's own 2-minute count to add the paused line (T1d-3), the back-online wording still comes from the server's pause state, as in step 5; a just-restarted server hasn't paused yet, so the tablet shows "Back online." Both statements were true at the time (customers couldn't order while the server was down, and they can now).

7. **Rejected token on reconnect (2026-12-10a).** If the tablet reconnects and the server rejects its device token (the passcode was changed), this is not "offline": no offline banner, no "Reconnecting…". The tablet shows the passcode step with "You've been signed out." (T0-5, passcode.md 2.3 C) and, after a correct passcode, treats the return as a reconnect (T0-16, step 5 above). A reconnect with a valid token is unchanged.

### 2.15 Action results that aren't success

| Situation | What the tablet does | Contract ref |
| --- | --- | --- |
| Duplicate tap (the order is already in the requested state) | Nothing extra; the current state is shown quietly | §5.7 |
| Conflict (the order changed first, including Start making vs cancel, and sweep vs Mark picked up) | Card updates to the current state; message strip shows the barista refusal message: "Order {n} changed before your tap went through. It's now {status}." | §5.8 |
| Mark ready refused because an item on the order became Unavailable first (B6 or B8 reached the server before B3; Build gap 5) | The status hasn't changed, so the general message alone would read oddly. The card updates (OC-36: the flag, each Unavailable item, "Mark ready" blocked with its reason). The message strip shows the barista refusal message **followed by** the blocked reason as its second line: "Order {n} changed before your tap went through. It's now Being made." then "Can't mark ready until {first name} chooses a swap or refund." (`refusal.barista` + `blocked.mark_ready`, OC-48). No extra alert or sound; the B6 or B8 announcement (`a11y.unavailable`) is made as usual. The reverse case, B3 first: the order is Ready, so B8 doesn't touch it (§2.5) and a B6 from T3 on it gets T3-6 ("It's now Ready.") | §5.8, B3, B6, B8 |
| Undo after the 10 s window | "Too late to undo. Order {n} is {status}." | OQ 1, S10, §5.8 |
| Undo refused because the order moved on another way (for example crossed with S1) | The barista refusal message: "Order {n} changed before your tap went through. It's now {status}." | §5.8 |
| Server error or no reply while connected | The button returns to normal; "Couldn't update Order {n}. Try again." with "Try again". If the result is unknown, the tablet re-fetches the order before allowing another tap. | §1 rule 1, §5.5 |
| Menu action fails | "Couldn't update the menu. Try again." with "Try again" | B8, B9 |
| Offline | Actions can't be used (2.14) | §5.5 |

**When these messages clear:** refusal and failure messages (the barista refusal message, with its second line when it has one, "Too late to undo…", "Couldn't update Order {n}…", "Couldn't update the menu…") are never cleared by a timer, so they can't vanish unread. They stay until the barista's next action: on that order if the message is shown inline for one order (exact rule below, 2026-12-07c), or anywhere if it's shown for the whole screen (the card has left the board, OC-31). "Try again" messages also clear when the retry succeeds. Confirmations ("Order {n} moved to Finished today.", the menu results) clear by themselves. The placement and component per message are in Design System patterns.md §18 "Tablet message strip" (DS 0.2.0 OQ 5); where its "Clears" wording is shorter, the rule below decides.

**Inline order messages: what clears them (2026-12-07c).** This applies to every refusal or failure message shown inline for one order, on its card (T1a) or in T2: the barista refusal message (T1f-1, OC-16, OC-20, OC-34, T3-6), its two-line form with `blocked.mark_ready` (OC-48), "Too late to undo. Order {n} is {status}." (OC-15) and "Couldn't update Order {n}. Try again." (T1f-3, OC-24). OC-48 follows the same rule as the others; both of its lines always clear together.

1. **One message per order, wherever that order is shown.** The message belongs to the order, not to the screen it appeared on. It shows on the order's card on T1 and, while that order is open, in T2, in the same place (above the actions). Opening T2 and closing it again doesn't clear it. A new message for the same order replaces the old one, so an order never shows more than one. Different orders can each show their own message at the same time.
2. **The barista's next action on the same order, on the card or in T2, clears it.** An "action" is a control that sends a request for this order: "Start making", "Mark ready", "Mark picked up", "Undo", "Add 5 min", "Got it", "Try again", and confirming "Mark unavailable" in T3 for one of its items. The message stays while that action is in progress (so a "Try again" inside it keeps its place and shows its progress), then:
   - the action succeeds, or is refused quietly as a duplicate (§5.7): the message clears;
   - the action is refused or fails: the new message replaces the old one (rule 1).
3. **These are not actions and leave the message in place:** opening T2 (the card, the "Order {n}" link or the changes summary), "Close", opening T3 and then "Keep item", expanding or collapsing Later today, going to T4 or T5 and back, scrolling, moving focus, and tapping a blocked (`aria-disabled`) control, which sends nothing. So tapping the blocked "Mark ready" again on OC-48 keeps the message; its reason is shown beside it anyway.
4. **An action on a different order doesn't clear it.** Baristas work across several cards at once, and a message on Order 40 mustn't vanish unread because they started Order 41. Menu actions (B8 and B9 on T5 and T6) aren't actions on the order either; if B8 changes this order, rule 5 applies.
5. **The order changing on its own clears it only when the message is no longer true.** When the order changes after the message appeared, by something other than the barista's own action on it (C3, C5, C6, S1, S4, B8 from the Menu screen, or the state fetched after a reconnect), the message clears, with no announcement of its own, if:
   - the order's status is no longer the `{status}` the message names (barista refusal message, "Too late to undo…"); or
   - for OC-48, "Mark ready" is no longer blocked (every Unavailable item has been swapped or refunded); or
   - for "Couldn't update Order {n}. Try again.", the order's status has changed (the retry no longer applies to it).

   The change brings its own alert, cue and "Got it" where it has one (2.5, OC-40 to OC-43, OC-19), so the barista still learns what happened. Changes that leave the message true don't clear it: Running late (S2), Pickup overdue (S3), the minutes left counting down, a refund being confirmed (S7), or a swap that leaves another item on the order still Unavailable. Example: OC-48 is showing and Priya swaps the latte (C5): the swap's change alert plays, "Mark ready" can be used again, and both message lines go.
6. **A reload clears it.** Messages aren't kept through a reload (unlike cues, 2.5 rule 8). The reloaded card shows the server's current state, including any blocked control with its reason, so nothing the barista needs is lost. Going offline and reconnecting doesn't clear a message by itself; rule 5 applies to the state fetched on reconnect.
7. **Never a timer**, as above.

**Focus when an inline order message appears (2026-12-07c).** Confirmed: focus is never moved to an inline message. It announces itself once through its own `role="alert"` (DS patterns.md §18), and keeping focus where it was keeps the board steady while the barista works (section 9, "keep the list stable while it's being touched").

1. **Focus stays on the control the barista tapped, while it is still on screen**, whether it can still be used (T1f-1 "Start making") or is now blocked, when it stays focusable as `aria-disabled` and is described by its blocked reason (OC-48 "Mark ready"). For T3-6, the tapped control is the item's "Mark unavailable" in T2 that opened T3, as for any dialog closing.
2. **If that control is gone** (OC-20: "Start making" replaced by "Got it"; OC-16 and OC-15: "Undo" gone; "Try again" after it succeeds; T3-6 when the item row no longer has "Mark unavailable"), focus moves to the order's main action now shown in the same card or T2 (2026-12-07d). The main action is the first of these that the order shows, in this order of preference:
   1. **its primary button, if it can be used** ("Start making", "Mark ready" or "Mark picked up");
   2. **"Got it"**, whenever the order shows it, even though it isn't a primary button (OC-20 and T3-6 on a Canceled order waiting for "Got it": focus goes to "Got it");
   3. **its primary button shown blocked** (`aria-disabled`, described by its blocked reason, as in rule 1; for example "Mark ready" on OC-36 with no "Got it");
   4. **any other action left for the order**, the first in reading order (for example "Add 5 min" on the card, or another item's "Mark unavailable" in T2);
   5. **if the order has no action left**, the card's "Order {n}" link on T1, or the T2 heading in T2 (for example T3-6 when T2 is read-only).

   Offline (2.14) doesn't change the order: blocked controls stay focusable, so the same choice is made. Rule 2 applies only while the order's card is still on the board, or in T2; if the action took the card off the board, rule 5 applies instead.
3. **If the card has left the board** (the page-level message, OC-31), focus moves to that page-level message, made focusable for this (`tabindex="-1"`), so focus is never lost. This is the only case where focus goes to a message.
4. **A message clearing never moves focus.** No scroll position changes because a message appears or clears. A card leaving the board takes its message with it; that is not a message clearing, and rule 5 decides where focus goes.
5. **If the card leaves the board while focus is in it, with no page-level message (2026-12-07e).** When an order's card leaves T1 while focus is on the card or a control in it, and rule 3 doesn't apply, focus moves to the first of these still on T1:
   1. **the next card in the same group**, that is the card that now follows the place where the removed card was, in the group's sort order (2.3);
   2. **the previous card in that group**, if the removed card was the last one;
   3. **that group's heading**, which stays when the group is empty (2.3 rule 7); for Later today, its show and hide button;
   4. **the list heading** ("Orders", the T1 heading), for example when the board now shows its empty state (T1-3, T1-4).

   On a card, focus lands on its "Order {n}" link, the card's first control, so a screen reader names the order. A heading that takes focus this way is made focusable for it (`tabindex="-1"`). This is the same move as OC-18 and applies whatever took the card off the board, including when that action also cleared a message: "Got it", or "Try again" after a failed "Got it", on a Canceled order (OC-19, OC-20, OC-24, OC-43, OC-44); "Mark picked up", or "Try again" after a failed "Mark picked up" (T1f-3), on a Ready order, including one showing "Too late to undo. Order {n} is Ready." (OC-15) or "It's now Ready." (OC-16, T3-6); the state fetched after a reconnect (OC-34); and the closing sweep (OC-29, OC-30). If focus wasn't in the card (for example the barista had moved on to another card), focus stays where it is.

   **In T2:** the order leaving the board doesn't close T2 (2.16). T2 shows the final state, read-only, and focus follows rule 2 (preference 5, the T2 heading). When the barista then taps "Close", the card is no longer there, so focus on T1 goes where this rule would have sent it, from the place the card had.

### 2.16 Exits (no dead ends)

| Where | Ways out |
| --- | --- |
| T0 Start | "Show orders" to T1, or the first-load offline state, which retries and leads to T1. With the passcode step: a correct passcode and "Show orders" lead to T1; the lockout ends by itself (passcode.md 2.4). |
| T1 Order list | Order card to T2; "Finished today" to T4; "Menu" to T5; changes summary to the next marked order. |
| T2 Order detail | "Close" to T1; the card actions are here too; "Mark unavailable" to T3. If the order leaves the list while open, T2 stays open showing the final state, with "Close". |
| T3 Mark unavailable (order) | "Mark unavailable" or "Keep item"; both return to T2. |
| T4 Finished today | "Back to orders" to T1; each order opens a read-only T2. |
| T5 Menu screen | "Back to orders" to T1; "Mark unavailable" to T6. |
| T6 Mark unavailable (menu) | "Mark unavailable" or "Keep available"; both return to T5. |
| Every order | Reaches Finished today through Picked up, "Got it" on Canceled, or the closing sweep (§2.2). |

---

## 3. State inventory

**C** = contract or glossary copy (word for word). **T** = tablet copy (section 4).

**State IDs** (DS 0.2.0 OQ 1) mirror the phone's P-IDs: `{screen or component}-{n}`, numbered top to bottom. T0, T1, T1b, T1c, T1d, T1f, T2, T3, T4, T5 and T6 use the IDs in 2.1 (for example T1-3, T1c-2). Order card rows use **OC**, apply to both the card (T1a) and the detail (T2), and are numbered in one run across 3.2 and 3.3 (OC-1 to OC-48). The T1f rows also run across 3.1 and 3.3 (T1f-1 to T1f-4). IDs are for tracing only and never appear on screen. New rows get the next free number; existing IDs are never reused or renumbered.

**Refusal and failure messages** anywhere in this section ("Order {n} changed before your tap went through…", "Too late to undo…", "Couldn't update…", "Couldn't load the menu…") are never cleared by a timer. They stay until the barista's next action, as set out in 2.15 (DS 0.2.0 OQ 5).

### 3.1 App-level, list, connection and menu states

| ID | Screen or component | State | Trigger | What the barista sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T0-1 | T0 Start | Ready to open | App opened or reloaded | Heading and one large button | T: "Orders"; "Tap Show orders so the tablet can play order sounds."; "Show orders" | Show orders | §4 "tablet alert" |
| T0-2 | T0 Start | Getting ready (passcode check) | App opens with no stored device token; the tablet asks the server whether a passcode is needed | Heading and one line; no actions | T: "Getting ready…" (`passcode.checking`) | None; automatic | none (passcode feature) |
| T0-3 | T0 Start | Can't reach the server at T0 | T0-2 and the server can't be reached | As T1-2, polite, retries automatically | C: "Can't load orders. The tablet is offline."; T: "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi." | None needed | §5.5 (first load) |
| T0-4 | T0 Start | Passcode step, first use | No valid token; the server needs a passcode. Focus: the passcode field | Heading, field, "Show passcode", "Show orders" | T: "Barista passcode"; "Enter the passcode to use this tablet. Tap Show orders so it can play order sounds."; "Passcode"; "6 to 8 digits. Ask the cafe owner or manager if you don't have it."; "Show passcode"; "Show orders" | Enter and submit | none |
| T0-5 | T0 Start | Passcode step, signed out | A stored token was rejected (at load, or on reconnect mid-session), or the tablet never had a token but the order list had already loaded when the server began to want one (a tablet that never had a token and no list shows T0-4 instead; passcode.md 2.3 C step 7). The list and every other screen go; focus: the message (Focused, no role) | As T0-4 with a four-line message above the field | T: "You've been signed out."; "This tablet needs the passcode again. Enter it to continue."; "Anything you tapped just before this may not have gone through. Check the list once you're back in."; "If this tablet isn't back within 2 minutes, customers can't order ahead." | Enter and submit | none |
| T0-6 | T0 Start | Passcode, entering | Typing, pasting, or show or hide | Digits masked or shown | T: "Show passcode" / "Hide passcode" | Submit | none |
| T0-7 | T0 Start | Passcode, not a valid entry | Fewer than 6 or more than 8 characters, or a non-digit; not counted as a try | Message under the field; entry kept; urgent live | T: "Enter 6 to 8 digits, numbers only." | Fix and submit | none |
| T0-8 | T0 Start | Passcode, checking | Valid entry submitted | Button busy, can't be tapped twice; the field is read-only. Only the field and "Show orders" are blocked: "Show passcode" / "Hide passcode" stays usable | T (screen reader): "Checking…" | Wait; show or hide the digits | none |
| T0-9 | T0 Start | Wrong passcode | Server says wrong, tries remain (the cafe-wide count of wrong tries resets as in passcode.md 3.1 rule 7; wording unchanged) | Field cleared; message; urgent live | T: "That passcode isn't right. {n} tries left." / "That passcode isn't right. 1 try left before a 1-minute wait." | Try again | none |
| T0-10 | T0 Start | Locked out | Fifth wrong try | Inline message under the field (focus stays in the field; urgent live once); field and "Show orders" can't be used; countdown. "Show passcode" / "Hide passcode" stays usable | T: "Too many wrong tries. Wait 1 minute, then try again."; "Try again in {s} s." | Wait; show or hide the digits | none |
| T0-11 | T0 Start | Locked out on arrival | App opens or reloads during a lockout | Same words as T0-10, but as an Error banner above the heading; focus: the banner (Focused). Field and "Show orders" can't be used; "Show passcode" usable. When it ends, the banner is removed and focus moves to the field | As T0-10 | Wait; show or hide the digits | none |
| T0-12 | T0 Start | Lockout ended | Countdown reaches 0 | Field and button usable; one line; polite live, without moving focus away from the field. Focus: the field if the T0-11 banner had focus (it moves there); after an inline lockout (T0-10, T0-17) nothing is removed, so focus stays where it is | T: "You can try again now." | Enter and submit | none |
| T0-13 | T0 Start | Connection lost during the check | Connection drops or no reply after submit | Entry kept; urgent live | T: "Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again." | Submit again | §5.5 |
| T0-14 | T0 Start | Server failure during the check | Server error while connected | Entry kept; urgent live | T: "Couldn't check the passcode. Tap Show orders to try again." | Submit again | none |
| T0-15 | T0 Start | Passcode accepted | Server issues the device token | T1-1; no message | None | None | none |
| T0-16 | T0 Start | Back in after a mid-session sign-out | T0-15 when the list had been showing | As a reconnect: T1-6, then T1d-4 or T1d-5 | C: "Reconnecting…", "Back online." / "Back online. Customers can order again." | None | S5, S6, §5.5 |
| T0-17 | T0 Start | Passcode step, signed out and locked out together | T0-5 and a lockout apply at once (fifth wrong try while T0-5 shows, or the step opens signed out during a lockout) | T0-5 keeps the page-level focus at the top; the lockout is the T0-10 inline message under the field (never a second focused banner). Field and "Show orders" can't be used; "Show passcode" usable | T: the four T0-5 lines; then "Too many wrong tries. Wait 1 minute, then try again."; "Try again in {s} s." | Wait; show or hide the digits | none |
| T1-1 | T1 Order list | Loading, first load | After T0 | Loading message; no actions | T: "Loading orders…" | None; automatic | §5.5 |
| T1-2 | T1 Order list | Error, first load offline | Server unreachable before anything loaded | Message; automatic retry; no "Last updated" | C: "Can't load orders. The tablet is offline."; T: "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi." | None needed | §5.5 (first load) |
| T1-3 | T1 Order list | Empty | No active orders and nothing in Later today, including outside ordering hours and after the sweep | Empty message; Finished today and Menu links still there | T: "No orders right now."; "Orders appear here as soon as customers pay." | Finished today; Menu | C1, S9, OQ 15 |
| T1-4 | T1 Order list | Empty now, Later today has orders | Received, Being made and Ready empty; Later today not empty | Message naming the next scheduled order | T: "Nothing to make right now."; "Next: Order {n} for {first name}, start by {time}." | Open it; Start making early | §2.2 Later today rule, S8 |
| T1-5 | T1 Order list | Populated | Active orders exist | Groups per 2.3, clock, links | C: "Received", "Being made", "Ready", "Later today"; T: "Later today ({count})" | Card actions | §2.2 |
| T1-6 | T1 Order list | Refreshing after reconnect | Connection back, fetching open orders and acknowledgements | Cards stay. The banner shows "Reconnecting…"; the "Tablet offline…" line goes once connected. The paused line, if shown, stays until the fetch finishes, because ordering resumes only after it (S6). Order and menu actions and "Got it" stay blocked until the fetch finishes, with the refreshing reason (not the offline one). The same applies on T2 and T5. Then T1d-4 or T1d-5 | C: "Reconnecting…"; T: "Can't be used until the tablet is back online." (`blocked.refreshing`) | None | §5.5 |
| T1-7 | T1 Order list | Ordering hours end or start | S9 | Nothing extra | None | None | S9, OQ 15 |
| T1-8 | T1 Order list | Sound blocked | Browser refused to play sound | Persistent notice | T: "Order sounds are off."; "Turn on sounds" | Turn on sounds | 2.5 rule 6 |
| T1-9 | T1 Order list | Populated, one or two groups empty | Received, Being made or Ready has no orders while another of them has orders (UI T1) | The empty group keeps its heading in place, with no cards and no text under it (2.3 rule 7). Nothing extra is announced | C: the group heading only ("Received", "Being made" or "Ready"); no empty-state text | None | §2.2 |
| T1b-1 | T1b Changes summary | Hidden | No change waiting for "Got it" | Nothing | None | None | Ground rule 4 |
| T1b-2 | T1b Changes summary | Shown | One or more orders have changes waiting, including in collapsed Later today | Count of **orders** with changes waiting (each order once, however many changes it has), visible from anywhere on T1 | T: "1 order to check" / "{count} orders to check" (`changes.one` / `changes.many`) | Tap: go to and open the next marked order | C3, C5, C6, S1, §5.5 |
| T1c-1 | T1c Later today | Collapsed with orders | Scheduled orders before their start-by time, and either the app has just loaded (collapsed is the default on load) or the barista collapsed it | Heading with count; next start-by. Stays collapsed until the barista expands it (2.3) | C: "Later today"; T: "Later today ({count})", "Next start by {time}" | Expand | §2.2 Later today rule |
| T1c-2 | T1c Later today | Expanded | Barista expands; stays expanded until collapsed or the app is reloaded (2.3) | Cards by pickup time, each with pickup and start-by. Stays expanded until the barista collapses it or the app is reloaded (then collapsed again, 2.3) | C: "Pickup at {time}", "Start by {time}" | Collapse; card actions | §3, §2.2 |
| T1c-3 | T1c Later today | Empty | No scheduled orders waiting | Group not shown | None | None | §2.2 |
| T1d-1 | T1d Connection banner | Offline | Connection lost after a load | Persistent banner; order and menu actions can't be used, with reason | C: "Tablet offline. Last updated {time}. Orders may be out of date."; T: "Can't be used while the tablet is offline." | None needed | §5.5 |
| T1d-2 | T1d Connection banner | Reconnecting | Offline and retrying | Reconnecting line with the banner | C: "Reconnecting…" | None | §5.5 |
| T1d-3 | T1d Connection banner | Offline, ordering paused | Offline more than 2 minutes (tablet's own count) | Extra line | C: "Customers can't order ahead until the tablet is back online." | None | S5, OQ 8 |
| T1d-4 | T1d Connection banner | Back online after a pause | Reconnected and fetched; server pause state says ordering was paused | Short message, clears itself; offline-time changes alerted | C: "Back online. Customers can order again." | None | S6, §5.5 |
| T1d-5 | T1d Connection banner | Back online, no pause | Reconnected and fetched; server pause state says ordering wasn't paused | Short message, clears itself | C: "Back online." | None | §5.5 |
| T1f-1 | T1f Message strip | Conflict refused | Barista action refused because the order changed first | Message; card shows current state. Message stays until the barista's next action, never on a timer (2.15) | C: "Order {n} changed before your tap went through. It's now {status}." | None needed | §5.8 |
| T1f-2 | T1f Message strip | Duplicate refused | Repeated tap; order already in requested state | Nothing extra | None ("refused quietly") | None | §5.7 |
| T1f-3 | T1f Message strip | Action failed | Server error or no reply while connected | Message with retry; card shows the server's last known state. Message stays until the barista's next action or a successful retry, never on a timer (2.15) | T: "Couldn't update Order {n}. Try again."; "Try again" | Try again (re-checks first if the result was unknown) | §1 rule 1, §5.5 |
| T4-1 | T4 Finished today | Empty | Nothing finished today | Message | T: "No finished orders yet today." (`finished.empty`) | Back to orders | B5 |
| T4-2 | T4 Finished today | Populated | Picked up orders, acknowledged cancellations, swept orders | Read-only list, most recent first; status, reason label if Canceled, timestamp | C: "Finished today", "Picked up", "Picked up {time}", "Canceled", "Canceled {time}", reason labels | Open (read-only T2); Back to orders | B5, C3, S4, §5.4 |
| T5-1 | T5 Menu screen | Loading | Opened | Loading message | T: "Loading menu…" | Back to orders | B8, B9 |
| T5-2 | T5 Menu screen | Load error | Menu can't be fetched while connected | Message with retry | T: "Couldn't load the menu. Try again."; "Try again" | Try again; Back to orders | B8, B9 |
| T5-3 | T5 Menu screen | All available | Nothing marked unavailable | Full menu; every entry shows "Mark unavailable" | C: "Menu", "Mark unavailable"; T: "Mark anything you can't make right now. Customers can't order it until you make it available again." | Mark unavailable; Back to orders | B8, OQ 14 |
| T5-4 | T5 Menu screen | Some unavailable | One or more menu items or options are off | Those entries show "Unavailable" and "Make available"; count on the T1 link | C: "Unavailable", "Make available"; T: "Making something available again doesn't change open orders."; T1 link: "Menu ({count} unavailable)" | Make available; Mark unavailable on others | B8, B9, §2.5 |
| T5-5 | T5 Menu screen | Make available in progress | "Make available" tapped | Button shows progress; can't be tapped twice | T (screen reader): "Updating…" | Wait | B9, §5.7 |
| T5-6 | T5 Menu screen | Made available | Server accepts B9 | "Unavailable" removed; message; open orders unchanged | T: "{menu item} is available again." / "{option} is available again." | None | B9 |
| T5-7 | T5 Menu screen | Menu action failed | Server error | Entry unchanged; message | T: "Couldn't update the menu. Try again."; "Try again" | Try again | B8, B9 |
| T5-8 | T5 Menu screen | Offline | Tablet offline | Menu visible; buttons can't be used, with reason | T: "Can't be used while the tablet is offline." | Back to orders | §5.5 |
| T6-1 | T6 Menu dialog | Asking, open orders affected | "Mark unavailable" on a menu entry; matching items exist in Received or Being made orders (Normal or Swapped) | Names the entry, each affected order, and the menu effect | T: "Mark {menu item} unavailable?" / "Mark {option} unavailable?"; "Affects {order list}. We'll ask each customer to choose a swap or a refund."; "Customers can't order it until you make it available again."; C: "Mark unavailable" (primary); T: "Keep available" | Mark unavailable; Keep available | B8, §2.5 |
| T6-2 | T6 Menu dialog | Asking, no open orders affected | As above, nothing matching | Same, without the list | T: "No open orders include it." plus the lines above | Mark unavailable; Keep available | B8 |
| T6-3 | T6 Menu dialog | In progress | Confirmed | Button shows progress; can't be tapped twice | T (screen reader): "Updating…" | Wait | B8, §5.7 |
| T6-4 | T6 Menu dialog | Done | Server accepts B8 | Back to T5; entry shows "Unavailable"; affected orders updated (3.3) | T: "{menu item} is unavailable. Customers can't order it." / "{option} is unavailable. Customers can't choose it." | None | B8 |
| T6-5 | T6 Menu dialog | Error | Server error | Stays open; message | T: "Couldn't update the menu. Try again."; "Try again" | Try again; Keep available | B8 |

### 3.2 Order card and order detail: order states

Each row applies to the card (T1a) and the detail (T2).

- **Shown in every state on the board card (T1a) and in T2:**
  - C: "Order {n}", the first name (prominent), "ASAP" or "Pickup at {time}";
  - **only while the status is Received or Being made** (contract §3, Phase 4 clarification): the ready-by line on ASAP orders ("Ready around {time}" or the time-added line), and the time-added line under "Pickup at {time}" on scheduled orders when it applies. It is not shown on Ready, Picked up or Canceled cards (including Canceled cards waiting for "Got it" and T4); "Ready {time}", "Picked up {time}" or "Canceled {time}" is shown instead. It comes back if Undo of Mark ready (B4) returns the order to Being made;
  - "Start by {time}" on scheduled orders while Received;
  - items ("2 x Latte", then options in menu order) with their item-state labels;
  - the status label and any flags;
  - the timestamps the order has so far: C: "Placed {time}", "Started {time}", "Ready {time}", "Picked up {time}", "Canceled {time}" (as the rows below show).
- **Added in T2 only (money never shows on the board card):**
  - the payment state, "Total {amount}", and "Total refunded {amount}" (when above zero, including while a refund is in progress: OC-32).

(DS 0.2.0 OQ 8: this list now matches the rows below.)

| ID | Screen or component | State | Trigger | What the barista sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OC-1 | Order card | Arrived, ASAP | Customer pays (C1) | Arrival alert; card in Received; cue until first touch | C: "Received", "ASAP", "Ready around {time}" (replaced by the time-added line after Add 5 min), "Placed {time}", "Start making"; T: "Just in" | Start making; open | C1 |
| OC-2 | Order card | Arrived, scheduled | Customer pays for a scheduled order (C1) | Arrival alert; card in Later today, or in Received if past its start-by time | C: "Received", "Pickup at {time}", "Start by {time}", "Placed {time}", "Start making"; T: "Just in" | Start making (early); open | C1, §2.2 |
| OC-3 | Order card | Arrived with an Unavailable item | Paid before an availability change (§5.6); item goes through 5.1 | Arrival alert plus the B6 view (3.3) | As C1 plus 3.3 "Swap or refund needed" row | As 3.3 | §5.6, §5.1 |
| OC-4 | Order card | Start-by reached | S8 | Start-by alert; card moves into Received; status unchanged; cue until first touch | C: "Received", "Pickup at {time}", "Start by {time}"; T: "Time to start" | Start making | S8, OQ 10 |
| OC-5 | Order card | No order: payment failed | C2 | Nothing; no order exists | None | None | C2, §5.6 |
| OC-6 | Order card | No order: refused before payment | C2a, any of R1 outside ordering hours, R2 ordering paused, R3 item or option unavailable, R4 pickup time no longer valid | Nothing; no order exists | None | None | C2a, R1, R2, R3, R4 |
| OC-7 | Order card | Start making in progress | "Start making" tapped | Button shows progress; can't be tapped again | T (screen reader): "Updating…" | Wait | B1, §5.7 |
| OC-8 | Order card | Being made, Undo open | Server accepts B1 | Status Being made; "Undo" with countdown on the card; Mark ready | C: "Being made", "Started {time}", "Mark ready", "Undo"; T: "{s} s left" | Undo; Mark ready | B1 |
| OC-9 | Order card | Back to Received | "Undo" within 10 s of B1 | Status Received; "Started {time}" cleared | C: "Received", "Start making" | Start making | B2 |
| OC-10 | Order card | Being made | Undo countdown over | Status and button | C: "Being made", "Started {time}", "Mark ready" | Mark ready; open (Mark unavailable) | B1 |
| OC-11 | Order card | Mark ready in progress | "Mark ready" tapped | Button shows progress; can't be tapped again | T (screen reader): "Updating…" | Wait | B3, §5.7 |
| OC-12 | Order card | Ready, Undo open | Server accepts B3 | Status Ready; "Undo" with countdown; Mark picked up. The ready-by line goes ("Ready {time}" replaces it); "ASAP" or "Pickup at {time}" stays | C: "Ready", "Ready {time}", "Mark picked up", "Undo"; T: "{s} s left" | Undo; Mark picked up | B3 |
| OC-13 | Order card | Back to Being made | "Undo" within 10 s of B3 | Status Being made; "Ready {time}" cleared; the ready-by line comes back (ASAP: "Ready around {time}", or the time-added line if a moved time is still in the future); "Running late" again if the ready-by time has passed | C: "Being made", "Mark ready", "Running late" (if it applies) | Mark ready | B4 |
| OC-14 | Order card | Ready confirmed | S10: 10 s after B3, order still Ready | Undo and countdown go | C: "Ready", "Ready {time}", "Mark picked up" | Mark picked up | S10, OQ 1 |
| OC-15 | Order card | Undo too late | Undo reaches the server after the 10 s window | Current state; message | T: "Too late to undo. Order {n} is {status}." | Carry on | OQ 1, S10, §5.8 |
| OC-16 | Order card | Undo refused, order moved on | Undo refused because the order changed another way first (for example crossed with S1) | Current state; message | C: "Order {n} changed before your tap went through. It's now {status}." | Carry on | §5.8 |
| OC-17 | Order card | Mark picked up in progress | "Mark picked up" tapped | Button shows progress; can't be tapped again | T (screen reader): "Updating…" | Wait | B5, §5.7 |
| OC-18 | Order card | Picked up | Server accepts B5 (also inside the Ready countdown, when no ready confirmed is sent) | Card leaves the list; brief message; in T4. If focus was in the card, it moves to the next card in the same group, else the previous card, else the group heading, else the list heading (2.15 focus rule 5) | C: "Picked up", "Picked up {time}", "Finished today"; T: "Order {n} moved to Finished today." | Finished today | B5, §5.8 |
| OC-19 | Order card | Canceled by customer | C3, including after a crossed Start making | Change alert; card stays in place; Start making replaced by Got it; cue until Got it | C: "Canceled", "Canceled by customer", "Canceled {time}", "Got it"; T: "Check this order" | Got it (moves to T4) | C3, §5.2 |
| OC-20 | Order card | Start making lost to a cancel | Barista's B1 refused because C3 arrived first | As above, plus the refusal message. "Start making" is gone, so focus moves to "Got it" (2.15 focus rule 2, preference 2) | C: "Order {n} changed before your tap went through. It's now Canceled." | Got it | §5.8 |
| OC-21 | Order card | Customer cancel refused | C4 | Nothing changes; no alert | None | None | C4 |
| OC-22 | Order card | Got it in progress | "Got it" tapped | Button shows progress; can't be tapped twice | T (screen reader): "Updating…" | Wait | Ground rule 4 |
| OC-23 | Order card | Acknowledged | Server stores the acknowledgement | Cue clears; reminder sound stops if nothing else is waiting; Canceled orders move to T4 | None | None | Ground rule 4, glossary "acknowledge" |
| OC-24 | Order card | Got it failed | Server error | Cue stays; message. "Got it" and "Try again" both retry. When the message appears, focus stays on the tapped "Got it" (or "Try again" after a repeat failure) (2.15 focus rule 1). When the retry succeeds, the order moves to Finished today, the card leaves the board with its message, and focus moves to the next card in the same group, else the previous card, else the group heading, else the list heading (2.15 focus rule 5, as OC-18). If the retry was in T2, T2 stays open read-only and focus goes to the T2 heading (focus rule 2, preference 5) | T: "Couldn't update Order {n}. Try again."; "Try again" | Try again or Got it | Ground rule 4 |
| OC-25 | Order card | Running late | S2: ready-by time (original or moved) passes while Received or Being made | Flag; Add 5 min beside the main action; no alert. Any time-added line goes. ASAP: the ready-by line shows "Ready around {time}" with the current ready-by time (the moved time if Add 5 min was used), so there is still one ready-by line. Scheduled: "Pickup at {time}" only | C: "Running late", "Add 5 min", "Ready around {time}" (ASAP) | Add 5 min; main action | S2, §5.3 |
| OC-26 | Order card | Add 5 min in progress | "Add 5 min" tapped | Button shows progress; can't be tapped again | T (screen reader): "Updating…" | Wait | B7, §5.7 |
| OC-27 | Order card | Time added | Server accepts B7 | Flag gone. ASAP: the time-added line replaces "Ready around {time}" (one ready-by line). Scheduled: "Pickup at {time}" stays, with the time-added line under it. Card may move after the tap | C: "Now ready around {time}."; scheduled also "Pickup at {time}" | Main action | B7, §5.3, §3 |
| OC-28 | Order card | Pickup overdue | S3 | Flag; stays until Picked up or Canceled; no alert | C: "Pickup overdue", "Mark picked up" | Mark picked up | S3, §5.4 |
| OC-29 | Order card | Swept, not made | S4 on a Received or Being made order | Goes straight to T4; no alert, no Got it. Any change still waiting for "Got it" on it is cleared too (cue gone, not counted in T1b, reminder stops if nothing else waits; 2.3 rule 3) | C: "Canceled", "Not made before closing", "Canceled {time}" | None | S4, §5.4 (Phase 5 clarification) |
| OC-30 | Order card | Swept, not picked up | S4 on a Ready order | Goes straight to T4; no alert, no Got it. Any change still waiting for "Got it" on it is cleared too (2.3 rule 3) | C: "Canceled", "Not picked up", "Canceled {time}" | None | S4, §5.4 (Phase 5 clarification) |
| OC-31 | Order card | Sweep wins over a tap | Barista action refused because S4 arrived first | Refusal message; order in T4 | C: "Order {n} changed before your tap went through. It's now Canceled." | Finished today | §5.8 |
| OC-32 | Order card | Payment state changes | Item refund, swap price difference, cancellation, or S7 | Payment label and totals update (T2). While a refund is in progress (before S7), T2 shows "Refund in progress" and "Total refunded {amount}", with {amount} as it will be once the refund is confirmed, the same as the phone (P6-P4). S7 then changes only the payment label | C: "Paid", "Partly refunded", "Refunded", "Refund in progress", "Total {amount}", "Total refunded {amount}" | None | §3, S7 |
| OC-33 | Order card | Offline | Tablet offline | Last known state; buttons, including Got it, can't be used, with the reason | C: banner (3.1); T: "Can't be used while the tablet is offline." | Open | §5.5 |
| OC-34 | Order card | Action sent before dropping | Offline before a result arrived | After reconnect: the server's state, with the refusal message if the action didn't apply. Message and focus follow 2.15: if the card is still on the board, the message is inline (on the card, and in T2 if open) and focus stays on the tapped control if it's still there (focus rule 1), else moves to the order's main action (focus rule 2); if the order has left the board (for example swept), the message is page-level and takes focus (focus rule 3, as OC-31); if the action applied and took the card off the board (for example "Mark picked up", or "Got it" on a Canceled order), there is no message and focus moves as in focus rule 5. Because the result can come long after the tap, focus rules 2, 3 and 5 move focus only if it is still on that order's card; if the barista has moved focus elsewhere since, it stays there (the message still announces itself, `role="alert"`) | C: "Order {n} changed before your tap went through. It's now {status}." (if refused) | Next action as normal | §5.5 |
| OC-35 | Order card | Notifications setting changed | C7 | Nothing changes | None | None | C7, §5.9 |

### 3.3 Item unavailable, swap or refund

| ID | Screen or component | State | Trigger | What the barista sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T2-1 | T2 item row | Can mark unavailable | Order Received or Being made; item Normal or Swapped | Button for that item | C: "Mark unavailable" | Mark unavailable (to T3) | B6, OQ 11 |
| T2-2 | T2 item row | Can't mark unavailable | Item Unavailable or Item refunded; or order Ready, Picked up or Canceled | No button on that item | None | None | §5.1 |
| T3-1 | T3 Order dialog | Choosing | "Mark unavailable" on an item with options | Choices: whole item and each option; nothing selected; confirm blocked, with the reason | T: "What can't you make?"; "{menu item}, whole item"; "{option} only"; "Choose what can't be made first."; C: "Mark unavailable"; T: "Keep item" | Choose; Keep item | B6, OQ 3 |
| T3-2 | T3 Order dialog | Item has no options | As above, no options | Whole item preselected; goes straight to the next row | As the next row | As the next row | B6, OQ 3 |
| T3-3 | T3 Order dialog | Choice made, showing effect | A choice is selected | Affected items on this order; other affected open orders; menu effect | T: "On this order: {item list}. We'll ask {first name} to choose a swap or a refund."; "Affects {order list}. We'll ask each customer to choose a swap or a refund." or "No other open orders include it."; "Customers can't order it until you make it available again on the Menu screen."; C: "Mark unavailable" (primary); T: "Keep item" | Mark unavailable; change choice; Keep item | B6, OQ 3, §2.5 |
| T3-4 | T3 Order dialog | In progress | Confirmed | Button shows progress; can't be tapped twice | T (screen reader): "Updating…" | Wait | B6, §5.7 |
| T3-5 | T3 Order dialog | Error | Server error | Stays open; message | T: "Couldn't update Order {n}. Try again."; "Try again" | Try again; Keep item | §1 rule 1 |
| T3-6 | T3 Order dialog | Refused | Order changed first (now Ready or Canceled, say) | T3 closes; back to T2 with the current state; the message shows inline in T2 above the actions (an inline order message, 2.15). Focus returns to the item's "Mark unavailable" if it's still there (focus rule 1); otherwise it follows focus rule 2: for example "Got it" on a Canceled order waiting for it, "Mark picked up" on a Ready order, the T2 heading if no action is left | C: "Order {n} changed before your tap went through. It's now {status}." | The order's current actions in T2 (for example Got it); Close | §5.8 |
| T1f-4 | T1f Message strip | Menu result after B6 | Server accepts B6 | Short message with shortcut | T: "{menu item} is unavailable. Customers can't order it." / "{option} is unavailable. Customers can't choose it."; C: "Make available" | Make available (B9) | B6, B9, OQ 3 |
| OC-36 | Order card | Swap or refund needed | B6 or B8 makes one or more items Unavailable | One flag per order (window ending soonest); each Unavailable item named in its own row; Mark ready blocked, with the reason; other items still to make; no alert | C: "Unavailable", "Swap or refund needed. Waiting for {first name} ({m} min left)."; T: "Can't mark ready until {first name} chooses a swap or refund." | Keep making other items; Mark unavailable on others | B6, B8, §5.1 |
| OC-37 | Order card | Time left updates | Each minute, rounded up, never 0 (also counted locally while offline) | "{m}" updates silently (not announced every minute) | C: "({m} min left)" | None | §5.1 time left |
| OC-38 | Order card | Time's up while offline | The local countdown reaches a choice window's end while the tablet is offline | Minutes stop. The flag detail reads "Swap or refund needed. Waiting for {first name}" (no minutes, no period), with "Time's up. Waiting to reconnect." as its next line. Offline banner says "may be out of date". After reconnect, the server result (swap, item refund or still waiting) | T: "Swap or refund needed. Waiting for {first name}" (`offline.times_up.flag`), then next line "Time's up. Waiting to reconnect." (`offline.times_up`); C: "Tablet offline. Last updated {time}. Orders may be out of date." | None; automatic on reconnect | §5.1, §5.5 |
| OC-39 | Order card | Swapped item Unavailable again | B6 or B8 on a Swapped item | As above, with the history line kept | C: "Unavailable", "Swapped from {old item}" | As above | B6, B8, OQ 11, §2.4 |
| OC-40 | Order card | Swap chosen | C5 | Change alert; new item (same quantity) marked until Got it; flag goes and Mark ready can be used if no item is still Unavailable | C: "Swapped", "Swapped from {old item}", "Got it"; T: "Check this order" | Got it; Mark ready when allowed | C5 |
| OC-41 | Order card | Item refunded by the customer | C6, with items left to make | Change alert; item marked and clearly not to be made; payment updates | C: "Item refunded", "Partly refunded", "Total refunded {amount}", "Got it"; T: "Check this order" | Got it; Mark ready when allowed | C6 |
| OC-42 | Order card | Item refunded, no answer | S1, with items left to make | As above | C: "Item refunded", "Got it"; T: "Check this order" | Got it | S1, §5.1 |
| OC-43 | Order card | All items unavailable | Last item refunded by C6 or S1 | Change alert; Canceled card stays in place until Got it (like C3) | C: "Canceled", "All items unavailable", "Refunded", "Got it"; T: "Check this order" | Got it (moves to T4) | C6, S1, §5.1 |
| OC-44 | Order card | Customer cancels during swap or refund | C3 on a Received order with the flag | As "Canceled by customer"; flag and choice windows gone. Items keep their item states: an Unavailable item still shows "Unavailable" (and "Swapped from {old item}" if it had one), because cancelling isn't a way out of Unavailable (contract §2.4) and the order shows the truth. Nothing reads as "to make", since the status is Canceled. The phone shows the same item states (P6-22). The same applies to OC-29 (UI T8, as designed) | C: "Canceled", "Canceled by customer", "Got it" | Got it | C3, §5.1 |
| OC-45 | Order card | Several changes waiting | More than one change on one order before Got it | Every changed item marked; one Got it clears them all | C: "Got it" | Got it | C5, C6, S1 |
| OC-46 | Order card | Partial: some items refunded, rest still to make | After C6 or S1 with items left | Refunded items read "Item refunded", not to be made; the rest normal | C: "Item refunded", "Partly refunded", "Total refunded {amount}" | Mark ready (if no item Unavailable) | C6, S1 |
| OC-47 | Order card | Made available again | B9 for a matching menu item or option | No change to the order: Unavailable items stay so, windows carry on | None | As before | B9, §2.5 |
| OC-48 | Order card | Mark ready lost to Mark unavailable | Barista's B3 refused because B6 or B8 made an item on this order Unavailable first (2.15) | Card shows OC-36 (flag, Unavailable items, "Mark ready" blocked with its reason). Message strip: the refusal message with the blocked reason as its second line, inline on the card and in T2 if open. Focus stays on the blocked "Mark ready". Both lines clear together on the barista's next action on this order (card or T2), or when "Mark ready" stops being blocked or the status changes; not by opening T2, tapping the blocked "Mark ready" again or acting on another order; never on a timer (2.15, 2026-12-07c). No extra alert | C: "Order {n} changed before your tap went through. It's now Being made."; T: second line "Can't mark ready until {first name} chooses a swap or refund." | Keep making other items; Mark unavailable on others | §5.8, B3, B6, B8 |

---

## 4. Copy deck

### 4.1 Contract and glossary copy used on the tablet (word for word)

| Key | Text | Notes |
| --- | --- | --- |
| status.received | Received | Status label and group heading |
| status.being_made | Being made | |
| status.ready | Ready | |
| status.picked_up | Picked up | |
| status.cancelled | Canceled | |
| group.later_today | Later today | Tablet group; not a status |
| screen.finished_today | Finished today | |
| screen.menu | Menu | Menu screen heading |
| action.start_making | Start making | B1. Accessible name: "Start making, Order {n}" (UI T2) |
| action.mark_ready | Mark ready | B3. Accessible name: "Mark ready, Order {n}" (UI T2) |
| action.mark_picked_up | Mark picked up | B5. Accessible name: "Mark picked up, Order {n}" (UI T2) |
| action.undo | Undo | B2, B4. Accessible name: "Undo, Order {n}, {s} seconds left" |
| action.mark_unavailable | Mark unavailable | B6 (item) and B8 (menu entry); also the confirm button in T3 and T6 (primary, not destructive). Accessible names (UI T2): on an item row in T2, "Mark unavailable, {menu item}"; on a T5 entry, "Mark unavailable, {menu item}" or "Mark unavailable, {option}". The confirm buttons in T3 and T6 keep the plain name "Mark unavailable" (the dialog heading gives the context) |
| action.make_available | Make available | B9. Accessible name: "Make available, {menu item}" / "Make available, {option}" (changed in 2026-12-04c from "Make {menu item} available" so the name starts with the visible text, WCAG 2.5.3 Label in Name). The T1f-4 shortcut uses the same name |
| action.add_time | Add 5 min | B7. Accessible name: "Add 5 min, Order {n}" (QA #9: follows the "{visible label}, {target}" pattern, so the name contains the visible label) |
| action.acknowledge | Got it | Accessible name: "Got it, Order {n}" |
| reason.customer.barista | Canceled by customer | Tablet only |
| reason.all_items_unavailable | All items unavailable | |
| reason.not_made_before_closing | Not made before closing | |
| reason.not_picked_up | Not picked up | |
| flag.swap_or_refund_needed.barista | Swap or refund needed. Waiting for {first name} ({m} min left). | Once per order; {m} = window ending soonest, whole minutes rounded up, never 0 |
| flag.running_late.barista | Running late | |
| line.time_added | Now ready around {time}. | Not a flag; while the moved time is in the future (so only while Received or Being made). Replaces "Ready around {time}" on ASAP orders; added under "Pickup at {time}" on scheduled orders |
| flag.pickup_overdue | Pickup overdue | |
| item.unavailable | Unavailable | Also used for menu entries on T5 |
| item.swapped | Swapped | |
| item.item_refunded | Item refunded | Never "Refunded" for an item |
| item.swapped_from | Swapped from {old item} | Stays for the order's life; never chains |
| order.number | Order {n} | Never "#42" |
| order.item_line | {quantity} x {menu item} | Options below, in menu order |
| order.pickup.asap | ASAP | |
| order.pickup.scheduled | Pickup at {time} | Always kept, even after Add 5 min |
| order.ready_by.asap | Ready around {time} | ASAP only, and only while Received or Being made: not shown on Ready, Picked up or Canceled cards, or in T4 (contract §3, Phase 4 clarification; 3.2). {time} is the current ready-by time: after Add 5 min, when the moved time passes and Running late shows again, this line comes back with the moved time (OC-25) |
| order.start_by | Start by {time} | Scheduled orders only |
| ts.placed | Placed {time} | |
| ts.started | Started {time} | A timestamp, never a status |
| ts.ready | Ready {time} | Always with a time |
| ts.picked_up | Picked up {time} | |
| ts.cancelled | Canceled {time} | |
| pay.paid | Paid | |
| pay.partly_refunded | Partly refunded | |
| pay.refunded | Refunded | |
| pay.refund_in_progress | Refund in progress | |
| pay.total | Total {amount} | |
| pay.total_refunded | Total refunded {amount} | Only when above zero. Shown while "Refund in progress" too, with {amount} as it will be (OC-32, contract §3) |
| refusal.barista | Order {n} changed before your tap went through. It's now {status}. | §5.8; conflicts only, not duplicates |
| conn.first_load_offline | Can't load orders. The tablet is offline. | No "Last updated" |
| conn.offline | Tablet offline. Last updated {time}. Orders may be out of date. | |
| conn.reconnecting | Reconnecting… | |
| conn.paused | Customers can't order ahead until the tablet is back online. | After 2 min offline, tablet's own count (drives only this line) |
| conn.back_online | Back online. | If the server pause state fetched on reconnect says ordering wasn't paused |
| conn.back_online_resumed | Back online. Customers can order again. | If the server pause state fetched on reconnect says ordering was paused (S6) |

### 4.2 Tablet copy (new, screen-specific)

| Key | Text | Notes |
| --- | --- | --- |
| start.heading | Orders | Also the T1 heading |
| start.body | Tap Show orders so the tablet can play order sounds. | |
| start.button | Show orders | Avoids "Open" (a word to avoid for Received) |
| list.loading | Loading orders… | |
| list.first_load_offline.body | Trying again automatically. If this keeps happening, check the tablet's Wi-Fi. | Under conn.first_load_offline |
| list.empty.title | No orders right now. | Also outside ordering hours (S9) |
| list.empty.body | Orders appear here as soon as customers pay. | Avoids "New" |
| list.empty_later.title | Nothing to make right now. | |
| list.empty_later.body | Next: Order {n} for {first name}, start by {time}. | |
| list.later_today.count | Later today ({count}) | |
| list.later_today.next | Next start by {time} | |
| cue.arrival | Just in | Attention cue; clears on first touch. Kept through a reload by the tablet's own record, not the server (2.5 rule 8) |
| cue.start_by | Time to start | Attention cue at S8; clears on first touch. Kept through a reload as cue.arrival (2.5 rule 8) |
| cue.change | Check this order | Attention cue; clears on Got it, or when the closing sweep cancels the order (2.3 rule 3) |
| changes.one | 1 order to check | T1b when exactly one order has changes waiting. Counts orders, not changes (2026-12-05a; was "1 change to check") |
| changes.many | {count} orders to check | {count} = number of orders with changes waiting, each order once (2026-12-05a; was "{count} changes to check"). Translation: use the language's plural rules |
| sound.off | Order sounds are off. | |
| sound.turn_on | Turn on sounds | |
| undo.countdown | {s} s left | On the card next to "Undo", 10 to 0. Announced once at the start, not every second |
| undo.too_late | Too late to undo. Order {n} is {status}. | Only for an Undo after the 10 s window. An Undo refused because the order moved on uses refusal.barista |
| offline.times_up.flag | Swap or refund needed. Waiting for {first name} | OC-38. Exact string, no minutes and no final period. Shown instead of flag.swap_or_refund_needed.barista when the local countdown ends while offline; the words are the contract flag's, only "({m} min left)." is dropped |
| offline.times_up | Time's up. Waiting to reconnect. | OC-38. The next line of the flag detail, directly under offline.times_up.flag; shown until reconnect, then the server result |
| blocked.mark_ready | Can't mark ready until {first name} chooses a swap or refund. | Next to the blocked "Mark ready". Also the second line of the message strip, under refusal.barista, when Mark ready is refused because an item became Unavailable first (OC-48) |
| blocked.offline | Can't be used while the tablet is offline. | Next to every blocked action while the tablet has no connection, including while it retries (T1d-1, T1d-2) |
| blocked.refreshing | Can't be used until the tablet is back online. | T1-6 (UI T5). Replaces blocked.offline next to every blocked action, including "Got it", once the connection is back but open orders are still being fetched. Goes when the fetch finishes. "Back online" as in the glossary (connected and fetched) |
| blocked.choose_first | Choose what can't be made first. | Next to the blocked confirm in T3 |
| busy | Updating… | Screen-reader text for any button in progress |
| action.failed | Couldn't update Order {n}. Try again. | |
| action.try_again | Try again | |
| picked_up.moved | Order {n} moved to Finished today. | |
| finished.empty | No finished orders yet today. | T4-1 |
| t3.heading | What can't you make? | |
| t3.choice.item | {menu item}, whole item | |
| t3.choice.option | {option} only | |
| t3.this_order | On this order: {item list}. We'll ask {first name} to choose a swap or a refund. | {item list} = item lines, e.g. "2 x Latte, 1 x Flat white" |
| t3.other_orders | Affects {order list}. We'll ask each customer to choose a swap or a refund. | {order list} = "Order {n} ({first name})", comma-separated, all listed |
| t3.no_other_orders | No other open orders include it. | |
| t3.menu_effect | Customers can't order it until you make it available again on the Menu screen. | |
| t3.keep | Keep item | Back out; never "Cancel" |
| menu.link | Menu | |
| menu.link.count | Menu ({count} unavailable) | When count is above zero |
| menu.body | Mark anything you can't make right now. Customers can't order it until you make it available again. | |
| menu.note | Making something available again doesn't change open orders. | |
| menu.loading | Loading menu… | |
| menu.load_failed | Couldn't load the menu. Try again. | |
| menu.failed | Couldn't update the menu. Try again. | |
| t6.heading.item | Mark {menu item} unavailable? | |
| t6.heading.option | Mark {option} unavailable? | |
| t6.orders | Affects {order list}. We'll ask each customer to choose a swap or a refund. | Same as t3.other_orders |
| t6.no_orders | No open orders include it. | |
| t6.menu_effect | Customers can't order it until you make it available again. | |
| t6.keep | Keep available | Back out |
| menu.done.item | {menu item} is unavailable. Customers can't order it. | After B6 or B8 |
| menu.done.option | {option} is unavailable. Customers can't choose it. | After B6 or B8 |
| menu.available.item | {menu item} is available again. | After B9 |
| menu.available.option | {option} is available again. | After B9 |
| nav.back | Back to orders | |
| nav.close | Close | T2 |
| detail.heading | Order {n}, {first name} | |
| passcode.* | (20 keys, `passcode.checking` to `passcode.signed_out.paused`, plus `title.passcode`) | **Source of truth: [passcode.md](./passcode.md) section 4.1**, not repeated here, so the wording can't drift. The passcode step reuses `start.button` "Show orders", `start.heading`, `conn.first_load_offline` and `list.first_load_offline.body` unchanged. Added 2026-12-10a |

### 4.3 Screen-reader announcements (tablet copy)

Each one gives the order number, the status label, and the reason or flag label where there is one (Design Systems). Status, reason and flag labels inside them are contract copy.

| Key | Text | When |
| --- | --- | --- |
| a11y.arrived | Order {n} for {first name}, Received. {pickup time}. | C1. {pickup time} = "ASAP" or "Pickup at {time}" |
| a11y.start_by | Order {n} for {first name}, Received. Start by {time}. | S8 |
| a11y.status | Order {n}, {status}. | B1–B5, S10 not announced separately |
| a11y.undo_open | Order {n}, {status}. Undo for 10 seconds. | After B1, B3 (once) |
| a11y.cancelled | Order {n} for {first name}, Canceled, {barista reason label}. | C3; last item refunded; S4 (S4 has no alert but is still announced) |
| a11y.swapped | Order {n}, {status}. Swapped: {new item}. Swapped from {old item}. | C5 |
| a11y.item_refunded | Order {n}, {status}. Item refunded: {item}. | C6, S1 |
| a11y.unavailable | Order {n}, {status}, Swap or refund needed. | B6, B8, per affected order |
| a11y.flag | Order {n}, {status}, {flag label}. | S2, S3 |
| a11y.time_added | Order {n}, {status}. Now ready around {time}. | B7 |
| a11y.offline | Tablet offline. Last updated {time}. Orders may be out of date. | §5.5 |
| a11y.back_online | Back online. / Back online. Customers can order again. | §5.5, S6 |
| (passcode step) | No new `a11y.*` keys. The passcode messages announce themselves (urgent live, once: T0-7, T0-9, T0-10, T0-13, T0-14; polite live, once: T0-12) or are read by focus (T0-5, T0-11, Focused, no live announcement). The lockout countdown and "Checking…" aren't announced as they change. See passcode.md 4.2 | 2026-12-10a |

### 4.4 Glossary

Revision 4 of the glossary covers every term this file uses: Menu screen, Later today, Finished today, start-by time, time-added line, make available, back online, acknowledge, ready confirmed (internal). No new glossary terms are needed. The cue texts ("Just in", "Time to start", "Check this order") are screen copy, not named things, and stay in this copy deck only (answered in section 7). The tablet's base title "LEVEL Brew counter" (4.5) is an app name, not a glossary term. **Added to the glossary (2026-12-10b, decided by the Chief of Staff; additive only):** "passcode" and "signed out", tablet only, with the words to avoid (PIN, password, log in, lock, token); see passcode.md 4.4 and `docs/ux/order-ahead/glossary.md`.

### 4.5 Page titles (2026-12-05c, WCAG 2.2 criterion 2.4.2)

The browser tab title (`<title>`) says which screen the tablet is on, so a screen-reader user can tell the screens apart and the tablet can't be mistaken for the customer site in the browser's tab list or history. Same pattern as the phone (phone flow 5.5): the screen's name first, then the app's name.

**4.5.1 Base title and format**

| Key | Text | Notes |
| --- | --- | --- |
| app.title | LEVEL Brew counter | **New app-name wording (T copy), for the Chief of Staff to confirm.** The tablet's name: the static `<title>` before the app draws a screen, the fallback when no screen title applies, and the `{app title}` part of every screen title. "counter" because the tablet lives at the counter and this file already calls it the counter tablet; it tells the tablet apart from the customer site "LEVEL Brew" (phone `app.title`). Not "LEVEL Brew orders" (the tablet shell's `index.html` says "Kirk's Cafe counter" today; Build changes it, see rename-to-level-brew.md): every T1 title would read "Orders · LEVEL Brew orders". **2026-12-12 (rebrand):** name part only; was "Kirk's Cafe counter". Straight apostrophe, lowercase "counter", no period. Not a glossary term. The tablet has no install name (no manifest), so this is its only app-name key. |
| title.format | {screen title} · {app title} | Same as the phone. {screen title} = the screen's `title.*` key below, filled in; {app title} = `app.title`. Separator: space, middle dot (·, U+00B7), space. The "no ·" rule in Design System components.md §8 covers visible timestamps only. |

**4.5.2 Title for each screen**

| Screen | Key | {screen title} | Full title example | Notes |
| --- | --- | --- | --- | --- |
| T0 Start screen | title.orders | Orders | Orders · LEVEL Brew counter | Same words as `start.heading`. T0 and T1 share the heading, so they share the title: T0 is the way in to the order list, not a different place. Also for T0-1, T0-2 and T0-3. |
| T0 passcode step (T0-4 to T0-14, T0-17) | title.passcode | Barista passcode | Barista passcode · LEVEL Brew counter | **Added 2026-12-10a.** Same words as `passcode.heading`. One title for every state of the step (wrong, locked out, checking, signed out: no states or counts in the title). Set in the same step as focus when the step appears, including when it replaces T1 after a sign-out. Never announced. |
| T1 Order list | title.orders | Orders | Orders · LEVEL Brew counter | Same words as `start.heading`. Unchanged by loading, empty, offline, reconnecting, sound blocked, Later today open or closed, and new orders or changes waiting (no counts in the title). T1a to T1f are parts of T1 and never change it. |
| T2 Order detail | title.order | Order {n}, {first name} | Order 42, Sam · LEVEL Brew counter | Same words as `detail.heading`. Also for the read-only T2 opened from T4. Unchanged by any order state, including when the order leaves the list while T2 is open (2.16). |
| T3 Mark unavailable from an order | none | — | Order 42, Sam · LEVEL Brew counter | A dialog on T2: keeps `title.order`. |
| T4 Finished today | title.finished | Finished today | Finished today · LEVEL Brew counter | Same words as `screen.finished_today`. Also when empty (T4-1). |
| T5 Menu screen | title.menu | Menu | Menu · LEVEL Brew counter | Same words as `screen.menu`. Unchanged by loading, failure or menu results. |
| T6 Mark unavailable from the Menu screen | none | — | Menu · LEVEL Brew counter | A dialog on T5: keeps `title.menu`. |

**4.5.3 When the title changes**

1. **On every screen change, and only then.** Set the title when T0, T1, T2, T4 or T5 is shown, by any route ("Show orders", an order card, the changes summary, "Close", "Back to orders", the browser's back button, a reload). Set it in the same step as the screen's focus handling, so it's already right when focus lands.
2. **Dialogs and parts of a screen don't change it.** T3, T6, the connection banner, the message strip, the changes summary and Later today keep the title of the screen they're on.
3. **States don't change it.** Loading, empty, offline, reconnecting, status changes, flags, cues, Undo, "Got it", arrivals and changes waiting leave the title as it is. The announcements (4.3), sounds and attention cues (2.5) already cover these. No counts, status words or symbols are added to the title (no "(2) Orders"): a changing title would be a second, unreliable alert channel.
4. **No announcement.** A title change is never sent to a live region and never moves focus.
5. **Fallback.** `app.title` "LEVEL Brew counter" on its own is the static title before the app has drawn a screen, and is used if a screen's placeholder can't be filled. T2 always has {n} and {first name}, because it only opens from an order the tablet already shows.

---

## 5. Accessibility and counter needs

These are requirements for Design and Build. How they look is Design's decision.

1. **Large, well-separated targets** sized for wet or imprecise fingers. "Mark unavailable" (which notifies customers and changes the menu) lives behind T2 and a dialog, never next to the main actions.
2. **One tap per main action.** No swipes, long presses, double taps or drags. Undo, not confirmation, protects "Start making" and "Mark ready". The dialogs for "Mark unavailable" use a primary, non-destructive confirm.
3. **Readable at a glance from arm's length.** Order number and first name come first, then the status label, then flags and pickup time. Status, flags, item states and cues are always text.
4. **Never sound alone, never color alone** (2.5). Distinct sounds for arrivals and for changes. A visual marker that works without color vision. The Undo countdown is text.
5. **Persistent attention** for anything that needs "Got it": the cue, the changes summary and the 60-second reminder.
6. **Stable list:** nothing moves under a finger (2.3 rule 4).
7. **Screen stays awake** during service and the app stays full screen (Build: a screen wake lock where the browser supports it).
8. **Screen reader:** announcements as in 4.3. Every repeated button's accessible name names the order or item, starting with the visible text ("Start making, Order 42", "Mark unavailable, Latte", "Make available, Oat milk"; copy deck 4.1). The "{m} min left" countdown and the Undo seconds are not announced on every tick.
9. **Clock times** in the cafe's local time (A8), always 12-hour `en-US` ("7:30 AM", "2:30 PM"; "How to read this file"). Contract A8 still mentions the tablet's 12- or 24-hour setting, but `en-US` decides in practice, so the tablet matches the customer's phone whatever the tablet is set to. Screen readers read "2:30 PM" as a time.
10. **Plain words:** no codes, no jargon, never blaming the barista.
11. **Contract limits for layout:** first names can be up to 20 characters and quantities up to 10. Cards, dialogs (including the T3 and T6 affected-orders lists), Finished today and announcements must fit a 20-character first name and a two-digit quantity ("10 x") without cutting off the order number, status label or main action. Times are now 12-hour and up to 8 characters ("12:45 PM", three more than before), so lines such as "Ready around 12:45 PM", "Now ready around 12:45 PM.", "Start by 12:45 PM" and the timestamps must fit too, and "AM" or "PM" must never wrap away from its time (2026-12-07b).
12. **Page titles** (WCAG 2.4.2, 2026-12-05c). Every screen has its own title in the form "{screen title} · LEVEL Brew counter". The keys, exact words and update rules are in copy deck 4.5. Dialogs and state changes don't change the title, and a title change is never announced.
13. **Passcode step (2026-12-10a).** Numeric field with a visible label, `inputmode="numeric"`, masked by default with a "Show passcode" / "Hide passcode" button, paste allowed, no `maxlength`, `autocomplete="current-password"`, errors linked with `aria-describedby` and `aria-invalid`. Messages use the four announcement modes (components.md §9): focused for T0-5 and T0-11 (never both at once: with T0-5 showing, a lockout is the inline T0-10 message, T0-17), urgent live for the submit results, polite live for the end of a lockout, which never moves focus away from the field (after T0-11 the banner is removed and focus moves to the field). "Show passcode" is never blocked. Focus rules and the full list are in passcode.md sections 3.2 and 5.

---

## 6. Assumptions

| # | Assumption | How to validate |
| --- | --- | --- |
| TA1 | The tablet stays powered, on and in the browser all day, and may be reloaded now and then. | Ask the owner; observe at the counter. |
| TA2 | Peak load is roughly 20 active orders, so one grouped list works without search (confirmed for Finished today: no search). | Ask the owner for peak volume; revisit if higher. |
| TA3 | The tablet sits on the barista's side of the counter, so no lock or sign-in is needed (contract A4). | Confirm with the owner. |
| TA4 | Baristas find orders at handover by first name and order number. | Walk through a handover with a barista. |
| TA5 | The browser needs one tap before it can play sound; T0 provides it after every reload. | Build checks on the target tablet browser. |
| TA6 | The affected-orders list in T3 and T6 is a preview from the tablet's current data. The server applies B8 to whatever matches when the request arrives, and the result shows on the cards. A difference can only come from changes in the last few seconds. | Build confirms. A server-side preview could be added if needed. |
| TA7 | Few enough orders are affected by one B8 that listing them all in the dialog is readable. | Observe; if lists get long, show a count with the first few. |
| TA8 | Whether Later today is collapsed or expanded is kept on the tablet for the session only (until a reload brings back T0), not stored on the server. With one shared tablet (TA3), that is enough. | Build confirms; revisit if a second tablet is added. |
| TA9 | With one shared tablet (TA3), keeping "Just in" and "Time to start" in the tablet's own browser storage (2.5 rule 8) is enough to carry them through a reload; they don't need the server. Browser storage normally survives a reload. | Build checks on the target tablet browser that storage survives a reload and a browser restart. Revisit (move cues to the server) if a second tablet is added. |

---

## 7. Open questions

**Answered by the Chief of Staff (recorded):** 1 no confirmation on "Mark picked up"; 2 "Got it" is stored per order on the server; 3 reminder sound every 60 seconds until "Got it"; 4 no alert for Running late or Pickup overdue; 5 Menu screen added (B8, B9); 6 start-by uses the fixed preparation time only; 7 no search in Finished today; 8 making something available again doesn't change open orders; 9 normal empty state outside ordering hours.

**Second round, answered by the Chief of Staff (recorded):**

1. **Can "Got it" be used while the tablet is offline?** **Answered:** no. It can't be used while offline, like every other server action, and shows "Can't be used while the tablet is offline." This is in contract revision 4 §5.5.
2. **Do the attention cue texts "Just in", "Time to start" and "Check this order" need glossary entries?** **Answered:** no. They stay as tablet screen copy in this copy deck only.

**Third round (2026-12-05c):**

1. **Is "LEVEL Brew counter" the right base title for the tablet (`app.title`, 4.5)?** It's the end of every tablet tab title, so it shows in the tab list and history. **Recommended:** yes. It names the device by where it lives, matches "counter tablet" in this file, and keeps it apart from the customer site "LEVEL Brew". Build uses it unless the Chief of Staff says otherwise.

**Passcode round (2026-12-10d):** the passcode feature's open questions are in [passcode.md](./passcode.md) section 9. Questions 1 to 4 and 6 to 10 are answered by the Chief of Staff (default accepted). Question 5 (does a tablet with no valid token count as "no tablet" for the 2-minute ordering pause) is answered by Build: yes, so T0-5 line 4 stays. Nothing is open.

---

## 8. Contract issues (for the Chief of Staff to route; contract and glossary not edited)

Every issue from the previous version (CI 1 to CI 12) is resolved in revision 4: the header, ready confirmed (S10), the time-added line, back online wording, the paused line, the first-load wording, {m} rounding and the soonest window, menu availability for options (§2.5), the Menu screen and make available, the glossary terms, sweep treatment (§5.4) and the Later today rule (§2.2). The tablet now follows all of them.

| # | Issue | Where | Recommendation |
| --- | --- | --- | --- |
| CI 1 | Ground rule 4 stores "Got it" on the server, and §5.5 says order and menu actions can't be used offline, but neither says whether "Got it" can be used offline. | Ground rule 4, §5.5 | **Resolved:** "Got it" can't be used offline; this is in contract revision 4 §5.5. |

---

## 9. Notes for other specialists

- **Build:**
  - **Every state in section 3.** Actions carry the status they expect and are refused on conflict (§5.7, §5.8). Every button has an in-progress state.
  - **Offline and reconnect.** No queued actions while offline. On reconnect, fetch all open orders and stored acknowledgements, then alert for changes made while offline. Count 2 minutes offline on the tablet for the paused line only. Choose the back-online wording from the pause state fetched from the server. Keep counting "{m} min left" locally to each window's end time while offline.
  - **Undo countdown.** Shown on the card and tied to the server's 10 s window. Ended by ready confirmed (S10) or by any other change.
  - **Later today and start-by.** Use `startBy` from the server (S8).
  - **Mark unavailable dialogs.** T3 lists the whole item and each option. Both T3 and T6 preview affected orders (TA6). B6 is applied exactly as B8.
  - **"Got it"** is stored on the server, per order. The closing sweep clears any change still waiting on a swept order, on the server; orders already Canceled before closing still need "Got it" (2.3 rule 3).
  - **Changes summary** counts orders, not changes: "1 order to check" / "{count} orders to check" (T1b-2).
  - **Cues through a reload** (2.5 rule 8, TA9): keep, in browser storage for today, the order IDs the tablet has shown and which cues are cleared. On reload, restore cues without sound; give orders never shown before the arrival alert, and orders that reached start-by during the reload the start-by alert. With no record, show no arrival or start-by cues on orders already open.
  - **Mark ready refused by an earlier Mark unavailable** (OC-48): the refusal message plus `blocked.mark_ready` as its second line.
  - **Inline order messages (2026-12-07c, 2.15):** keep at most one refusal or failure message per order, keyed by order, and render it on the T1 card and in T2 when that order is open. Clear it when the barista's next request for that order succeeds (or is a quiet duplicate); replace it when that request is refused or fails; keep it while the request is in progress. Opening T2, dialogs opened and cancelled, blocked taps, other orders and menu actions don't touch it. On any other update to the order (server event, or the fetch after reconnect), clear it only if the status differs from the `{status}` it names (for the failure message: from the status when it appeared), or for OC-48 if "Mark ready" is no longer blocked. Don't persist it through a reload. Focus: leave it on the tapped control if still rendered (even `aria-disabled`); else, in this order (2026-12-07d): the order's primary button if usable, "Got it", the primary button if blocked (`aria-disabled`), the first other action for the order in reading order, then the card's "Order {n}" link (T1) or the T2 heading; page-level message (card gone) gets `tabindex="-1"` and focus. Clearing never moves focus or scroll. **Card leaves the board with focus in it, no page-level message (2026-12-07e, focus rule 5):** move focus to the next card in the same group (its "Order {n}" link), else the previous card, else the group heading (`tabindex="-1"`; Later today: its show and hide button), else the T1 heading (`tabindex="-1"`). Same for a successful "Got it", "Mark picked up" or "Try again", the post-reconnect fetch and the sweep; leave focus alone if it wasn't in that card. Remember the card's group and position so "Close" on a T2 whose order has left the board applies the same rule. After a reconnect (OC-34), rules 2, 3 and 5 move focus only if it is still on that order's card.
  - **Sound and screen.** Unlock sound on T0, detect when sound is blocked, keep the screen awake, and keep the list stable while it's being touched.
  - **Ordering pause from server start** (2.14 step 6, 2026-12-05b): confirmed as built; no change. No back-online message on the tablet's first load.
  - **Page titles (2026-12-05c, 4.5):** change the static `<title>` in `apps/tablet/index.html` from "Kirk's Cafe orders" (the pre-rebrand text) to `app.title` "LEVEL Brew counter" (once the Chief of Staff confirms the wording). Set `document.title` to `title.format` on each screen change, in the same step as focus handling: T0 and T1 `title.orders`, T2 `title.order`, T4 `title.finished`, T5 `title.menu`. T3, T6 and every state leave it alone. No live-region message for a title change.
  - **Menu screen content:** the sample menu (items, option groups, prices) is in the phone flow, section 2.1 (placeholder content the owner will replace). Since 2026-12-07b three display names are US English: "2% milk", "Soy milk" and "Grilled ham and cheese" (ids unchanged); the T5 Menu screen, T3 choices and T6 headings show the new names once the seed is updated. The macchiato has no Milk group, so marking "Oat milk" unavailable doesn't affect it (phone U10).
  - **Currency (2026-12-07a):** amounts are US dollars ("Total $10.80", "Total refunded $7.60"), using the same money formatter as the phone (`en-US`, `USD`; an `en-GB` format with `USD` gives "US$10.80"). Tablet tests that expect the old currency symbol change to "$" with the same numbers.
  - **US English and 12-hour times (2026-12-07b, contract revision 5):**
    - **Text only.** Update the strings listed in the change log (2026-12-07b): "Canceled", "Canceled by customer", "Canceled {time}" and the `a11y.cancelled` announcement. Keys keep their names (`status.cancelled`, `ts.cancelled`, `a11y.cancelled`), and the status data key stays `cancelled`.
    - **Times:** format every `{time}` and the T1 clock with `en-US` in the cafe's time zone (`hour: 'numeric', minute: '2-digit'`), giving "7:30 AM" / "2:30 PM". Current browsers put a narrow no-break space (U+202F) before "AM"/"PM"; keep it (it stops "AM" wrapping onto its own line), and have tests compare times after normalizing that space, or build the string with an ordinary no-break space consistently on both apps. Never a 24-hour format, whatever the tablet's own setting: today the tablet reads the device's 12- or 24-hour preference (`deviceHour12()` in `apps/tablet/src/App.tsx`) and the test harness forces `hour12={false}`; both should give way to `en-US` 12-hour. Internal parsing that uses a 24-hour format and never reaches the screen can stay.
    - **Language (`lang`):** the tablet's HTML document uses `lang="en-US"`. Today `apps/tablet/index.html` says `lang="en-GB"`; change it to `en-US` (that file belongs to UI and Build, not this one). The tablet has no manifest and no notifications; if either is added, it uses `en-US` too.
- **Passcode (2026-12-10a):** everything is in [passcode.md](./passcode.md). For Build: states T0-2 to T0-17 (2026-12-10b); all passcode questions are answered (question 5, the ordering-pause line, by Build on 2026-12-10d); the wrong-try count resets per passcode.md 3.1 rule 7; the tablet must ask the server whether a passcode is needed when it has no token (open question 3), keep digits out of storage and logs, tell the tablet the lockout time left, and on a rejected token mid-session remove all order screens, stop alerts and sounds and show T0-5. Nothing in the order list, cues, alerts or contract changes. For Design Systems: a text field with a show and hide button, T0-5 and T0-11 as Focused banners, and the field-clearing exception in passcode.md open question 9. For QA: trace T0-2 to T0-17, including sign-out from each screen and the dialogs.
- **Design:**
  - Yours to design: alert treatments, the non-color marker for the three cues, the changes summary, the Undo countdown on the card, the offline banner, and the Menu screen layout (menu items with their options).
  - The requirements are in 2.5 and section 5, including the layout limits (first names up to 20 characters, quantities up to 10). Confirm buttons in T3 and T6 are primary, not destructive.
- **Phone UX run:** nothing new here affects the phone. All customer effects of B6, B8 and B9 are the contract's.
- **QA:** trace states by the IDs in section 3 (T0-1 to T6-5, OC-1 to OC-48). Check the "Contract ref" column in section 3 against contract §4 and §5. B8 and B9 also need checking against the phone's menu and cart. Cover T3 for both whole-item and option choices, with and without other affected orders.
- **Translation:** sections 4.1 (fixed text), 4.2, 4.3 and 4.5 (`title.format` and the `title.*` keys, each matching the translated heading it copies; `app.title` contains the cafe's name, which stays as it is, and "counter", which is translated), plus the placeholders {n}, {first name}, {item}, {old item}, {new item}, {menu item}, {option}, {amount}, {time}, {m}, {s}, {count}, {status}, {pickup time}, {barista reason label}, {flag label}, {quantity}, {item list}, {order list}.

---

## 10. Change log

| Date | Revision | Change |
| --- | --- | --- |
| 2026-12-04 | Phase 4, 2026-12-04b | Answers to Design System 0.2.0 open questions 1 to 8, accepted by the user, applied. **OQ 1 (state IDs):** every row of the section 3 state inventory has a unique ID (new "ID" column and ID rule above 3.1): T0-1, T1-1 to T1-8, T1b-1 to T1b-2, T1c-1 to T1c-3, T1d-1 to T1d-5, T1f-1 to T1f-4, T2-1 to T2-2, T3-1 to T3-6, T4-1 to T4-2, T5-1 to T5-8, T6-1 to T6-5, OC-1 to OC-47 (93 rows); section 9 QA note points to them. **OQ 2 (time's up while offline):** exact rendering "Swap or refund needed. Waiting for {first name}" with "Time's up. Waiting to reconnect." as the next line of the flag detail, in 2.14 step 2, OC-38 and the copy deck (new key `offline.times_up.flag`; `offline.times_up` note corrected from "replaces ({m} min left)" to "next line"). **OQ 3 (ASAP ready-by line after a moved time passes):** "Ready around {time}" with the current (moved) ready-by time alongside "Running late", in 2.9 step 3, OC-25 and the `order.ready_by.asap` note. **OQ 4 (Later today on load):** collapsed on load, then kept as the barista left it until reload, in 2.3, T1c-1, T1c-2 and new assumption TA8. **OQ 5 (tablet refusals and failures):** cleared on the barista's next action, never by a timer, in 2.1 (T1f), 2.15 ("When these messages clear"), the note above 3.1, T1f-1 and T1f-3. **OQ 7 (T4 empty text):** new copy key `finished.empty` "No finished orders yet today.", referenced from T4-1. **OQ 8 (3.2 preamble):** timestamps now listed as shown on every card (board and T2); money (payment state, totals) stays T2-only. OQ 6 is phone-only (see the phone flow). Status line moved to Phase 4. No status, transition, status wording, flag, reason, item state or glossary term changed; contract and glossary untouched. |
| 2026-12-04 | Phase 4, 2026-12-04b | Removed a duplicated ID column and paragraph left by overlapping edits; no content change. |
| 2026-12-04 | Phase 4, 2026-12-04c | Answers to the tablet UI open questions, decided by UX and routed by the Chief of Staff. **C1 / UI ready-by question:** the ready-by line ("Ready around {time}" or the time-added line) shows only while Received or Being made; not on Ready, Picked up or Cancelled cards (including Cancelled cards waiting for "Got it") or T4; comes back after B4. "ASAP" / "Pickup at {time}" unchanged in every status. Matches the contract §3 Phase 4 clarification. Changed: 3.2 preamble, OC-12, OC-13, `order.ready_by.asap` and `line.time_added` notes. **UI T1 (empty group):** heading only, no text. New rule 2.3 rule 7 and new row T1-9 (the UI frame marked in "T1b-1" belongs to T1-9). **UI T2 (accessible names):** "Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}", "Mark unavailable, {menu item}" / "Mark unavailable, {option}"; dialog confirms stay plain. `action.make_available` accessible name changed to "Make available, {menu item}" / "Make available, {option}" for Label in Name. Changed: copy deck 4.1, section 5 item 8. **UI T5 (blocked reason while fetching after reconnect):** new key `blocked.refreshing` "Can't be used until the tablet is back online."; the "Tablet offline…" line goes once connected, "Reconnecting…" and any paused line stay until the fetch finishes. Changed: 2.14 step 5, T1-6, copy deck 4.2 (`blocked.offline` note too). **UI T8 (item state after a cancel during swap or refund):** as designed; Unavailable items keep "Unavailable" on the Cancelled order, on both apps. Changed: OC-44. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-04 | Phase 4, 2026-12-04d | QA Checkpoint 4 fixes assigned to UX, decisions by the Chief of Staff. **QA #9:** `action.add_time` accessible name changed from the spelled-out "minutes" form to "Add 5 min, Order {n}", following the "{visible label}, {target}" pattern. Changed: copy deck 4.1. **QA Q1 / #3:** while a refund is in progress (before S7), T2 shows "Total refunded {amount}" with the amount as it will be, the same as the phone (P6-P4). Changed: OC-32, 3.2 preamble ("Added in T2 only"), `pay.total_refunded` note; contract §3 clarified to match. **QA #4:** the phone's P6-22 now states the phone side of OC-44; no tablet change. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-05 | Phase 5, 2026-12-05a | Build gaps from the shared orders package, decided by UX. **Gap 1 (changes summary count):** counts orders, each once, as 2.1 already said; the words now match the count. `changes.one` "1 change to check" → "1 order to check"; `changes.many` "{count} changes to check" → "{count} orders to check". Changed: 2.1 (T1b), T1b-2, copy deck 4.2. **Gap 3 (closing sweep and "Got it"):** the sweep clears any change still waiting for "Got it" on a swept order (cue, count, reminder), recorded on the server; orders already Cancelled and waiting for "Got it" at closing are not swept and still need "Got it". Changed: 2.3 rule 3, 2.13 steps 2 and 4, OC-29, OC-30, `cue.change` note, section 9; contract §5.4 Phase 5 clarification. **Gap 4 ("Just in" and "Time to start" after a reload):** kept through a reload in the tablet's own browser storage for today, not on the server; orders that arrived, or reached start-by, during the reload get their normal alert; with no record, no arrival or start-by cues on already-open orders. Changed: 2.2 entry 1, 2.5 table and new rule 8, `cue.arrival` and `cue.start_by` notes, new assumption TA9, section 9. **Gap 5 (Mark ready crossing with Mark unavailable):** the general barista refusal message stays (contract §5.8), with `blocked.mark_ready` "Can't mark ready until {first name} chooses a swap or refund." as its second line. Changed: 2.15 (new row and the clearing note), new row OC-48 (ID range now OC-1 to OC-48), `blocked.mark_ready` note, section 9. Gap 2 is phone-only (see the phone flow). No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-05 | Phase 5, 2026-12-05b | Build step 2 gaps (build doc §9.11), decided by UX. **S3 (ordering pause at server start):** confirmed: until a tablet connects, the 2 minutes count from server start, so ordering pauses if no tablet connects within 2 minutes; the tablet's first connection resumes ordering with no back-online message on the tablet; after a server restart the back-online wording still follows the server's pause state. Changed: new 2.14 step 6, section 9 Build note. **S1 (sample menu):** recorded in the phone flow 2.1; section 9 points to it. **S2 (push)** is phone-only (phone flow 4.15). No new copy. No contract change. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-05 | Phase 5, 2026-12-05c | Page titles for WCAG 2.2 criterion 2.4.2, requested by the Chief of Staff before Build step 3, matching phone revision 2026-12-05d (phone flow 5.5). New copy deck **4.5 Page titles**: new base title `app.title` "LEVEL Brew counter" (**new app-name wording, for the Chief of Staff to confirm**; replaces the shell's "Kirk's Cafe orders"); `title.format` "{screen title} · {app title}"; screen keys `title.orders` "Orders" (T0 and T1), `title.order` "Order {n}, {first name}" (T2, including read-only from T4), `title.finished` "Finished today" (T4), `title.menu` "Menu" (T5). T3 and T6 are dialogs and keep the title of the screen they're on. Update rules: changes on screen change only, not for dialogs, parts of T1 or any state; no counts in the title; never announced; `app.title` is the static fallback. Changed: header status, 4.4 note, new 4.5, section 5 item 12, section 9 Build and Translation notes. No contract change. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-07 | Phase 5, 2026-12-07a | Currency switched to US dollars, confirmed by the user through the Chief of Staff (LEVEL Brew is in New York), matching phone revision 2026-12-07a. This file showed no "£" (amounts are only the `{amount}` placeholder), so nothing was replaced. New bullet under "How to read this file": `{amount}` is US dollars in the phone flow's format. Section 9 Build note added. No copy key text changed (`pay.total`, `pay.total_refunded` render dollars through `{amount}`). Time format, spelling and `lang` (contract A8, A10) are unchanged and under review by the Chief of Staff. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-07 | Phase 5, 2026-12-07b | US English and 12-hour times, approved by the user through the Chief of Staff ("go ahead all apply recommended US changes"), matching contract revision 5 and phone revision 2026-12-07b. Wording and format only. **Copy keys changed (keys keep their names):** `status.cancelled` "Cancelled" → "Canceled"; `reason.customer.barista` "Cancelled by customer" → "Canceled by customer"; `ts.cancelled` "Cancelled {time}" → "Canceled {time}"; `a11y.cancelled` "Order {n} for {first name}, Cancelled, {barista reason label}." → "Order {n} for {first name}, Canceled, {barista reason label}."; `refusal.barista` unchanged as a template, but "It's now {status}." now renders "It's now Canceled." **Times:** new `{time}` bullet under "How to read this file" (12-hour `en-US`, "7:30 AM" / "2:30 PM", with example card lines); section 5 item 9 (A8 note: `en-US` decides in practice); section 5 item 11 (12-hour times up to 8 characters must fit and "AM"/"PM" must not wrap). **Spelling sweep (prose and notes):** "Cancelled"/"cancelled" → "Canceled"/"canceled" in every state, flow and note (status name in prose, Mermaid labels, T4, OC rows); "colour" → "color" (How to read this file, 1.1, 2.5 rule 1, 2.12, section 5 item 4, section 9); "full stop" → "period" and "lower-case" → "lowercase" (OC-38, `offline.times_up.flag` note, `app.title` note); "basket" → "cart" (section 9 QA). New US English bullet under "How to read this file". **Build (section 9):** text-only key updates, `en-US` time format (and the device 12/24-hour preference no longer applies), `lang="en-US"` for the tablet document. Earlier change-log rows keep their original spelling as history. No status, transition, flag, reason, item state, alert, timer or behavior changed. |
| 2026-12-07 | Phase 5, 2026-12-07c | Gap found by UI while drawing the OC-48 frame, routed by the Chief of Staff: the flow didn't define the "next action" that clears a refusal message, or where focus goes. Decided by UX, for every inline order message (barista refusal message, its OC-48 two-line form, "Too late to undo…", "Couldn't update Order {n}. Try again."), not OC-48 alone. **Clearing (2.15, new "Inline order messages: what clears them"):** one message per order, shown on the T1 card and in T2; cleared by the barista's next request for that order, on the card or in T2, once it succeeds or is a quiet duplicate (replaced if refused or failed; kept while in progress); not by opening T2, cancelled dialogs, blocked taps, other orders or menu actions; cleared by the order changing on its own only when that makes the message untrue (status changed, or OC-48's "Mark ready" no longer blocked); cleared by a reload; never by a timer. **Focus (2.15, new "Focus when an inline order message appears"):** UI's approach confirmed: focus stays on the tapped control, including when it is now `aria-disabled`; new fallbacks when that control is gone (the order's main action, then the "Order {n}" link or T2 heading) and for the page-level message (focus to it). Changed: header status, 2.15 clearing paragraph and two new rule lists, OC-48 row, section 9 Build note. No copy, contract string, status, transition, flag, reason, item state, alert or timer changed. Design System patterns.md §18 and components.md §7 "Action refused" say "next action on that card"; the 2.15 rule refines it (for Design System to align). |
| 2026-12-07 | Phase 5, 2026-12-07d | Gap found by Design Systems while applying 2026-12-07c (DS 0.6.1), routed by the Chief of Staff: focus rule 2 defined the "main action" as the order's primary button, but its own example OC-20, and T3-6 on a Canceled order, leave only the secondary "Got it". Decided by UX, matching the Design Systems default. **2.15 focus rule 2** now gives an order of preference: (1) the primary button if it can be used; (2) "Got it"; (3) the primary button shown blocked (`aria-disabled`, with its reason); (4) any other action left for the order, first in reading order; (5) the "Order {n}" link on T1 or the T2 heading. Usable controls come before blocked ones so focus lands where the barista can act; offline doesn't change the order. **OC-20:** focus moves to "Got it". **T3-6:** stated as an inline order message in T2 (as in DS 0.6.1); focus returns to the item's "Mark unavailable" if still there, otherwise follows rule 2; action column now lists the order's current actions in T2 with Close. Changed: header status, 2.15 focus rule 2, OC-20, T3-6, section 9 Build note (inline order messages, focus). No copy, contract string, status, transition, flag, reason, item state, alert or timer changed. |
| 2026-12-10 | Passcode, 2026-12-10a | Barista passcode, decisions confirmed by the user through the Chief of Staff (one cafe passcode, 6 to 8 digits, device token, 5 tries then a 1-minute lockout, no Lock button, revoke by changing the passcode and restarting). **New:** [passcode.md](./passcode.md) (flow, 15 states, copy word for word, accessibility notes, what does not change, security notes, open questions). **Changed here, additively:** header status; 2.1 (T0), 2.2 entry 1, 2.16 (T0 exits); new rows T0-2 to T0-16 in 3.1; copy deck 4.2 (pointer to passcode.md 4.1), 4.3 (announcement note), 4.4 (proposed glossary terms "passcode" and "signed out"), 4.5 (new title `title.passcode` "Barista passcode"); section 5 item 13; section 9 notes. The passcode step reuses the "Show orders" button. No status, transition, status wording, flag, reason, item state, alert, timer, contract string or existing copy changed; contract and glossary untouched. |
| 2026-12-10 | Passcode, 2026-12-10b | Five differences between this flow and the Design Systems passcode spec, decided by the Chief of Staff and applied here and in passcode.md. **1:** when a lockout ends after T0-11, the banner is removed and focus moves to the passcode field; T0-12 is announced (polite) without moving focus away (T0-11, T0-12). **2:** new state **T0-17** (signed out and locked out together): T0-5 keeps the focus above, the lockout is the T0-10 inline message under the field. **3:** T0-2 unchanged (heading and line after `--loading-show-delay`). **4:** "Show passcode" / "Hide passcode" stays usable while checking and locked out; only the field and "Show orders" are blocked (T0-8, T0-10, T0-11, T0-17). **5:** T0-10 inline and T0-11 banner kept, reason recorded (different focus targets; passcode.md 3.3). Glossary terms "passcode" and "signed out" added to `docs/ux/order-ahead/glossary.md`. Passcode open questions 1 to 4 and 6 to 10 answered by the Chief of Staff (defaults accepted); question 5 (ordering pause with no valid tablet) stays open for Build. No status, transition, status wording, flag, reason, item state, alert, timer, contract string or existing copy changed; contract untouched. |
| 2026-12-10 | Passcode, 2026-12-10c | Wording only, flagged by Design Systems: when an inline passcode lockout ends (T0-10, or T0-17 under T0-5), nothing is removed, so focus "stays where it is" (it may be on T0-5's container, not the field). Changed: T0-12 row in 3.1 and passcode.md (3.2 rule 7, T0-12, T0-17, 2.4). No state, copy string, announcement mode or behavior changed. |
| 2026-12-10 | Passcode, 2026-12-10d | After Build's report. **Copy:** `passcode.signed_out.body` "This tablet needs the passcode again. Enter it to carry on." becomes "This tablet needs the passcode again. Enter it to continue." (T0-5 row; the US-English test bans "carry on"). **Rule:** the cafe-wide wrong-try count also resets after 15 minutes with no wrong try (stated once, passcode.md 3.1 rule 7; T0-9 wording unchanged). **Decided:** a tablet that never had a token shows T0-4, or T0-5 if the order list had loaded; passcode question 5 answered by Build (T0-5 line 4 stays). Ops notes added in passcode.md section 7. No state, announcement mode, order behavior or contract string changed. |
| 2026-12-12 | Rebrand, 2026-12-12a | Product renamed from "Kirk's Cafe" to "LEVEL Brew" (owner's choice; brand direction A "Roast"; name only, no tagline or visual identity). `app.title` "LEVEL Brew counter" (4.5) keeps its words; the phone's `app.title` it is distinguished from is now "LEVEL Brew". Brand line added under "How to read this file": name in the page title only, no in-app wordmark yet; the brand boards' app bar is illustrative only. Location rationale "LEVEL Brew is in New York" updated in the 2026-12-07a row. Older rows keep "Kirk's Cafe" as history. The tablet shell's `index.html` title "Kirk's Cafe counter" and `app.title` in `strings.ts` become "LEVEL Brew counter" (Build). Passcode doc: see passcode.md. No status, transition, status wording, flag, reason, item state, alert, timer or contract string changed. |
| 2026-12-07 | Phase 5, 2026-12-07e | Gap found by UI while annotating OC-24, routed by the Chief of Staff: on a Canceled order, a successful "Got it" or "Try again" moves the order to Finished today, so its card leaves the board, and 2.15 didn't say where focus goes. Decided by UX, following UI's recommendation and the OC-18 precedent, as one rule for every case. **New 2.15 focus rule 5:** when a card leaves the board while focus is in it and no page-level message takes focus, focus moves to the next card in the same group (its "Order {n}" link), else the previous card, else the group heading (Later today: its show and hide button), else the list heading; headings get `tabindex="-1"` for this. It applies whatever removed the card: "Got it" or "Try again" on a Canceled order (OC-19, OC-20, OC-24, OC-43, OC-44), "Mark picked up" or "Try again" after a failed one on a Ready order (T1f-3, and with OC-15, OC-16 or T3-6 showing), the fetch after a reconnect (OC-34) and the closing sweep (OC-29, OC-30). If focus wasn't in the card it stays put. In T2, the order leaving doesn't close T2: focus goes to the T2 heading (rule 2, preference 5), and "Close" then applies rule 5 from the card's old place. **Rule 2** now says it applies only while the card is on the board or in T2; **rule 4** says a card leaving takes its message with it, which isn't a message clearing. **OC-24:** focus on the tapped control while the message shows (rule 1), then rule 5 on success (T2: the heading); "Got it" listed as a retry beside "Try again", as UI drew it. **OC-34:** message placement and focus spelled out per rules 1, 2, 3 and 5; because the result can arrive long after the tap, focus moves only if it is still on that order's card. **OC-18:** focus move recorded (was only in the UI annotation). Changed: header status, 2.15 focus rules 2, 4 and new 5, OC-18, OC-24, OC-34, section 9 Build note. No copy, contract string, status, transition, flag, reason, item state, alert or timer changed. Design System patterns.md §18 and components.md §7 "Action refused" don't cover a card leaving (for Design System to align). |
