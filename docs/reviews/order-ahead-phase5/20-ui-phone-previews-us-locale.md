**Agent role:** ui  
**Task:** phone previews US locale  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Phone previews now use US conventions and match contract rev 5 and flow 2026-12-07b

Every search in "Done means" now comes back empty for visible copy and accessible names. The only matches left are names nobody sees or hears (listed under "What's left"). No file was renamed or deleted, and I did not edit `tokens.css`. I couldn't run a diff (I had no shell), but nothing I did touched that file.

I didn't open the pages in a browser. The layout points below are reasoned from the CSS, not checked on screen.

Open first: `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html`

### Files changed (approximate number of changes)
All in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`:
- `p6-order-page.html`: about 110. Every time in the status lines and timestamps, every amount, the Canceled badges, reasons and descriptions, "Canceled {time}", "Canceling…", the "was canceled" banner and push text, `lang`, header citations.
- `p2-item-options.html`: about 55. Amounts, "2% milk" and "Soy milk", "Add to cart", "Back to cart", "remove it from your cart", the P2-12 Canceled text, one time, citations.
- `p3-basket.html`: about 45. "Your cart" (heading and preview title), "Your cart is empty.", "Your cart is saved", "removed from your cart", "to continue", "anymore", amounts, "7:30 AM", notes.
- `p1-menu.html`: about 40. "Cart ({count})" and the "Cart, 1 item" / "Cart, {count} items" / "Cart" names, "added to your cart", "Grilled ham and cheese", amounts, "7:30 AM", notes.
- `p5-check-and-pay.html`: about 35. Amounts, "Back to cart", "Your cart is saved", "to continue", "anymore", times.
- `p6s-swap-picker.html`: about 28. Amounts, "Last updated 10:16 AM", "canceled", "colors", citations.
- `p4-pickup-time.html`: about 25. The time list is now 12-hour ("10:30 AM" … "4:30 PM", "1:00 PM"), the R4 and `pickup.no_longer_valid` text says "anymore", "Back to cart" (7 times), sample clock.
- `p6c-cancel-confirmation.html`: about 18. "Canceling…", "can't be canceled now", "was canceled", Canceled labels in the notes, amounts, times.
- `p0-ordering-banners.html`: about 17. Amounts, "7:30 AM", "10:08 AM", "Your cart is saved", notes, and the A8/A9 note now says confirmed.
- `index.html`: about 9. Cites contract rev 5, glossary rev 5 and flow 2026-12-07b (including §2.1). There was no "£ (A9)" note in it; I added a "US conventions (2026-12-07)" row instead. Also "P3 Your cart" and the Q1, Q2 and Q6 answers.
- `p7-your-orders.html`: 6. "Canceled" and "Canceled by you", "Last updated 10:16 AM" (two places), citations.
- `preview.css`: 2 comment-only changes ("colors", "centered", plus a version note). No style changed.

### How the changes were made
- **Times:** written as `10:22&#8239;AM`, which is U+202F (a narrow no-break space). That is the same character `Intl.DateTimeFormat('en-US')` puts there, so Build's strings should match the previews character for character. A search confirms every time on every page is followed by U+202F and AM or PM.
- **No status bar clock:** none of the mocks has one, so there was no "9:41" to change.
- **Data key:** the status data key `cancelled` and the class `badge--cancelled` keep their names, as the flow says. The P6-22 note now says this outright.

### Layout
Nothing broke and nothing needed a new style.
- The time list on P4 is a full-width select, so the longer options fit.
- Ready-by and pickup lines each sit on their own line (`os__lines` is a column).
- Timestamps in slot 8 already wrap between items with `--space-3` between them. The longest case is P6-25: "Placed 4:10 PM / Ready 4:18 PM / Canceled 5:00 PM". At 390 px it may wrap onto a second line between timestamps, which the design allows. The no-break space keeps AM/PM with its time.
- "Cart (2)" is shorter than "Basket (2)".
- "to continue" in the bottom-bar reason is one word shorter.

### Three fixes beyond word swaps
These old announcement notes didn't match the current copy deck §5.4.1, so I fixed them:
1. The P3-4 announcement said "Latte, Unavailable." It now says "Latte in your cart is unavailable." I added the same note to P5-11a.
2. The P6-11 and P6-C8 announcements now end with "Unavailable: Latte." as `a11y.unavailable` requires.
3. The P6-20 announcement now reads "Order 42, Being made. Now ready around 10:27 AM." (`a11y.time_added`).

### What's left after the search
- **"basket":** only in `href="p3-basket.html…"`, the file-name link text in the index, and comment and class names in `preview.css`. `tokens.css` also contains "colour" and "cancelled", but I left it alone as you asked.
- **"cancel…" with two l's:** only the class `badge--cancelled`, the section id `s-cancelled`, and the word "cancellation", which is standard US spelling.
- **Historical labels kept:** "Phase 4" in the index Feature line and one "Phase 4 decision" note.

### Couldn't match / open questions
None of these block anything.
1. Apart from P3, the previews have never shown browser tab titles, so "Your cart · Kirk's Cafe" appears only as a note in the P3 header. My suggestion is to leave the other titles to flow §5.5 rather than add them to every preview.
2. The previews still cite design system 0.3.1. Once the Design Systems agent publishes its parallel update, the citations and the `tokens.css` copy may need syncing. I didn't change them.

### For Build
- Format times with `en-US` and keep the U+202F character from `Intl`. Don't swap in a plain space.
- Read the P6-C2 dialog button and its announcement as "Canceling…".
