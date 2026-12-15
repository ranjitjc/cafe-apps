# Components

Version 0.8.0 (LEVEL Brew, brand direction A "Roast"). Every value is a token from [`tokens.css`](./tokens.css); rules for type, color, spacing, focus, motion and icons are in [`README.md`](./README.md). Components are identical on the phone and the tablet; the tablet only gets the larger size tokens through `data-device="tablet"`.

**Type faces in components (0.8.0, README "Typography"):** text is Public Sans (`--font-family-base`) everywhere except **Heading and Title words** (page `<h1>`, card, dialog and empty-state titles, the first name on a tablet card), which use `--font-family-display` (Fraunces, 20 px and up). **The order number ("Order {n}", Display role) and the tablet clock are Public Sans** with `--font-numeric` because Fraunces has no tabular figures; buttons, badges, tags, prices, times and countdowns are Public Sans. **Every link is underlined, including `<a class="btn">` "as link" buttons; the only exemption is a whole-row or whole-card link (`a.row`, `a.ocard--summary`)** (README "Color rules"). **Numerals are always Public Sans with tabular figures, also inside a Fraunces heading** (wrap the number; README "Typography"). Radius is 6 / 12 / 20 px (`--radius-sm` / `-md` / `-lg`); component entries name the token, not the number.

Words: labels for statuses, flags, item states, cancellation reasons and order-ahead buttons are fixed by the order contract (`docs/ux/order-ahead/order-contract.md`, revision 5, sections 2.3, 2.4, 3, 4 and 6) and the glossary. Screen copy comes from the UX copy decks (`docs/ux/order-ahead-phone/flow.md` section 5, `docs/ux/order-ahead-tablet/flow.md` section 4). Where this file quotes copy, it is quoted exactly and the UX docs win if they ever differ. Copy keys (for example `notice.time_left`) are the UX copy-deck keys.

