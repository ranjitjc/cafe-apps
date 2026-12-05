**Agent role:** ui  
**Task:** Phone P6-S5 swap picker offline  
**Date:** 2026-12-04

---

## P6-S5 Swap picker: Offline is designed and listed in the index

I added P6-S5 to the swap picker file, with frames for the main case and both variants, and gave it an index entry. Every phone state in the flow now has a frame for the QA re-check. I built it from flow revision 2026-12-04d and design system 0.3.0. I didn't create any new components. One part needs Design Systems to confirm it (question 1).

**Open first:** `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html`, then `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6s-swap-picker.html#f-p6-s5`

### What I added
In `p6s-swap-picker.html` there is a new section, "Offline (P6-S5)", with five frames. Each has an ID label and notes on announcements and focus:
1. **P6-S5, list loaded, items blocked** (`#f-p6-s5`): the main case.
   - The P6-N1 offline banner sits under the app header, as on P2-11. It's sticky and has `role="status"`, so it's announced politely. Focus doesn't move.
   - The heading, hint and timer line ("Choose within 3 min or we'll refund it.") show as on P6-S1, with "You're offline, so this time may be out of date." under the timer.
   - There is one reason for the whole list, "You can choose a swap once you're back online.", directly above the list.
   - The list is the same seven rows as P6-S1. Each row is a blocked link: no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="0"`, and `aria-describedby="p6-s5-reason"`.
   - Back is still usable: "Back", accessible name "Back to Order 42", going to P6-N1a.
2. **P6-S5, variant from P6-S2** (`#f-p6-s5-none`): "Refund this item" (accessible name "Refund this item, Latte") is `aria-disabled`, stays focusable, and has "You can refund once you're back online." under it.
3. **P6-S5, variant from P6-S3** (`#f-p6-s5-loading`): the offline banner shows, and the reason text takes the place of "Loading swaps…" and its spinner. There are no rows, so nothing needs to point at the reason. The hint is left out, as on P6-S3.
4. **P6-S5, time's up** (`#f-p6-s5-ended`): "Time's up. We'll show what happened when you're back online." replaces the timer and its offline note, as on P6-N1a. The rows stay blocked.
5. **P6-S5, back online** (`#f-p6-s5-online`): a dashed note frame. It refreshes to P6-S1 or P6-S2 (through P6-S3 if the list hadn't loaded), or goes to P6-S4 if the time ran out or the order was cancelled.

I also changed two other files:
- **`index.html`:** the P6-S row now reads "P6-S1 to P6-S4, P6-S5 (…)". The header now says P6-S5 is from revision 04d, and the "Proposed additions" line mentions the row look that needs confirming.
- **`preview.css`:** I added one rule, `a.row[aria-disabled="true"]`. It only affects rows with that attribute, and only P6-S5 has them, so other screens don't change. It sets the fill to `--color-surface-disabled`, makes the name, price and chevron `--color-text-disabled`, and turns off the hover effect. `tokens.css` is untouched, and I deleted nothing.

### How I checked it
- **Copy:** every string came from the P6-S5 row and the copy-deck keys `conn.offline`, `blocked.swap_offline`, `blocked.refund_offline`, `countdown.offline`, `countdown.offline_ended`, `notice.time_left`, `swap.*` and `common.back`. I searched the file for each one exactly.
- **IDs:** all IDs on the page are unique, and each `aria-describedby` points to a reason that exists.
- **Blocked controls:** every blocked control stays focusable (`tabindex="0"` on the rows; the refund control is a real `<button>`) and has a visible reason linked to it.
- **Reused parts:** the banner, timer line, offline note, blocked reason, empty state and back action are copied from P6-N1, P6-N1a, P2-11, P6-S1 and P6-S2. The frames use the existing 390 px phone frame, like the rest of the folder.

### Questions
1. **For Design Systems: how should a blocked navigation row look?** The list-row spec (components.md §6) has no "can't be used" state for navigation rows. Its "unavailable" state isn't focusable and adds an "Unavailable" tag, which would say the wrong thing here. I combined two existing rules: the blocked-link markup from components.md §1 and the button's "can't be used" colours. This matters because the grey text (3.80 contrast) is allowed for disabled controls, but it's harder to read, and UX wants customers to still be able to look at the list. **Recommended:** confirm this in the P6-S5 spec row they're writing now. The alternative is to keep the row text in its normal colours and drop only the hover effect.
2. **For Design Systems: where should the reason go?** patterns.md §15 says "under" the control on phone. I put the reason **above** the list so it stays visible on a long list. **Recommended:** keep it above, and record that a list counts as an exception.
3. **For UX: where does focus go after reconnecting?** If the refresh removes or reorders the row that had focus, the flow doesn't say where focus goes. This changes Build behaviour, not the visual design. I marked it in the back-online frame as `[OPEN QUESTION: …]`. **Recommended:** move focus to the "Choose a swap for {item}" heading, with no announcement.

### Assumptions and notes for other specialists
- Back points to P6-N1a, because the sample order has an unavailable item. The flow says P6 "shows P6-N1", and P6-N1a is the version of P6-N1 with the countdown.
- I didn't add the 1-minute warning to the picker, because P6-S1 doesn't have one and the P6-S5 row only asks for the P6-N1a offline note.
- **Build:** when the connection returns, restore each row's `href` and remove `role`, `aria-disabled`, `tabindex` and `aria-describedby` in place, so nothing moves. The local countdown keeps running from the window's end time, as on P6-N1a. Never show a refund until the server confirms it.
