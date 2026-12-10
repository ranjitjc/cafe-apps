# Counter tablet: barista passcode (`order-ahead-tablet`)

**Status:** revision 2026-12-10d (after Build's report: `passcode.signed_out.body` now says "continue"; the wrong-try count also resets after 15 minutes with no wrong try (3.1 rule 7); the tablet-with-no-token cases and open question 5 are recorded as decided; see section 10). Previous: 2026-12-10c (wording only: when an inline lockout ends, "focus stays where it is"). Previous: 2026-12-10b (aligned with Design Systems' passcode spec `docs/design-system/features/order-ahead-tablet-passcode.md`: five differences decided by the Chief of Staff, see the change note at the end of section 9; UX open questions 1 to 4 and 6 to 10 answered, 5 still open for Build). Previous: 2026-12-10a (new document). Additive to the tablet flow (`flow.md`, revision 2026-12-10d). Changes **no** status, transition, flag, reason, item state, alert, timer or contract string. Order contract revision 5 is untouched.
**Sources:** [tablet flow](./flow.md) (sections cited as "flow n"), [order contract](../order-ahead/order-contract.md), [glossary](../order-ahead/glossary.md), Design System `components.md` §2 (text input), §9 (banner, the four announcement modes), §12 (live region), `patterns.md` §17 (start screen), `apps/server/src/server.ts` (`handleHello`: today the client chooses its own role).
**Decisions already made by the user (confirmed):** 1 one cafe passcode, `BARISTA_PASSCODE` in the server's `.env`; the tablet asks once and the server issues a long-lived device token kept in the tablet's browser; phones never need it. 2 numeric, 6 to 8 digits. 3 a passcode step on T0 when the tablet has no valid token; no "Lock" button. 4 five wrong tries, then a 1-minute lockout, with an on-screen message. 5 no passcode on `HOST=127.0.0.1`: behaves as today; any other host: the server refuses to start without one. 6 applies in every mode, including `DEV_TOOLS=1`. 7 revoke by changing the passcode and restarting; every token stops working. 8 plain-HTTP LAN: the passcode travels unencrypted, HTTPS recommended; origin check unchanged.

How to read this file: **T** = tablet copy, new. Copy is US English, quoted word for word; `{n}` and `{s}` are numbers. No visual design here (layout, color, type are for Design Systems and UI). Copy keys start with `passcode.` unless they reuse an existing key (named).

---

## 1. Users and goals

| | Barista at the counter |
| --- | --- |
| Who | Same people as flow 1.1. They share one tablet; no one signs in as themselves (contract A4 still holds: the tablet acts as "the barista"). |
| When they meet this | Rarely. First time on a tablet, after the owner changes the passcode, or after the tablet's browser data is cleared. Day to day they never see it. |
| Context | Often at the start of a shift or just before opening, sometimes mid-service if the passcode was changed. Standing, a tablet at arm's length, possibly wet hands. Customers can be across the counter, so what's typed must not be readable by default. |
| What they know | The owner or manager gave them a number. They don't know what a "token" or "server" is. |

**Job:** "When the tablet asks for the passcode, I want to enter it once and get to the orders quickly, so I don't miss a paid order. If I get it wrong, I want to know plainly what to do next."

**Success:** enter 6 to 8 digits, tap "Show orders", see the order list, and not be asked again until the passcode changes.
**Giving up:** being locked out with no idea for how long; typing the right number and being told it's wrong with no hint why; being thrown out of a busy order list with no explanation.

Evidence: the user's decisions above and flow 1. Anything beyond that is in section 8.

---

## 2. Flow

### 2.1 Where the passcode step sits

T0 (flow 2.1) stays the only screen that opens the app. It now has three faces:

- **T0-1, "Show orders"** (as today): the tablet has a stored device token, or the server needs no passcode.
- **The passcode step** (new, T0-4 and the rows after it): the tablet has no valid token and the server needs one.
- **Getting ready / can't reach the server** (new, T0-2, T0-3): the tablet is asking the server whether a passcode is needed.

The passcode step reuses the **"Show orders"** button. The barista's habit doesn't change ("tap Show orders"), the label says what happens next, and the same tap gives the browser its permission to play sound (flow 2.5 rule 6, TA5). If sound is still blocked afterwards, T1 shows T1-8 as today.

### 2.2 Flow diagram

```mermaid
flowchart TD
    OPEN["App opens or reloads: T0"] --> HAS{"Stored device token?"}
    HAS -- Yes --> T01["T0-1: Show orders (as today)"]
    HAS -- No --> ASK["T0-2: Getting ready. Tablet asks the server if a passcode is needed"]
    ASK -- "Can't reach server" --> OFF["T0-3: Can't load orders. The tablet is offline. Retries automatically"]
    OFF --> ASK
    ASK -- "No passcode needed (loopback, none set)" --> T01
    ASK -- "Passcode needed, not locked" --> P1["T0-4: Passcode step, first use"]
    ASK -- "Passcode needed, locked out" --> PL["T0-11: Passcode step, locked out on arrival"]
    T01 -- "Show orders" --> CONN["T1-1: Loading orders. Tablet connects with its token"]
    CONN -- "Token accepted" --> T1["T1 Order list (unchanged)"]
    CONN -- "Token rejected" --> SO["T0-5: Passcode step, signed out"]
    T1 -- "Token rejected on reconnect" --> SO
    P1 --> ENT["T0-6: Entering"]
    SO --> ENT
    ENT -- "Show orders" --> VAL{"6 to 8 digits?"}
    VAL -- No --> INV["T0-7: Enter 6 to 8 digits, numbers only. Not counted as a try"]
    INV --> ENT
    VAL -- Yes --> CHK["T0-8: Checking"]
    CHK -- "Correct" --> OK["T0-15: Success. Server issues token; tablet stores it"]
    OK --> T1L["T1-1: Loading orders, then T1"]
    CHK -- "Wrong, tries left" --> WR["T0-9: Wrong passcode, n tries left. Field cleared"]
    WR --> ENT
    CHK -- "Wrong, 5th try" --> LK["T0-10: Locked out, countdown"]
    PL --> LK2["Countdown"]
    LK --> LK2
    LK2 -- "Countdown ends" --> UL["T0-12: Lockout ended. Tries start again"]
    UL --> ENT
    CHK -- "Connection lost" --> CL["T0-13: Couldn't check. The tablet is offline. Entry kept"]
    CHK -- "Server error" --> SF["T0-14: Couldn't check. Entry kept"]
    CL --> ENT
    SF --> ENT
    SO -. "Locked out too" .-> BOTH["T0-17: T0-5 stays focused above; lockout inline under the field (T0-10 form)"]
    BOTH --> LK2
    UL -. "After T0-11 banner: focus moves to the field" .-> ENT
```

