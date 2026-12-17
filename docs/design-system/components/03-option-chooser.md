> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 3. Option chooser

**For:** choosing from a known set: options of a menu item (P2); ASAP or Later today (P4); a scheduled pickup time (P4); whole item or one option in the T3 dialog.
**Not for:** actions (use a [button](01-button.md#1-button)); quantities (use the [quantity stepper](04-quantity-stepper.md#4-quantity-stepper)); free text (use the [text input](02-text-input.md#2-text-input)); a list where choosing opens another page (the swap picker P6-S1: use [navigation rows](06-list-row.md#6-list-row)).

**Anatomy:** group label (legend); options (each: indicator, label, optional secondary text such as a price difference or a reason, optional `unavailable` item-state tag); optional group hint; optional inline message (info [banner](09-banner.md#9-banner), for example P2-3); error message.

**Variants**

| Variant | Element | Use when |
| --- | --- | --- |
| Single choice | radio group: `<fieldset>`, `<legend>`, `<input type="radio">` per option | One of a few (up to about 7) options, all shown: size, milk, ASAP or Later today, T3 choices |
| Multiple choice | checkbox group: `<fieldset>`, `<legend>`, `<input type="checkbox">` | Any number of options: extra shot, syrup |
| Dropdown | native `<select>` with `<label>` | A long ordered list where only one is needed: scheduled pickup time (15-minute steps). Native so the phone's own picker is used. Chevron icon `chevron-down`. Each time option is the formatted `{time}` exactly ("12:45 PM", one line; [Times on one line](08.13-times-on-one-line-0-5-0.md#times-on-one-line-050)); the select is full width on the phone, so the longest time always fits. |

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
| Can't be chosen | fill `--color-surface-disabled`; the option's **name in `--color-text`** (12.06 on the fill, README T9; decided 2026-12-14, not disabled-colored, because the name is what the person reads to find the unavailable option); only the **control (indicator) and the price** use `--color-text-disabled` (exempt, 1.4.3: they carry no reason); and **the reason the person must read**: either the `unavailable` [item-state tag](08-order-status.md#8-order-status) (unavailable option, P2-2, P2-8) or secondary text in `--color-text-muted` (4.81 on `--color-surface-disabled`; the thinnest text margin in the system, so the reason never goes smaller or lighter than `--type-body-size` / `--color-text-muted`) ("Costs more than your original item", P2-8; "There are no later pickup times left today.", P4-4). The input is `disabled` **and** the reason is part of its accessible name or description, so it is still announced ("{option}, unavailable", P2-2). |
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
