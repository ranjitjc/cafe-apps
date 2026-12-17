> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 20. Passcode step (tablet)

*New in 0.7.0 (tablet flow and `passcode.md` revisions 2026-12-10a and 10b). Every part is an existing component; the only additions are the "secret entry" option, the "message, entry not at fault" state and a countdown format in components.md §2 and §13. No token.*

**Uses:** [start screen](17-start-screen-tablet-sound-unlock.md#17-start-screen-tablet-sound-unlock) block, [text input](../components/02-text-input.md#2-text-input) (secret entry option), [button](../components/01-button.md#1-button) (secondary "Show passcode" / "Hide passcode"; primary "Show orders", loading and can't-be-used states), [banner](../components/09-banner.md#9-banner) (Warning focused, Error focused, Info polite), [countdown](../components/13-countdown.md#13-countdown) (seconds, wait), [blocked controls](15-blocked-controls.md#15-blocked-controls), [loading indicator](../components/14-loading-indicator.md#14-loading-indicator) (T0-2), [forms and validation](02-forms-and-validation.md#2-forms-and-validation).

For: T0-2 to T0-14 and T0-17 (T0-15 and T0-16 are T1's own states). The step is a `<form>`; "Show orders" is its `type="submit"` button, so Enter in the field submits.

**Order in the page (reading order, focus order and DOM order are the same)**

1. Page-level message, **only** T0-5 (Banner Warning, focused) or T0-11 (Banner Error, focused). Never both focused at once: when signed out and locked out together (T0-17), T0-5 is the only page-level message and the lockout is the inline message under the field.
2. `<h1>` "Barista passcode" (`--type-heading-size`), then one body paragraph (`--type-body-size`).
3. Field group: label (`--type-label-size`), hint (`--type-caption-size`, `--color-text-muted`), then the row of **field + "Show passcode"** (secondary button).
4. **Message slot** (`role="alert"`, in the page from the start of the step, empty): holds, one at a time, T0-7, T0-9, T0-10, T0-13 or T0-14 as the text input's message (components.md §2: error look for T0-7, T0-9, T0-10; "entry not at fault" look for T0-13, T0-14). Directly after it, **only in a lockout**, the countdown line (T0-10).
5. **Status slot** (`role="status"`, in the page from the start, empty): holds only T0-12, as an inline Info banner.
6. Primary "Show orders", full width of the block. It is the only primary on the step.

Spacing: `--space-5` between the groups (heading and body, field group, button), `--space-2` between label, hint and field, `--space-2` from the field to its message, `--space-3` between the page-level message and the heading. Block width and placement are the start screen's (§17): the middle 4 columns, never narrower than `--layout-order-card-min-width`, so at 390 px it takes the width between the page margins. The block grows with its content and the page scrolls; don't fix its height.

**On-screen keyboard.** With the keyboard up, the field, its message slot and "Show orders" must all be visible without scrolling; the heading and body may scroll out above. Focusing the field brings the whole field group down to the button into view (the same idea as "Focus scrolls the whole row into view", components.md §3). Check on the real tablet and keyboard; if the three can't fit together, tell Design Systems before UI works around it.

**Which part for which state**

| State | Part | Mode |
| --- | --- | --- |
| T0-2 | Loading indicator, block, with `passcode.checking`; the whole block (heading, line) is shown only after `--loading-show-delay` | none |
| T0-3 | Banner Offline in the content area, as T1-2 | polite (`role="status"`), as T1-2 |
| T0-4 | The step, empty field, no messages | none; focus on the field |
| T0-5 | Banner **Warning**, inline, above the heading: title `passcode.signed_out.title` (bold), message lines, then T0-4 | **Focused** |
| T0-6 | Typing; toggle text switches | none |
| T0-7 | Message slot, error look, **edge error**, `aria-invalid="true"`, entry **kept** | urgent live |
| T0-8 | "Show orders" loading state (label kept, busy text `passcode.checking_busy`); field `readonly`; messages stay | none |
| T0-9 | Message slot, error look, edge error, `aria-invalid="true"`; field **cleared** | urgent live |
| T0-10 | Message slot (`passcode.locked`) plus the countdown line below it; field `aria-disabled` and `readonly`, button `aria-disabled` | urgent live, once; countdown never |
| T0-11 | Banner **Error**, inline, above the heading: `passcode.locked`, countdown as its extra line; controls as T0-10 | **Focused** |
| T0-12 | Status slot: Banner **Info**, one line; controls usable again | polite live, once |
| T0-13, T0-14 | Message slot, "entry not at fault" look (default edge, no `aria-invalid`); entry **kept** | urgent live |
| T0-17 | T0-5 (Banner Warning) above, **plus** T0-10's lockout under the field (message and countdown); controls blocked as T0-10. No Error banner | T0-5 **Focused**; lockout urgent live once **only if it starts on screen**; opened already locked: static text, no live announcement |

**Rules**

1. **One result at a time under the field.** The message slot holds one message; the next submit's result replaces it (clear, then set in the next frame if the text is the same). A message never leaves on a timer or on typing. It leaves when the next result arrives, on success, or (lockout) when the countdown ends. Typing clears only T0-12's banner, and the field's `aria-invalid` (the visible message stays).
2. **A wrong passcode clears the field; nothing else does** (components.md §2, "Keep what was typed"). After T0-9 focus is in the empty field and "Show orders" is usable again.
3. **Lockout (T0-10, T0-11, T0-17).** The field and "Show orders" are blocked, not removed: `aria-disabled="true"` (the field also `readonly`), focusable, one shared reason ([§15](15-blocked-controls.md#15-blocked-controls)). The reason is the `passcode.locked` text, in its **own element with an id** that both controls list in `aria-describedby` (after the hint for the field). The countdown line is a **sibling**, never inside that element, never inside the alert slot, and never in the description (it would be announced or re-read every second). "Show passcode" / "Hide passcode" stays usable, here and while checking (it only changes how digits look and sends nothing). **T0-17 opened already locked:** the lockout text is rendered as static content in its own element with an id (not inside the `role="alert"` slot, which stays empty), so T0-5's focus reads first and the text is not announced a second time; it is still the description of the field and button. If the lockout starts while the step is showing, it goes into the alert slot once, as T0-10.
4. **Countdown text** is `passcode.locked_count`, `--type-caption-size`, `--font-numeric`, `--color-text` (not color alone: it's words and a number), `role="timer"`, updated once a second from the time the server reports (components.md §13). Under reduced motion nothing else changes: it is already text.
5. **Lockout ends (T0-12).** In one step: remove the lockout message and countdown, remove `aria-disabled` and `readonly`, set the status slot (polite, once). After the T0-11 banner the banner is removed and focus moves to the field (UX focus rule 7; components.md §9, "Banner removed while it has focus"). After the inline lockout (T0-10, T0-17) nothing with focus is removed, so focus doesn't move. T0-12 itself never moves focus.
6. **Where focus goes.** Arriving with nothing to say (T0-4): the field. Arriving with T0-5, T0-11 or T0-17: the banner (T0-5 in T0-17), then the next Tab reaches the field. After a submit that ends in a message (T0-7, T0-9, T0-10, T0-13, T0-14): in the field (if the tap was on the button, move focus once the slot's text is set; if Enter was pressed, it's already there and stays). The toggle keeps focus after its own tap. After success: T1's rule (§17, flow 2.16). Set the page title in the same step as focus.
7. **No double reading.** The slot announces the message; focus is never moved to the slot or to a banner that is also an alert. The field's description is hint then message (components.md §2 has the pre-approved fallback if a screen reader reads it twice). The two focused banners (T0-5, T0-11) have no `role` and no name, as every focused banner (components.md §9).
8. **Signed out (T0-5)** is page content for the step: it stays above the field until a correct passcode, through any wrong entry, lockout (T0-17) or failure. Order of lines: title, body, check, then the "paused" line only if UX keeps it (flow question 5); all inside one banner.
9. **Show/hide.** Masked every time the step appears, including after T0-9 and after a lockout. The toggle never submits (`type="button"`).
10. **No sound, no color alone, no timer on any message.** The step plays nothing; every state is words plus an icon where the part has one.
11. **Large text (200%, from 390 px; phone rule not applicable).** Heading, body, hint, field, toggle, button and every message wrap between words; the longest messages (T0-5 check line, `passcode.offline`) must fit; the toggle drops under the field before its label breaks; none of them is cut off.
12. **The step never makes the page wider than the screen (0.7.0).** At 390 px and 200% text, from the page margin to the page margin, nothing scrolls sideways. The step is a block on the grid, so it follows "Grids and narrow widths at large text" in [§1](01-page-layouts.md#1-page-layouts): one `minmax(0, 1fr)` column below `--breakpoint-tablet-min`; the `<form>`, the field group, the field-and-toggle row and the field all have `min-inline-size: 0`; the form's track is `minmax(0, 1fr)`. The field's width comes from its row (components.md §2, "Secret entry"), not from its own character count.

| Do | Don't |
| --- | --- |
| Show the tries left in the message and keep it until the next submit. | Hide the count when the barista starts typing. |
| Keep the field and "Show orders" in place while locked, with the reason. | Remove them, or grey them with no reason. |
| Put the countdown beside, not inside, anything announced. | Put the countdown in a live region or in the field's description. |
| Reuse "Show orders" as the one primary. | Add "Sign in", "Unlock" or a second primary. |

---
