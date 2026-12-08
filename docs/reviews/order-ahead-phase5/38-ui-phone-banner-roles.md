**Agent role:** ui  
**Task:** phone banner roles  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've updated the phone previews to match DS 0.6.2. No banner now has both `tabindex="-1"` and a `role`, and no styles, classes or copy changed. `tokens.css` and `preview.css` are untouched, and nothing was deleted or renamed. I checked by searching: there is no `role="alert"` left in the folder and no banner that has both a role and `tabindex`. There are 15 focused banners, one for each frame in the brief: six in P3, then P4-6, P5-12, P6-C4, P6-C9, P6-18, P6-26, P6-27, P6-28 and P6-N4. I followed `components.md` §9, "How a banner is announced" (0.6.2), and found nothing ambiguous enough to stop for.

Open first: /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html

**Frames changed, by file (all in /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/)**
- `p3-basket.html`:
  - P3-7, P3-8, P3-9, P3-10, P3-11 and P3-11a: removed `role="alert"` and kept `tabindex="-1"`.
  - The notes for all six now say focus reads the banner and it is not sent to a live region. That covers the three "announce (assertive)" notes and also updates the P3-7, P3-11 and P3-11a notes.
- `p4-pickup-time.html`: P4-6, removed `role="alert"` and fixed the note.
- `p5-check-and-pay.html`:
  - P5-12: removed `role="alert"` and fixed the note.
  - P5-13 (a route-only frame, found in the sweep): changed "announced assertively" to "focus reads it, not sent to a live region".
- `p6c-cancel-confirmation.html`:
  - P6-C4: removed `role="alert"` and fixed the note.
  - P6-C6: "(focus, assertive)" is now "(focus)". The note says `a11y.cancelled` follows politely, after focus.
  - P6-C9: removed `role="alert"`. The focus note now says the banner has no role and goes to no live region.
- `p6-order-page.html`:
  - P6-17: removed both `role="status"` and `tabindex`, so it is silent and the app's polite live region announces it. A new note says that when it's reached from P2-10 or P6-S4 it is shown focused (`tabindex="-1"`, no role). The mode is chosen when the banner appears and never switched.
  - P6-18: removed `role="alert"`. The note says it is focused, including when reached straight from "Refund this item".
  - P6-26: removed `role="alert"`. The note now says focused, then the polite `a11y.cancelled` after focus.
  - P6-27 and P6-28: removed `role="alert"`. The existing notes already said focus reads them.
  - P6-N4: removed `role="status"` and added `tabindex="-1"`, with the note "Focus to the banner" (focused, no role).
- `p2-item-options.html`: P2-12 note, "Announce (assertive)" is now "focus reads it". I also added that the polite `a11y.cancelled` follows after focus, as on P6-26, because P2-12 lands on P6-26.
- `index.html`:
  - The design-system entry now cites 0.6.2 for banner announcements.
  - The 07c section says banners are focused per 0.6.2.
  - There is a new section, "Banner announcements (DS 0.6.2)": a table mapping each of the four ways to its markup and to the frames that use it, plus the follow-on rule for `a11y.cancelled`. Build and QA can check against it.

**Done means**
- **No banner has both `tabindex="-1"` and a role:** met, confirmed by the search above.
- **Notes match the four ways in §9:**
  - Focused, as listed above.
  - Urgent live (`role="alert"`): none on the phone.
  - Polite live (`role="status"`): closed, paused, info, offline and can't-load banners. These were already correct and are unchanged.
  - Silent: P6-17 when no picker or swap mode was open.
- **No visual or style changes:** met. Only attributes and note text changed.
- **Frames listed:** above.

**Decision needed (I did not change these, because they weren't on Design Systems' list)**
1. P6-14 and P6-16 (the success banners, around lines 531 and 597 of `p6-order-page.html`) still have `role="status"`, and their notes also say "Announce (polite)" through the app live region. §9 lists both as silent when no picker was open, so as drawn they would be read twice. This question is for Design Systems.
   - Recommended: remove `role="status"` from both so they are silent and the app live region announces them. Like P6-17, note that they are shown focused when reached from a closing picker or swap mode.
   - If you agree, it's a two-line markup change plus notes, and I can do it in a follow-up.
2. Many files still cite design system 0.3.1 in their own headers: p0 to p7, p6c and p6s. The brief asked only for `index.html`, so I left them.
   - Recommended: add a one-line "banner announcements follow 0.6.2" to each file's header in the same follow-up.

**For Build and QA**
- A banner that can be focused or silent (P6-17) or focused in every case (P6-18) must be rendered in its mode when it appears. Never add or remove `role` on a banner that is already on the page.
- Send `a11y.cancelled` (politely) only after focus has landed on the P6-26 banner.
- The phone flow is being updated by UX in parallel. I didn't read their new text, so check it agrees with these notes once it lands.
