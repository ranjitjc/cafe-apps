**Agent role:** ui  
**Task:** phone P6-14/16 and headers  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## What I did
P6-14 and P6-16 no longer have a role. Every phone preview header now has the 0.6.2 line and cites flow 2026-12-07d. I made no visual changes and didn't touch `tokens.css` or `preview.css`.

One part of the brief doesn't match the sources: I did not add the "shown focused when reached from a closing picker or swap mode" note to P6-14 and P6-16. Neither components.md §9 nor flow 2026-12-07d gives either banner a focused variant. Details are under Question 1.

## Files changed
All in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`. Open `index.html` first.

- **`p6-order-page.html`**
  - Removed `role="status"` from the P6-14 banner (line 532) and the P6-16 banner (line 599). Each is now a plain `div`: no role, no tabindex.
  - Notes on P6-14 and P6-16 now say: silent banner, announced politely by the app's live region (components.md §9, 0.6.2; flow 2026-12-07d §5.4.2 `swap.success` and `refund.item_success`, both "Polite").
  - Each also gets an "Entry routes" note from the flow, plus a visible marker: [OPEN: UI Q1] on P6-14 and [OPEN: UI Q2] on P6-16. Both say "Drawn silent until answered."
- **`index.html`**
  - Header has the 0.6.2 line and cites flow 2026-12-07d.
  - The Silent row of the banner table now lists P6-14 and P6-16.
  - Added a short "Open (UI Q1, Q2)" paragraph under that table.
- **Headers updated:** `p0-ordering-banners.html`, `p1-menu.html`, `p2-item-options.html`, `p3-basket.html`, `p4-pickup-time.html`, `p5-check-and-pay.html`, `p6-order-page.html`, `p6c-cancel-confirmation.html`, `p6s-swap-picker.html`, `p7-your-orders.html`.
  - Each gets a new header row: "Banner announcements: Banner announcements follow design system 0.6.2 (components.md §9)".
  - "Built from" now cites flow revision 2026-12-07d. I kept the 07c notes on which states each revision added.
  - The older "Design system 0.3.1 / checked against 0.6.0" lines and the "(2026-12-07c)" labels on state frames are left as history.

## Entry routes in the flow
- **P6-14:** reached only when C5 (the swap request) is accepted after "Swap for {menu item}" in swap mode (P2-8, then P2-9 or P6-13). §5.4.2 says "Polite", with no "(focus)".
- **P6-16:** reached when C6 (the refund request) is accepted after "Refund this item". That button is either on the order page's notice (P6-15) or in the swap picker's no-swaps state (P6-S2, which also leads to P6-15). §5.4.2 says "Polite".
- **Neither is focused anywhere:**
  - §6 item 6 moves focus only for P6-C4 to C6, P6-S4, P2-10 and P2-12 (dialogs or pickers that close by themselves).
  - The Focused row in components.md §9 names P6-17 and P6-18, not P6-14 or P6-16.
  - The design-system feature spec (P6-14 and P6-16 rows) says "Polite".

## Done means
- **No role on P6-14 and P6-16, notes match §9 and the flow:** done, for every route the flow gives. The focused-variant wording from the brief is held back (Question 1).
- **Every header has the 0.6.2 line:** done for p0 to p7, p6c, p6s, and also the index.
- **No visual changes, `tokens.css` untouched:** yes. I changed only markup attributes and note or header text, and deleted or renamed nothing.

## Audit: banners whose role contradicts §9
I checked every `.banner` in the folder.
- No banner has both a role and `tabindex="-1"`, and there's no `role="alert"`.
- All focused banners have no role.
- All banners with a polite role (`role="status"`) are offline, closed, paused, info or can't-load banners that don't take focus. That includes P6-0b, which correctly uses `role="status"` under §9's can't-load rule.
- Per-item notices, P6-9's overdue reminder, P6-14, P6-16 and P6-17 (no picker open) are silent.

None contradicts §9. One borderline case:
- **P6-N9 "This order is saved on this phone…"** (p6-order-page.html line 151) has `role="status"`. That matches §9's "Polite live" row, but flow §5.4 has no announcement for P6-N9, and rule 1 says nothing is announced on first load. If Build follows §9's "live banners are in the page before their content" rule, P6-N9 would be announced. Question 2 covers it. I didn't change it.

## Open questions
1. **For UX, then Design Systems: should P6-14 and P6-16 ever be shown focused?** Every P6-14 is reached when swap mode closes on a successful swap, and P6-16 can be reached from the swap picker (P6-S2). The brief says those routes are focused, but flow §5.4.2, §6 item 6 and the §9 Focused row don't say so.
   - *Why it matters:* it decides whether Build renders `tabindex="-1"` and moves focus on those routes. It also decides where focus lands after swap mode closes on success, which the flow doesn't say.
   - *Recommended default:* silent on every route, as drawn now (it matches the flow and the system as written). If UX wants focus, it should add these routes to §6 item 6 and mark §5.4.2 "Polite when no picker or swap mode was open; Urgent (focus) when it closes one", as it did for P6-17. Then Design Systems adds them to the §9 Focused row, and I'll update the two frames.
2. **For UX and Design Systems: should P6-N9 announce at all?** It's a dismissible info banner shown once after placing an order, on the page's first load.
   - *Recommended default:* make it silent (no role), because the flow has no announcement for it and rule 1 says nothing is announced on load. Design Systems would confirm. It stays `role="status"` until then.

## For other specialists
- **Design Systems:** the components.md §9 Focused row still says P3-7, and P6-18 reached straight from a refund tap, "wait for UX (README Open questions 0.6.2, Q2, Q3)". Flow 2026-12-07d has answered all three README questions: P3-7 and P6-18 are now "Urgent (focus)", and `a11y.cancelled` is polite. That row and the README open-questions list can be closed.
- **Build:** P6-14 and P6-16 render no role and no tabindex. Their words go to the app's polite live region once, when the banner appears. "Close" moves focus to the "Order {n}" heading, as before.
