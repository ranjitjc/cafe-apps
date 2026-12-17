> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 1. Button

**For:** starting an action: placing an order, moving an order on, confirming, retrying. With the **as link** option, also for going to another page where the destination is a clear next step ("Back to menu", "View order", "Back to orders", "Finished today", "Menu").
**Not for:** choosing between options (use the [option chooser](03-option-chooser.md#3-option-chooser)); changing a number (use the [quantity stepper](04-quantity-stepper.md#4-quantity-stepper)); a link inside running text (use a plain inline link in `--color-text-link`); a whole row that opens something (use a [navigation row](06-list-row.md#6-list-row)).

**Anatomy:** container; label; optional leading icon; spinner (loading only); blocked reason (outside the button, only in the "can't be used" state).

**Variants**

| Variant | Look | Use for | Limit |
| --- | --- | --- | --- |
| Primary | `--color-action-primary` fill, `--color-text-on-fill` label | The main action of a screen, card or dialog ("Pay and place order", "Start making", "Mark ready", "Mark picked up", "Mark unavailable" in the T3 and T6 confirms) | **One per screen on the phone; one per order card on the tablet; one per dialog** |
| Secondary | `--color-surface` fill, `--border-width-control` edge and label in `--color-action-primary` | Other actions next to a primary ("Back to cart", "Keep order", "Add 5 min", "Got it", "Choose a swap", "Refund this item", "Turn on sounds"), the trigger for a destructive confirm ("Cancel order" on the order page), the changes summary on the tablet, and per-row actions on the Menu screen | Any number, but prefer few |
| Quiet | No fill or edge, label in `--color-action-primary` | Low-emphasis, repeated actions (per-item "Mark unavailable" on order detail T2; "Undo" on an order card; "Change" and "Remove" in the cart; the Later today disclosure). Inside a toast, the quiet button uses `--color-text-inverse` (see [Toast](11-toast.md#11-toast)) | Never the only visible action on a screen |
| Destructive | `--color-action-destructive` fill, `--color-text-on-fill` label | **Only** the confirm button inside a [dialog](10-dialog-confirm.md#10-dialog-confirm) for an action that can't be reversed and loses something for the person ("Cancel order" in the cancel confirmation). "Mark unavailable" is **not** destructive (it uses primary) | Never on a screen outside a dialog |

**Option: as link.** Render `<a href>` with the secondary or quiet look when activating it only navigates (no data changes). Same size, tokens and focus ring; it behaves as a link (Enter activates, it appears in the links list). Never use this option for anything that changes an order, the menu or the cart. Never a primary look. **Always underlined (decided 2026-12-14):** every `<a class="btn">` has `text-decoration: underline`, thickness `--border-width-control`, offset `--space-1`, because its label is link text and the link color against body text is only 2.51:1 (README "Color rules", WCAG 1.4.1). Whole-row and whole-card links are the only exemption (see [list row](06-list-row.md#6-list-row) and [order card](07-order-card.md#7-order-card)).

*Step-forward actions stay `<button>`s (decided in 0.3.0).* A screen's primary action that moves the person to the next step of a sequence ("Choose pickup time" on P3, "Continue" on P4) is a primary `<button>`, even though its result is a new page. Reasons: it is the screen's main action (one primary per screen), it can be blocked with a reason (P3-4) or run a check first (P4-3, P4-5), and an `aria-disabled` link is awkward to build and to use. "As link" stays for plain navigation to a fixed place with no check and no blocked state ("Back to menu", "View order", "Back to orders"). On a form step, use `type="submit"` inside the `<form>`.

*A blocked link.* When a control rendered with the as-link option is in the "can't be used" state (for example "Choose a swap" while offline or while "Refund this item" is in progress), remove its `href` and keep `role="link"`, `aria-disabled="true"`, `tabindex="0"` and the blocked reason, so activating it does nothing.

*Exception, kept a `<button>`:* the tablet's changes summary ("{count} orders to check", T1b) navigates, but its destination is dynamic: it goes to the next marked order at the moment of the tap, and that order is opened in place (T2) rather than at a fixed URL. There is no stable `href` to give it, and the same control is pressed repeatedly to step through changes, so it is a `<button type="button">` with the secondary look.

Size: one size, scaled by device tokens: height `--control-height`, min width `--target-min`, padding `0 var(--space-4)`, radius `--radius-md`, label `--type-label-size` / `--font-weight-semibold`, icon `--icon-size` with `--space-2` gap. Option: full width (phone main actions and dialog actions on phone; on tablet order detail T2, a button alone in the actions area: [order card](07-order-card.md#7-order-card), "Buttons in the T2 actions area", 0.6.6).

**Label wrapping: between words only (0.6.10, WCAG 1.4.4, 1.4.10, 2.5.8; QA N1: "Try again" broke as "Try aga / in" at 320 px and 200% text, in the phone P3-12b banner and the menu's P1-7).** Every button, every variant, both apps, every text size:
- **The label wraps between words, never inside one.** The button is a box that may grow taller: `min-block-size: var(--control-height)` (not a fixed `height`), vertical padding that keeps the one-line height, `white-space: normal`, label `text-align: center`, and an icon that stays at the start, aligned to the first line. The button's smallest width is its longest word plus padding and icon: `min-inline-size: max(var(--target-min), min-content)`. Nothing may make that smaller (no `min-inline-size: 0` and no `overflow-wrap: anywhere` on a button or on a flex parent in a way that lets it shrink below its longest word; `anywhere` also shrinks `min-content`, which is the cause of the bug).
- **A word longer than the whole button may break, as a last resort.** Cap the button with `max-inline-size: 100%` and give the label `overflow-wrap: break-word`. This only happens when one word is wider than the space the button can ever have (visible labels are short, so in practice only at extreme zoom, or on the phone at 320 px wide with 200% text where the space beside an icon is small; see [Banner](09-banner.md#9-banner), case 4). The 320 px large-text check is for the phone; the tablet's checks start at 390 px (0.6.11).
- **The target never shrinks.** Height at least `--control-height` and width at least `--target-min`, however many lines the label takes; the focus ring (`--focus-ring-offset`) sits outside the button and is not clipped by any parent (no `overflow: hidden` on a row of buttons).
- **A row of buttons wraps instead of squeezing.** Where buttons sit in a row, the row is `flex-wrap: wrap` (gap `--space-target-gap`), and each button is `flex: 0 1 auto` with the `min-inline-size` above. A button drops to the next line before its label breaks inside a word. Where the row is a column (phone dialog, phone main actions), the button takes the full width and its label wraps between words.
- **Where it applies:** [Banner](09-banner.md#9-banner) actions (below), [Dialog](10-dialog-confirm.md#10-dialog-confirm) actions, the order card's actions area ([order card](07-order-card.md#7-order-card), "Actions area layout"; the barista's `BaristaActions` row), the phone's sticky bottom bar and every other button. The look, colors and the one-line height at 100% text do not change.

**States**

| State | Primary | Secondary / Quiet | Destructive |
| --- | --- | --- | --- |
| Default | fill `--color-action-primary` | as above | fill `--color-action-destructive` |
| Hover (pointer only) | `--color-action-primary-hover` | fill `--color-action-primary-subtle` | `--color-action-destructive-hover` |
| Active (pressed) | `--color-action-primary-active` | fill `--color-action-primary-subtle`, edge `--color-action-primary-active` | `--color-action-destructive-active` |
| Focus | focus ring (shared rules) | focus ring | focus ring |
| Can't be used | fill `--color-surface-disabled`, label `--color-text-disabled`, no edge; `aria-disabled="true"` plus the blocked reason | same | same |
| Loading | spinner ([Loading indicator](14-loading-indicator.md#14-loading-indicator)) before the label in `--color-text-on-fill` (or `--color-action-primary`), width unchanged, `aria-disabled="true"`, repeat taps ignored. **Label:** if the UX copy deck gives an in-progress label, show it ("Paying…", "Swapping…", "Refunding…", "Canceling…"); otherwise keep the label and give screen readers the copy deck's busy text (tablet: "Updating…") | same | same |

**Blocked reason:** the text explaining why a control can't be used ("Can't mark ready until {first name} chooses a swap or refund.", "Can't be used while the tablet is offline.", "Can't be used until the tablet is back online.", "You can pay once ordering ahead is back on."). Directly under (phone) or beside (tablet) the control, `--type-body-size`, `--color-text-muted` (6.47 on surface, 6.02 on page, 5.59 on attention or warning fills, 5.83 on success fill, 5.51 on info fill, 5.40 on error fill), linked to every control it explains with `aria-describedby`. One reason may serve several controls in the same action area (for example every action on an offline order card). Words from the UX copy deck (`blocked.*`).

**Tokens:** `--color-action-primary*`, `--color-action-destructive*`, `--color-surface`, `--color-surface-disabled`, `--color-text-on-fill`, `--color-text-disabled`, `--color-text-muted`, `--color-focus`, `--control-height`, `--target-min`, `--space-2`, `--space-4`, `--radius-md`, `--border-width-control`, `--type-label-size`, `--type-body-size`, `--font-weight-semibold`, `--icon-size`, `--duration-fast`.

**Accessibility**
- `<button type="button">` (or `type="submit"` in a form). With the as-link option, `<a href>`. Never a `<div>`.
- Accessible name = visible label, unless the UX copy deck gives a fuller accessible name for repeated buttons ("Choose a swap for {item}", "Refund this item, {item}", "Remove {menu item}", "Change {menu item}", "View order {n}", "Got it, Order {n}", "Undo, Order {n}, {s} seconds left", "Add 5 min, Order {n}"; tablet, from flow 2026-12-04c: "Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}", "Mark unavailable, {menu item}" / "Mark unavailable, {option}", "Make available, {menu item}" / "Make available, {option}"). The accessible name must start with the **whole visible label, word for word** (WCAG 2.5.3): never shorten, expand or rephrase it (abbreviations such as "min" stay as shown; "Refund this item" keeps all three words). Corrected in 0.3.1 (QA Checkpoint 4, #1): 0.3.0 quoted the phone refund button and the tablet add-time button with names that cut or expanded the visible label. Pattern for repeated buttons whose label doesn't name its target (phone and tablet): **"{visible label}, {what it acts on}"**. Confirm buttons inside a dialog keep the plain visible label ("Mark unavailable" in T3 and T6): the dialog's title gives the context. (0.3.0 replaces 0.2.0's "Make {menu item} available", which did not start with the visible label.)
- Back action (phone, `common.back`, 0.3.0): a quiet button with the as-link option and the visible text "Back"; its accessible name names the destination and starts with "Back" ("Back to menu", "Back to cart", "Back to swaps", "Back to pickup time", "Back to Order {n}"; phone flow §5.2).
- Loading: the in-progress state is announced once through the [live region](12-live-region.md#12-live-region) (words from UX); the button keeps focus.
- Contrast: label on fill 8.25 (primary), 7.26 (destructive), 7.83 (secondary/quiet on surface, 7.28 on page); secondary edge 7.83 on surface, 6.76 on warning or attention fills. **Hover and pressed darken** (primary 10.89 then 14.13, destructive 10.10 then 13.04; each step visibly darker, 1.3:1 apart): the brand's roast brown darkens the way the old blue did, so the state table needs no change; destructive pressed is now its own step (it equaled hover before 0.8.0). A **link-style button** ("as link") follows the link rules: `--color-text-link`, always underlined (README "Color").
- Target: `--control-height` by at least `--target-min`.

**Content rules:** start with a verb ("Start making", "Pay and place order"); the contract's fixed button labels are used exactly, including "Got it" and "Undo". Short enough for one line at 100% text; at large text it wraps between words ("Label wrapping" above). No period, sentence case. No "OK", "Yes", "Submit".

| Do | Don't |
| --- | --- |
| Keep one primary per screen (phone) or per order card (tablet). | Put two primary buttons side by side. |
| Show the copy deck's in-progress label ("Paying…") or keep the label. | Swap the label for a spinner alone. |
| Use `aria-disabled` and show the blocked reason. | Silently gray out a button with no reason. |
| Put the destructive red only inside the cancel confirmation. | Use red for "Cancel order" on the order page, or for "Mark unavailable". |

---