### 2.3 Steps

**A. First use (no token).**
1. Barista opens the app. T0 shows "Getting ready…" (T0-2) while the tablet asks the server whether a passcode is needed. If the answer is no (loopback with no passcode), it becomes T0-1 and everything is as today.
2. If a passcode is needed, T0 shows the passcode step (T0-4). Focus is on the passcode field.
3. The barista types 6 to 8 digits. They can show or hide the digits.
4. They tap "Show orders" (or press Enter).
5. If the entry isn't 6 to 8 digits, the tablet says so and sends nothing (T0-7).
6. Otherwise the button shows it is checking and can't be tapped twice (T0-8). The entry is checked by the server.
7. Correct: the server issues a device token; the tablet stores it and goes to T1-1 "Loading orders…" and then T1. They aren't asked again on reload.
8. Wrong: the field is cleared, the tablet says how many tries are left (T0-9). Fifth wrong try: lockout (T0-10).

**B. Locked out.**
1. Fifth wrong try: the passcode field and "Show orders" can't be used, and the screen says why and counts down from 60 seconds (T0-10). "Show passcode" / "Hide passcode" still works.
2. If the barista reloads, or opens the app on another tablet or browser during the lockout, the passcode step opens already locked, with the time left (T0-11).
3. When the countdown ends, the field and button work again, the tablet says "You can try again now." and the barista has 5 tries again (T0-12). If the lockout was shown as the page-level banner (T0-11), the banner is removed and focus moves to the now-usable field; "You can try again now." is announced without moving focus away from the field.
4. **Signed out and locked out together** (T0-17): the signed-out message (T0-5) stays at the top and keeps the page-level focus; the lockout shows as the inline T0-10 message under the field, never as a second focused banner.

**C. Signed out (a stored token stops working).**
1. **At load.** A tablet with a stored token shows T0-1 as today. When the barista taps "Show orders" and the server rejects the token, T0 shows the passcode step with the signed-out message (T0-5), not the order list.
2. **Mid-session.** The order list is showing. The server restarts with a changed passcode, the tablet reconnects (flow 2.14), and the server rejects the token. The tablet doesn't show the offline banner or "Reconnecting…" for this. It takes the barista straight to the passcode step with the signed-out message (T0-5).
3. **What happens to the screen they were on.** The order list, order detail, Finished today, Menu and any open dialog are removed from view. The tablet stops showing customers' names and orders to someone who hasn't entered the passcode, and it stops the "Check this order" reminder sound and any alerts, because it is no longer receiving orders. Nothing is sent from the tablet for orders while signed out. Open Undo countdowns, "Got it" taps in progress and similar are dropped (no action is queued, as in flow 2.14). The tablet doesn't keep the old list underneath.
4. **What is kept.** The tablet's own record of which orders it had shown and which cues were cleared (flow 2.5 rule 8) stays in the browser. It holds order IDs, not names or the passcode. The state of "Later today" (collapsed or expanded) stays for the session (TA8), because the page wasn't reloaded.
5. **Signing back in.** The barista enters the passcode as in A. On success, if the order list had been showing before, the tablet treats it as a reconnect: "Reconnecting…" while it fetches open orders and acknowledgements (T1-6), orders that arrived while the tablet was signed out get their normal arrival alerts, changes get "Check this order", and then the usual "Back online." or "Back online. Customers can order again." (T1d-5, T1d-4, flow 2.14 step 5). If the signed-out state came from a load (C.1), it is a normal first load with no back-online message.
6. **Taps that were in flight** when the tablet was signed out aren't retried. After sign-in the list shows the server's truth. The signed-out message tells the barista to check the list (copy below).

7. **A tablet that never had a token meets a server that now wants one** (decided 2026-12-10d; for example the server was started without a passcode, then restarted with one). There is no "token rejected" to report, so the tablet shows **T0-4** (no "You've been signed out." block). If the order list had already loaded on that page, it shows **T0-5**, because the barista was working and lost access.

**D. Server restart with the same passcode.** Nothing changes for the barista. Tokens stay valid, so the tablet follows the usual offline and reconnect flow (flow 2.14). They are not signed out.

**E. Cancelling or going back.** There is none: the passcode step has no "Back" because there is nothing behind it. The barista can reload the page (T0 again) or leave. Nothing is lost. Entered digits are never stored on the tablet.

### 2.4 Exits (no dead ends)

| Where | Ways out |
| --- | --- |
| T0-2 Getting ready | Automatic: T0-1, the passcode step, T0-3 or T0-11. |
| T0-3 Offline at T0 | Automatic retry; continues to T0-1 or the passcode step when the server is reached. |
| Passcode step, any state except locked | "Show orders" (success leads to T1). |
| Locked out | Automatic when the countdown ends (T0-12): focus moves to the field if the T0-11 banner is removed, otherwise it stays where it is. The barista can wait or ask the owner. "Show passcode" still works meanwhile. |
| Doesn't know the passcode | The hint says who to ask. The tablet can't tell them the passcode, by design. |

---