Icons: every icon named here is a [Lucide](https://lucide.dev) icon, drawn as inline SVG (README, "Icons").

Shared rules for every interactive component:
- Target at least `--target-min` in both directions (44 px phone, 56 px tablet); controls are `--control-height` tall (48 px phone, 60 px tablet).
- Visible focus on `:focus-visible`: `--focus-ring-width` outline in `--color-focus`, offset `--focus-ring-offset` (`--color-focus-inverse` on inverse surfaces).
- Color changes use `--duration-fast` and `--easing-standard`; all motion stops under reduced motion (tokens handle it).
- Single tap only. No hover-only, swipe-only, long-press or double-tap actions.
- **"Can't be used" state:** use `aria-disabled="true"` (still focusable, still announced) with the reason shown as visible text next to it and linked with `aria-describedby` (see [Button](#1-button), "Blocked reason", and patterns.md, "Blocked controls"). Activating an `aria-disabled` control does nothing. Use native `disabled` only when the reason is obvious and nothing needs explaining.

Contents:
1. [Button](#1-button) (primary, secondary, quiet, destructive; as link)
2. [Text input](#2-text-input)
3. [Option chooser](#3-option-chooser) (single choice, multiple choice, dropdown)
4. [Quantity stepper](#4-quantity-stepper)
5. [Card](#5-card)
6. [List row](#6-list-row) (navigation row, item row, menu entry row)
7. [Order card](#7-order-card) (summary, full; attention levels and cue tag; tablet open link)
8. [Order status](#8-order-status) (the one shared component)
9. [Banner](#9-banner)
10. [Dialog (confirm)](#10-dialog-confirm)
11. [Toast](#11-toast)
12. [Live region](#12-live-region)
13. [Countdown](#13-countdown)
14. [Loading indicator](#14-loading-indicator)

---

## 1. Button

**For:** starting an action: placing an order, moving an order on, confirming, retrying. With the **as link** option, also for going to another page where the destination is a clear next step ("Back to menu", "View order", "Back to orders", "Finished today", "Menu").
**Not for:** choosing between options (use the [option chooser](#3-option-chooser)); changing a number (use the [quantity stepper](#4-quantity-stepper)); a link inside running text (use a plain inline link in `--color-text-link`); a whole row that opens something (use a [navigation row](#6-list-row)).

**Anatomy:** container; label; optional leading icon; spinner (loading only); blocked reason (outside the button, only in the "can't be used" state).

**Variants**

| Variant | Look | Use for | Limit |
| --- | --- | --- | --- |
| Primary | `--color-action-primary` fill, `--color-text-on-fill` label | The main action of a screen, card or dialog ("Pay and place order", "Start making", "Mark ready", "Mark picked up", "Mark unavailable" in the T3 and T6 confirms) | **One per screen on the phone; one per order card on the tablet; one per dialog** |
| Secondary | `--color-surface` fill, `--border-width-control` edge and label in `--color-action-primary` | Other actions next to a primary ("Back to cart", "Keep order", "Add 5 min", "Got it", "Choose a swap", "Refund this item", "Turn on sounds"), the trigger for a destructive confirm ("Cancel order" on the order page), the changes summary on the tablet, and per-row actions on the Menu screen | Any number, but prefer few |
| Quiet | No fill or edge, label in `--color-action-primary` | Low-emphasis, repeated actions (per-item "Mark unavailable" on order detail T2; "Undo" on an order card; "Change" and "Remove" in the cart; the Later today disclosure). Inside a toast, the quiet button uses `--color-text-inverse` (see [Toast](#11-toast)) | Never the only visible action on a screen |
| Destructive | `--color-action-destructive` fill, `--color-text-on-fill` label | **Only** the confirm button inside a [dialog](#10-dialog-confirm) for an action that can't be reversed and loses something for the person ("Cancel order" in the cancel confirmation). "Mark unavailable" is **not** destructive (it uses primary) | Never on a screen outside a dialog |

**Option: as link.** Render `<a href>` with the secondary or quiet look when activating it only navigates (no data changes). Same size, tokens and focus ring; it behaves as a link (Enter activates, it appears in the links list). Never use this option for anything that changes an order, the menu or the cart. Never a primary look. **Always underlined (decided 2026-12-14):** every `<a class="btn">` has `text-decoration: underline`, thickness `--border-width-control`, offset `--space-1`, because its label is link text and the link color against body text is only 2.51:1 (README "Color rules", WCAG 1.4.1). Whole-row and whole-card links are the only exemption (see [list row](#6-list-row) and [order card](#7-order-card)).

*Step-forward actions stay `<button>`s (decided in 0.3.0).* A screen's primary action that moves the person to the next step of a sequence ("Choose pickup time" on P3, "Continue" on P4) is a primary `<button>`, even though its result is a new page. Reasons: it is the screen's main action (one primary per screen), it can be blocked with a reason (P3-4) or run a check first (P4-3, P4-5), and an `aria-disabled` link is awkward to build and to use. "As link" stays for plain navigation to a fixed place with no check and no blocked state ("Back to menu", "View order", "Back to orders"). On a form step, use `type="submit"` inside the `<form>`.

*A blocked link.* When a control rendered with the as-link option is in the "can't be used" state (for example "Choose a swap" while offline or while "Refund this item" is in progress), remove its `href` and keep `role="link"`, `aria-disabled="true"`, `tabindex="0"` and the blocked reason, so activating it does nothing.

*Exception, kept a `<button>`:* the tablet's changes summary ("{count} orders to check", T1b) navigates, but its destination is dynamic: it goes to the next marked order at the moment of the tap, and that order is opened in place (T2) rather than at a fixed URL. There is no stable `href` to give it, and the same control is pressed repeatedly to step through changes, so it is a `<button type="button">` with the secondary look.

Size: one size, scaled by device tokens: height `--control-height`, min width `--target-min`, padding `0 var(--space-4)`, radius `--radius-md`, label `--type-label-size` / `--font-weight-semibold`, icon `--icon-size` with `--space-2` gap. Option: full width (phone main actions and dialog actions on phone; on tablet order detail T2, a button alone in the actions area: [order card](#7-order-card), "Buttons in the T2 actions area", 0.6.6).

**Label wrapping: between words only (0.6.10, WCAG 1.4.4, 1.4.10, 2.5.8; QA N1: "Try again" broke as "Try aga / in" at 320 px and 200% text, in the phone P3-12b banner and the menu's P1-7).** Every button, every variant, both apps, every text size:
- **The label wraps between words, never inside one.** The button is a box that may grow taller: `min-block-size: var(--control-height)` (not a fixed `height`), vertical padding that keeps the one-line height, `white-space: normal`, label `text-align: center`, and an icon that stays at the start, aligned to the first line. The button's smallest width is its longest word plus padding and icon: `min-inline-size: max(var(--target-min), min-content)`. Nothing may make that smaller (no `min-inline-size: 0` and no `overflow-wrap: anywhere` on a button or on a flex parent in a way that lets it shrink below its longest word; `anywhere` also shrinks `min-content`, which is the cause of the bug).
- **A word longer than the whole button may break, as a last resort.** Cap the button with `max-inline-size: 100%` and give the label `overflow-wrap: break-word`. This only happens when one word is wider than the space the button can ever have (visible labels are short, so in practice only at extreme zoom, or on the phone at 320 px wide with 200% text where the space beside an icon is small; see [Banner](#9-banner), case 4). The 320 px large-text check is for the phone; the tablet's checks start at 390 px (0.6.11).
- **The target never shrinks.** Height at least `--control-height` and width at least `--target-min`, however many lines the label takes; the focus ring (`--focus-ring-offset`) sits outside the button and is not clipped by any parent (no `overflow: hidden` on a row of buttons).
- **A row of buttons wraps instead of squeezing.** Where buttons sit in a row, the row is `flex-wrap: wrap` (gap `--space-target-gap`), and each button is `flex: 0 1 auto` with the `min-inline-size` above. A button drops to the next line before its label breaks inside a word. Where the row is a column (phone dialog, phone main actions), the button takes the full width and its label wraps between words.
- **Where it applies:** [Banner](#9-banner) actions (below), [Dialog](#10-dialog-confirm) actions, the order card's actions area ([order card](#7-order-card), "Actions area layout"; the barista's `BaristaActions` row), the phone's sticky bottom bar and every other button. The look, colors and the one-line height at 100% text do not change.

**States**

| State | Primary | Secondary / Quiet | Destructive |
| --- | --- | --- | --- |
| Default | fill `--color-action-primary` | as above | fill `--color-action-destructive` |
| Hover (pointer only) | `--color-action-primary-hover` | fill `--color-action-primary-subtle` | `--color-action-destructive-hover` |
| Active (pressed) | `--color-action-primary-active` | fill `--color-action-primary-subtle`, edge `--color-action-primary-active` | `--color-action-destructive-active` |
| Focus | focus ring (shared rules) | focus ring | focus ring |
| Can't be used | fill `--color-surface-disabled`, label `--color-text-disabled`, no edge; `aria-disabled="true"` plus the blocked reason | same | same |
| Loading | spinner ([Loading indicator](#14-loading-indicator)) before the label in `--color-text-on-fill` (or `--color-action-primary`), width unchanged, `aria-disabled="true"`, repeat taps ignored. **Label:** if the UX copy deck gives an in-progress label, show it ("Paying…", "Swapping…", "Refunding…", "Canceling…"); otherwise keep the label and give screen readers the copy deck's busy text (tablet: "Updating…") | same | same |

**Blocked reason:** the text explaining why a control can't be used ("Can't mark ready until {first name} chooses a swap or refund.", "Can't be used while the tablet is offline.", "Can't be used until the tablet is back online.", "You can pay once ordering ahead is back on."). Directly under (phone) or beside (tablet) the control, `--type-body-size`, `--color-text-muted` (6.47 on surface, 6.02 on page, 5.59 on attention or warning fills, 5.83 on success fill, 5.51 on info fill, 5.40 on error fill), linked to every control it explains with `aria-describedby`. One reason may serve several controls in the same action area (for example every action on an offline order card). Words from the UX copy deck (`blocked.*`).

**Tokens:** `--color-action-primary*`, `--color-action-destructive*`, `--color-surface`, `--color-surface-disabled`, `--color-text-on-fill`, `--color-text-disabled`, `--color-text-muted`, `--color-focus`, `--control-height`, `--target-min`, `--space-2`, `--space-4`, `--radius-md`, `--border-width-control`, `--type-label-size`, `--type-body-size`, `--font-weight-semibold`, `--icon-size`, `--duration-fast`.

**Accessibility**
- `<button type="button">` (or `type="submit"` in a form). With the as-link option, `<a href>`. Never a `<div>`.
- Accessible name = visible label, unless the UX copy deck gives a fuller accessible name for repeated buttons ("Choose a swap for {item}", "Refund this item, {item}", "Remove {menu item}", "Change {menu item}", "View order {n}", "Got it, Order {n}", "Undo, Order {n}, {s} seconds left", "Add 5 min, Order {n}"; tablet, from flow 2026-12-04c: "Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}", "Mark unavailable, {menu item}" / "Mark unavailable, {option}", "Make available, {menu item}" / "Make available, {option}"). The accessible name must start with the **whole visible label, word for word** (WCAG 2.5.3): never shorten, expand or rephrase it (abbreviations such as "min" stay as shown; "Refund this item" keeps all three words). Corrected in 0.3.1 (QA Checkpoint 4, #1): 0.3.0 quoted the phone refund button and the tablet add-time button with names that cut or expanded the visible label. Pattern for repeated buttons whose label doesn't name its target (phone and tablet): **"{visible label}, {what it acts on}"**. Confirm buttons inside a dialog keep the plain visible label ("Mark unavailable" in T3 and T6): the dialog's title gives the context. (0.3.0 replaces 0.2.0's "Make {menu item} available", which did not start with the visible label.)
- Back action (phone, `common.back`, 0.3.0): a quiet button with the as-link option and the visible text "Back"; its accessible name names the destination and starts with "Back" ("Back to menu", "Back to cart", "Back to swaps", "Back to pickup time", "Back to Order {n}"; phone flow §5.2).
- Loading: the in-progress state is announced once through the [live region](#12-live-region) (words from UX); the button keeps focus.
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

## 2. Text input

**For:** short free text: the customer's first name (guest ordering, P5); and, as the **secret entry** option (0.7.0), the tablet's barista passcode (T0).
**Not for:** choosing from known values (use the [option chooser](#3-option-chooser)); numbers of items (use the [quantity stepper](#4-quantity-stepper)).

**Anatomy:** label (always visible, above); optional hint (below label); field; error message (below field, with `circle-x` icon). Secret entry adds a **show/hide button** beside the field (a secondary [button](#1-button); see below).

**Variants:** one. Options: full width (default on phone); **secret entry** (0.7.0, tablet passcode only so far: patterns.md [§20](./patterns.md#20-passcode-step-tablet)).

**Secret entry (0.7.0).** The same input and tokens, used for something that must not be readable over a shoulder. It is a *composition* of this input and a secondary button, not a new component (reuse ladder, rung 3; the two additions below are rung 4 and use no new token).
- **Masked by default, every time the field appears.** The field is `type="password"`; the secondary button beside it reads "Show passcode" and, once digits are shown, "Hide passcode" (words from UX: `passcode.show`, `passcode.hide`). Tapping it switches the **same** element between `password` and `text` (don't replace the element: the keyboard and focus must stay). Focus stays on the button after the tap, and it never moves or clears the field.
- **The button's name is its visible text, and it has no `aria-pressed`.** The text already says the action; both together would be read twice.
- **Layout:** field and button share a wrapping row (gap `--space-target-gap`); the field grows (`flex: 1 1` with a floor of `calc(var(--type-body-size) * 8)`, `min-inline-size: 0`) and the button keeps its natural width (`flex: 0 1 auto`, the [Label wrapping](#1-button) rule). When they don't fit side by side, the button drops **under the field at the inline start**; it is never cut off, shrunk below `--target-min`, or hidden.
- **Never wider than its container (0.7.0).** An input's intrinsic width (about 20 characters, larger at 200% text) must not set the width of anything around it. In a grid or flex layout the field, the row that holds it, its field group and its `<form>` all take `min-inline-size: 0`, and a form that is a grid item sits in a `minmax(0, 1fr)` track (patterns.md §1, "Grids and narrow widths at large text"; §20 rule 12). Setting it on the input alone is not enough: the intrinsic width still feeds the parent's minimum width. This holds for every text input, not only the secret entry; at 390 px and 200% text the field fills the width between the page margins and never scrolls the page sideways.
- **Digits:** `--font-numeric` so dots and digits keep one width. No `maxlength` (a long paste must be told it is wrong, not silently cut), no paste blocking, no drag blocking, no custom key handling (WCAG 3.3.8).

**States**

| State | Look |
| --- | --- |
| Default | fill `--color-surface`, edge `--border-width-control` `--color-border-control`, text `--color-text`, radius `--radius-md` |
| Hover | no change (avoid hover-only cues) |
| Focus | focus ring outside the edge |
| Filled | as default |
| Error | edge `--color-error-strong`; error message in `--color-error-text` with icon in `--color-error-strong`, `--type-caption-size`. `aria-invalid="true"` |
| Message, entry not at fault (0.7.0) | For a message about the *attempt*, not the value (passcode check lost its connection or the server failed, T0-13, T0-14): the message looks like the error message (same icon, `--color-error-text`, `--type-caption-size`) but the **edge stays default** and there is **no `aria-invalid`**, so nothing says the typed value was wrong. The entry is kept |
| At length limit | as default; the limit message (P5-2 "Use up to 20 characters.") shows as the error message while the person is at the limit |
| Can't be used | fill `--color-surface-disabled`, text `--color-text-disabled` (with blocked reason). For a field this is `aria-disabled="true"` **plus** `readonly` (still focusable, still described by the reason; not native `disabled`), per the shared rule above. While a submit is checking (a momentary wait) the field is just `readonly` and keeps its default look; it takes the grey look only after `--loading-show-delay` (patterns.md §15, "another action in progress") |

**Tokens:** `--color-surface`, `--color-border-control`, `--color-text`, `--color-text-muted` (hint), `--color-error-strong`, `--color-error-text`, `--color-surface-disabled`, `--color-text-disabled`, `--control-height`, `--radius-md`, `--border-width-control`, `--space-2`, `--space-3`, `--type-body-size`, `--type-label-size`, `--type-caption-size`.

**Accessibility**
- `<label for>` tied to `<input>`. Hint and error linked with `aria-describedby`; `aria-invalid="true"` when in error.
- First name: `autocomplete="given-name"`, `autocapitalize="words"`, `maxlength="20"` (contract §3).
- Text at least 16 px (`--type-body-size` on phone) so phones don't zoom in on focus.
- Edge 4.42 against surface (4.11 on page); error edge 6.90; error text 6.90 on surface, 6.41 on `--color-bg-page` (the tablet start screen sits on the page color); hint (`--color-text-muted`) 6.47 on surface, 6.02 on page.
- Never use the placeholder as the label.
- **Message and double reading (0.7.0).** A field message that announces itself (`role="alert"`, tablet passcode) lives in a **fixed slot** under the field that is in the page, empty, from load; the text is set after. The field's `aria-describedby` lists the hint, then the message. Rules that keep it from being read twice: (1) the message is announced by its slot **only**; never add `aria-live`, `aria-errormessage` or a second copy of the text; (2) when the submit came from the Enter key, focus is already in the field and **stays**: don't re-focus it; (3) when the tap was on the button, move focus to the field **after** the slot's text is set (patterns.md §20); (4) if QA finds a screen reader still reads the message twice (alert, then the field's description) or cuts the alert off, the **pre-approved fallback** is for Build to leave the message id out of `aria-describedby` until the field's next blur and then add it back (hint stays). Roles are never added or removed on the live element. Report it to Design Systems (read twice) or UX (cut off) either way.
- **Same text twice.** A live slot doesn't announce text it already holds. When a new result has the same words as the one showing (`passcode.invalid` twice), clear the slot and set the text again in the next frame.

**Content rules:** label is a noun phrase in sentence case using glossary terms ("Your first name"); hint and error text come from the UX copy deck. Error says what to do.

**Keep what was typed, with one exception (0.7.0).** A value that fails validation, or is lost to a connection or server failure, stays in the field. **The only exception is a secret entry the server says is wrong** (tablet passcode, T0-9): it is cleared, because a masked value can't be corrected by eye and clearing is what people expect for a passcode; focus returns to the empty field. Validation errors (T0-7) and failures (T0-13, T0-14) still keep the entry. No other field clears.

| Do | Don't |
| --- | --- |
| Show the error under the field and keep what was typed. | Clear the field on error (except a wrong secret, above). |
| Validate when the person leaves the field or submits. | Show an error while they're still typing the first letter. |
| Keep a secret field masked by default and give it a visible Show/Hide button. | Block paste, cut the entry with `maxlength`, or use `aria-pressed` on the Show button. |

---

## 3. Option chooser

**For:** choosing from a known set: options of a menu item (P2); ASAP or Later today (P4); a scheduled pickup time (P4); whole item or one option in the T3 dialog.
**Not for:** actions (use a [button](#1-button)); quantities (use the [quantity stepper](#4-quantity-stepper)); free text (use the [text input](#2-text-input)); a list where choosing opens another page (the swap picker P6-S1: use [navigation rows](#6-list-row)).

**Anatomy:** group label (legend); options (each: indicator, label, optional secondary text such as a price difference or a reason, optional `unavailable` item-state tag); optional group hint; optional inline message (info [banner](#9-banner), for example P2-3); error message.

**Variants**

| Variant | Element | Use when |
| --- | --- | --- |
| Single choice | radio group: `<fieldset>`, `<legend>`, `<input type="radio">` per option | One of a few (up to about 7) options, all shown: size, milk, ASAP or Later today, T3 choices |
| Multiple choice | checkbox group: `<fieldset>`, `<legend>`, `<input type="checkbox">` | Any number of options: extra shot, syrup |
| Dropdown | native `<select>` with `<label>` | A long ordered list where only one is needed: scheduled pickup time (15-minute steps). Native so the phone's own picker is used. Chevron icon `chevron-down`. Each time option is the formatted `{time}` exactly ("12:45 PM", one line; [Times on one line](#times-on-one-line-050)); the select is full width on the phone, so the longest time always fits. |

Option rows (single and multiple): the whole row is the target, height at least `--control-height`, fill `--color-surface`, edge `--border-width-control` `--color-border-control`, radius `--radius-md`, padding `0 var(--space-4)`, gap between rows `--space-target-gap`. Indicator: circle (radio) or square (checkbox) of `--icon-size` with `--color-border-control` edge.

**Option row layout and large text (0.6.7, WCAG 1.4.4, 1.4.10; QA review 2026-12-08, issue 11).** The row's content is the indicator, then the **text** (the label, plus optional secondary text and `unavailable` tag), then an optional **price** (secondary text such as "+$0.50", `--font-numeric`). Rules:
- The row is a **wrapping** flex row (gap `--space-3`, items aligned to the first line), as tall as its content, never a fixed height: `min-height` `--control-height`, with block padding that keeps the 44 px minimum at one line and grows with wrapped lines. Never `white-space: nowrap` on the label, the price or the row.
- The indicator never shrinks (`flex: 0 0 auto`). The label grows and shrinks (`flex: 1 1` basis `calc(var(--type-body-size) * 6)`, `min-inline-size: 0`) and its words wrap. The price never shrinks (`flex: 0 0 auto`). The row wraps: the price **stays on the label's line when it fits** (pushed to the inline end, `margin-inline-start: auto`); when it doesn't fit beside the label at that basis, it **wraps beneath the label, at the inline end** of the row (not under the label's start, not under the indicator). Build: the `option-text` utility (`flex: 1 1 calc(var(--type-body-size) * 6)`, `min-width: 0`) on the text span, and `flex: none; margin-inline-start: auto` on the price (0.8.0 follow-up 3, 2026-12-14; before it, this sentence put the wrapped price at the label's inline start).
- **Never wider than its group.** The row takes at most the full width of the fieldset (`max-inline-size: 100%`, `min-inline-size: 0`); at 320 px wide and 200% text no row, and so no page, scrolls sideways. **Labels wrap between words first.** Only a single word that is longer than the row may break inside the word, as a last resort (`overflow-wrap: anywhere`), because it would otherwise overflow; a label made of ordinary words never breaks inside a word. **A tag in the row (such as "Unavailable") follows the same rule (0.8.0 follow-up 4, QA issue 8):** it may shrink to the row's width, and its word may break inside itself only as a last resort, so a tag never makes a row, its group or the page wider than its container (at 320 px and 200% text a row's inner width can be 188 px while the tag's longest word plus padding is 224 px). Where the word fits, it stays whole. Build: the tag sits in `<span data-part="option-tag" class="option-tag">` inside the row's text span, next to the label; the `option-tag` utility sets `min-width: 0` and `max-width: 100%` and allows `overflow-wrap: anywhere`. Colors and the blocked-name rules are unchanged.
- **Unchanged:** the whole row stays the 44 px target (the label wraps the input, so the tap area grows with the row); the native `<input>` stays visually hidden but present (`position: absolute` with the visually-hidden technique, not `display: none`), keyboard and screen-reader reachable, and `position: relative` on the row so the hidden input can't extend the page; the indicator, selected, disabled and focus looks are as above. The focus ring is drawn around the whole row, at its full wrapped height.

**Focus scrolls the whole row into view (0.6.8, WCAG 2.4.11 Focus Not Obscured, patterns.md §1; QA review 2026-12-09 checkpoint 6, issue N2).** The native input is a hidden 1×1 px box at the row's vertical middle, and a browser scrolls to the focused input, not to the row. On a tall (wrapped) row that can leave the row's top edge and focus ring under a sticky header. Rule, at **every text size** (not only at large text):
- When a row's native input receives focus (keyboard, screen reader or script), the **whole row**, at least its **top edge and its focus ring**, must end up in view and **clear of every sticky part** (header, banner strip, bottom bar, toast). The ring surrounds the full wrapped row, so it is the row's box, not the 1×1 px input, that must be clear.
- The row's scroll margin is the same reserve as patterns.md §1, "Sticky parts and focus": the scroll container's `scroll-padding-top` and `scroll-padding-bottom` (the measured sticky heights) keep the row off the sticky parts, and the row adds `--focus-ring-width` plus `--focus-ring-offset` of scroll margin on its block start and block end, so the ring is not clipped either. No new token; no measured value is copied into the row.
- A row taller than the visible area (below the header, above the bottom bar) aligns its **top edge** to the clear edge, so the label and the ring's top are visible.
- Unchanged: the 44 px target, the visually-hidden native input rule and the focus look above. How it is achieved is Build's choice (for example, anchor the hidden input to the row's block start with the scroll margin on it, or call `scrollIntoView({ block: "nearest" })` on the row from the input's `focus` event); the outcome is what is tested. Pointer rows, `<select>` and other controls are not affected: they are not hidden inputs.

**Radio dot (0.3.2):** a filled circle, diameter `calc(var(--icon-size) / 2)` (half the indicator: 10 px on the phone, 12 px on the tablet), centered in the indicator circle, fill `--color-selected-border` (5.97 on `--color-selected-bg`, 7.83 on `--color-surface`). It scales with the indicator through `--icon-size`, so the tablet gets the larger dot from `data-device="tablet"` with no extra rule. Not a spacing step: `--space-2` (8 px on both devices) is a gap role and would not grow with the tablet's 24 px indicator. This is what the approved phone previews draw (`docs/ui/order-ahead-phone/preview.css`, `.option__ind::after`).

**States**

| State | Look |
| --- | --- |
| Default | as above |
| Focus | focus ring around the whole row |
| Selected | edge `--color-selected-border`, fill `--color-selected-bg`. Radio: a dot in `--color-selected-border` inside the circle (sized as in "Radio dot" above). Checkbox: the square filled with `--color-selected-border` and the Lucide `check` icon in `--color-text-on-fill` (8.25) inside it. **Shape change of the indicator plus edge**, not color alone. |
| Can't be chosen | fill `--color-surface-disabled`; the option's **name in `--color-text`** (12.06 on the fill, README T9; decided 2026-12-14, not disabled-colored, because the name is what the person reads to find the unavailable option); only the **control (indicator) and the price** use `--color-text-disabled` (exempt, 1.4.3: they carry no reason); and **the reason the person must read**: either the `unavailable` [item-state tag](#8-order-status) (unavailable option, P2-2, P2-8) or secondary text in `--color-text-muted` (4.81 on `--color-surface-disabled`; the thinnest text margin in the system, so the reason never goes smaller or lighter than `--type-body-size` / `--color-text-muted`) ("Costs more than your original item", P2-8; "There are no later pickup times left today.", P4-4). The input is `disabled` **and** the reason is part of its accessible name or description, so it is still announced ("{option}, unavailable", P2-2). |
| Error | group error message (as text input) under the legend; first option gets focus on submit |

**Tokens:** `--color-surface`, `--color-border-control`, `--color-selected-border`, `--color-selected-bg`, `--color-text`, `--color-text-muted`, `--color-surface-disabled`, `--color-text-disabled`, `--color-error-text`, `--control-height`, `--radius-md`, `--border-width-control`, `--space-2`, `--space-4`, `--space-target-gap`, `--icon-size`, `--type-body-size`, `--type-label-size`.

**Accessibility**
- Native inputs, visually styled; the label wraps the row so a tap anywhere selects it. Arrow keys move within a radio group; Space toggles a checkbox.
- `<legend>` names the group; secondary text is part of the label or linked with `aria-describedby`. The accessible name of an unavailable option is "{option}, unavailable" (`item.option_unavailable_name`).
- When a chosen option becomes unavailable and the choice moves (P2-3), the inline message is announced politely; focus does not move.
- Selected edge 5.97 on selected fill; unselected edge 4.42 on surface; focus ring 4.93 on a selected row and 4.80 on a "can't be chosen" row. Option price (`--color-text-muted`) on a selected row 4.94; on a "can't be chosen" row the price is `--color-text-disabled` (exempt, no reason in it) and the name is `--color-text` (12.06). A link inside an option row is underlined like every link (4.93 on selected, 4.80 on blocked).

**Content rules:** option labels use glossary terms and menu wording; prices as "{amount}" per contract assumption A9; no "Select one" placeholders where UX gives a default.

| Do | Don't |
| --- | --- |
| Make the whole row tappable. | Make only the 20 px circle tappable. |
| Show unavailable options, labeled, and not choosable (contract §2.5). | Hide unavailable options. |

---

## 4. Quantity stepper

**For:** setting how many of an item (1 to 10, contract §3) in the item view (P2).
**Not for:** prices or free numbers; the swap-mode quantity, which is fixed and shown as text (P2-8).

**Anatomy:** visible label "Quantity" (`item.quantity_label`); decrease button (`minus` icon); current value; increase button (`plus` icon); blocked reason at a limit.

**Variants:** one. Sizes come from device tokens.

**Layout:** two square buttons of `--target-min` by `--target-min`, edge `--border-width-control` `--color-border-control`, radius `--radius-md`, icons at `--icon-size` in `--color-action-primary`; value between them in `--type-title-size`, `--font-numeric`, min width `--target-min`, centered. Gap between parts `--space-2` (`--space-target-gap` on tablet).

**States**

| State | Look |
| --- | --- |
| Default | as above |
| Hover / active | button fill `--color-action-primary-subtle` |
| Focus | focus ring on the focused button |
| At minimum or maximum | that button `aria-disabled="true"`, icon `--color-text-disabled`, fill `--color-surface-disabled`; blocked reason next to it ("The lowest quantity is 1." / edit mode "The lowest quantity is 1. To take it out, remove it from your cart." / "You can order up to 10 of each item.") |
| Can't be used | both buttons as above (with the screen's blocked reason) |

**Tokens:** `--target-min`, `--color-border-control`, `--color-action-primary`, `--color-action-primary-subtle`, `--color-text`, `--color-text-muted`, `--color-surface-disabled`, `--color-text-disabled`, `--border-width-control`, `--radius-md`, `--space-2`, `--space-target-gap`, `--icon-size`, `--type-title-size`, `--font-numeric`.

**Accessibility**
- Two `<button>`s and an `<output>`, grouped with `role="group"` and `aria-labelledby` the "Quantity" label.
- **Accessible names: "Decrease quantity" and "Increase quantity"** (`item.decrease`, `item.increase`), exactly. The icons are `aria-hidden="true"`.
- After each change the new value is announced politely as "Quantity {quantity}" (`item.quantity_label` plus value).
- At a limit the button stays focusable (`aria-disabled`) and its blocked reason is linked with `aria-describedby`.
- Icon contrast 7.83 on surface; edge 4.42.

**Content rules:** value shows the number only; elsewhere quantity reads "2 x Latte" (contract §3).

| Do | Don't |
| --- | --- |
| Keep both buttons at least `--target-min` square. | Shrink the buttons to fit a narrow row: wrap the row instead. |
| Name the buttons exactly "Decrease quantity" / "Increase quantity". | Rely on "minus" / "plus" icons or invent other names. |

---

## 5. Card

**For:** grouping related content on a surface: the order summary on Check and pay, the payment section, the notifications offer, the phone's "Your orders" panel.
**Not for:** orders themselves (use the [order card](#7-order-card)); messages (use a [banner](#9-banner)); a single line in a list (use a [list row](#6-list-row)).

**Anatomy:** container; optional title (`--type-title-size`, `--font-weight-semibold`); body; optional footer with actions.

**Variants:** default (on `--color-bg-page`, with `--shadow-raised` and `--border-width` `--color-border-subtle`); flat (no shadow, for cards inside cards or sections inside a page; avoid nesting more than one level).

**A list in the card's body** (P7): rows sit flush with the card's content edge, with no inline padding of their own ([list row](#6-list-row), "List inside a card", 0.6.0).

**States:** static. If the whole card is a link, follow [navigation row](#6-list-row) rules (focus ring, one target); never put buttons inside a card that is itself a link.

**Tokens:** `--color-surface`, `--color-border-subtle`, `--shadow-raised`, `--radius-lg`, `--space-card-padding`, `--space-4`, `--type-title-size`, `--font-weight-semibold`, `--border-width`.

**Accessibility:** a title is a real heading at the right level (`<h2>`/`<h3>`). The card's edge and shadow are decorative; the title and spacing carry the grouping.

**Content rules:** title is a short noun phrase; no period.

| Do | Don't |
| --- | --- |
| Use the title as a heading so people can jump between cards. | Put a whole page in one card. |

---

## 6. List row

**For:** one line in a list: a menu item, an item in the cart or in an order, a past order, a menu entry on the tablet's Menu screen.
**Not for:** a whole order with actions (use the [order card](#7-order-card)); choosing options (use the [option chooser](#3-option-chooser)).

**Anatomy**
- Leading content: title (`--type-body-size`, `--font-weight-semibold`), secondary text (`--type-caption-size`, `--color-text-muted`).
- Optional tag after the title: an [item-state tag](#8-order-status). It wraps inside its box at large text sizes, and drops below the title when the line is full ([Badges, tags and flags wrap](#badges-tags-and-flags-wrap-031-wcag-144)).
- Optional trailing content: price (`--font-numeric`), a chevron (`chevron-right`, navigation row), quiet or secondary [buttons](#1-button).
- Divider between rows: `--border-width` `--color-border-subtle` (decorative).

**Variants**

| Variant | Use for | Rules |
| --- | --- | --- |
| Navigation row | Opening a menu item (P1), a swap choice (P6-S1), an order in "Your orders" (P7) or Finished today (T4) | Whole row is one link (`<a>`), min height `--control-height`, trailing chevron, focus ring around the row. No other buttons inside. Non-interactive content (price, a compact [order status](#8-order-status)) may sit inside it. **Not underlined (decided 2026-12-14):** the whole row is the link (`a.row`), so there is no link text to underline; the chevron and the focus ring around the row tell a person it opens. Exempt from the "links are always underlined" rule (README "Color rules"); a separate link inside the row would still be underlined. |
| Item row | An item in the cart or in an order | Title "{quantity} x {menu item}" (contract §3); options listed under it in menu order; price trailing; optional item-state tag after the title; optional "Swapped from {old item}" line; optional actions area: one or more quiet buttons ("Change", "Remove" in the cart; "Mark unavailable" on order detail T2), `--space-target-gap` apart. **Actions placement (0.6.0):** `below` (default; phone cart P3: the actions area is its own line under the item text) or `trailing` (tablet T2: the actions sit on the item's own row after the price; see "Item row with trailing actions" below). |
| Menu entry row (new in 0.2.0) | One menu item or one option on the tablet's Menu screen (T5) | Title = the menu item or option name as on the menu; option rows are nested in a sub-list under their menu item, indented by `--space-5`; optional `unavailable` item-state tag after the title; **one** trailing secondary button: "Mark unavailable" when available, "Make available" when unavailable, always in the same position. Min height `--control-height` plus `--space-2` above and below. **Shared options (0.3.0):** an option offered on several menu items (for example "Oat milk") is one menu entry (tablet flow §2.11) and appears as a row under every menu item that offers it. Every appearance shows the same state and changes together: same tag, same button label, all in the loading state while that entry's request runs; one toast and one announcement for the result; focus stays on the button that was tapped. |

**Navigation row states:** default; hover (fill `--color-surface-sunken`); focus (ring); active; **unavailable** (new in 0.2.0, P1-4): rendered as a static row, not a link, no chevron; title and price in `--color-text-muted`; the `unavailable` item-state tag after the title. It is not focusable as a link; the tag text is read with the title ("Flat white, Unavailable").

*Navigation row that can't be used* (clarified in 0.3.1 for phone P6-S5, swap picker offline; no new state). When a row's destination exists but can't be used for now (offline), apply the shared "can't be used" rule with the [button](#1-button)'s "A blocked link" rule: no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="0"`, and `aria-describedby` pointing at the one visible reason for the list ([patterns.md §15](./patterns.md#15-blocked-controls)). Look: the **unavailable** look above (title and price in `--color-text-muted`, 6.47 on surface; no chevron) **without** the `unavailable` tag, because the item itself is not unavailable. Don't use `--color-text-disabled`: the person is meant to keep reading the list. When the condition clears, the row gets its `href` and chevron back in place.

**Navigation row layout and large text (0.6.0, WCAG 1.4.4, 1.4.10).** The row has two groups: the **leading content** (title, optional tag, secondary text, and any compact [order status](#8-order-status) under it) and the **trailing group** (price, or visible trailing text such as "View order", then the chevron). Rules:
- The row is a wrapping flex row (gap `--space-3`, items centered). The leading content grows and shrinks (`flex: 1 1` basis `calc(var(--type-body-size) * 8)`) but never gets narrower than that floor (`min-inline-size` the same value, capped at 100%): 128 px at 100% phone text, 256 px at 200%.
- The trailing group never shrinks (`flex: 0 0 auto`) and is pushed to the inline end (`margin-inline-start: auto`). When it doesn't fit beside the leading content at its floor, it **wraps to its own line under the leading content, at the inline end**. Inside the trailing group, the price, the trailing text and the chevron stay together on one line (the chevron never wraps away from "View order").
- The leading content wraps its own lines: the title wraps between words, a tag drops below the title, and the status badge and flag tags in a compact order status wrap inside their box ([Badges, tags and flags wrap](#badges-tags-and-flags-wrap-031-wcag-144)). They always get the leading content's full width, so a badge is never squeezed to one letter per line, and a label never breaks inside a word (0.6.9: it drops under the icon instead).
- Never `white-space: nowrap` on the leading content or on the whole row. Nothing overflows the row: at 320 px wide and at 200% text the row grows taller instead.
- Fit at 100% text: P1 and P7 keep one line from 320 px up (P7 at 320 px: 256 px of content for 128 px leading + `--space-3` + about 113 px for "View order" and the chevron). At 200% the trailing group wraps under the leading content.
- Same rule on the tablet (T4 uses the order card's summary variant, not this row) and for the unavailable and "can't be used" looks (no chevron; the price is the trailing group).

**List inside a card (0.6.0).** When a list of rows sits in a [card](#5-card)'s body (phone "Your orders" panel, P7), the rows have **no inline padding** of their own and no fill of their own: their text lines up with the card's title on the card's content edge, and the card's `--space-card-padding` is the only inset. Block padding (`--space-3`), min height `--control-height`, the dividers between rows and the hover fill (`--color-surface-sunken`, over the row's own box) stay. The focus ring sits **outside** the row (offset `--focus-ring-offset`), inside the card's padding, so it never covers the first letters. Lists that stand on the page on their own (P1 menu, P6-S swap picker) keep the row's inline padding `--space-4`.

**Other rows with a trailing part, at large text (0.6.7, WCAG 1.4.10).** The navigation row and the item row with trailing actions have their own rules above and are unchanged. Two rows had no rule and now follow the same pattern (the same wrap rule as [banner actions](#9-banner), "Banner layout and large text", and [option rows](#3-option-chooser), "Option row layout and large text"): the leading text grows and shrinks with a floor (`flex: 1 1`, basis `calc(var(--type-body-size) * 8)`, `min-inline-size: 0`), the trailing part never shrinks (`flex: 0 0 auto`) and wraps **under the text, at the inline end**, when it doesn't fit; the row is a wrapping flex row with gap `--space-3`, never `nowrap`, never wider than its container at 320 px and 200% text, and every button keeps `--target-min`.
- **Item row, actions `below` (phone cart P3, order items):** the price is the trailing part: it wraps under the item text, at the inline end, when the line is full. The actions area is already its own line.
- **Menu entry row (T5):** the single trailing secondary button wraps under the title, at the inline end, when it doesn't fit beside the title; it keeps its label and its position in the row's reading order.
The order card's rows use the card's own layout rules ([order card](#7-order-card)) and need nothing new.

**Item row with trailing actions (0.6.0, tablet T2).** With actions placement `trailing`, the item row is one row of three parts: the item text (title, tag, "Swapped from" line, options; grows), the price (`--font-numeric`), then the actions area (quiet "Mark unavailable"), column gap `--space-target-gap`, items centered. Where the row is too narrow (large text), the actions area wraps under the item text, at the inline end. A row with no action (T2-2) keeps the price in the same place. This is how the approved T2 preview draws it (`docs/ui/order-ahead-tablet/order-detail.html`).

**Item row states (order and cart items, by item-state key)**

| Item state key | Shows |
| --- | --- |
| `normal` | Nothing extra |
| `unavailable` | Item-state tag `unavailable`. In the cart, when an option is the cause, a line under the options in `--type-body-size`, `--color-text` ("{option} isn't available right now.", P3-4) |
| `swapped` | The new item as the title, item-state tag `swapped`, and the "Swapped from {old item}" line |
| `item_refunded` | Item-state tag `item_refunded`; title, options and price in `--color-text-muted` (the label carries the meaning; no strikethrough). This is how "clearly not to be made" reads on the tablet. |

**Item row "changed" state (tablet, new in 0.2.0):** an item changed by a customer choice or the system (C5, C6, S1) and waiting for "Got it" gets a leading edge of `--border-width-accent` in `--color-attention-border` (4.94 on the attention card fill) and the `eye` icon before the title. The edge and icon go when "Got it" is accepted. Never color alone: the item's own tag ("Swapped", "Item refunded") states the change.

"Swapped from {old item}" line: `--type-caption-size`, `--color-text-muted`, directly under the title, shown whenever the item has ever been swapped, whatever its current state (contract §2.4 "Swapped from" rule). It names the item originally ordered and never chains.

**Tokens:** `--color-surface`, `--color-surface-sunken`, `--color-border-subtle`, `--color-text`, `--color-text-muted`, `--color-attention-border`, `--control-height`, `--space-2`, `--space-3`, `--space-4`, `--space-5`, `--space-target-gap`, `--type-body-size`, `--type-caption-size`, `--font-weight-semibold`, `--font-numeric`, `--border-width`, `--border-width-accent`, `--icon-size`.

**Accessibility:** lists are `<ul>`/`<li>` (nested `<ul>` for options under a menu item). Navigation row: link text is the title plus its visible content, unless the UX copy deck gives an accessible name ("View order {n}" on P7), in which case the rest of the row is linked with `aria-describedby`. Item row: the item-state tag is real text in reading order after the item name, so "2 x Latte, Unavailable" is read together. Buttons follow [button](#1-button) naming rules ("Remove {menu item}"; on a menu entry row "Mark unavailable, {menu item}" / "Mark unavailable, {option}" and "Make available, {menu item}" / "Make available, {option}", 0.3.0).

**Content rules:** quantity format "2 x Latte"; options comma-separated in menu order; prices per A9; up to "10 x" and 20-character first names must fit without cutting off the title or the action (tablet flow §5.11).

| Do | Don't |
| --- | --- |
| Keep the "Swapped from" line for the rest of the order's life. | Chain it ("Swapped from Flat white, swapped from Latte"). |
| Keep the item-state tag next to the item name. | Show an item state only by coloring the row. |
| Keep "Mark unavailable" / "Make available" in the same place on a menu entry row. | Move the button or change its variant when the state flips. |

---

## 7. Order card

**For:** one order, on both apps: the customer's order page (P6) and each order on the barista's board (T1a) and detail (T2), plus summaries in Finished today (T4). One component so both apps show the same facts with the same names (contract §3).
**Not for:** the cart (not an order: use [cards](#5-card) and [item rows](#6-list-row)); checkout states (Paying, Checking payment, Payment failed: patterns.md, "Checkout states"); the phone's "Your orders" panel (P7 uses navigation rows: patterns.md, "Lists of orders").

**Anatomy (top to bottom; UI decides emphasis per device, never renames)**
1. **Header:** order number "Order {n}" (`--type-display-size` where it is the main identifier, else `--type-title-size`, `--font-numeric`, `--font-weight-bold`; **in Public Sans, `--font-family-base`, never `--font-family-display`: Fraunces has no tabular figures, so its digits would shift as order numbers change, decision F1, 0.8.0**); first name (in `--font-family-display`, a Title word); on the tablet, the attention cue tag (below) when there is one. On the tablet board, the order number is the **open link** (below). Where the first name goes (0.6.0, as the approved previews draw):
   - **Phone (P6):** a column. "Order {n}" (the page's `<h1>`), then "for {first name}" **on its own line directly under it**, `--type-title-size`, `--font-weight-regular`, `--color-text`, `--line-height-heading`, gap `--space-1`. Never beside the heading; a 20-character name wraps, never truncates.
   - **Tablet board (T1a):** one wrapping row: "Order {n}", then the first name itself at `--type-title-size`, `--font-weight-semibold`, baseline-aligned, gap `--space-3`; the name drops under the number when the line is full; the cue tag follows.
   - **Tablet order detail (T2):** no heading inside the card. The screen's `<h1>` "Order {n}, {first name}" is in the page header ([patterns.md §1](./patterns.md#1-page-layouts), "Tablet page header") and the card's `<article>` is labeled by it. The cue tag, when there is one, goes first in the main column (0.6.6). See "Detail layout (tablet T2)" below.
2. **[Order status](#8-order-status):** the one shared component, which also holds the pickup line and the ready-by line (the time-added line) and, on the phone, the per-item notices.
3. **Start-by line (tablet, scheduled orders only):** "Start by {time}" (contract §3: barista only), `--type-body-size`, `--color-text`, directly after the order status. The time follows [Times on one line](#times-on-one-line-050).
4. **Items:** [item rows](#6-list-row) with item-state tags.
5. **Money** (shown on phone P6 and tablet T2; hidden on the tablet board T1a): payment state label as plain text (Paid / Partly refunded / Refunded / Refund in progress; never a badge, so it can't be mistaken for a status), "Total {amount}", "Total refunded {amount}" when above zero. **While the payment state is Refund in progress** (before S7 confirms it), both apps show "Total refunded {amount}" with the amount as it will be once confirmed, which includes the refund in progress (so it is above zero and always shown); S7 then changes only the payment state label (to Partly refunded or Refunded), not the amount (0.3.1, QA Checkpoint 4 #3; phone P6-P4, tablet OC-32).
6. **Timestamps** (`--type-caption-size`, `--color-text-muted`): "Placed {time}", "Started {time}" (tablet), "Ready {time}", "Picked up {time}", "Canceled {time}". Next to the status, never instead of it. **All of them go in the order status timestamp slot (slot 8)**, in the order they happened, on both apps and in every variant that shows slot 8 (clarified in 0.3.0; the card supplies the values, the component places them). Nothing else in the card shows a timestamp.
7. **Actions:** at most one primary [button](#1-button) (the barista next action, contract §6), plus secondary or quiet buttons ("Add 5 min", "Undo" with a seconds [countdown](#13-countdown), "Got it"; customer "Cancel order" as **secondary**, which opens the confirm dialog); then one blocked reason for the action area when actions can't be used. On the tablet, "Undo" sits on the side opposite the next primary action, at least `--space-target-gap` away.

**Variants**

| Variant | Where | Differences |
| --- | --- | --- |
| Summary | Tablet Finished today (T4) | Header, order status `compact`, timestamp, trailing chevron; the whole card is one link to the read-only T2 (no buttons inside). Look below |
| Full | Phone order page (P6), tablet board (T1a, money hidden) and order detail (T2, in the detail layout below) | Everything above |

Sizes come from device tokens only.

**Summary variant look (0.6.0, as the approved T4 preview draws, `docs/ui/order-ahead-tablet/finished-today.html`).** One `<a href>` holding, top to bottom with gap `--space-3`: the header ("Order {n}" at the **same size as on the board**: `--type-display-size`, `--font-weight-bold`, `--font-numeric`, `--color-text`, not underlined, **in Public Sans (`--font-family-base`), see the Display note in anatomy 1**; then the first name at `--type-title-size`, `--font-weight-semibold`, in one wrapping row, gap `--space-3`); the compact order status (badge, plus the reason label for Canceled); the finishing timestamp (`--type-caption-size`, `--color-text-muted`, `--font-numeric`); and, last, a **`chevron-right`** icon (`--icon-size`, `--color-action-primary`, 7.83 on surface) aligned to the inline end. The chevron marks the card as something that opens, as on a navigation row; it is `aria-hidden`. **The card (`a.ocard--summary`) is not underlined (decided 2026-12-14):** the whole card is the link, so it is exempt from the underline rule like a navigation row (README "Color rules"); the chevron and the focus ring carry the affordance. The "Order {n}" text on it is not a separate link. Card look as Default; hover fill `--color-surface-sunken`; focus ring around the whole card. Cards sit in the board grid (three across at the tablet's usual width, never narrower than `--layout-order-card-min-width`).

**Detail layout (tablet T2, 0.6.0, as the approved T2 preview draws, `docs/ui/order-ahead-tablet/order-detail.html`).** The full card on order detail has **two columns**:

| Column | Holds (in reading order) | Width |
| --- | --- | --- |
| Main (first) | The attention cue tag when the order has one (see "Cue tag on T2" below), order status (all slots), start-by line, item rows with actions placement `trailing` ([list row](#6-list-row), "Item row with trailing actions"): price and quiet "Mark unavailable" on each item's own row | `minmax(0, 2fr)` |
| Side (second) | Money block, then the action-refused banner when there is one, then the actions area (see "Buttons in the T2 actions area" below) | `minmax(var(--layout-order-card-min-width), 1fr)` |

- Column gap `--space-6`; gap between parts inside a column `--space-5`; columns aligned to the top. No heading inside the card (anatomy 1).
- **Cue tag on T2 (0.6.6, as the T3-6 frame draws, `docs/ui/order-ahead-tablet/mark-unavailable-order.html`).** With no card header, the attention cue tag ("Attention cue tag" below) goes **first in the main column**, on its own line above the order status (a `<p>` holding the tag, the same part as on the board), so it is read straight after the page `<h1>` as on the board (Accessibility, reading order). The card takes the matching attention look (edge and fill, States below). Which cues appear: **"Check this order"** shows on T2 for as long as the order waits for "Got it", because T2 has "Got it" and opening T2 doesn't clear it (tablet flow §2.5, "Clears when"). **"Just in" and "Time to start" normally never show on T2:** opening T2 is the first touch that clears them (tablet flow §2.5; T2-1 frame note in `docs/ui/order-ahead-tablet/order-detail.html`). The slot is not special-cased per cue: T2 shows whatever cue the order has at that moment, in this one place, so if a new-level cue ever starts while T2 is open (for example S8 on an order open in T2), it appears here, not anywhere else. No cue, no slot: nothing is reserved and nothing moves when it goes.
- **Buttons in the T2 actions area (0.6.6, as the T2 previews draw).** The actions area follows "Actions area layout (tablet)" below, with one addition: **when the area holds a single button and nothing else** (no blocked reason, no Undo, no second button), that button uses the [button](#1-button) full-width option and fills the side column. This applies to the button whatever its variant: a usable primary alone ("Mark ready", T2-1) and "Got it" alone (secondary, T3-6) are both full width. **When the area holds more than one part** (a blocked primary with its reason, as T2-2 and T1f-4 draw, or "Got it" with a primary, or Undo with a primary), no button stretches: every button keeps its natural width and the row lays out exactly as on the board card. A button switches between the two as the area's contents change (for example "Mark ready" becomes blocked and its reason appears beside it); the switch is a layout change, with no motion.
- **When it doesn't fit, one column:** if the card's content box is narrower than two `--layout-order-card-min-width` plus `--space-6` (very large text, or a narrow window), the side column moves under the main column, in the same reading order. Build may do this with a wrapping flex row (main `flex: 2 1`, side `flex: 1 1`, each with basis `--layout-order-card-min-width`) or a container query; either gives the same result.
- DOM and reading order is main column first, then side column (the order on screen, left to right).
- Only on T2. The board card (T1a) and the phone order page (P6) stay one column.

**Actions area layout (tablet, 0.6.0, as the approved order card previews draw).** One wrapping row (gap `--space-target-gap`, items centered, content aligned to the inline end). In order: "Undo" with its countdown (pushed to the inline start, `margin-inline-end: auto`), then the **blocked reason**, then "Got it" / "Add 5 min", then the primary. The blocked reason **sits beside the buttons, to their inline start, and wraps its own text there**: it takes the remaining width (`flex: 1 1 0`) with a floor of `calc(var(--type-body-size) * 6)` (108 px at 100% tablet text). Only when even that floor doesn't fit beside the buttons (200% text on a narrow card) does the reason take a line of its own, with the buttons under it at the inline end. Never let the reason's full one-line width decide where it goes (that is what pushed it above the button on narrow cards). **Button labels in the row (0.6.10):** the row is already wrapping, so a button drops to the next line before its label breaks inside a word; each button follows [Button, "Label wrapping"](#1-button) (`flex: 0 1 auto`, `min-inline-size: max(var(--target-min), min-content)`), and a label that still doesn't fit wraps between words in a taller button. This is the rule the barista's `BaristaActions` row uses; nothing else about the row changes. This rule is for the order card only: in a [dialog](#10-dialog-confirm) the blocked reason takes its own full line above the actions, aligned to the inline end (as the T3 preview draws).

**States**

| State | Look | Notes |
| --- | --- | --- |
| Default | [card](#5-card) look: `--color-surface`, `--shadow-raised`, `--radius-lg`, `--space-card-padding` | |
| Attention: new (tablet) | left edge `--border-width-attention` in `--color-info-strong` (6.81 on surface); card fill stays `--color-surface`; cue tag "Just in" or "Time to start" | Arrival (C1, arrivals while offline) and start-by (S8). **Clears on the first touch** of that order (opening it or tapping any action), per tablet flow §2.5. |
| Attention: change (tablet) | left edge `--border-width-attention` in `--color-attention-border`, fill `--color-attention-bg`, highlight fades in over `--duration-slow`; cue tag "Check this order"; changed items in the item row "changed" state | C3, C5, C6, S1, last item refunded, and the same while offline. **Stays until "Got it"** is accepted by the server. If an order has both, "change" wins (one cue at a time). |
| Action pending | the tapped button in its loading state; the other order actions `aria-disabled` from the first moment (taps ignored), **with no written reason**: the loading button is the reason. They switch to the "can't be used" look only if the wait passes `--loading-show-delay` (the same moment the spinner appears), so a quick reply doesn't flash the card gray. Same rule for any action area with several actions (phone swap-or-refund notice, dialogs). See patterns.md §15 | Ends with the server's result (contract ground rule 1). Decided in 0.3.0 (tablet question 6). |
| Action refused | inline error [banner](#9-banner) inside the card, above the actions, with the server's message; card shows the current state | First request wins (contract §5.8), late Undo, action failed. **One message per order**, on its card and in T2 while open. **Never cleared by a timer:** it clears when the barista's next action on that order (on the card or in T2, including "Got it" and "Try again") succeeds, when the order changes so the message is no longer true, or on reload; not on opening T2, an action on another order, or a blocked tap. **Focus never moves to it** (`role="alert"` announces it; §9 "Urgent live"): focus stays on the tapped control; if that is gone, it goes to the order's **main action**, the first the order shows of: (1) its usable primary, (2) "Got it", (3) its blocked primary (`aria-disabled`, still focusable), (4) any other action, first in reading order, (5) the "Order {n}" link (T1) or T2 heading (tablet flow §2.15 focus rule 2, 2026-12-07d; 0.6.3). **If the card leaves the board while focus is in it** (no page-level message), focus goes to the next card's "Order {n}" link in the same group, else the previous card's, else the group heading (Later today: its show and hide button), else the T1 heading; headings take focus with `tabindex="-1"` (tablet flow §2.15 **focus rule 5**, 2026-12-07e; patterns.md §18, "When a card leaves the board"; 0.6.3). Summary of tablet flow §2.15, which has the full rule; patterns.md §18 "Inline order messages" (0.6.1). |
| Offline / stale | all order actions including "Got it" `aria-disabled`, with one blocked reason "Can't be used while the tablet is offline." (`blocked.offline`); content kept; any attention state stays | The page-level offline banner explains the rest. Undo is removed. Also while offline and retrying ("Reconnecting…" with no connection yet). |
| Refreshing after reconnect (tablet, new in 0.3.0) | connected again but open orders not yet fetched (T1-6): same look as Offline / stale, but the one blocked reason is "Can't be used until the tablet is back online." (`blocked.refreshing`), which **replaces** the offline reason in place | Goes when the fetch finishes. Same on T2 and the Menu screen (T5). See patterns.md §9 for the banner. |
| Terminal | Picked up or Canceled: no order actions, except "Got it" on a cancellation that has one (tablet) | |

**Attention cue tag (new in 0.2.0).** A tag in the card header (on T2, which has no card header: first in the main column, "Detail layout" above, 0.6.6) that names why the card needs attention. Same anatomy as the flag tag (min height `--tag-min-height`, padding `0 var(--space-3)`, radius `--radius-sm`, edge `--border-width-control`, icon `--icon-size`, label `--type-label-size` `--font-weight-semibold` in `--color-text`). It wraps at large text sizes like every tag ([order status, "Badges, tags and flags wrap"](#badges-tags-and-flags-wrap-031-wcag-144)).

| Cue (copy key) | Text | Level | Icon | Fill / edge and icon | Clears |
| --- | --- | --- | --- | --- | --- |
| `cue.arrival` | Just in | new | `sparkles` | `--color-info-subtle` / `--color-info-strong` | First touch |
| `cue.start_by` | Time to start | new | `alarm-clock` | `--color-info-subtle` / `--color-info-strong` | First touch |
| `cue.change` | Check this order | change | `eye` | `--color-attention-bg` / `--color-attention-border` | "Got it" |

Never color or sound alone: each cue has its own text and icon, and the two levels also differ in card fill and edge color. Contrast: label 13.81 (info fill), 14.02 (attention fill); edge and icon 5.80 on info fill, 4.94 on attention fill.

**Open link (tablet board, new in 0.3.0, accepted from UI proposal PA-1).** On a full order card on the tablet board (T1a), the "Order {n}" heading text is an `<a href>` to that order's detail (T2). It is how the barista opens an order; opening it is a "first touch" that clears "Just in" and "Time to start".

| Part | Rule |
| --- | --- |
| Element | `<a href>` inside the card's heading (`<h3>`), wrapping the visible "Order {n}" text only. The heading keeps its id, so the `<article>` stays labeled by it |
| Accessible name | The visible text, "Order {n}" (WCAG 2.5.3). No extra words: the heading already names the card and the link goes to that order |
| Look | Header type as above (`--type-display-size`, `--font-weight-bold`, `--font-numeric`, **Public Sans via `--font-family-base`**), color `--color-text`, always underlined: thickness `--border-width-control`, offset `--space-1`. The underline marks it as a link without relying on color (WCAG 1.4.1). Hover (pointer only): text `--color-action-primary` (7.83 on surface, 6.76 on the attention fill) |
| Target | Inline-flex, at least `--target-min` tall and wide (the "Order {n}" text at display size is far wider). At least `--space-target-gap` from any other target |
| Focus | Standard ring, `--color-focus`, offset `--focus-ring-offset`, radius `--radius-sm` (6.46 on surface, 5.58 on the attention fill, 6.46 against the "new" edge's surface) |
| Where | Tablet board cards (T1a) only, in Received, Being made, Ready and Later today. **Not** on order detail T2 (the order number is that screen's heading), not in the summary variant (the whole card is already the link), not on the phone (P6 is the order page itself) |

Ruled out (by UI, confirmed here): making the whole full card a link (it holds buttons; [card](#5-card) rule); a navigation row (it would repeat the header inside the card); a separate "Open" button (new copy, "Open" is a word to avoid, and an extra target near the main actions).

**Tokens:** card tokens, plus `--color-attention-border`, `--color-attention-bg`, `--color-info-strong`, `--color-info-subtle`, `--border-width-attention`, `--border-width-control`, `--duration-slow`, `--font-weight-regular`, `--line-height-heading`, `--space-5`, `--space-6`, `--color-surface-sunken`, `--color-action-primary` (summary chevron), `--icon-size`, `--type-display-size`, `--type-title-size`, `--type-body-size`, `--type-label-size`, `--type-caption-size`, `--color-text`, `--color-text-muted`, `--font-numeric`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-sm`, `--tag-min-height`, `--space-3`, `--space-target-gap`, `--layout-order-card-min-width` (tablet); open link: `--target-min`, `--space-1`, `--color-action-primary` (hover), `--color-focus`, `--focus-ring-width`, `--focus-ring-offset`, `--loading-show-delay` (action pending).

**Accessibility**
- The card is an `<article>` (tablet board: inside a list) with `aria-labelledby` its "Order {n}" heading, so screen-reader users can jump order to order.
- Reading order: order number, first name, cue, status (with pickup and ready-by lines, flags and timestamps), start-by, items, money, actions.
- Repeated button labels across cards carry the order number in their accessible name (copy deck: "Got it, Order {n}" etc.).
- Cards are not live regions; changes are announced through the app's [live region](#12-live-region) with UX's words.
- Contrast on the attention-change fill: text 14.02, muted text 5.59, status badge fills 5.89 / 5.97 / 4.95 / 5.59 / 5.96 (received, being made, ready, picked up, canceled), secondary button edge and primary fill 6.76. Attention edges: 5.72 (change) and 6.81 (new) on surface.

**Content rules:** "Order 42", never "#42"; field labels exactly as contract §3; first names up to 20 characters and "10 x" quantities must fit without cutting off the order number, status label or main action.

| Do | Don't |
| --- | --- |
| Use the same order card on both apps. | Build a separate "ticket" component for the tablet. |
| Keep "Cancel order" secondary on the card and red only in the dialog. | Put a red button on the customer's order card. |
| Keep the change attention until "Got it". | Let it time out, or clear it on first touch like "Just in". |

---

## 8. Order status

**The one shared order-status component** (brief: "one shared order-status component in the design system, used by both apps"). **It has the same slots, variants and tokens on the phone and the tablet**; only size tokens differ. Each slot is filled from order data by key; the only text differences are the ones the contract defines by audience (the `customer` reason label, customer descriptions, flag wording, per-item notices, the Pickup overdue reminder).

**For:** showing where an order is, when it will be ready and what's wrong with it, anywhere an order appears.
**Not for:** checkout states (the cart, which the contract's internal state name calls `Basket`; Paying, Checking payment, Payment failed): they are not orders and are never shown as a status (contract §2.1); see patterns.md, "Checkout states". Not for payment state (plain text in the [order card](#7-order-card)). Not for connection state (use the offline [banner](#9-banner)). Not for one-off results of an action ("Thanks, we'll make {new item} instead."): those are page banners (patterns.md).

**Inputs (by key, from the orders package)**

| Input | Values |
| --- | --- |
| `status` | `received`, `being_made`, `ready`, `picked_up`, `cancelled` (required, exactly one) |
| `audience` | `customer` (phone) or `barista` (tablet) |
| `variant` | `full` or `compact` |
| `cancellationReason` | `customer`, `all_items_unavailable`, `not_made_before_closing`, `not_picked_up` (required when `cancelled`) |
| `flags` | zero or more of `swap_or_refund_needed`, `running_late`, `pickup_overdue` |
| `pickup` | `asap` or a scheduled `{time}` |
| `readyBy` | the ready-by `{time}` |
| `timeAdded` | true while the ready-by time has been moved by Add 5 min and the new time is still in the future (contract §2.1, §5.3) |
| `unavailableItems` | per Unavailable item: `{item}` and its window end time (drives `{m}`) |
| `connection` | `online` or `offline` (drives the offline countdown lines) |
| placeholder values | `{time}`, `{amount}`, `{first name}`, `{m}` |

**Key form (0.3.1, QA Checkpoint 4 note):** every input value above is the **contract key exactly as written, in snake case** (`being_made`, `picked_up`, `swap_or_refund_needed`, `all_items_unavailable`). Both apps pass these keys, and any key exposed in markup (for example a `data-status` attribute) uses the same form. Hyphenated forms appear only inside token names (`--color-status-being-made`, `--color-status-picked-up`), which the component maps to from the key; never use the hyphenated form as a status value.

### Slots (in reading order; identical on both apps)

| # | Slot | Shown when | Customer (phone) content | Barista (tablet) content | Variants |
| --- | --- | --- | --- | --- | --- |
| 1 | **Status badge** | Always | Status label | Status label (same) | full, compact |
| 2 | **Reason label** | `cancelled` | Customer reason label | Barista reason label | full, compact |
| 3 | **Description** | `audience = customer` | Customer description (scheduled variant for scheduled `received`; reason description when `cancelled`) | (empty: the contract gives barista no description) | full only |
| 4 | **Pickup line** | Always | "ASAP" or "Pickup at {time}" | same | full only |
| 5 | **Ready-by line** | **Only while `status` is `received` or `being_made`** (0.3.0; contract §3 Phase 4 clarification). Empty for `ready`, `picked_up` and `cancelled`, including tablet Canceled cards waiting for "Got it" and Finished today (T4). Comes back when Undo of Mark ready (B4) returns the order to `being_made`. Within those two statuses, see the rule below | "Ready around {time}" or the time-added line "Now ready around {time}." | same | full only |
| 6 | **Flags** | Any flag applies | Flag tags with customer wording | Flag tags with barista wording | full (with detail), compact (labels only, plus the order-level countdown summary for `swap_or_refund_needed`, customer) |
| 7 | **Notices** | `audience = customer`, full variant, and an Unavailable item or Pickup overdue | One swap-or-refund notice per Unavailable item; the Pickup overdue reminder | (empty: the barista sees the flag line and the item rows) | full only |
| 8 | **Timestamps** | Supplied by the order card | Every timestamp the order has, in time order: "Placed {time}", "Ready {time}", "Picked up {time}", "Canceled {time}" | Same, plus "Started {time}" after "Placed {time}" | full only |

**Ready-by line rule (slot 5), the same on both apps (contract §3, §5.3; QA note):**
- `timeAdded` true: the slot shows the **time-added line** "Now ready around {time}." (`line.time_added`). On ASAP orders it **replaces** "Ready around {time}": there is only ever one ready-by line. On scheduled orders the pickup line "Pickup at {time}" stays above it.
- `timeAdded` false and `pickup = asap`: "Ready around {time}" (`detail.ready_around` / `order.ready_by.asap`). `{time}` is always the **current** ready-by time: after Add 5 min, if the moved time also passes and Running late shows again, the line comes back as "Ready around {time}" with the moved time, alongside the Running late flag (phone P6-19, tablet OC-25; settled by UX in flow revision 2026-12-04b).
- `timeAdded` false and scheduled: the slot is empty (the pickup time is the ready-by time).
- The time-added line is never a flag tag and never has "Running late." in front of it. When Running late applies again, the time-added line goes (contract S2).
- **Status gate (0.3.0):** all of the above applies only while `status` is `received` or `being_made`. For `ready`, `picked_up` and `cancelled` slot 5 is empty and renders nothing (no empty line, no placeholder): "Ready {time}", "Picked up {time}" or "Canceled {time}" in slot 8 says what happened. The pickup line (slot 4) stays in every status. After Undo of Mark ready (B4) the slot comes back with the line the rules above give (time-added line if a moved time is still in the future, else "Ready around {time}" on ASAP). Phone P6-5, P6-6; tablet flow §3.2 preamble, OC-12, OC-13. The component applies the gate from `status` itself, so neither app can show a stale line.

### Slot 1: status badge, by key

Pill (`--radius-pill`), min height `--status-badge-min-height`, padding `0 var(--space-3)`, fill `--color-status-{key}`, icon (`--icon-size-status`) plus label in `--color-text-on-fill`, `--type-label-size`, `--font-weight-bold`, icon-to-label gap `--space-1` (README, "Spacing"; same on both apps). Not interactive. Wraps at word boundaries only, icon aligned to the first line; the label drops under the icon when its longest word doesn't fit beside it (0.6.9) ([Badges, tags and flags wrap](#badges-tags-and-flags-wrap-031-wcag-144)).

| Key | Label (both apps) | Fill token | Icon (Lucide) | Customer description | Scheduled variant | Barista next action (button, on the order card) |
| --- | --- | --- | --- | --- | --- | --- |
| `received` | Received | `--color-status-received` | `inbox` | We've got your order. We'll start making it soon. | We've got your order for {time}. We'll have it ready then. | Start making |
| `being_made` | Being made | `--color-status-being-made` | `coffee` | Your order is being made now. | (same) | Mark ready |
| `ready` | Ready | `--color-status-ready` | `bell-ring` | Your order is ready. Pick it up at the counter. | (same) | Mark picked up |
| `picked_up` | Picked up | `--color-status-picked-up` | `circle-check` | You've picked up this order. Enjoy! | (same) | (none) |
| `cancelled` | Canceled | `--color-status-cancelled` | `circle-x` | Reason description (below) | (same) | (none; "Got it" for a cancellation that has one) |

Five fills **and** five icons **and** the text label: status is never carried by color alone (contract ground rule 7, WCAG 1.4.1). Label on fill: 7.18, 7.28, 6.04, 6.82, 7.26.

**Colors (0.8.0, brand direction A):** Received slate blue, **Being made plum** (was violet), Ready moss green, **Picked up brown** (was gray), Canceled cherry red (owner confirmed plum and brown). Received (7.18) and Being made (7.28) are nearly the same lightness, and both are dark and cool-leaning, so they are **told apart by the icon (`inbox`, `coffee`) and the word, never by color**: keep both at full size on every card, badge and compact row, in both apps. Picked up is the quietest fill (it is the finished state), but it is a solid brown badge with an icon and label, not a pale tag. Fills against the card surfaces: 6.81 / 6.91 / 5.73 / 6.47 / 6.90 on surface, 5.89 to 5.97 on the attention fill (Ready is the lowest, 4.95).

### Slot 2 and 3: cancellation reason, by key

| Key | Customer reason label (phone) | Customer description | Barista reason label (tablet) |
| --- | --- | --- | --- |
| `customer` | Canceled by you | You canceled this order. We've refunded {amount}. | Canceled by customer |
| `all_items_unavailable` | All items unavailable | Sorry, nothing in this order was available. We've refunded {amount}. ({amount} = Total refunded) | All items unavailable |
| `not_made_before_closing` | Not made before closing | Sorry, we couldn't make your order before closing. We've refunded {amount}. | Not made before closing |
| `not_picked_up` | Not picked up | This order wasn't picked up before closing. If you need help, talk to us at the counter. | Not picked up |

Order on screen: status label, reason label, description (contract §2.3). Reason label: `--type-body-size`, `--font-weight-semibold`, `--color-text`. Description: `--type-body-size`, `--color-text`.

### Slot 4 and 5: pickup and ready-by lines

`--type-body-size`, `--color-text`, `--font-numeric` for times; each `{time}` follows [Times on one line](#times-on-one-line-050). The pickup line comes first; the ready-by line directly under it. Both plain text, no icon (so the time-added line can't be mistaken for the Running late flag, which has the `clock` icon).

### Slot 6: flags, by key

Shown alongside the status, never instead of it (contract ground rule 2). **Each flag label appears once per order.** All flags share one look; each has its own icon and label.

Look: inline tag, min height `--tag-min-height`, padding `0 var(--space-3)`, radius `--radius-sm`, fill `--color-flag-bg`, edge `--border-width-control` `--color-flag-border`, icon `--icon-size` in `--color-flag-icon`, label `--type-label-size`, `--font-weight-semibold`, `--color-text`; wraps at large text sizes ([Badges, tags and flags wrap](#badges-tags-and-flags-wrap-031-wcag-144)). Detail text (when present) follows the tag in `--type-body-size`, `--color-text`. Several flags stack with `--space-2` between them in this order: `swap_or_refund_needed`, `running_late`, `pickup_overdue` (phone P6-21: swap or refund first).

| Key | Label | Icon (Lucide) | Customer (full) | Customer (compact, P7) | Barista (full) |
| --- | --- | --- | --- | --- | --- |
| `swap_or_refund_needed` | Swap or refund needed | `triangle-exclamation-point` | Label only, once; the per-item notices follow in slot 7 | Label, then "Choose within {m} min" (`countdown.summary`; {m} = window ending soonest) | Label, then "Waiting for {first name} ({m} min left)." The `({m} min left)` part is a minutes [countdown](#13-countdown) (window ending soonest). Offline and past the window end: the detail reads "Swap or refund needed. Waiting for {first name}" (`offline.times_up.flag`: no minutes, no final period), with "Time's up. Waiting to reconnect." (`offline.times_up`) as **its own next line** of the flag detail, `--type-body-size`, `--color-text` (tablet OC-38) |
| `running_late` | Running late | `clock` | Label, then "We're working on it." (reads "Running late. We're working on it.") | Label only | Label only ("Running late") |
| `pickup_overdue` | Pickup overdue | `hourglass` | **No tag** (contract: no customer label). The reminder is a notice in slot 7 | No tag | Label only ("Pickup overdue") |

The text read and shown must equal the contract string: when detail follows, the label ends with a period ("Running late. We're working on it.", "Swap or refund needed. Waiting for {first name} ({m} min left)."); a label on its own has none. Flag edge and icon: 4.94 on flag fill, 5.72 on surface, 4.94 on attention fill; label 14.02.

### Slot 7: notices (customer audience, full variant)

**Swap-or-refund notice**, one per Unavailable item, in item order, directly after the flags (contract §5.1; phone P6-11 to P6-12, P6-N1a). A [banner](#9-banner), warning tone, inline, not dismissible, containing:

| Part | Copy (exact) | When | Look |
| --- | --- | --- | --- |
| Message | "Sorry, {item} is unavailable. Choose a swap or a refund for it." (`notice.item_unavailable`) | Always | `--type-body-size`, `--color-text` |
| Time left | "Choose within {m} min or we'll refund it." (`notice.time_left`), {m} for **this item's** window | While the window is open | Minutes [countdown](#13-countdown), customer sentence format |
| 1-minute warning | "1 minute left to choose for {item}. After that, we'll refund it." (`countdown.one_minute`) | From {m} = `--countdown-warning-threshold-choice` until the window ends; shown once per window | `--type-body-size`, `--font-weight-bold`, `--color-warning-text` (6.49), leading `timer` icon in `--color-warning-strong` (4.94) |
| Offline note | "You're offline, so this time may be out of date." (`countdown.offline`) | `connection = offline`, window still counting locally | `--type-caption-size`, `--color-text` (12.06 or more on every surface it sits on) |
| Time's up (offline) | "Time's up. We'll show what happened when you're back online." (`countdown.offline_ended`) | Offline and the local count reached the window end. **Replaces** the time-left line and the warning; never claims a refund | `--type-body-size`, `--color-text` |
| Actions | "Choose a swap", "Refund this item" (accessible names "Choose a swap for {item}", "Refund this item, {item}"; each starts with its whole visible label, §1) | Always; `aria-disabled` with the offline blocked reason while offline | Two secondary [buttons](#1-button), `--space-target-gap` apart. Never primary (several notices can show at once) |

**Pickup overdue reminder** (phone P6-9): a [banner](#9-banner), info tone, inline, not dismissible, "Your order is waiting at the counter." (`flag.pickup_overdue.customer`), shown while the condition holds.

### Slot 8: timestamps

Every timestamp the order has so far, in the order they happened: "Placed {time}", "Started {time}" (barista only), "Ready {time}", "Picked up {time}", "Canceled {time}". `--type-caption-size`, `--color-text-muted`, `--font-numeric`, on one line that wraps (gap `--space-3`) between timestamps, never inside a time ([Times on one line](#times-on-one-line-050)). Supplied by the order card; always the last slot, after flags (6) and notices (7). A timestamp that an Undo clears ("Started", "Ready") goes with it. "Ready" alone is the status; "Ready {time}" is always a timestamp. (0.2.0 named only "Ready {time}" here, and the two apps read it differently; 0.3.0 makes slot 8 hold them all.)

### Variants

| Variant | Slots | Used in |
| --- | --- | --- |
| `full` | 1 to 8, always in this order | Phone order page (P6); tablet board card (T1a) and order detail (T2) |
| `compact` | 1, 2, 6 (labels, plus the customer swap summary) | Phone "Your orders" panel (P7); tablet Finished today (T4) |

### States

The component has no interactive states of its own (the notice buttons have the [button](#1-button) states). Content changes only when the server says so (contract ground rule 1), except the local countdown while offline (contract §5.1). When content changes, **the content itself always swaps instantly** (new label, line or notice; no animation of text) and the change is announced by the app (below). The one exception is a **decorative highlight behind** the content, used only by the Ready alert below: it may fade in over `--duration-slow`, and it is instant under reduced motion. Nothing in the content waits for it.

| State | When | Look | Tokens and contrast |
| --- | --- | --- | --- |
| Default | Always | Slots as above | As above |
| **Ready alert (phone, ready confirmed)** (new in 0.2.0) | `audience="customer"`, `full` variant, `status="ready"`, **and** the server has sent ready confirmed (S10, 10 s after Mark ready). Never at B3 itself; never after Undo (B4); never if Picked up arrived inside the window (B5). It stays while the status is Ready and goes with any status change. | A highlight around the whole order-status block: fill `--color-success-subtle`, leading edge `--border-width-accent` in `--color-success-strong`, padding `--space-card-padding`, radius `--radius-md`. No new text: the Ready badge and description already say it. Pickup overdue (slot 7 info notice) may sit inside the highlight. | Text on the fill: `--color-text` 14.63, `--color-text-muted` 5.83. Edge 5.17 on the fill and 5.73 on surface. Ready badge fill on the fill 5.17. Focus ring of any control inside 5.82. Never put `--color-success-text` on a selected or disabled fill (README "Color rules"). |

**Ready alert motion and other channels:**
- Normal motion: the fill and edge fade in once over `--duration-slow` with `--easing-standard`. No pulse, no repeat, no flash (WCAG 2.3.1).
- `prefers-reduced-motion: reduce`: the highlight appears instantly (the duration token is 0 ms).
- With it, the phone vibrates once (Build; no sound) and the app announces Ready in the assertive [live region](#12-live-region) (phone flow §6.4). The alert must be perceivable with vibration off, sound off and color unseen: the badge label "Ready", its `bell-ring` icon and the description carry it, and the edge adds a shape change.
- The highlight is decorative: no role and no focus. It never replaces the badge.
- Why this and not a success banner: see README, "Reuse-ladder decisions".

### Tokens

`--color-status-received`, `--color-status-being-made`, `--color-status-ready`, `--color-status-picked-up`, `--color-status-cancelled`, `--color-text-on-fill`, `--color-flag-bg`, `--color-flag-border`, `--color-flag-icon`, `--color-item-unavailable-bg`, `--color-item-unavailable-text`, `--color-item-swapped-bg`, `--color-item-swapped-text`, `--color-item-refunded-bg`, `--color-item-refunded-text`, `--color-warning-subtle`, `--color-warning-strong`, `--color-warning-text`, `--color-info-subtle`, `--color-info-strong`, `--color-text`, `--color-text-muted`, `--radius-pill`, `--radius-sm`, `--status-badge-min-height`, `--tag-min-height`, `--icon-size-status`, `--icon-size`, `--border-width-control`, `--space-1`, `--space-2`, `--space-3`, `--space-target-gap`, `--type-label-size`, `--type-body-size`, `--type-caption-size`, `--font-weight-bold`, `--font-weight-semibold`, `--font-numeric`, `--countdown-warning-threshold-choice`; Ready alert: `--color-success-subtle`, `--color-success-strong`, `--border-width-accent`, `--space-card-padding`, `--radius-md`, `--duration-slow`, `--easing-standard`.

### Item-state tag, by key

Sub-part used inside the [item row](#6-list-row) after the item name, inside option rows (unavailable options) and on menu entry rows. Same shape as the flag tag but without an edge, one step quieter than flags.

| Key | Label | Icon (Lucide) | Fill / text tokens | Ratio |
| --- | --- | --- | --- | --- |
| `normal` | (no tag) | (none) | | |
| `unavailable` | Unavailable | `ban` | `--color-item-unavailable-bg` / `--color-item-unavailable-text` | 5.76 |
| `swapped` | Swapped | `arrow-left-right` | `--color-item-swapped-bg` / `--color-item-swapped-text` | 5.80 |
| `item_refunded` | Item refunded | `undo-2` | `--color-item-refunded-bg` / `--color-item-refunded-text` | 5.60 |

Plus the "Swapped from {old item}" history line (see [item row](#6-list-row)). Never shorten "Item refunded" to "Refunded".

### Badges, tags and flags wrap (0.3.1, WCAG 1.4.4)

One rule for every pill or tag in the system: the status badge (slot 1), flag tags (slot 6), item-state tags (above, also on item rows, option rows and menu entry rows) and the order card's attention cue tag ([order card](#7-order-card)). Recorded from the phone UI fix pass so the tablet and Build do the same.

- **The label wraps inside its box** when text is enlarged (browser zoom or text size up to 200%) or the space is narrow. Never `white-space: nowrap`, never truncate or clip with an ellipsis, never let the box overflow its container: the box takes at most the full width of its container (`max-width: 100%`) and grows taller.
- **Word boundaries only (0.6.9; QA 2026-12-09, "Recei / ved" at 320 px and 200% text).** A badge, tag or flag label wraps **between words, never inside a word**. The box is a wrapping flex row (icon, then label). The label's minimum width is its longest word (flex basis `min-content`): when that word doesn't fit beside the icon, the **whole label drops under the icon**, and the icon keeps its own line (first line, at the inline start); the label's words then wrap at spaces inside the box. A single word longer than the **whole box** may break (`overflow-wrap: break-word`) as a last resort, rather than overflow. This applies at **every text size** (not only at large text) and on **both apps**. Examples: "Received" at 320 px and 200% text is the icon alone on line one and "Received" on line two; at 390 px it is one line. "Swap or refund needed" stays one line when there is room and wraps at spaces when there isn't. Build: `badge-box`, `tag-box-edged` and `tag-box` use `flex-wrap`, and the label uses the `badge-text` utility. No color, contrast, radius or token change.
- **Size by minimum, not fixed height:** `min-height` (`--status-badge-min-height` or `--tag-min-height`), never `height`. Block padding is half the difference between the minimum height and one line of the label (less the edge width on edged tags, never below 0), so a one-line badge or tag looks exactly as before; wrapped lines keep the same padding above and below. Inline padding stays `--space-3`.
- **The icon stays at the start, aligned to the first line:** the box aligns its content to the top (`align-items: flex-start`), and the icon is centered on the first line of text (offset by half the difference between one line and the icon size), not on the whole box. The icon never moves after the text, and the text never wraps around it: when the label drops ("Word boundaries only", above), the icon stays alone on its first line and the label goes under it.
- The status badge keeps `--radius-pill` when it wraps (its ends stay round, so the status shape is still recognizable); tags keep `--radius-sm`.
- Rows and lines that hold several tags (the flag stack, a title followed by a tag, the header with a cue tag) wrap too: the tag drops to the next line rather than pushing the title or an action off screen.
- Applies on both apps; no new token.

### Times on one line (0.5.0)

Every clock time (`{time}`) on both apps is 12-hour `en-US` (contract §3, revision 5): "7:30 AM", "12:45 PM", "2:30 PM". No leading zero, two-digit minutes, a space, then capital "AM" or "PM". At most **8 characters** ("12:45 PM"). This rule keeps "AM"/"PM" with its time wherever a time appears: slots 4, 5 and 8 here, the order card's start-by line, the Later today summary (patterns.md §16), the T1 clock (patterns.md §1), banners ("Last updated {time}", "Ordering ahead opens at {time}"), refusals (R1, R4) and the phone's P4 time list ([option chooser](#3-option-chooser), dropdown).

- **The time is one unit that never breaks.** The digits and "AM"/"PM" always stay on the same line; a line may break before the time or after it, never inside it.
- **How:** keep the space the formatter gives. `Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })` in current browsers puts a narrow no-break space (U+202F) before "AM"/"PM"; never replace it with an ordinary space, trim it or "normalize" it in rendered text (tests may normalize when comparing). If a string is built by hand, use a no-break space (U+00A0) and do the same on both apps. As a second guard, Build may wrap the formatted `{time}` value (only the value, never the sentence around it) in an inline element with `white-space: nowrap`.
- **The line around it still wraps.** Never put `white-space: nowrap`, a fixed width or an ellipsis on the whole line ("Now ready around 12:45 PM.", "Start by 12:45 PM", "Next start by 12:45 PM", a timestamp row, a banner message): it must wrap between words at 200% text (WCAG 1.4.4) and at 320 px (WCAG 1.4.10). The unit is short enough for this to be safe: about 170 px at 200% of the tablet body size and about 150 px at 200% of the phone body size, well inside the narrowest tablet card (240 px of text) and the 320 px phone column (288 px).
- **Punctuation stays with it.** A period or comma straight after the time ("Now ready around 12:45 PM.") has no break opportunity before it; don't add a space before it (if the time value is wrapped in a `nowrap` element, the punctuation may sit just outside it).
- **Timestamps (slot 8)** are each one item in the wrapping row (gap `--space-3`): the row breaks between timestamps, and inside a timestamp only between its label and the time ("Placed" / "12:45 PM") if the item alone is wider than the line.
- **Tabular figures:** times use `--font-numeric`, so digits don't jump as minutes change. The width still changes by one digit between "9:59 AM" and "10:00 AM"; anything that sits next to a ticking time (the T1 clock) must not move when it does (patterns.md §1).
- **Not a tag rule.** Badges, tags and flags never contain a time; their own rule (above: wrap inside the box, no `nowrap`) is unchanged. This rule's `nowrap` guard applies only to the time value itself.
- **Screen readers** read "12:45 PM" as a time; no `aria-label` rewrite is needed. Never 24-hour, whatever the device setting (contract A8 note).
- Applies on both apps; no new token.

### Accessibility

- Plain text in the DOM; icons `aria-hidden="true"`. Badge and tags are not buttons and get no focus.
- The badge text alone reads as "Received". The ready-by and pickup lines are plain text.
- Countdowns use `role="timer"` and are **not** announced each minute.
- **Announcing changes** (contract ground rule 7): the component is **not** a live region on either app. Each app announces through its [live region](#12-live-region) using the UX wording: order number, status label, and reason or flag label where there is one; descriptions aren't read out (phone flow §6.4, tablet flow §4.3). Phone plain "Urgent" announcements use the assertive region; everything else polite; messages that take focus go to neither (§12, 0.6.4).
- Contrast: see each table above; all text pairs at least 4.5:1; fills, edges and icons at least 3:1 against surface, page and the attention fill.

### Content rules

- Labels, reason labels, descriptions, flag wording and notices are **fixed text, chosen by key**. Never hard-code them per app, rephrase, abbreviate, or use the glossary's "words to avoid".
- "Canceled by you" only with `audience="customer"`; "Canceled by customer" only with `audience="barista"`.
- Never show "0 min": {m} is whole minutes rounded up (contract §5.1).

| Do | Don't |
| --- | --- |
| Pass keys and data from the orders package and let the component pick the text. | Type "Being made" into a screen by hand. |
| Show one ready-by line: the time-added line replaces "Ready around {time}" on ASAP orders. | Show "Ready around 10:25 AM" and "Now ready around 10:30 AM." together. |
| Drop the ready-by line once the order is Ready, Picked up or Canceled. | Show "Ready around 10:30 AM" next to "Ready 10:29 AM" on a Ready card. |
| Show "Swap or refund needed" once, then one notice per item. | Repeat the flag label in each notice. |
| Use the same component, slots and tokens in both apps. | Add tablet-only or phone-only slots. |

---

## 9. Banner

**For:** a message about a screen, an order or the whole app that must stay visible until the situation changes: offline, reconnecting, closed, ordering paused, sound off, a refusal or error after an action, a success that needs reading, an info notice, and the per-item notices inside [order status](#8-order-status).
**Not for:** short confirmations that can disappear (use a [toast](#11-toast)); questions that need an answer before continuing (use a [dialog](#10-dialog-confirm)); a field error (use the [text input](#2-text-input) error); order status (use [order status](#8-order-status)).

**Anatomy:** container with leading edge (`--border-width-accent`); icon; optional title (`--type-label-size`, `--font-weight-bold`); message (`--type-body-size`), one or more lines; optional extra lines (for example the tablet's paused line); optional actions (secondary buttons); optional dismiss button (a quiet [button](#1-button) with the visible text "Close" and an optional leading `x` icon; only where the table marks the banner dismissible and UX gives the "Close" action).

**Variants (tone)**

| Tone | Fill | Edge and icon | Icon (Lucide) | Use for | Dismissible |
| --- | --- | --- | --- | --- | --- |
| Info | `--color-info-subtle` | `--color-info-strong` | `info` | Neutral notices: "Ordering ahead is back on…", the system refund "We didn't hear back…", "This order is saved on this phone…", "Back online.", the Pickup overdue reminder, P2-3 option moved | Only where UX gives a "Close" ("Close message"); "Back online." clears itself after `--banner-auto-clear-duration` |
| Closed (new in 0.2.0) | `--color-info-subtle` | `--color-info-strong` | `door-closed` | Outside ordering hours: "We're closed. Ordering ahead opens at {time}." (P0-1) | No, while it applies |
| Success | `--color-success-subtle` | `--color-success-strong` | `circle-check` | Outcomes worth reading: "Thanks, we'll make {new item} instead.", "We've refunded {amount} for {item}." | **Yes** for P6-14 and P6-16 (phone flow 2026-12-04b gives "Close", `common.close_message`): each stays until the customer closes it, another outcome replaces it, or they leave the order page. Both are **focused** banners on every route (0.6.5, phone flow 2026-12-07e; Accessibility below). Focus after Close: the "Order {n}" heading |
| Warning | `--color-warning-subtle` | `--color-warning-strong` | `triangle-exclamation-point` | Needs attention or a change from the person: per-item swap-or-refund notices; refused before payment (R1 to R4) and "connection dropped, not charged" | No, while it applies |
| Sound off (new in 0.2.0) | `--color-warning-subtle` | `--color-warning-strong` | `volume-x` | Tablet: "Order sounds are off." with the secondary action "Turn on sounds" | No, until sound works |
| Error | `--color-error-subtle` | `--color-error-strong` | `circle-x` | An action failed or was refused because the order moved on: payment failed, too-late cancel, "This order was canceled before your change went through.", "We've already refunded {item}.", barista refusal, late Undo, "Couldn't update…" | No; it goes when the person acts or the situation changes |
| Offline | `--color-neutral-subtle` | `--color-neutral-strong` | `cloud-off` | Offline, reconnecting, first-load offline and server unreachable (contract §5.5). **On `--color-bg-page`** (new in 0.3.0): its fill is the same color as the page, so the other three sides get a decorative `--border-width` edge in `--color-border-subtle`; the accent edge, icon and text still carry it. Not needed on `--color-surface` | No |
| Paused | `--color-warning-subtle` | `--color-warning-strong` | `pause` | Ordering paused (contract S5) | No |

Message text is always `--color-text` (13.55 to 14.63 on every fill); the 1-minute warning line inside a warning notice uses `--color-warning-text` (6.49). Edges and icons: info and closed 5.80, success 5.17, warning, sound off and paused 4.94, error 5.76, offline 5.60. Secondary buttons inside a banner keep `--color-surface` fill (label 7.83); their edge is 6.76 on warning fill, 6.66 on info fill, 7.06 on success fill, 6.53 on error fill and 6.77 on offline (neutral) fill; the focus ring of any control inside a banner is 5.58 on warning fill, 5.49 on info fill, 5.82 on success fill, 5.39 on error fill and 5.58 on offline (neutral) fill. A link inside a banner is underlined and passes on every fill (5.39 to 5.82).

**Placement:** page-level (top of the content, below the app header; sticky with `--z-banner` for offline, paused, closed and sound off) or inline (inside a card, order card, notice slot or dialog). Never cover content or focused elements (WCAG 2.4.11): a sticky banner strip needs matching `scroll-padding-top` on the scroll container, measured at runtime (patterns.md §1, "Sticky parts and focus"). Phone: only one ordering banner at a time (P0 priority: offline / reconnecting / server unreachable, then closed, then paused).

**Banner layout and large text (0.6.7, WCAG 1.4.4, 1.4.10; QA review 2026-12-08, issue 10).** Applies to every banner on the phone and the tablet, and to any banner action (the "Close" dismiss button, a secondary action such as "Turn on sounds"). It changes layout only; the announcement modes below are not touched. Rules:
- **Two kinds of action, in two places (0.6.11, as the code builds it).** The **content** is the icon plus the message column (optional title, message, extra lines). **Secondary actions** ("Try again", "Turn on sounds", notice actions; the `actions` prop) sit **inside the message column**, under the message text, so they line up with the message text and never under the icon. The **dismiss button** ("Close"; the `onDismiss` prop) is **not** in the message column: it is a **direct child of the banner row**, after the content. The banner's row is a **wrapping** flex row (`flex-wrap: wrap`, gap `--space-3`). The icon stays at the start of the content, aligned to the first line.
- **Share a row when they fit; otherwise the actions wrap under.** The content grows and shrinks (`flex: 1 1` with a basis of `calc(var(--type-body-size) * 8)`, `min-inline-size: 0`) and the actions never shrink (`flex: 0 0 auto`). When the actions don't fit beside the content at that basis, they drop to their own line, never pushed to the inline end. **Secondary actions** (in the message column) drop **under the message text, at the inline start of the message column**, aligned with the message text and not under the icon. **"Close"** (a direct child of the banner row) wraps to a new line of the **banner row**, at the banner's inline start (0.6.11: this is where the code puts it; it is not in the message column, so it is not indented to the message text). Several secondary actions stay together in the actions group (gap `--space-target-gap`) and wrap among themselves rather than overflow.
- **Never wider than the screen.** The banner takes at most the full width of its container (`max-inline-size: 100%`, `min-inline-size: 0` as a flex or grid child). Nothing inside it, including a button, extends past it at 320 px wide with text at 200% on the phone, and at 390 px on the tablet (0.6.11; the tablet app starts at 1024 px) (the 0.3.1 wrap rule applies to the message too: no `white-space: nowrap`, a long word may break with `overflow-wrap: anywhere`). Check: no horizontal scroll at 200% text for every banner, at 320 px and 390 px on the phone and at 390 px on the tablet.
- **Actions never break a word (0.6.10, QA N1; the button rule is in [Button, "Label wrapping"](#1-button)).** Which of the three cases applies, and what the code uses:
  1. *The action fits beside the message* (its one-line width plus the message basis fits the row): they share a row, as above.
  2. *Its longest word doesn't fit beside the message:* the actions group wraps under the message at the inline start. This is automatic from the row's `flex-wrap` as long as the group's `flex-basis` is `auto` (its one-line width), so the group is **never** given `flex-shrink: 0` together with `min-inline-size: 0`. Use `flex: 0 1 auto`, `min-inline-size: min-content`, `max-inline-size: 100%`.
  3. *On its own line the whole label still doesn't fit:* the button shrinks (`flex: 0 1 auto`, `max-inline-size: 100%`) and the label wraps **between words** inside it, growing taller, with the full target and focus ring (above). It does **not** take the full width: a full-width button would change the look for a label that already wraps fine. Use `flex-basis: 100%` on the group **only** when a single word (the button's `min-content`) is wider than the space left beside the message at the content basis, so wrapping under is the only fit; then the button keeps its natural width at the inline start, not stretched.
  4. *A single word wider than the whole row* (extreme zoom): `overflow-wrap: break-word` on the label, last resort. This includes a secondary action in the message column when one word plus the button padding is wider than the message column itself (the column is the row's width minus the page margins, the banner padding and the accent edge, the icon and its gap). Example (Build, `docs/build/order-ahead.md` §12.10): "Turn on sounds" at 320 px wide with 200% text; the content box is 156 px, the icon and gap take 72 px, and the longest word with the button padding needs 187 px, so the label may break inside the word. This is the accepted outcome at that width, not a bug; a button may not be given `min-inline-size: 0` to avoid it.
  **Scope of the large-text check (0.6.11).** The 320 px check is a **phone** requirement (the phone app supports 320 px wide). The **tablet** app targets 1024 px wide and up, so its large-text banner and button checks start at **390 px**; a tablet banner is not required to hold at 320 px. The phone requirement is unchanged. At any width where one word plus the icon and button padding cannot fit at all, case 4 applies.
  The code must not use `overflow-wrap: anywhere` or `word-break: break-all` on a button label, and must not give the actions group `min-inline-size: 0`. Several actions wrap among themselves under the same rule. Check: **phone** at 320 px and 390 px, **tablet** at 390 px and up, 200% text: "Try again", "Turn on sounds" and "Close" break only between words (case 4 aside), with no horizontal scroll; P3-12b and the menu's P1-7 are the two cases to test on the phone.
- **The action keeps its full target.** Wrapping never shrinks, clips or hides the button: height and width stay at least `--target-min` (height `--control-height`), the label wraps inside the button only if it is wider than the banner's content box (a "Close" label never does), and the focus ring is not clipped by the banner (no `overflow: hidden` on the banner; the ring sits outside the button, offset `--focus-ring-offset`).
- **Fit at 100% text:** P6-N9, P6-14 and P6-16 keep message and "Close" on one row from 320 px up only if the message leaves the "Close" button's width free; otherwise "Close" wraps under, at the banner's inline start. Either is correct; the design doesn't depend on which.
- The row is the only change: the banner's colors, edge, icon and focus rules are unchanged.

**States:** shown; updated (text changes in place, for example offline to "Reconnecting…", which adds an inline [loading indicator](#14-loading-indicator)); gone. Entering uses `--duration-base`; instant under reduced motion.

**Tokens:** `--color-{info|success|warning|error|neutral}-subtle`, `--color-{…}-strong`, `--color-warning-text`, `--color-text`, `--border-width-accent`, `--radius-md`, `--space-3`, `--space-4`, `--icon-size`, `--type-label-size`, `--type-body-size`, `--type-caption-size`, `--z-banner`, `--duration-base`, `--banner-auto-clear-duration`.

**Accessibility**

*How a banner is announced (0.6.2; one rule for both apps).* Every banner is announced **once**, in exactly **one** of four ways. Which one is decided when the banner is shown, by whether focus moves to it. A banner never combines two of them. The one exception is a banner that is part of a screen's first load and that the flow doesn't announce (phone P6-N9, 0.6.5): it is read in page order (below the table).

| Mode | When | Markup | How it's read |
| --- | --- | --- | --- |
| **Focused** | The flow moves focus to the message (phone flow §6 item 6 and §5.4.2 "focus"; tablet flow §2.15 focus rule 3). Phone (the "Urgent (focus)" keys of phone flow §5.4.2, 2026-12-07d): P3-7 (also reached from P5-15), P3-8 to P3-11a, P4-6, P5-12, P6-C4 to P6-C6, P6-C9, P6-18 (however it's reached: from "Refund this item" or a closing picker or swap mode), P6-26 to P6-28, P6-N4 (P2-12 and P2-13 land on these), P6-14 and P6-16 **on every route** (0.6.5, phone flow 2026-12-07e §6 item 6: P2-9 → P6-14 as swap mode closes, P6-15 → P6-16 as the item's notice and its "Refunding…" button go, including results that arrive after P6-28 (a) or after reconnecting, P6-N3; each route removes the control that had focus), and P6-17 **only** when it closes the swap picker or swap mode (P2-10, P6-S4). P6-29 is the same idea on a heading (`<h1 tabindex="-1">`, not a banner). Tablet: the page-level refusal (the card has left the board): OC-31 always, and OC-34 when focus rule 3 moves focus to it (0.6.4; patterns.md §18); and, **new in 0.7.0**, the two page-level messages on the passcode step: **T0-5** ("You've been signed out.", Warning tone) and **T0-11** (locked out on arrival, Error tone), each the first thing on the step, so focus reads it once and the next Tab reaches the field (patterns.md §20). **Never two focused banners:** when signed out and locked out together (T0-17), only T0-5 is a banner and the lockout is the inline message under the field | The banner container with `tabindex="-1"` and a focus ring. **No `role`**, no `aria-live`, **no accessible name** (no `aria-label` or `aria-labelledby`: the container is a plain `<div>`, ARIA `generic`, which may not be named). Icon `aria-hidden="true"` as always | Focus reads its text: the screen reader speaks the focused element's content (message lines, then any buttons inside it). Nothing is sent to any live region for it (phone flow §5.4 rule 3) |
| **Urgent live** | An error or refusal after the person's own action that does **not** take focus: tablet inline order messages (patterns.md §18), the page-level refusal on OC-34 when focus is **not** moved to it (a late result while the barista is elsewhere; 0.6.4), the dialog error banners (T3-5, T6-5), the menu failure on T5. Phone: none (every phone message about the customer's own action takes focus; the phone's other urgent announcements have no banner of their own and go through the assertive [live region](#12-live-region)) | `role="alert"`; no `tabindex`; never focused | The alert announces itself; focus stays where it was |
| **Polite live** | Info, closed, success, offline, paused, sound off and can't-load banners that don't take focus, **except** a banner that is part of a screen's first load and that the flow says is not announced (phone P6-N9; see "First-load banners that aren't announced" below) | `role="status"`; no `tabindex`; never focused | The status region announces itself |
| **Silent** | The per-item notices inside order status; any banner whose words the app's own [live region](#12-live-region) announces instead (for example the phone's P6-17 when no swap picker or swap mode was open) | No `role`, no `tabindex` | The app live region announces it (once, with UX's priority); the banner itself says nothing |

*First-load banners that aren't announced (0.6.5, phone flow 2026-12-07e §5.4.2 "Not announced" and §6 items 4 and 6).* A banner that is shown only as part of a screen's first load, and that the flow lists as **not announced**, is plain page content and sits outside the four modes: **no `role`**, no `aria-live`, **no `tabindex`**, never focused, and nothing is sent to any live region for it. Screen-reader users reach it in page order. Focus goes wherever the screen's own rule puts it, never to the banner. Phone: **only P6-N9** ("This order is saved on this phone…", `order.saved_here`): after payment focus starts on the "Order {n}" heading and the note is read in page order. Its "Close" is the usual dismiss button; after "Close", focus moves to the "Order {n}" heading. Don't use this for any banner that can appear after the screen has loaded: that one is announced in one of the four modes.

Rules:
- **Role by cause, for the live modes.** `role="alert"` only for an error or refusal caused by the person's own action just now; everything else that announces itself is `role="status"`. A screen that can't load (phone P6-0b, tablet T5-2) is **not** an action result: `role="status"` on both apps, even when the person opened the screen themselves (0.3.0).
- **Live banners are in the page before their content.** Put the `role="alert"` or `role="status"` element in the page empty (or as the screen's fixed slot) and then set its content, so the insertion is announced.
- **Focused banners: insert, then focus.** Render the banner, then move focus to it in the next frame (after any dialog, picker or swap mode has closed and the screen beneath is shown). Its `tabindex="-1"` keeps it out of the tab order; leave it in place after blur. A focused banner's text doesn't change in place; a new outcome replaces the whole banner and takes focus again. **One exception (0.7.0): a [countdown](#13-countdown) line** (T0-11's "Try again in {s} s.") ticks inside the focused banner. It is a `role="timer"` element, so it is not announced on each tick, and nothing else in the banner changes. Never put a countdown inside a `role="alert"` or `role="status"` element: the tick would be announced. In the passcode step's live lockout message (T0-10) the countdown is a sibling of the alert slot, not a child.
- **Banner removed while it has focus (0.7.0).** When a focused banner goes away on its own (T0-11 when its countdown ends), move focus to the control the banner was holding back (the passcode field) in the same step, so focus is never left on a removed element. The polite message that follows (T0-12, `role="status"`) never moves focus itself.
- **Never switch modes on the same element.** Don't add or remove `role` on a banner that is already in the page; a banner that could be either focused or live is rendered in the mode that applies at the moment it appears. Phone P6-17: focused when it closes the swap picker or swap mode (P6-S4, P2-10), otherwise silent with the polite live region announcing it (phone flow §5.4.2, 2026-12-07d). Tablet OC-34 page-level message: focused when focus rule 3 moves focus to it, otherwise urgent live (0.6.4; patterns.md §18). P6-18 is always focused since phone flow 2026-12-07d.
- **Follow-on announcements are polite and wait for focus** (phone flow §5.4 rule 5, 2026-12-07d). Where an announcement follows a focused message (phone `a11y.cancelled` after P6-26, including when reached from P6-C6 or P2-12), send it only **after** focus has moved to the message, and through the **polite** live region, so it queues behind the message. Never send a follow-on to the assertive region: it can cut off the focused message (TalkBack, JAWS). See [live region](#12-live-region).
- **Why no `role="group"` or `role="region"` with a name** (checked in 0.6.2): a name made from the message is read, and then the content is read too, which brings back the double reading this rule removes; `region` also adds a landmark for every message. A focused plain `<div>` is read the same way the system's focusable headings are (`<h1 tabindex="-1">` on P6, P6-29 and T2).
- **Why not `role="alert"` plus focus** (the rule before 0.6.2): `role="alert"` is itself an assertive live region, so the message is read once when it appears and again when focus lands on it; on some screen readers more than twice, or the alert is cut off by the focus announcement. An alert doesn't need focus to be heard (MDN, ARIA `alert` role; WAI-IG list, July 2023).
- **Screen-reader check (Build, then QA).** Each focused banner is read **once and in full** with VoiceOver on iOS Safari, TalkBack on Android Chrome, and NVDA with Chrome and with Firefox on Windows; on the tablet, VoiceOver on iPadOS Safari plus whatever screen reader the counter tablet's browser uses. If one reader says nothing on focus, report it to Design Systems; don't add `role="alert"` back.
- Don't re-announce an unchanged banner on every re-render.
- Dismiss button: **not icon-only.** A `<button>` with the visible text "Close" (`common.close_message`), optional `x` icon before it (`aria-hidden="true"`), and the accessible name "Close message" (it starts with the visible label, WCAG 2.5.3). At least `--target-min` in both directions (height `--control-height`). Focus moves to a sensible place after dismissing (the page heading, or the next banner). Phone P6-14, P6-16 and P6-N9: the "Order {n}" heading (`tabindex="-1"`; phone flow 2026-12-07e §6 item 6).

**Content rules:** say what happened and what to do next, in the contract's or the copy deck's words. Title optional; don't repeat the message in it.

| Do | Don't |
| --- | --- |
| Keep the offline banner up until the connection is back. | Let it time out. |
| Let focus read a banner you move focus to (no `role`, `tabindex="-1"`). | Put `role="alert"` on a banner you also focus, or send its text to a live region. |
| Show the icon and text, not just a colored strip. | Rely on the red or amber fill. |

---

## 10. Dialog (confirm)

**For:** confirming an action before it happens: the customer's "Cancel order" (destructive confirm, contract §5.2); the barista's "Mark unavailable" from an order (T3) and from the Menu screen (T6) (primary confirm; decided, tablet flow §2.7).
**Not for:** messages that don't need a decision (use a [banner](#9-banner) or [toast](#11-toast)); long forms; anything reversible within the barista's 10 s undo (use the [Undo pattern](./patterns.md#7-undo)); full screens such as order detail T2 or the swap picker P6-S1 (those are pages).

**Anatomy:** scrim (`--color-scrim`, decorative); panel (`--color-surface`, `--radius-lg`, `--shadow-overlay`, `--space-card-padding`, max width `--dialog-max-width`); title (`--type-title-size`, `--font-weight-semibold`); body text; optional single-choice [option chooser](#3-option-chooser) (T3); optional inline error [banner](#9-banner); actions: one confirm button (primary, or destructive for cancel) and one dismiss button (secondary); blocked reason when the confirm can't be used yet.

**Variants:** confirm (primary confirm) and destructive confirm. Action layout: **phone** stacked full width, confirm above dismiss, `--space-target-gap` apart; **tablet** side by side at the bottom right, dismiss left, confirm right, `--space-target-gap` apart. **Large text (0.6.10):** the [button label rule](#1-button) applies: labels wrap between words, never inside one. On the phone the full-width buttons simply grow taller. On the tablet the row is `flex-wrap: wrap` (buttons `flex: 0 1 auto`, `min-inline-size` as the button rule) and the confirm drops **under** the dismiss, at the inline end, before a label would break inside a word; reading order is unchanged. The inline error banner's "Try again" follows [Banner](#9-banner) actions.

**States**

| State | Behavior |
| --- | --- |
| Open | Focus moves into the dialog: to the **dismiss** button for destructive confirms, to the first option when there is a choice to make (T3), else to the confirm button. Background is inert. The T3 choice list is the [option chooser](#3-option-chooser): when an option takes focus, its whole row scrolls clear of any sticky part inside the dialog's scroll area (the dialog's own `scroll-padding`), as in "Focus scrolls the whole row into view" (0.6.8). |
| Confirm can't be used yet | Confirm `aria-disabled` with the blocked reason (T3: "Choose what can't be made first."). |
| Confirming | Confirm button in loading state; dismiss `aria-disabled`; dialog stays open until the server answers. |
| Error (server error) | Dialog stays open with the choice kept; inline error banner above the actions with secondary "Try again" (T3-5, T6-5). **The confirm stays where it was and does the same thing** (decided in 0.3.0, tablet question 7): both send the same request, so neither tap is wrong and nothing moves under a finger. Whichever is tapped shows its loading state; the other, and the dismiss, are `aria-disabled` (Action pending rule, [order card](#7-order-card)). The banner goes when either succeeds or the dialog closes. Same rule for "Try again" and "Got it" on a card (OC-24). |
| Refused / overtaken | If the order changes so the action is no longer allowed (B1 while the cancel confirm is open), the dialog closes and the result is shown in an error [banner](#9-banner) on the screen beneath; focus goes to that banner, which is a **focused** banner (no `role`, `tabindex="-1"`; §9, 0.6.2). **Tablet T3 (T3-6, order now Ready or Canceled; 0.6.1):** the dialog closes and the refusal is the order's inline message in T2, above the actions ([order card](#7-order-card) "Action refused"); focus returns to the trigger, the item's "Mark unavailable", or if that's gone follows patterns.md §18 "Inline order messages" (tablet flow §2.15). |
| Closed | Escape key, the dismiss button, or success. Focus returns to the trigger (or the nearest sensible element if the trigger has gone). |

**Tokens:** `--color-scrim`, `--color-surface`, `--radius-lg`, `--shadow-overlay`, `--space-card-padding`, `--space-target-gap`, `--dialog-max-width`, `--type-title-size`, `--type-body-size`, `--font-weight-semibold`, `--z-dialog`, `--duration-base`, plus [button](#1-button) tokens.

**Accessibility:** native `<dialog>` opened with `showModal()` (or `role="dialog"` with `aria-modal="true"`), `aria-labelledby` the title, `aria-describedby` the body. Focus is trapped inside while open; Escape closes as dismiss. Tapping the scrim does **not** close any confirm (prevents mis-taps). Lists of affected orders (T3, T6) must fit 20-character first names; they wrap, never truncate.

**Content rules:** title asks the question or names the action, body states the consequence, buttons name the actions ("Cancel order" / "Keep order"; "Mark unavailable" / "Keep item" or "Keep available"). Never "Yes" / "No" / "OK" / "Cancel" as a back-out.

| Do | Don't |
| --- | --- |
| Make the safe button easy to reach. | Close a dialog on a scrim tap. |
| Close the dialog and explain if the order moved on meanwhile. | Leave a stale confirm open after Start making. |

---

## 11. Toast

**For:** a short, non-blocking confirmation of something the person just did, optionally with one action: on the tablet, the message strip's confirmations ("{menu item} is unavailable. Customers can't order it." with "Make available" after T3 only; "{option} is available again."; "Order {n} moved to Finished today.").

**When a toast gets an action (0.3.0):** only when the action is **not** already on screen. After T3 (Mark unavailable from an order, T1f-4) the barista is on T2, so the toast offers "Make available". After T6 (from the Menu screen, T6-4) the same row's "Make available" is right there and gets focus, so the toast is message only: a second target for the same action would add nothing.
**Not for:** errors, refusals or anything the person must read or act on (use a [banner](#9-banner)); Undo on the tablet (Undo lives on the order card, tablet flow §2.12); the only place a status appears; offline.

**Anatomy:** container (`--color-surface-inverse`, `--radius-lg`, `--shadow-overlay`, max width `--toast-max-width`, padding `--space-3` `--space-4`); message (`--color-text-inverse`, `--type-body-size`); optional action button (quiet style in `--color-text-inverse`, underlined, `--target-min` tall).

**Variants:** message only; message with action.

**Placement:** bottom center on phone, above any sticky bottom bar and safe area; bottom right on tablet. One toast at a time; a new one replaces the old. `--z-toast`. While a toast shows, its height is added to the scroll container's `scroll-padding-bottom`, so a focused element is never hidden under it (WCAG 2.4.11; patterns.md §1, "Sticky parts and focus").

**States and timing**

| State | Behavior |
| --- | --- |
| Entering / leaving | `--duration-base`; instant under reduced motion |
| Shown | At least `--toast-duration`; the timer pauses while it has focus or hover. An action in a toast must also be available somewhere permanent (the "Make available" shortcut is also on the Menu screen), so its disappearing never blocks the task (WCAG 2.2.1) |
| Action focus | focus ring in `--color-focus-inverse` (9.34 on inverse) |

**Tokens:** `--color-surface-inverse`, `--color-text-inverse`, `--color-focus-inverse`, `--radius-lg`, `--shadow-overlay`, `--toast-max-width`, `--space-3`, `--space-4`, `--target-min`, `--type-body-size`, `--z-toast`, `--duration-base`, `--toast-duration`.

**Accessibility:** rendered into a persistent `role="status"` container (polite). Never steals focus. The action is reachable by keyboard; if the toast disappears while the action has focus, focus returns to the element that triggered it. Text on inverse 15.08.

**Content rules:** one short sentence; words from the UX copy deck.

| Do | Don't |
| --- | --- |
| Use a toast for confirmations the person can safely miss. | Put "Payment failed" or a barista refusal in a toast. |
| Keep any toast action available elsewhere too. | Make a toast the only way to do something. |

---

## 12. Live region

**For:** telling screen-reader users about changes they didn't trigger or can't see: an order's status changing, a new order or cancellation on the tablet, the quantity after a stepper tap, a button entering its loading state.
**Not for:** visible messages that already have their own live role (`role="alert"` or `role="status"` banners), or that take focus: focus reads them, so they are **never** sent to either live region, whatever their priority in the flow ([banner](#9-banner), "How a banner is announced", Focused mode; phone flow §5.4 rule 3); or that the flow doesn't announce at all (phone P6-N9, read in page order; 0.6.5). Don't announce twice.

**Anatomy:** visually hidden containers present from page load: one polite (`aria-live="polite"`, `aria-atomic="true"`) per app; on the phone, also one assertive (`aria-live="assertive"`) for the urgent announcements UX lists.

**Variants (0.6.5: agrees with §9 and phone flow 2026-12-07e §5.4, §5.4.2 and §6 item 4)**

| Region | What goes in it | What never goes in it |
| --- | --- | --- |
| **Assertive** (phone only) | Only the flow's plain **"Urgent"** announcements, which have no focused message of their own: Ready on ready confirmed (`a11y.status`), Swap or refund needed per item (`a11y.unavailable`), the 1-minute warning (`countdown.one_minute`), Canceled with its reason (`a11y.cancelled` for P6-22 to P6-25) | Any **"Urgent (focus)"** message: the too-late message (P6-C4, P6-C5), the system-cancellation conflict (P6-26, P6-C6, P2-12), canceled while offline (P6-N4), Payment failed (P5-12), connection dropped (P3-7, also from P5-15), refused before payment (P3-8 to P3-11a, P4-6), "We've already refunded {item}." (P6-18), a change that didn't go through (P6-27 to P6-29), the swap and item-refund confirmations (P6-14 `swap.success`, P6-16 `refund.item_success`, on every route; 0.6.5, flow 2026-12-07e), and P6-17 when it closes a picker or swap mode. These are **read by focus** and sent to no live region. Also never a follow-on announcement (below) |
| **Polite** (both apps) | Everything else the flow lists as polite, including P6-17 (`refund.window_ended`) when no swap picker or swap mode was open, and the follow-on `a11y.cancelled` after P6-26 / P6-C6 / P2-12. Tablet: every announcement (tablet flow §4.3) | Focused messages (since 0.6.5 including P6-14 and P6-16); text already in a `role="alert"` or `role="status"` banner; anything the flow marks **not announced** (phone P6-N9 `order.saved_here`, part of the order page's first load; §9 "First-load banners that aren't announced") |

**Follow-on announcements** (phone flow §5.4 rule 5, 2026-12-07d): an announcement that follows a focused message (only `a11y.cancelled` after the system-cancellation message) is **polite**, and is set only **after** focus has moved to the message (the frame after the focus call, or later), so it queues behind the message instead of cutting it off. Never assertive.

**States:** empty; message set (cleared and re-set to repeat the same text); queued messages are combined or the latest wins to avoid floods (tablet: batch several changes into one message).

**Tokens:** none visible (standard visually-hidden technique, not `display: none`).

**Accessibility:** announcements start with what matters ("Order 42, Being made."); they follow the visible change; they never announce something not on screen; countdowns are never announced on each tick. Each change is announced once; reconnecting doesn't re-announce an unchanged state.

**Content rules:** wording from UX (phone flow §6.4, tablet flow §4.3); status words from the contract by key.

| Do | Don't |
| --- | --- |
| Batch tablet announcements when several orders change at once. | Make every order card a live region. |

---

## 13. Countdown

**For:** showing time left on a window that ends on its own: the barista's 10-second **Undo** window and the 5-minute swap-or-refund **choice window** (contract OQ 1 and OQ 5).
**Not for:** clock times ("Ready around 10:25 AM" is plain text; [Times on one line](#times-on-one-line-050)); loading progress (use the [loading indicator](#14-loading-indicator)).

**Anatomy:** time-left text (always present, `--font-numeric`); optional bar (track `--color-countdown-track`, fill `--color-countdown-fill`, height `--countdown-bar-height`, radius `--radius-pill`), decorative and `aria-hidden="true"`. The bar is used only with the Undo countdown; minute countdowns are text only.

**Variants (text formats; copy from the UX copy decks)**

| Variant | Text (exact) | Updates | Used in |
| --- | --- | --- | --- |
| Minutes, barista | "({m} min left)" inside the flag line | once a minute | Tablet `swap_or_refund_needed` flag (window ending soonest) |
| Minutes, customer per item | "Choose within {m} min or we'll refund it." | once a minute | Phone swap-or-refund notice (that item's window); swap picker P6-S1 |
| Minutes, customer summary | "Choose within {m} min" | once a minute | Phone "Your orders" (P7-3), window ending soonest |
| Seconds | "{s} s left" | once a second | Undo on the tablet order card, beside the Undo button |
| Seconds, wait (0.7.0) | "Try again in {s} s." (`passcode.locked_count`) | once a second, from the time the server reports, not the tablet's clock | Tablet passcode lockout (T0-10, T0-11, T0-17), under the lockout message. Text only, no bar. Not a time limit on the person: it is a security delay (WCAG 2.2.1 doesn't apply) |

{m} is whole minutes, **rounded up, never 0** (contract §5.1). While offline, the countdown keeps counting locally to the end time the server sent.

**States**

| State | Look |
| --- | --- |
| Running | text; Undo bar fill `--color-countdown-fill` |
| Final stretch | Undo bar fill `--color-countdown-fill-low` from `--countdown-low-threshold-undo` seconds. Customer per-item: the 1-minute warning line appears at `--countdown-warning-threshold-choice` ([order status](#8-order-status) slot 7) |
| Ended, online | the countdown is removed and replaced by the server's result (Undo gone; the item shows "Item refunded"). The wait countdown (0.7.0) is removed with its lockout message at 0 and replaced by an info banner "You can try again now." (patterns.md §20) |
| Ended, offline | minutes stop. Phone: "Time's up. We'll show what happened when you're back online." replaces the time-left line and the 1-minute warning. Tablet: the flag detail drops its minutes ("Swap or refund needed. Waiting for {first name}") and "Time's up. Waiting to reconnect." follows as the next line (OC-38). Kept until reconnect, then the server's result |

Reduced motion: the bar jumps once per update instead of sliding, and nothing pulses (no opacity or size change). Any spinner shown with it follows the [loading indicator](#14-loading-indicator) rule: a static ring.

**Tokens:** `--color-countdown-track`, `--color-countdown-fill`, `--color-countdown-fill-low`, `--countdown-bar-height`, `--radius-pill`, `--font-numeric`, `--type-caption-size` or the parent's size, `--countdown-low-threshold-undo`, `--countdown-warning-threshold-choice`.

**Accessibility**
- Text uses `role="timer"` (not announced on every tick). Don't put a ticking countdown in a live region.
- Announce only meaningful thresholds through the [live region](#12-live-region): the customer's 1-minute warning (once per window, urgent); Undo is announced once when it opens ("Order {n}, {status}. Undo for 10 seconds.").
- Time limits (WCAG 2.2.1): the Undo window is a convenience for the barista's own action. The customer's choice window relies on the real-time exception (contract §5.1): no "More time" action; mitigations are the 1-minute warning, the push, and the time shown as text.
- Fill on track 5.89 and 4.31 (decorative).

| Do | Don't |
| --- | --- |
| Always show the time as text. | Show only a shrinking bar. |
| Use tabular figures so digits don't jump. | Announce every second or minute. |

---

## 14. Loading indicator

**For:** showing that something is in progress: inside a loading button (Paying, barista actions), and in the loading pattern (Checking payment, first load, reconnecting).
**Not for:** time-limited windows (use the [countdown](#13-countdown)); empty content (use the empty-state pattern).

**Anatomy:** spinner (ring of `--spinner-size`, `--border-width-control` thick, in `currentColor` with a lighter quarter; CSS, not an icon); text label (visible in the loading pattern; the button's own label inside a button).

**Variants:** inline (inside a button, a banner or next to text); block (centered with visible text, loading pattern).

**States:** spinning (`--spinner-duration` per turn, linear). **Reduced motion (the one rule, also in `tokens.css` and README "Motion"):** no rotation and no other animation: a **static ring** (same anatomy, still the lighter quarter) and the text. Nothing pulses, fades, blinks or changes opacity. The tokens set `--spinner-duration` to 0 ms, which Build treats as "don't animate" (not as "animate infinitely fast"). Clarified in 0.3.1 (QA Checkpoint 4 #12): an older `tokens.css` comment that described an opacity pulse is withdrawn.

**Tokens:** `--spinner-size`, `--spinner-duration`, `--border-width-control`, `--color-action-primary` or `--color-text-on-fill` (in a primary button), `--color-text-muted` (block text), `--type-body-size`.

**Accessibility:** the spinner is `aria-hidden="true"`; the text carries meaning. The start of a long wait is announced once (patterns.md, "Loading state"). Spinner color on surface 7.83.

**Content rules:** say what is happening in the UX words ("Checking your payment…", "Reconnecting…", "Loading the menu…", "Loading orders…").

| Do | Don't |
| --- | --- |
| Pair every spinner with words. | Show a spinner alone for more than a moment. |
| Keep it short: every wait ends in a result or an error (patterns.md). | Spin forever. |
