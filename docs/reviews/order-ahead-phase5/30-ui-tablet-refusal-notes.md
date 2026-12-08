**Agent role:** ui  
**Task:** tablet refusal notes  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've updated the tablet preview notes to match tablet flow 2026-12-07c §2.15. The OC-48 notes now match the flow, and every frame you listed has Focus and Clears lines. One thing doesn't line up: the T3-6 frame still draws the older design-system layout, which contradicts the new flow. Its notes now follow the flow and say the drawing is out of date (question 1).

Open `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html` first.

**Files changed** (all in `docs/ui/order-ahead-tablet/`; `tokens.css` and `preview.css` untouched)
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-card-unavailable.html` (OC-48)
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-card.html` (OC-15, OC-16, OC-20, OC-24, OC-31)
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-list-messages.html` (T1f-1, T1f-3, and the page header notes)
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/mark-unavailable-order.html` (T3-6)
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html`

**What changed**
- **OC-48:** the Clears note uses your wording word for word. I kept the existing extra sentence after it: "The flag, Unavailable tag and blocked reason stay for as long as OC-36 applies." The Focus note keeps "stays on the tapped Mark ready", now cites flow §2.15 focus rule 1 with T1f-1 as the example, and no longer cites OC-16 or OC-20.
- **OC-15, OC-16, OC-20:** focus rule 2. The tapped control is gone, so focus moves to the order's main action: "Mark picked up" on OC-15, "Got it" on OC-16 and OC-20. Each frame also has a Clears line from §2.15 rules 1 to 7.
- **OC-24:** written as focus rule 1, not rule 2 as the brief asked (question 2). The fallback to rule 2 is noted for when the tapped control is gone.
- **OC-31:** focus rule 3. Focus moves to the page-level message, which has `tabindex="-1"`. The existing "clears on the next action anywhere" rule is kept.
- **T1f-1:** rule 1, focus stays on "Start making", which is still usable. Clears line added.
- **T1f-3:** rule 1 on the tapped "Mark ready", then rule 2 once "Try again" succeeds and disappears. Clears line added.
- **T3-6:** rule 1 names the item's "Mark unavailable" in T2 as the tapped control. In this example the order is Canceled, so that button is gone and rule 2 moves focus to "Got it". Clears line added, plus the out-of-date flag.
- **`order-list-messages.html` header:** the "Clearing rule" note is rewritten for §2.15, and I added a "Focus rule" note next to it summarising focus rules 1 to 4.
- **Citations:** each touched file's "Built from" line, and the Sources list in `index.html`, now cite tablet flow 2026-12-07c §2.15 and name both subsections.
- **Other `index.html` changes:**
  - The "Where the flow and the component spec differ" section describes the T3-6 conflict.
  - The questions section says one question is now open.
  - "Notes for Build" has a new line on how inline messages clear and where focus goes.

**One markup change (not visual):** I added `tabindex="-1"` to the OC-31 page-level banner so the frame matches its Focus note and focus rule 3. Nothing looks different. If you want strictly notes only, revert that one attribute.

Done means:
- **OC-48 notes match the flow:** yes.
- **Listed frames have Focus and Clears notes consistent with §2.15:** yes, with the T3-6 drawing caveat.
- **Citations updated:** yes, in every touched file and `index.html`.
- **No visual or style changes, `tokens.css` untouched:** yes.

Nothing was deleted or renamed, and I added no new design parts.

**Questions**
1. **T3-6 layout (for Design Systems, with UX).** The design-system spec for this feature (`docs/design-system/features/order-ahead-tablet.md`, row T3-6) and the frame put the refusal in a page-level banner on T2, with `tabindex="-1"` and focus moved to it. Flow §2.15 now treats T3-6 as an inline order message above T2's actions that never gets focus. This decides where Build puts the banner and whether it takes focus. I left the drawing as it is and marked it out of date in the notes and in `index.html`. **Recommended:** Design Systems updates row T3-6 to follow the flow (inline Error banner above T2's actions, no `tabindex`, focus by rules 1 and 2), then I redraw the frame.
2. **OC-24 focus rule (for UX).** The brief puts OC-24 under rule 2, but the flow lists OC-24 only in the clearing rules, not under focus rule 2. When the message appears, the tapped "Got it" or "Try again" is still on screen, so rule 1 applies. This only changes the wording of the note. **Recommended:** keep rule 1, as written.
3. **Where focus goes when a successful retry removes the card (for UX).** On OC-24 the order is Canceled, so a successful "Got it" or "Try again" sends it straight to Finished today and the card leaves the board. §2.15 doesn't cover this; OC-18 moves focus to the next card in the group. **Recommended:** follow OC-18 (next card in the group, else the group heading).

**Outside the brief:** OC-34 is also an inline refusal under §2.15 but has no Focus or Clears note yet. Adding one would follow rule 1 or 2, like OC-20. I can add it if you want.

**For QA:** trace the focus and clearing behaviour to the Focus and Clears notes in the frames listed above, plus the Build note in `index.html`. For T3-6, follow the frame's notes, not its drawing.