## 3. State inventory

IDs continue flow 3.1's rule: `T0-n`, new rows get the next free number, existing IDs are never reused. T0-1 is unchanged (flow 3.1). IDs never appear on screen.

**Columns:** Mode = the announcement mode from components.md §9 (**Focused** = focus moves to the message, no `role`; **Urgent live** = `role="alert"`, focus not moved to it; **Polite live** = `role="status"`; **Silent** = no `role`, the app's live region says it, or nothing needs saying), or "None". Focus = where focus is when the state appears. Title = the page title (see 4.3 and flow 4.5). Clears = what removes the message.

| ID | State | Trigger | What the barista sees | Copy (word for word) | Mode | Focus | Title | Clears when |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T0-2 | Getting ready | App opens with no stored token; tablet asks the server if a passcode is needed | Heading and one line; no button, no field. Shown only after the usual short loading delay (DS `--loading-show-delay`) so a fast answer doesn't flash it | h1 `start.heading` "Orders"; body `passcode.checking` "Getting ready…" | None (loading is silent, as T1-1) | None set (nothing to act on) | "Orders · Kirk's Cafe counter" | The server answers: T0-1, T0-3, T0-4 or T0-11 |
| T0-3 | Can't reach the server at T0 | T0-2 and the server can't be reached | The same banner as T1-2 (polite, no button), retrying automatically | C: `conn.first_load_offline` "Can't load orders. The tablet is offline."; T: `list.first_load_offline.body` "Trying again automatically. If this keeps happening, check the tablet's Wi-Fi." | Polite live (`role="status"`), as T1-2 | None set | "Orders · Kirk's Cafe counter" | The server is reached |
| T0-4 | Passcode step, first use, idle | No stored token and the server needs a passcode | Heading, one body paragraph, the passcode field with its label and hint, a "Show passcode" button, and "Show orders". Field is masked by default. The field is empty | h1 `passcode.heading` "Barista passcode"; body `passcode.body` "Enter the passcode to use this tablet. Tap Show orders so it can play order sounds."; label `passcode.label` "Passcode"; hint `passcode.hint` "6 to 8 digits. Ask the cafe owner or manager if you don't have it."; toggle `passcode.show` "Show passcode"; button `start.button` "Show orders" | None (focus reads the field) | The passcode field | "Barista passcode · Kirk's Cafe counter" | Leaves when the barista submits a correct passcode |
| T0-5 | Passcode step, signed out | A stored token was rejected: at load after "Show orders", or on reconnect mid-session. Also the field below as T0-4 | As T0-4, with a message block above the field. The order list and everything else is gone (2.3 C) | Message, four lines in this order: `passcode.signed_out.title` "You've been signed out."; `passcode.signed_out.body` "This tablet needs the passcode again. Enter it to continue."; `passcode.signed_out.check` "Anything you tapped just before this may not have gone through. Check the list once you're back in."; `passcode.signed_out.paused` "If this tablet isn't back within 2 minutes, customers can't order ahead." (line 4 confirmed by Build, Q5). Then as T0-4 | **Focused**: the message block is a plain container (`tabindex="-1"`, no `role`, no accessible name); focus reads it once. Nothing is sent to any live region | The message block. The next Tab reaches the passcode field | "Barista passcode · Kirk's Cafe counter" (set in the same step as focus) | Stays until a correct passcode (it is page content for the step, not a timed message). A wrong entry doesn't remove it; it stays above the field with the wrong-passcode message below the field |
| T0-6 | Entering | The barista types, pastes or taps "Show passcode" or "Hide passcode" | Digits appear as dots, or as digits if shown. Nothing else changes while typing. No error appears while typing | The toggle's text switches between `passcode.show` "Show passcode" and `passcode.hide` "Hide passcode" | None | Stays on the field, or on the toggle after tapping it | Unchanged | Typing clears only the "You can try again now." line (T0-12). Other messages stay until the next submit |
| T0-7 | Not a valid entry | Submit with fewer than 6 or more than 8 characters, or any character that isn't a digit (spaces are ignored) | Message under the field. The field keeps what was typed. **Nothing is sent and it is not counted as a try** | `passcode.invalid` "Enter 6 to 8 digits, numbers only." | **Urgent live** (`role="alert"` in a container that is already in the page; text set after) | The passcode field (moved to it if the tap was on the button) | Unchanged | The next submit (replaced by the result, or removed on success) |
| T0-8 | Checking | A valid entry is submitted | The "Show orders" button shows it is working and can't be tapped again. The field can't be edited. Digits stay as they are. Existing messages stay until the answer. **Blocked: the field and "Show orders" only. "Show passcode" / "Hide passcode" stays usable** (it sends nothing and changes no result) | Screen-reader text on the button `passcode.checking_busy` "Checking…" (same mechanism as `busy`) | Silent (nothing live; the button name carries the text) | Stays where it was | Unchanged | The server answers |
| T0-9 | Wrong passcode | The server says the entry is wrong and tries remain | Message under the field; the field is **cleared** so the barista can type again; focus in the field; "Show orders" usable again. The count is the tries left of 5 | With 2 to 4 left: `passcode.wrong` "That passcode isn't right. {n} tries left." With 1 left: `passcode.wrong_last` "That passcode isn't right. 1 try left before a 1-minute wait." | **Urgent live** | The passcode field | Unchanged | The next submit's result. Not by typing, not by a timer |
| T0-10 | Locked out (started now) | The fifth wrong try | Inline message **under the field** (not a banner). Field emptied and **can't be used**; "Show orders" **can't be used**; the message says why; a countdown line counts down each second. Both blocked controls stay focusable and say why they can't be used. **"Show passcode" / "Hide passcode" stays usable.** Why inline here and a banner in T0-11: the barista is already working in the field when it starts, so focus stays in the field; see 3.3 | `passcode.locked` "Too many wrong tries. Wait 1 minute, then try again."; countdown `passcode.locked_count` "Try again in {s} s." ({s} from 60 to 0) | **Urgent live** for `passcode.locked`, once. The countdown line is **not** live and isn't announced each second | The passcode field (blocked, described by `passcode.locked`; the countdown line is not part of its description) | Unchanged | The countdown reaches 0 (T0-12). A reload doesn't clear it (the server keeps it) |
| T0-11 | Locked out on arrival | App opens, or reloads, and the server says this tablet is locked out (for example after a reload during a lockout) | The passcode step already in the locked state, with the time left. The lockout is an **Error banner above the heading** (page-level). Field and "Show orders" blocked as T0-10; "Show passcode" / "Hide passcode" usable | The same two lines as T0-10 (`passcode.locked`, `passcode.locked_count` with the time left) | **Focused** (page-level, as T0-5: container with `tabindex="-1"`, no `role`) | The message container; next Tab reaches the blocked field | "Barista passcode · Kirk's Cafe counter" | The countdown reaches 0. The banner is removed and **focus moves to the now-usable passcode field** (see T0-12) |
| T0-12 | Lockout ended | The countdown reaches 0 | The message and countdown go; the field and button work again; one short line says so. Tries start again from 5 (Q2) | `passcode.unlocked` "You can try again now." | **Polite live** (`role="status"`, once) | **The passcode field.** After T0-11 the Error banner is removed, so focus moves to the now-usable field (it would otherwise be left on nothing). After an inline lockout (T0-10, or under T0-5 in T0-17), nothing is removed, so focus stays where it is. "You can try again now." is announced **without moving focus away from the field** | Unchanged | The barista's first keystroke or next submit |
| T0-13 | Connection lost during the check | The connection drops, or no reply arrives, after the entry was sent | The entry is kept in the field (it never reached a verdict; nothing is stored). "Show orders" is usable again | `passcode.offline` "Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again." | **Urgent live** | The passcode field | Unchanged | The next submit's result |
| T0-14 | Server failure during the check | The server answers with an error while connected | As T0-13 | `passcode.failed` "Couldn't check the passcode. Tap Show orders to try again." | **Urgent live** | The passcode field | Unchanged | The next submit's result |
| T0-15 | Success | The server accepts the passcode and issues a device token | The passcode step goes; T1's loading state shows. There is no "Success" message: arriving at the list is the confirmation (the barista isn't kept waiting) | None. T1-1 `list.loading` "Loading orders…" as today | None | As the existing T0 to T1 move (flow 2.16, DS patterns.md §17) | "Orders · Kirk's Cafe counter" (T1), set in the same step | n/a |
| T0-16 | Sign-in after a mid-session sign-out | T0-15 when the order list had been showing before T0-5 | As a reconnect (flow 2.14 step 5): T1-6, then T1d-4 or T1d-5 | C: "Reconnecting…", then "Back online." / "Back online. Customers can order again." | As T1d-4 and T1d-5 | As T1 | "Orders · Kirk's Cafe counter" | As T1d-4 and T1d-5 |
| T0-17 | Signed out and locked out together | A stored token was rejected (T0-5) and a lockout applies: the fifth wrong try while T0-5 is showing, or the step opens signed out while the server says the cafe is locked out | T0-5 stays at the top. The lockout is the **T0-10 inline message under the field** with its countdown, not a banner. Field and "Show orders" blocked as T0-10; "Show passcode" / "Hide passcode" usable. There is only one focused banner on the step (T0-5) | T0-5's four lines, then `passcode.locked` and `passcode.locked_count` exactly as T0-10 | T0-5 is **Focused**. The inline lockout message is **Urgent live, once**, only when the lockout starts while the step is already showing (fifth wrong try). When the step opens already in this state, the lockout message is page content and is **not** also announced live (the page-level focus reads T0-5; the blocked field and button are described by `passcode.locked`) | On arrival: **T0-5's message container** (next Tab reaches the blocked field). After a fifth wrong try: the passcode field, as T0-10 | "Barista passcode · Kirk's Cafe counter" | The lockout lines go when the countdown reaches 0, then T0-12 as for T0-10 (no banner is removed, so focus stays where it is: on T0-5's container if the step opened in this state, or in the field). T0-5 stays until a correct passcode |

**T0-9 and T0-10 can sit under T0-5:** the signed-out block stays above the field; the field's own message (wrong passcode or lockout) is below it. They never replace each other. T0-17 is that combination for the lockout.

### 3.1 What clears what (summary)

1. **Messages that belong to a submit** (T0-7, T0-9, T0-13, T0-14) stay until the next submit gives a new result. They are **never** removed by a timer or by typing, so a barista who looks away still sees what happened (same principle as flow 2.15). The tries-left count stays visible while the next entry is typed.
2. **The lockout message and countdown** (T0-10, T0-11, and the lockout part of T0-17) go only when the countdown reaches 0.
3. **"You can try again now."** (T0-12) goes on the first keystroke or the next submit.
4. **The signed-out block** (T0-5) is page content and goes when the step is left.
5. **A reload** clears every message. The lockout comes back (server keeps it, T0-11). The tries-left count isn't restored; the first wrong try after a reload shows the count as normal (Q2).
6. **A message never moves focus** except the two page-level Focused cases (T0-5, T0-11). Two focused banners are never shown at once: with T0-5 showing, a lockout is the inline T0-10 message (T0-17).
7. **When the count of wrong tries goes back to zero** (the one statement of this rule; decided 2026-12-10d). There is one count for the whole cafe (Q1). It goes back to zero (5 tries left) when any of these happens: a correct passcode is entered; a lockout ends; **15 minutes pass with no wrong try**. Without the last one, a few typos weeks apart would add up to a lockout. The count is held by the server, not the tablet, so the "tries left" number in T0-9 can be lower than the barista expects if someone else on another tablet has tried; the wording of T0-9 does not change. No new on-screen copy: the barista never sees the reset happen.

### 3.2 Focus rules for the passcode step

1. **Arriving with nothing to explain** (T0-4): focus goes to the passcode field, so the barista can type at once.
2. **Arriving with something to say** (T0-5 signed out, T0-11 locked on arrival): focus goes to the message container, which reads once in full. The next Tab reaches the field (blocked in T0-11). If both apply (T0-17), focus goes to T0-5 only; the lockout is the inline message under the field.
3. **After a submit** that ends in a message (T0-7, T0-9, T0-13, T0-14) or lockout (T0-10): focus is in the passcode field. If the tap was on the button, the tablet moves focus to the field once the message is in the page. The message is read by its live region, not by moving focus to it.
4. **The "Show passcode" / "Hide passcode" button keeps focus** after it is tapped, and doesn't move or clear anything.
5. **After a correct passcode:** focus follows the existing T0-to-T1 rule (the T0 button is gone; T1 and its heading take over as in flow 2.16 and DS patterns.md §17). Nothing is announced.
6. **When the passcode step appears mid-session** (T0-5 from T1, T2, T4, T5 or a dialog): any dialog closes first; focus is on the signed-out message (rule 2). The title is set in the same step as focus (flow 4.5.3 rule 1). No focus is left on a control that was removed.
7. **When a lockout ends** (T0-12): if the lockout was the T0-11 banner, it is removed and focus moves to the now-usable passcode field. If it was the inline T0-10 message (including under T0-5, T0-17), nothing is removed, so focus stays where it is (the field, or T0-5's container if T0-17 opened already locked and the barista hasn't tabbed). "You can try again now." is read by its polite live region and never pulls focus away from the field.

### 3.3 Why T0-10 is inline and T0-11 is a banner

The two lockout states look different because their **focus targets** differ, not because the message differs (same words).
- **T0-10** starts while the barista is typing in the field and has just submitted. Focus is already in the field, and the message is read once by the urgent live region. An inline message under the field keeps focus where they are working.
- **T0-11** appears when the page opens. Focus has to land somewhere meaningful, and the field is blocked. A page-level banner above the heading, Focused, reads the whole situation once on arrival, like T0-5. When it ends the banner is removed, so focus goes to the field (rule 7).
- **T0-17** (signed out and locked out together) can only have one page-level focus target, T0-5. So the lockout takes the T0-10 form (inline, under the field).

---

## 4. Copy deck

### 4.1 New keys

| Key | Text | Notes |
| --- | --- | --- |
| passcode.checking | Getting ready… | T0-2. Body line under the "Orders" heading |
| passcode.heading | Barista passcode | h1 of the passcode step. Same words as `title.passcode` |
| passcode.body | Enter the passcode to use this tablet. Tap Show orders so it can play order sounds. | T0-4, T0-5. The second sentence repeats `start.body`'s point (sound unlock) and names the button as written in `start.button` |
| passcode.label | Passcode | Visible label above the field. Sentence case, a noun. Not a placeholder |
| passcode.hint | 6 to 8 digits. Ask the cafe owner or manager if you don't have it. | Linked to the field (`aria-describedby`). "Owner or manager" is an assumption (Q6) |
| passcode.show | Show passcode | Toggle text when digits are hidden. Accessible name is the same text (starts with the visible label) |
| passcode.hide | Hide passcode | Toggle text when digits are shown |
| start.button | Show orders | **Existing key, reused.** The passcode step's one primary button |
| passcode.checking_busy | Checking… | Screen-reader text on the busy button (as `busy`) |
| passcode.invalid | Enter 6 to 8 digits, numbers only. | T0-7. Also for too many digits, so a long paste is never cut off and sent |
| passcode.wrong | That passcode isn't right. {n} tries left. | T0-9, when {n} is 2, 3 or 4. {n} is a number; never "1 tries" (see next row) |
| passcode.wrong_last | That passcode isn't right. 1 try left before a 1-minute wait. | T0-9, last try. Says what happens next |
| passcode.locked | Too many wrong tries. Wait 1 minute, then try again. | T0-10, T0-11. "1 minute" is fixed copy; if Build changes the length, the copy changes with it |
| passcode.locked_count | Try again in {s} s. | The countdown line, {s} from 60 to 0, whole seconds, same "s" style as `undo.countdown`. Counted from the time the server reports, not the tablet's clock. Never announced per second |
| passcode.unlocked | You can try again now. | T0-12 |
| passcode.offline | Couldn't check the passcode. The tablet is offline. Check its Wi-Fi, then tap Show orders to try again. | T0-13. The entry is still in the field |
| passcode.failed | Couldn't check the passcode. Tap Show orders to try again. | T0-14 |
| passcode.signed_out.title | You've been signed out. | T0-5, line 1 |
| passcode.signed_out.body | This tablet needs the passcode again. Enter it to continue. | T0-5, line 2. Doesn't say why (a changed passcode, a cleared browser, anything else): the barista can't act on the reason. Changed in 2026-12-10d from "...Enter it to carry on." (the repo's US-English test bans "carry on") |
| passcode.signed_out.check | Anything you tapped just before this may not have gone through. Check the list once you're back in. | T0-5, line 3 |
| passcode.signed_out.paused | If this tablet isn't back within 2 minutes, customers can't order ahead. | T0-5, line 4. Confirmed by Build (Q5): the server counts a tablet without a valid token as no tablet (S5), so the line is true. Kept |
| title.passcode | Barista passcode | New page title (4.3) |

**Reused existing copy:** `start.heading` ("Orders", T0-2), `conn.first_load_offline` and `list.first_load_offline.body` (T0-3), `list.loading` (T0-15), the T1-6 and T1d copy (T0-16).

**Words not to use:** "PIN", "password", "code" alone, "log in", "log out", "unlock", "lock", "login", "token", "authenticate", "invalid" and "incorrect" in barista copy. Never show a raw error or the length of the real passcode. Never say which digit was wrong, and never say "close" or "almost".

### 4.2 Screen-reader announcements

| Key | Text | When | Mode |
| --- | --- | --- | --- |
| (the message itself) | `passcode.invalid`, `passcode.wrong`, `passcode.wrong_last`, `passcode.locked`, `passcode.offline`, `passcode.failed` | Each appears in the page's alert container, set after the container exists | Urgent live, once |
| (the message itself) | `passcode.unlocked` | Lockout ends | Polite live, once |
| none | T0-5 and T0-11 | Read by focus (Focused mode); **no** extra live announcement | Focused. Don't also add `role="alert"` or send to the polite region |
| `passcode.locked` | T0-17, step opened already locked | Page content, read as the description of the blocked field and button; **no** live announcement (T0-5 holds the focus). If the lockout starts while the step is showing, it is announced once as in T0-10 | Urgent live only when it starts on screen |
| none | The lockout countdown, "Checking…", the toggle's label change | Never announced as they change | n/a |

### 4.3 Page titles (extends flow 4.5)

| Screen | Key | {screen title} | Full title | Notes |
| --- | --- | --- | --- | --- |
| T0 passcode step (T0-4 to T0-14, T0-17) | title.passcode | Barista passcode | Barista passcode · Kirk's Cafe counter | Same words as `passcode.heading`. One title for every state of the step (flow 4.5.3 rule 3: states don't change the title; counts, "locked" or "wrong" are never added). Set when the step appears, including when it replaces T1 mid-session, in the same step as focus. No announcement |
| T0-1, T0-2, T0-3 | title.orders | Orders | Orders · Kirk's Cafe counter | Unchanged |

### 4.4 Glossary changes

**Added to `docs/ux/order-ahead/glossary.md` on 2026-12-10 (revision 2026-12-10b), additive only, as decided by the Chief of Staff.** Both terms are tablet only. No existing term or the order contract changed:

| Term | Meaning | Words to avoid |
| --- | --- | --- |
| **passcode** (tablet only) | The cafe's one numeric code (6 to 8 digits) that the barista enters on the counter tablet. Customers never see or need it. | PIN, password, code, key, login |
| **signed out** (tablet only) | The state where the tablet's stored permission no longer works, so it asks for the passcode again. Wording used in the message "You've been signed out." No buttons or labels say "sign in" or "log in"; the button stays "Show orders". | logged out, locked, kicked out, session expired |

"Device token" and "lockout" are internal words: never in barista copy.

---

## 5. Accessibility notes

Targets: WCAG 2.2 AA, 390 px wide, 200% text, plus the tablet rules (flow section 5).

1. **Field.** `<input>` with a visible `<label for>` "Passcode". `type="password"` (masked by default), `inputmode="numeric"`, `pattern="[0-9]*"`, `enterkeyhint="go"`, `autocapitalize="off"`, `spellcheck="false"`. **No `maxlength`**: a longer paste must not be silently cut and then counted as a wrong try; it gets `passcode.invalid` instead. Text at least 16 px (DS components.md §2).
2. **`autocomplete`.** Recommend **`current-password`**, not `one-time-code` (this isn't an SMS code, and `one-time-code` makes iPadOS offer codes from Messages) and not `off` (browsers ignore it on password fields, and WCAG 2.2 criterion 3.3.8 asks that password managers and paste work). Side effect: a browser may offer to save the passcode. That is the browser's choice, not ours; Build and QA check what the target browser does (Q7).
3. **No paste-blocking, no drag-block, no custom key handling** (3.3.8 Accessible Authentication (Minimum)). Typing a number from memory is a recall test, so the alternative that criterion asks for is that the barista can paste it or let a password manager fill it. Spaces in a paste are ignored.
4. **Show and hide.** A button next to the field, text "Show passcode" / "Hide passcode". Default is hidden, every time the step appears (customers may be watching). The text changes; **no `aria-pressed`** (the label already says the action; using both reads twice). It keeps focus. The field's type switches between `password` and `text`; digits keep the `inputmode`. Target at least `--target-min`.
5. **Error association.** A wrong or invalid entry sets `aria-invalid="true"` on the field and links the message with `aria-describedby` (with the hint). The message sits in a `role="alert"` container that is in the page, empty, before it is filled (DS banner rule). Risk: when focus is moved to the field right after the alert, a screen reader may read the description again. Build and QA check VoiceOver on iPadOS Safari, TalkBack and NVDA; if one reads it twice, report to Design Systems, don't add or remove roles on the live element.
6. **`aria-invalid`** is set on a validation error and a wrong passcode; cleared when the barista changes the entry. It isn't set for T0-13 and T0-14 (the entry isn't wrong).
7. **Blocked controls while checking or locked out.** Only the field and "Show orders" are blocked. They use `aria-disabled="true"` (the field also read-only), stay focusable, and while locked out are described by `passcode.locked` (DS "Can't be used": blocked with reason). They are not removed or hidden. The countdown element isn't in their description (it would change every second). **"Show passcode" / "Hide passcode" is never blocked**, during checking or lockout: it sends nothing, and the barista can still check what they typed.
8. **Countdown.** Visible text, seconds, not color or motion. Not announced per tick (as `undo.countdown`). The lockout start is announced once (urgent), the end once (polite).
9. **No color or sound alone.** Every state is text. No sound plays for any state of this step.
10. **Large text and 390 px.** Heading, body, hint, field, toggle, button and every message wrap and stay whole. The longest lines (T0-5 line 3 and `passcode.offline`) must fit at 200% text. "Show passcode" may wrap under the field if needed; it may never be cut off or shrink below the target size.
11. **Focus visible and in order.** Order on the step: message container (only T0-5, T0-11), field, "Show passcode", "Show orders". Tab order follows the reading order.
12. **Page title** per 4.3. A title change isn't announced.
13. **Touch.** Digits are typed on the on-screen keyboard; the step must leave the field, hint, message and button visible with the keyboard up (UI/Design to confirm on the tablet).
14. **Time.** There is no time limit on typing. The lockout is a security delay, stated in the message with a visible countdown (not a limit on how long the barista has to finish).

---

## 6. What does NOT change

**The customer phone.** No screen, state, copy, title, flow or contract dependency. Phones never see or need the passcode; they connect as customers exactly as today and their orders, tokens and watching are untouched. A phone that asks the server to act as a barista is refused (a server rule; no phone screen exists for it).

**The order contract (revision 5).** No status, transition, flag, reason, item state, timer, alert, push, refusal message or glossary term changes. The passcode decides **who may act as the barista**, not **what happens to an order**. A barista action behaves identically whether the tablet unlocked with a passcode or runs on loopback with none. Specifically:
- Undo windows, choice windows, ready confirmed and the closing sweep run on the server and don't depend on any tablet being signed in.
- No order is created, changed, canceled or refunded by signing out or in.
- Ordering pause rules (S5, S6) are the contract's. **Confirmed by Build (Q5, 2026-12-10d):** the server counts only a tablet with a valid token as "the tablet connected", so a signed-out tablet counts as no tablet, and after 2 minutes customers see the paused banner, as with any tablet that is off. That is the contract working as written, not a change to it.
- A change made while the tablet was signed out (an arrival, a cancellation, a swap, a refund) gets the normal alert on sign-in, as for offline time (flow 2.14 step 5).

**Other tablet behavior** is as in flow.md: grouping, cues, alerts, Undo, Menu screen, Finished today, offline and reconnect. A tablet that is simply offline (Wi-Fi) and reconnects with a valid token isn't signed out and sees no passcode step.

---

## 7. Notes to document (operations and security)

For the operator's guide (not screen copy; Build and the owner use these).

**Start-up error wording (for the doc only; this is a message in the server's console, not a screen).** Suggested, plain:
- Not loopback and no passcode: `BARISTA_PASSCODE is required when HOST is not 127.0.0.1. Set a passcode of 6 to 8 digits in .env, or set HOST=127.0.0.1 to run on this computer only. The server did not start.`
- Passcode not 6 to 8 digits: `BARISTA_PASSCODE must be 6 to 8 digits, numbers only. The server did not start.`
- Never print the passcode itself in any message or log.

**Security notes**
1. **Plain HTTP.** On plain-HTTP LAN the passcode and the device token travel unencrypted, so anyone on the same network who can capture traffic can read them. HTTPS is recommended. The passcode is a barrier against casual misuse (a customer on the cafe Wi-Fi), not strong protection on an untrusted network.
2. **Origin check unchanged.** Browsers' WebSocket origin check (`ALLOWED_ORIGINS`) stays. It stops other websites from using a barista's browser; it does **not** stop a script or tool that sends no origin. That is why the passcode is needed.
3. **Token.** Long-lived, random, held in the tablet's browser storage. Anyone who uses that browser is "the barista" until the passcode changes. There is no Lock button and no per-person sign-in (contract A4). Clearing the browser's data signs the tablet out.
4. **Revoking.** Change `BARISTA_PASSCODE` in `.env`, restart the server: every token stops working at once and every tablet shows T0-5. There is no way to revoke one tablet. Restarting with the same passcode revokes nothing.
5. **`DEV_TOOLS=1`** doesn't bypass the passcode, and the dev tools can't be used by a connection that isn't signed in.
6. **Lockout.** Five wrong tries, then 1 minute. Log line for each lockout, without any digits (Build). The count is per cafe (Q1) and resets as set out in 3.1 rule 7 (a correct passcode, the end of a lockout, or 15 minutes with no wrong try). The count and the lockout are held in the server's memory, so a server restart clears both (restarting needs access to the machine, so this is accepted).
7. **`.env`.** The passcode sits in plain text in `.env`: keep that file out of source control and shared drives. A new passcode should not be reused from elsewhere.
8. **What the passcode does not hide.** A phone user can still see menus, place orders and watch their own orders. The passcode protects barista actions and every customer's order list (names, items), not the menu.
9. **Phone `?dev` panel.** When a passcode is set, the phone's `?dev` panel stops working: dev messages need the barista role, and a phone is never a barista. A customer snapshot then reports dev tools as off. This follows decision 6 (the passcode applies in every mode, including `DEV_TOOLS=1`). To use the phone's dev panel, run without a passcode (`HOST=127.0.0.1`). The tablet's own `?dev` channel connects with the tablet's token when it has one.

---

## 8. Assumptions

| # | Assumption | How to validate |
| --- | --- | --- |
| PA1 | A sighted barista can enter 6 to 8 digits from memory or a note with the on-screen numeric keyboard, with the field masked. | Try on the real tablet and keyboard. |
| PA2 | The tap on "Show orders" with a valid passcode is a usable gesture to unlock sound, so no second tap is needed after sign-in. T1-8 ("Order sounds are off.") is the safety net if the browser disagrees. | Build checks on the target tablet browser (as TA5). If it fails, add T0-1 after success (Q4). |
| PA3 | The server can tell the tablet whether a passcode is needed before anything is entered, and how long a lockout has left. | Build confirms (Q3). |
| PA4 | After a lockout ends, the barista gets 5 tries again. Also after a correct passcode or 15 minutes with no wrong try (3.1 rule 7). | Built this way (Build report 2026-12-10); the owner confirms the 15 minutes is long enough. |
| PA5 | The cafe owner or manager is the person to ask for the passcode. | Owner confirms (Q6). |
| PA6 | A barista wants a clear sign-out screen rather than a stale list kept under a dialog, even mid-service. The passcode only changes by a deliberate owner action, so interruptions are rare and expected. | Ask the owner; walk through with a barista. |
| PA7 | Keeping the "Just in" and "Time to start" record through a sign-out is fine, because it holds order IDs only. | Build confirms what is stored. |

---

## 9. Open questions

Numbered, each with the recommended default. The document is built on the defaults.

**Status (2026-12-10d):** questions 1 to 4 and 6 to 10 are **answered by the Chief of Staff: default accepted**. **Question 5 is answered by Build: yes**, a tablet without a valid token counts as "no tablet" for the 2-minute pause, so `passcode.signed_out.paused` stays. Nothing is open.

**Change note 2026-12-10b (Design Systems differences, decided by the Chief of Staff):**
1. Focus when the lockout ends: after T0-11 the banner is removed and focus moves to the passcode field; T0-12 is announced (polite) without moving focus away (T0-11, T0-12, 3.2 rule 7).
2. Signed out together with a lockout: new state T0-17. T0-5 keeps the page-level focus; the lockout shows as the T0-10 inline message under the field.
3. T0-2 loading: unchanged (heading and line appear after `--loading-show-delay`).
4. "Show passcode" / "Hide passcode" stays usable during checking and lockout; only the field and "Show orders" are blocked (T0-8, T0-10, accessibility note 7).
5. T0-10 inline under the field, T0-11 an Error banner above the heading, kept, because their focus targets differ (3.3).

1. **Lockout scope: per cafe or per device?** Changes T0-11 (a tablet may arrive already locked by someone else's tries) and the log. **Default:** one count for the whole cafe. A per-device count is easy to get round (a new browser starts at 5 again). A cost: someone on the Wi-Fi can keep new sign-ins locked out, but tablets already holding a token keep working. The copy is the same either way. **Answered by the Chief of Staff: default accepted.**
2. **After a lockout ends: 5 tries again, or fewer?** Changes T0-12 and the wrong-passcode count. **Default:** 5 tries again, same 1-minute lockout each time. (A rising wait would be stronger but wasn't asked for.) **Answered by the Chief of Staff: default accepted.** Extended 2026-12-10d: the count also resets after 15 minutes with no wrong try (3.1 rule 7).
3. **Can the tablet ask the server "is a passcode needed?" before showing anything?** Changes T0-2, T0-3, T0-4 and the flow. **Default:** yes (a small open check that reveals only that a passcode exists). **Fallback if not:** T0-1 always shows; "Show orders" then connects; the passcode step appears after it (an extra tap on first use only). **Answered by the Chief of Staff: default accepted.**
4. **Is the "Show orders" tap on the passcode step good enough to unlock sound?** Changes whether T0-15 needs an extra "Show orders" screen. **Default:** yes (PA2); T1-8 is the fallback. **Answered by the Chief of Staff: default accepted.**
5. **Does a tablet without a valid token count as "no tablet" for the 2-minute ordering pause?** Changes the fourth line of T0-5 ("If this tablet isn't back within 2 minutes, customers can't order ahead."). **Default:** keep the line only if Build confirms; otherwise drop `passcode.signed_out.paused`. No contract text changes either way. **Answered by Build (2026-12-10d): yes, keep the line.**
6. **Who should the hint tell the barista to ask?** **Default:** "the cafe owner or manager". **Answered by the Chief of Staff: default accepted.**
7. **`autocomplete="current-password"` may prompt the browser's "Save password?".** Acceptable on a shared tablet? **Default:** yes (WCAG 3.3.8 favors it); Build and QA check the prompt and report if it is intrusive on the target browser. **Answered by the Chief of Staff: default accepted.**
8. **Glossary:** add "passcode" and "signed out" (4.4) through the Chief of Staff. **Default:** add both. **Answered by the Chief of Staff: default accepted; both terms are now in the glossary.**
9. **Wrong-passcode field is cleared, which differs from the text input rule "keep what was typed" (DS components.md §2).** Why: a masked entry can't be corrected by eye, and clearing is the norm for passcodes. Validation errors (T0-7) and offline or server failures (T0-13, T0-14) **do** keep the entry. **Default:** clear on wrong passcode only; Design Systems records the exception. **Answered by the Chief of Staff: default accepted.**
10. **Does the token ever expire on its own?** If yes, the same T0-5 appears when it does. **Default:** no expiry; only a changed passcode revokes (decision 7). **Answered by the Chief of Staff: default accepted.**

---

## 10. Change log

| Date | Revision | Change |
| --- | --- | --- |
| 2026-12-10 | 2026-12-10a | New document. |
| 2026-12-10 | 2026-12-10b | Aligned with the Design Systems passcode spec (five differences, see the change note in section 9). |
| 2026-12-10 | 2026-12-10c | Wording only, flagged by Design Systems. When an inline lockout ends (T0-10, or T0-17 under T0-5), nothing is removed, so focus "stays where it is" (it may be on T0-5's container, not the field). Changed: 3.2 rule 7, T0-12 Focus cell, T0-17 "Clears when" cell, 2.4 exit row for "Locked out". Also fixed a broken table row: T0-8 and T0-9 had been joined on one line. No state, copy string, announcement mode or behavior changed. |
| 2026-12-10 | 2026-12-10d | After Build's report (`docs/reviews/order-ahead-passcode/05-build.md`). **Copy:** `passcode.signed_out.body` "This tablet needs the passcode again. Enter it to carry on." becomes "This tablet needs the passcode again. Enter it to continue." (the US-English test bans "carry on"); changed in 4.1 and the T0-5 row; flow.md T0-5 row to match. **Rule:** the cafe-wide wrong-try count also resets after 15 minutes with no wrong try (new 3.1 rule 7; section 7 note 6; Q2 and PA4); T0-9 wording unchanged, no new copy. **Recorded as decided:** a tablet that never had a token shows T0-4, or T0-5 if the order list had loaded (2.3 C step 7); Q5 answered by Build, T0-5 line 4 stays; ops notes: server restart clears the count and lockout, and the phone `?dev` panel does not work with a passcode (section 7 notes 6 and 9). No state, announcement mode or other copy changed. |
