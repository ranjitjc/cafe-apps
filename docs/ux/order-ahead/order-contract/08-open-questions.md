> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 8. Open questions

Each open one has a recommended default that applies until answered. Confirmed ones record the user's decision.

1. **Undo for barista mis-taps: allow it, and for how long?**
   *Why it matters:* adds two backwards transitions (Being made → Received, Ready → Being made) and decides when ready confirmed, the Ready push and the in-page Ready alert happen. Without it, a mis-tapped "Mark ready" sends a wrong push and can't be fixed.
   *Recommended:* yes, 10 seconds after Start making and Mark ready. Ready confirmed (push and in-page alert) only when the window ends and the order is still Ready. No undo for Mark picked up (it's terminal).

2. **Swaps: which items can the customer swap to, and what about price differences?**
   *Why it matters:* changes the swap list, whether the difference is refunded or a second payment is needed, and the payment states.
   *Recommended:* any available menu item whose unit price (with options) is the same as or lower than the unit price paid; quantity kept; difference × quantity refunded automatically (payment state Partly refunded). No swaps to more expensive items in v1 (that would need a second payment).

3. **Does marking an item unavailable on an order (B6) also change the menu?**
   *Why it matters:* with menu availability now confirmed (OQ 14), the barista can always use the Menu screen. If B6 also changes the menu, one tap from an order takes the menu item (or option) off for new orders and starts the swap-or-refund flow on every other open order that has it. That saves a step, but it is a bigger effect than the barista may expect from one order. If B6 doesn't change the menu, the next customer can order the same thing until the barista visits the Menu screen.
   *Recommended:* yes. B6 asks whether the whole menu item or one option is out, then works exactly like B8 for that choice. The tablet confirmation names the other affected orders before it applies.

4. **Orders never picked up: when is the closing sweep, and is the customer refunded?** **Confirmed by the user.**
   *Decision:* sweep at closing time; orders still Ready are Canceled with reason Not picked up and **no automatic refund**. Orders still Received or Being made get a full refund. The Not picked up description tells the customer to talk to the cafe at the counter if they need help.

5. **How long is the swap-or-refund choice window, and what happens at the end?**
   *Why it matters:* the barista can't mark the order ready while waiting; too long holds up the counter, too short rushes the customer.
   *Recommended:* 5 minutes, then automatic refund for that item. The customer sees the time left ("Choose within {m} min or we'll refund it.").

6. **Which events send a push notification?**
   *Why it matters:* the brief only requires push for Ready. Too many pushes annoy; too few mean a customer misses something they must act on.
   *Recommended:* push for Ready (on ready confirmed), item unavailable (one per item), choice window ended (refund issued, or the cancellation if it was the last item), Pickup overdue (once), and closing-sweep cancellations. In-app only for Received, Being made, Running late, added time and menu changes.

7. **Web push on a mobile website: is limited reach acceptable?** **Confirmed by the user.**
   *Decision:* accepted for the local build. The live order page, with the in-page Ready alert on ready confirmed, is the reliable channel; push is offered where the phone supports it. Revisit before launch (for example, text messages).

8. **Pausing ordering when the tablet is offline: yes, and after how long?**
   *Why it matters:* without it, customers can pay for orders that no barista can see. It also adds the "paused" outcome to checkout (5.6, R2).
   *Recommended:* yes, after 2 minutes offline; resume automatically once the tablet is back online and has fetched open orders. A checkout that reaches the server during a pause is not charged and returns to the cart.

9. **Scheduled pickup times: what granularity and limits?**
   *Why it matters:* defines valid pickup times on the phone (and R4) and when scheduled orders appear due on the tablet.
   *Recommended:* 15-minute steps, earliest 15 minutes from now, latest 30 minutes before closing (matching the end of ordering hours, OQ 15).

10. **Should the tablet alert the barista when a scheduled order should be started?**
    *Why it matters:* scheduled orders sit in Received for hours; without a nudge they may be started late and become Running late.
    *Recommended:* yes, the Later today rule (2.2): scheduled orders wait in Later today and move into the Received group with a tablet alert at the start-by time (S8). No status change, so no customer effect.

11. **Can a swapped item be marked unavailable again?**
    *Why it matters:* a swapped-in item can run out too. If the barista can't mark it, they're stuck with an item they can't make and no way to tell the customer. Allowing it means the swap-or-refund flow can repeat for one item, with a new choice window each time, and the refund amount must account for any swap price difference already refunded.
    *Recommended:* yes. The same flow repeats in full (new choice window, swap or refund, automatic refund at the end), as in 5.1, whether marked on the order (B6) or the Menu screen (B8). No limit on repeats; the closing sweep is the final backstop.

12. **"Add 5 min": should the barista be able to push back the ready-by time, and by how much per tap?**
    *Why it matters:* without it, a late order stays Running late with no updated time for the customer. The step size decides how precise and how many taps it takes; it also decides whether the customer's ready-by time can change after ordering.
    *Recommended:* yes, available only when the Running late flag applies, 5 minutes per tap, in-app update for the customer (the time-added line) and no push (OQ 6).

13. **Pickup overdue: how long is the pickup grace period, and how many reminders?**
    *Why it matters:* decides when the tablet flags an order as Pickup overdue and when (and how often) the customer is reminded. Too short nags customers on their way; too long leaves drinks going cold with no nudge.
    *Recommended:* 15 minutes after Ready, or after the scheduled pickup time if that is later. The in-app reminder shows while the condition holds; one push only. The flag stays on the tablet until Picked up or Canceled.

14. **Menu availability: can the barista mark menu items and single options unavailable or available at any time?** **Confirmed by the user.**
    *Decision:* yes. The tablet gets a Menu screen where the barista can mark any menu item or a single option (for example oat milk) unavailable or available at any time, with or without an order. Unavailable menu items and options can't be ordered. Open orders that include them go through the swap-or-refund flow. Making something available again doesn't change open orders. Written up in section 2.5 (B8, B9); replaces assumption A5.

15. **Opening hours: when can customers order ahead, and what do they see outside those times?** (proposal)
    *Why it matters:* without a rule, customers can order when nobody will make the order, or schedule a pickup after closing. It sets when "Pay and place order" can be used, the closed message, refusal R1, and the latest pickup time.
    *Recommended:* ordering ahead is open during opening hours. The last order, ASAP or scheduled, can be placed up to 30 minutes before closing. Outside those times the phone shows the menu with "We're closed. Ordering ahead opens at {time}." and "Pay and place order" can't be used ({time} is the next opening time). The tablet shows its normal empty state. Needs the actual hours from the owner (A1).

---
