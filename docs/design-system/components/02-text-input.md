> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 2. Text input

**For:** short free text: the customer's first name (guest ordering, P5); and, as the **secret entry** option (0.7.0), the tablet's barista passcode (T0).
**Not for:** choosing from known values (use the [option chooser](03-option-chooser.md#3-option-chooser)); numbers of items (use the [quantity stepper](04-quantity-stepper.md#4-quantity-stepper)).

**Anatomy:** label (always visible, above); optional hint (below label); field; error message (below field, with `circle-x` icon). Secret entry adds a **show/hide button** beside the field (a secondary [button](01-button.md#1-button); see below).

**Variants:** one. Options: full width (default on phone); **secret entry** (0.7.0, tablet passcode only so far: patterns.md [§20](../patterns/20-passcode-step-tablet.md#20-passcode-step-tablet)).

**Secret entry (0.7.0).** The same input and tokens, used for something that must not be readable over a shoulder. It is a *composition* of this input and a secondary button, not a new component (reuse ladder, rung 3; the two additions below are rung 4 and use no new token).
- **Masked by default, every time the field appears.** The field is `type="password"`; the secondary button beside it reads "Show passcode" and, once digits are shown, "Hide passcode" (words from UX: `passcode.show`, `passcode.hide`). Tapping it switches the **same** element between `password` and `text` (don't replace the element: the keyboard and focus must stay). Focus stays on the button after the tap, and it never moves or clears the field.
- **The button's name is its visible text, and it has no `aria-pressed`.** The text already says the action; both together would be read twice.
- **Layout:** field and button share a wrapping row (gap `--space-target-gap`); the field grows (`flex: 1 1` with a floor of `calc(var(--type-body-size) * 8)`, `min-inline-size: 0`) and the button keeps its natural width (`flex: 0 1 auto`, the [Label wrapping](01-button.md#1-button) rule). When they don't fit side by side, the button drops **under the field at the inline start**; it is never cut off, shrunk below `--target-min`, or hidden.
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
