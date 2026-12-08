**Agent role:** ui  
**Task:** phone refusal frames  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Phone previews: the 2026-12-07c refusal states now have frames

Every new state in your brief has a frame, with the copy word for word from flow §5.2 and focus and announcement notes from §5.4.2 and §6 item 6. All of them are linked from the index. I made no CSS changes: `tokens.css` and `preview.css` are untouched, and I used only existing classes and parts. Nothing was deleted or renamed, and I edited only `docs/ui/order-ahead-phone/`.

Open `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html` first. It has a new section, "Added for flow 2026-12-07c", with one row per state: frame link, the part it reuses and the copy key.

### Frames added

| Frame | File and anchor | What it shows |
|---|---|---|
| P3-11 | `p3-basket.html#f-p3-11` | The P3-10 layout: Warning banner with `refusal.invalid`, affected items tagged "Unavailable", "Choose pickup time" blocked with `blocked.basket_unavailable`. |
| P3-11a | `p3-basket.html#f-p3-11a` | Warning banner with `refusal.invalid_unknown`. Nothing is marked and "Choose pickup time" works. A note covers the empty-cart case (banner above P3-3). |
| P6-27 | `p6-order-page.html#f-p6-27` | Example: a swap refused as `invalid`. Error banner with `action.not_applied` above the order as it is now. "Choose a swap", "Refund this item" and "Cancel order" stay usable. |
| P6-28 (b) | `p6-order-page.html#f-p6-28` | Example: a refund refused as `failed`. Error banner with the `action.failed` text, and "Refund this item" works again. |
| P6-28 (a), (c), offline | `p6-order-page.html#f-p6-28c` | Note frame: (a) goes to P6-22, P6-14, P6-16 or P6-23; (c) looks like P6-27; offline goes to P6-N4. |
| P6-29 | `p6-order-page.html#f-p6-29` | The P6-0c layout: `action.order_not_found` as the focusable page heading, "Back to menu". |
| P6-C9 | `p6c-cancel-confirmation.html#f-p6-c9` | Drawn: the cancel `failed` → P6-28 (b) result. The dialog has closed, the Error banner shows, and "Cancel order" works again. Notes link the `invalid` and `not_found` outcomes. |
| P2-13 | `p2-item-options.html#f-p2-13` | A dashed note frame, like P2-12. It isn't a visible state of its own: "Swapping…" stays as in P2-9, then swap mode closes to P6 and shows P6-27, P6-28 or P6-29. |

The P6 frames sit in a new section, "A change that didn't go through (flow §4.9a, 2026-12-07c)". It has a shared note on placement, lifetime, the page title and focus going to the message rather than back to the button.

### Other files I changed
- `index.html`: cites flow 2026-12-07c, the screen table's state ranges are updated, and the new section is added.
- `p5-check-and-pay.html`: the P5-13 frame now routes `invalid` to P3-11 or P3-11a.
- The "Built from" and "Design system" lines in `p2-item-options.html`, `p3-basket.html`, `p5-check-and-pay.html`, `p6-order-page.html` and `p6c-cancel-confirmation.html` now cite 07c for the new frames. They also say the new frames were checked against design system 0.6.0, the version now in `docs/design-system/`. The older frames still say 0.3.1.

### Key visual decisions
- **Banner tones:**
  - P3-11 and P3-11a use the Warning banner, as P3-7 to P3-10 do. The design system says Warning is for a refusal before payment.
  - P6-27 and P6-28 use the Error banner, as P6-18, P6-26 and P6-C4 do. The design system says Error is for an action that was refused or failed.
- **P3-11 sample data:** the frame shows both kinds of mismatch.
  - 1 x Latte (Large, Oat milk, Vanilla syrup) at $4.80: Vanilla syrup is no longer on the menu. The row gets the tag only, with no option line, and keeps "Change" and "Remove".
  - 1 x Banana bread at $3.00: the menu item is gone. The row offers only "Remove".
  - 1 x Almond croissant matches and is unmarked. The total is $11.00.
  - The banner never names an item, as the copy deck says.

### Anything I couldn't match
- **None of the copy.** Every string is exact, and there are no placeholders and no proposed additions.
- **One thing to check with the Design Systems agent or Build: focus vs live region.** Flow §5.4 rule 3 says that when focus moves to a message, it isn't also sent to a live region. I followed the design system's banner accessibility rule and the existing frames (P3-8 to P3-10, P6-18, P6-26, P6-C4), so the new banners have both `role="alert"` and `tabindex="-1"`. But `role="alert"` is itself a live region, so a screen reader may read the message twice.
  - Recommended default: Build drops `role="alert"` when it moves focus to the banner, on these states and the existing ones alike.
  - Until that's decided, the new frames match the old ones, which is the right baseline for QA to compare against.
- **For Build:** what a static frame can't show:
  - The `failed` path keeps the progress label while it fetches the order again, then branches (a), (b) or (c).
  - After P6-29, the order leaves the "Your orders" panel (P7-7).
  - The next "Pay and place order" after P3-11 or P3-11a uses a new key.
  - All of these are written in the frame notes.
