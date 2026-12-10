**Agent role:** ux  
**Task:** cart loading state (phone flow 2026-12-09a)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

The cart page now has a defined state before the first snapshot. I picked a plain loading state, not the saved lines.

**Files changed:** `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md` only. The revision is now 2026-12-09a, with a header note and a change-log row. No contract change: §5.5's first-load row is for the order page, and the phone's menu and cart already follow that pattern (P1-7, P1-8). Your uncommitted contract edit is untouched.

## Decision
- **Why not the saved lines:** `BasketScreen.tsx` stores each line as menu item id, option ids and quantity. Names, prices and availability only come from the menu, so there is nothing true to show before it arrives. A partial list would also invite "Change" or "Remove" on a line the phone can't describe, and a missing total looks like a bug.
- **What the customer sees (P3-12):**
  - the "Your cart" heading;
  - "Loading your cart…" where the list would be, with no lines, prices or total;
  - "Choose pickup time" visible but blocked, with a reason next to it, as its description.
- **Empty cart:** the cart is only "empty" (P3-3) when there are no saved lines at all.

## New state IDs and keys
| ID | When | Text |
| --- | --- | --- |
| P3-12 | Saved lines, no menu yet | `basket.loading`: "Loading your cart…" |
| P3-12a | Same, and offline | `basket.first_load_offline`: "Can't load your cart. You're offline." |
| P3-12b | Same, and the server errors or times out | `basket.first_load_server`: "Can't load your cart right now. We'll keep trying." |

All three also show `blocked.basket_loading` ("You can choose a pickup time once your cart has loaded.") next to "Choose pickup time". The a and b states offer `common.try_again` and also retry automatically. The Back link works throughout.

## When the server stays unreachable, and when it answers
- **Unreachable:** the failure message replaces the loading message. There is no P0-4 banner and no "Last updated", because nothing has loaded. P0-6 isn't used, since it needs a loaded screen. When the connection returns, "Reconnecting…" (P0-5) may show, then the normal cart appears.
- **Server answers:** the normal P3-1 appears, or P3-4 if the menu check marks lines.

## Announcements and focus
- Focus starts on the "Your cart" heading and never moves during these states.
- Each failure message is announced once, politely. A retry that fails again isn't announced again. A new row in §5.4.2 records this.
- The loading message and the menu arriving are not announced (§5.4 rule 1). P3-4 announces each marked line as it does today.
- Closed and paused banners can't be known before the first snapshot, so they show only after it arrives.

## What other specialists must do
- **Build:**
  - Add the four keys to `packages/orders` strings.
  - When there are saved lines and no menu, render the loading message, no list or total, and the blocked "Choose pickup time" with `describedBy`.
  - Choose offline or server by the same logic as P1-7 and P1-8.
  - Send the polite announcement once when the failure message appears.
  - The empty check stays on `lines.length` only.
- **Design Systems:** no new component or variant. The state reuses the P1-1 loading pattern, the P1-7 and P1-8 message with "Try again", and `BlockedReason`.
- **UI:** one frame is optional, covering the loading state, the offline state and the blocked bar.
- **QA:** add a case to the N1 re-check for each state, including that "Your cart is empty." never shows with saved lines.

## Open questions and assumptions
1. **Stale lines from a previous day.** Build reads saved lines without the day comparison, so a cart from yesterday would briefly show P3-12 and then clear to P3-3 once the snapshot arrives. For that reason I did not add "Your cart is saved" to the failure messages. Recommended default: leave as is. If you want the reassurance, UX needs to know whether the phone can tell the day has changed without a snapshot.
