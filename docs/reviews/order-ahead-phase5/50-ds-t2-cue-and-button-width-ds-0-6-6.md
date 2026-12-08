**Agent role:** design-systems  
**Task:** T2 cue and button width, DS 0.6.6  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

Both T2 gaps are settled and written into the system, and it's now at version 0.6.6 (patch). Both rulings follow what the previews already draw, so nothing in `docs/ui/` needs to change. The only thing Build must do is remove one TODO.

## Decision 1: cue tag on T2 (DS-T2-cue)
**Ruling:** cues do show on T2, and Build's placement is right. The cue tag goes first in the main column, on its own line above the order status. The card also takes the matching attention look (edge and fill).

**What I checked:**
- **The previews:** the T3-6 frame in `docs/ui/order-ahead-tablet/mark-unavailable-order.html` (line 189) is a T2 frame. It draws exactly this: a `.ocard--change` card with "Check this order" first in the main column. The T2-1 note in `order-detail.html` says "Opening T2 counts as the first touch (clears 'Just in' / 'Time to start')".
- **The flow:** tablet flow §2.5 says "Just in" and "Time to start" clear on the first touch, and opening the order counts as one. "Check this order" clears only on "Got it", and T2 has "Got it".

**What this means in practice:**
- Normally only "Check this order" shows on T2.
- The rule doesn't treat cues one by one: T2 shows whatever cue the order has right now, in this one place. So if a "new" cue starts while T2 is open (for example the start-by time is reached on an order that's open in T2), it appears in the same spot.
- No cue means no slot. Nothing is kept empty, and nothing moves when the cue goes.

## Decision 2: is the T2 primary always full width?
**Ruling:** no. I reworded §7 to match the previews, which Build already follows.
- **A button alone in the actions area is full width.** This applies to any variant: a usable "Mark ready" alone (T2-1) and a secondary "Got it" alone (T3-6) are both drawn full width.
- **When the area holds more than one part, no button stretches.** That covers a blocked primary with its reason (T2-2, T1f-4), two buttons, or Undo with a primary. The board card's actions-area layout applies unchanged.
- **Switching between the two** (for example "Mark ready" becomes blocked and its reason appears) is a plain layout change with no animation.

## Files changed
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`:
  - version 0.6.6;
  - §1 Button: the full-width option now also covers a button alone in the T2 actions area;
  - §7 Order card: anatomy item 1 (T2 bullet); the detail-layout table (main column lists the cue tag first; side column no longer says the primary is always full width); two new bullets, "Cue tag on T2" and "Buttons in the T2 actions area"; and the "Attention cue tag" intro.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`: version line only (0.6.6).
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`: the T2 screen row (line 56) now states both rules.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`: version 0.6.6, the list of versions that left `tokens.css` unchanged now includes 0.6.6, and a new 0.6.6 changelog row.
- `tokens.css` is untouched.

## What Build must change
1. **Cue tag:** keep the current placement (first in the main column, above the order status) and remove the `TODO(design-gap DS-T2-cue)` marker. Fill the slot from the order's current cue with no per-cue special case, and render nothing when there's no cue. The card's attention edge and fill on T2 should follow the cue level, as on the board.
2. **Button width:** no change. Keep full width when the button is alone and natural width otherwise.

No token or component API change.

## Reuse ladder
Both decisions stop at step 1: they use the existing cue tag, the existing full-width button option and the existing actions-area layout. There are no additions, rejections or deprecations, and no `docs/ui/` files are affected.

## Done means
- **Both gaps decided and written into the system:** yes, in §7 (plus §1 and the tablet spec).
- **Version bumped:** yes, 0.6.6, with a changelog row.

## Open question (doesn't block anything; for UX)
1. If the start-by time is reached while that order is open in T2, should "Time to start" count as already seen, since the barista is looking at the order, or stay until the next touch? This only decides whether the cue appears, not where. My placement rule handles either answer. Recommended default: leave flow §2.5 as written. The cue shows in the T2 slot and clears on the barista's next touch of that order.
