> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 6. List row

**For:** one line in a list: a menu item, an item in the cart or in an order, a past order, a menu entry on the tablet's Menu screen.
**Not for:** a whole order with actions (use the [order card](07-order-card.md#7-order-card)); choosing options (use the [option chooser](03-option-chooser.md#3-option-chooser)).

**Anatomy**
- Leading content: title (`--type-body-size`, `--font-weight-semibold`), secondary text (`--type-caption-size`, `--color-text-muted`).
- Optional tag after the title: an [item-state tag](08-order-status.md#8-order-status). It wraps inside its box at large text sizes, and drops below the title when the line is full ([Badges, tags and flags wrap](08.12-badges-tags-and-flags-wrap-0-3-1-wcag-1-4-4.md#badges-tags-and-flags-wrap-031-wcag-144)).
- Optional trailing content: price (`--font-numeric`), a chevron (`chevron-right`, navigation row), quiet or secondary [buttons](01-button.md#1-button).
- Divider between rows: `--border-width` `--color-border-subtle` (decorative).

**Variants**

| Variant | Use for | Rules |
| --- | --- | --- |
| Navigation row | Opening a menu item (P1), a swap choice (P6-S1), an order in "Your orders" (P7) or Finished today (T4) | Whole row is one link (`<a>`), min height `--control-height`, trailing chevron, focus ring around the row. No other buttons inside. Non-interactive content (price, a compact [order status](08-order-status.md#8-order-status)) may sit inside it. **Not underlined (decided 2026-12-14):** the whole row is the link (`a.row`), so there is no link text to underline; the chevron and the focus ring around the row tell a person it opens. Exempt from the "links are always underlined" rule (README "Color rules"); a separate link inside the row would still be underlined. |
| Item row | An item in the cart or in an order | Title "{quantity} x {menu item}" (contract §3); options listed under it in menu order; price trailing; optional item-state tag after the title; optional "Swapped from {old item}" line; optional actions area: one or more quiet buttons ("Change", "Remove" in the cart; "Mark unavailable" on order detail T2), `--space-target-gap` apart. **Actions placement (0.6.0):** `below` (default; phone cart P3: the actions area is its own line under the item text) or `trailing` (tablet T2: the actions sit on the item's own row after the price; see "Item row with trailing actions" below). |
| Menu entry row (new in 0.2.0) | One menu item or one option on the tablet's Menu screen (T5) | Title = the menu item or option name as on the menu; option rows are nested in a sub-list under their menu item, indented by `--space-5`; optional `unavailable` item-state tag after the title; **one** trailing secondary button: "Mark unavailable" when available, "Make available" when unavailable, always in the same position. Min height `--control-height` plus `--space-2` above and below. **Shared options (0.3.0):** an option offered on several menu items (for example "Oat milk") is one menu entry (tablet flow §2.11) and appears as a row under every menu item that offers it. Every appearance shows the same state and changes together: same tag, same button label, all in the loading state while that entry's request runs; one toast and one announcement for the result; focus stays on the button that was tapped. |

**Navigation row states:** default; hover (fill `--color-surface-sunken`); focus (ring); active; **unavailable** (new in 0.2.0, P1-4): rendered as a static row, not a link, no chevron; title and price in `--color-text-muted`; the `unavailable` item-state tag after the title. It is not focusable as a link; the tag text is read with the title ("Flat white, Unavailable").

*Navigation row that can't be used* (clarified in 0.3.1 for phone P6-S5, swap picker offline; no new state). When a row's destination exists but can't be used for now (offline), apply the shared "can't be used" rule with the [button](01-button.md#1-button)'s "A blocked link" rule: no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="0"`, and `aria-describedby` pointing at the one visible reason for the list ([patterns.md §15](../patterns/15-blocked-controls.md#15-blocked-controls)). Look: the **unavailable** look above (title and price in `--color-text-muted`, 6.47 on surface; no chevron) **without** the `unavailable` tag, because the item itself is not unavailable. Don't use `--color-text-disabled`: the person is meant to keep reading the list. When the condition clears, the row gets its `href` and chevron back in place.

**Navigation row layout and large text (0.6.0, WCAG 1.4.4, 1.4.10).** The row has two groups: the **leading content** (title, optional tag, secondary text, and any compact [order status](08-order-status.md#8-order-status) under it) and the **trailing group** (price, or visible trailing text such as "View order", then the chevron). Rules:
- The row is a wrapping flex row (gap `--space-3`, items centered). The leading content grows and shrinks (`flex: 1 1` basis `calc(var(--type-body-size) * 8)`) but never gets narrower than that floor (`min-inline-size` the same value, capped at 100%): 128 px at 100% phone text, 256 px at 200%.
- The trailing group never shrinks (`flex: 0 0 auto`) and is pushed to the inline end (`margin-inline-start: auto`). When it doesn't fit beside the leading content at its floor, it **wraps to its own line under the leading content, at the inline end**. Inside the trailing group, the price, the trailing text and the chevron stay together on one line (the chevron never wraps away from "View order").
- The leading content wraps its own lines: the title wraps between words, a tag drops below the title, and the status badge and flag tags in a compact order status wrap inside their box ([Badges, tags and flags wrap](08.12-badges-tags-and-flags-wrap-0-3-1-wcag-1-4-4.md#badges-tags-and-flags-wrap-031-wcag-144)). They always get the leading content's full width, so a badge is never squeezed to one letter per line, and a label never breaks inside a word (0.6.9: it drops under the icon instead).
- Never `white-space: nowrap` on the leading content or on the whole row. Nothing overflows the row: at 320 px wide and at 200% text the row grows taller instead.
- Fit at 100% text: P1 and P7 keep one line from 320 px up (P7 at 320 px: 256 px of content for 128 px leading + `--space-3` + about 113 px for "View order" and the chevron). At 200% the trailing group wraps under the leading content.
- Same rule on the tablet (T4 uses the order card's summary variant, not this row) and for the unavailable and "can't be used" looks (no chevron; the price is the trailing group).

**List inside a card (0.6.0).** When a list of rows sits in a [card](05-card.md#5-card)'s body (phone "Your orders" panel, P7), the rows have **no inline padding** of their own and no fill of their own: their text lines up with the card's title on the card's content edge, and the card's `--space-card-padding` is the only inset. Block padding (`--space-3`), min height `--control-height`, the dividers between rows and the hover fill (`--color-surface-sunken`, over the row's own box) stay. The focus ring sits **outside** the row (offset `--focus-ring-offset`), inside the card's padding, so it never covers the first letters. Lists that stand on the page on their own (P1 menu, P6-S swap picker) keep the row's inline padding `--space-4`.

**Other rows with a trailing part, at large text (0.6.7, WCAG 1.4.10).** The navigation row and the item row with trailing actions have their own rules above and are unchanged. Two rows had no rule and now follow the same pattern (the same wrap rule as [banner actions](09-banner.md#9-banner), "Banner layout and large text", and [option rows](03-option-chooser.md#3-option-chooser), "Option row layout and large text"): the leading text grows and shrinks with a floor (`flex: 1 1`, basis `calc(var(--type-body-size) * 8)`, `min-inline-size: 0`), the trailing part never shrinks (`flex: 0 0 auto`) and wraps **under the text, at the inline end**, when it doesn't fit; the row is a wrapping flex row with gap `--space-3`, never `nowrap`, never wider than its container at 320 px and 200% text, and every button keeps `--target-min`.
- **Item row, actions `below` (phone cart P3, order items):** the price is the trailing part: it wraps under the item text, at the inline end, when the line is full. The actions area is already its own line.
- **Menu entry row (T5):** the single trailing secondary button wraps under the title, at the inline end, when it doesn't fit beside the title; it keeps its label and its position in the row's reading order.
The order card's rows use the card's own layout rules ([order card](07-order-card.md#7-order-card)) and need nothing new.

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

**Accessibility:** lists are `<ul>`/`<li>` (nested `<ul>` for options under a menu item). Navigation row: link text is the title plus its visible content, unless the UX copy deck gives an accessible name ("View order {n}" on P7), in which case the rest of the row is linked with `aria-describedby`. Item row: the item-state tag is real text in reading order after the item name, so "2 x Latte, Unavailable" is read together. Buttons follow [button](01-button.md#1-button) naming rules ("Remove {menu item}"; on a menu entry row "Mark unavailable, {menu item}" / "Mark unavailable, {option}" and "Make available, {menu item}" / "Make available, {option}", 0.3.0).

**Content rules:** quantity format "2 x Latte"; options comma-separated in menu order; prices per A9; up to "10 x" and 20-character first names must fit without cutting off the title or the action (tablet flow §5.11).

| Do | Don't |
| --- | --- |
| Keep the "Swapped from" line for the rest of the order's life. | Chain it ("Swapped from Flat white, swapped from Latte"). |
| Keep the item-state tag next to the item name. | Show an item state only by coloring the row. |
| Keep "Mark unavailable" / "Make available" in the same place on a menu entry row. | Move the button or change its variant when the state flips. |

---
