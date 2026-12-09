**Agent role:** ux  
**Task:** per-screen page titles  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Page titles: done for both apps (WCAG 2.2, criterion 2.4.2)

Every phone and tablet screen now has a title key with exact wording, the update rules are written down, and both revisions are bumped with change-log entries. I only edited `docs/ux/` and deleted nothing.

**Files changed**
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md, now at rev 2026-12-05d
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md, now at rev 2026-12-05c

### Format (both apps)
The pattern is `title.format` = "{screen title} · {app title}". The screen name comes first, then a space, a middle dot (U+00B7) and a space. The "no ·" rule in components.md §8 only covers visible timestamps, so it doesn't apply here.

### Phone (base `app.title` = "Kirk's Cafe", same words as before; still the static `<title>` and the fallback)
| Screen | Key | Exact string | Full title |
| --- | --- | --- | --- |
| P0 banners | none | — | keeps the title of the screen it's on |
| P1 Menu | title.menu | Menu | Menu · Kirk's Cafe |
| P2 add and edit | title.item | {menu item} | Latte · Kirk's Cafe |
| P2 swap mode | title.item_swap | Swap for {menu item} | Swap for Flat white · Kirk's Cafe |
| P3 | title.basket | Your basket | Your basket · Kirk's Cafe |
| P4 | title.pickup | Pickup time | Pickup time · Kirk's Cafe |
| P5 | title.pay | Check and pay | Check and pay · Kirk's Cafe |
| P6, order number known | title.order | Order {n} | Order 42 · Kirk's Cafe |
| P6, order number not known yet | title.order_unknown | Your order | Your order · Kirk's Cafe |
| P6c cancel confirmation | none (it's a dialog) | — | keeps "Order {n} · Kirk's Cafe" |
| P6-S swap picker | title.swap | Choose a swap for {item} | Choose a swap for Latte · Kirk's Cafe |
| P7 Your orders | none (it's a panel on P1) | — | keeps "Menu · Kirk's Cafe" |

### Tablet (new base `app.title` = "Kirk's Cafe counter")
| Screen | Key | Exact string | Full title |
| --- | --- | --- | --- |
| T0 start | title.orders | Orders | Orders · Kirk's Cafe counter |
| T1 order list | title.orders | Orders | Orders · Kirk's Cafe counter |
| T2 order detail (also the read-only view from T4) | title.order | Order {n}, {first name} | Order 42, Sam · Kirk's Cafe counter |
| T3 | none (it's a dialog) | — | keeps T2's title |
| T4 | title.finished | Finished today | Finished today · Kirk's Cafe counter |
| T5 | title.menu | Menu | Menu · Kirk's Cafe counter |
| T6 | none (it's a dialog) | — | keeps T5's title |

### Key decisions
- **Wording:** each title uses the screen heading's words, with one exception. On P4 I used the screen name "Pickup time" instead of the question heading "When will you pick up?", because a question reads oddly in a tab, the app switcher or history.
- **Dialogs and panels:** P6c, T3, T6, P0 and P7 don't change the title.
- **Swap picker:** P6-S does get its own title, because it's a separate screen with its own Back button.
- **T0 and T1:** they share a title because they share the heading "Orders".
- **Order number:** the phone order page shows "Your order" until it knows the order number, then switches once and silently to "Order {n}". This follows the P6-0 heading rule ("Order {n}" if known). It's the only time the title changes without a screen change.
- **States:** no state changes the title (status, errors, offline, checkout states, cues and so on). No counts go in the title, so there's no "(2) Orders" on the tablet.
- **Tablet base name:** "Kirk's Cafe counter" was chosen over the shell's current "Kirk's Cafe orders", which would make T1 read "Orders · Kirk's Cafe orders".

### When the title updates (phone 5.5.3, tablet 4.5.3)
- It's set on every screen change, by any route: a tap, Back, browser back or forward, a push tap, or a reload.
- It's set in the same step as the screen's focus handling.
- It's never sent to a live region and never moves focus.
- `app.title` on its own is the static fallback before the app draws a screen, or if a placeholder can't be filled.
- Each tab has its own title.

### How this meets "Done means"
- **Every screen has a title key with exact wording:** see the two tables above. Screens that keep another screen's title are listed with the reason.
- **The update rules are written down:** in phone §5.5.3 and tablet §4.5.3.
- **Both revisions are bumped and their change logs updated:** phone 2026-12-05d (header and §11 entry), tablet 2026-12-05c (header and §10 entry).

### Sections changed
- **Phone:** header status, §5.2 `app.title` (location and note only; the text is unchanged), new §5.5 Page titles, §6 item 10, §8 new assumption U12, §10 Build and Translation notes, §11 change log.
- **Tablet:** header status, §4.4 note, new §4.5 Page titles, §5 item 12, §7 new third-round question 1, §9 Build and Translation notes, §10 change log.

### Open questions and assumptions
1. **Please confirm "Kirk's Cafe counter" as the tablet's base title.** It's new app-name wording and is flagged in the tablet header, §4.5 and §7. It matters because it ends every tablet title, so it shows in the tab list and history. Recommended: accept it.
- **U12 (phone), an assumption:** screen readers at their default punctuation setting don't read "·" aloud. QA should check this with VoiceOver and TalkBack in Phase 6. If either one says "middle dot" or "bullet", only the separator in `title.format` needs to change (for example to " - ").

### For other specialists
- **Build (step 3):**
  - Set `document.title` from `title.format` on screen change, using the keys above.
  - Keep `<title>Kirk's Cafe</title>` in apps/phone/index.html.
  - Change apps/tablet/index.html from "Kirk's Cafe orders" to "Kirk's Cafe counter" once you've confirmed it.
  - Dialogs, banners, panels and states must not touch the title.
  - On P6, switch once from `title.order_unknown` to `title.order` when the order number arrives.
- **Translation:** add phone §5.5 and tablet §4.5. Each `title.*` must match the translated heading it copies, and phone `title.pickup` must match `pickup.time_label`. The cafe name stays as it is; "counter" gets translated.
- **QA:** check criterion 2.4.2 against these tables and confirm U12.
