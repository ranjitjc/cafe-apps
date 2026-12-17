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
- **"Can't be used" state:** use `aria-disabled="true"` (still focusable, still announced) with the reason shown as visible text next to it and linked with `aria-describedby` (see [Button](components/01-button.md#1-button), "Blocked reason", and patterns.md, "Blocked controls"). Activating an `aria-disabled` control does nothing. Use native `disabled` only when the reason is obvious and nothing needs explaining.

## Contents

This document is split into one file per section, so a run can read only the part it needs. Find the section here, or search the folder for a state, row or copy key ID, then open just that file. When you add, rename or remove a section, update this list.

- [1. Button](components/01-button.md) (primary, secondary, quiet, destructive; as link) (13 KB)
- [2. Text input](components/02-text-input.md) (8 KB)
- [3. Option chooser](components/03-option-chooser.md) (single choice, multiple choice, dropdown) (11 KB)
- [4. Quantity stepper](components/04-quantity-stepper.md) (3 KB)
- [5. Card](components/05-card.md) (2 KB)
- [6. List row](components/06-list-row.md) (navigation row, item row, menu entry row) (12 KB)
- [7. Order card](components/07-order-card.md) (summary, full; attention levels and cue tag; tablet open link) (21 KB)
- [8. Order status](components/08-order-status.md) (the one shared component) (3 KB)
  - [Slots (in reading order; identical on both apps)](components/08.01-slots-in-reading-order-identical-on-both-apps.md) (4 KB)
  - [Slot 1: status badge, by key](components/08.02-slot-1-status-badge-by-key.md) (2 KB)
  - [Slot 2 and 3: cancellation reason, by key](components/08.03-slot-2-and-3-cancellation-reason-by-key.md) (1 KB)
  - [Slot 4 and 5: pickup and ready-by lines](components/08.04-slot-4-and-5-pickup-and-ready-by-lines.md) (1 KB)
  - [Slot 6: flags, by key](components/08.05-slot-6-flags-by-key.md) (2 KB)
  - [Slot 7: notices (customer audience, full variant)](components/08.06-slot-7-notices-customer-audience-full-variant.md) (2 KB)
  - [Slot 8: timestamps](components/08.07-slot-8-timestamps.md) (1 KB)
  - [Variants](components/08.08-variants.md) (1 KB)
  - [States](components/08.09-states.md) (3 KB)
  - [Tokens](components/08.10-tokens.md) (1 KB)
  - [Item-state tag, by key](components/08.11-item-state-tag-by-key.md) (1 KB)
  - [Badges, tags and flags wrap (0.3.1, WCAG 1.4.4)](components/08.12-badges-tags-and-flags-wrap-0-3-1-wcag-1-4-4.md) (3 KB)
  - [Times on one line (0.5.0)](components/08.13-times-on-one-line-0-5-0.md) (3 KB)
  - [Accessibility](components/08.14-accessibility.md) (1 KB)
  - [Content rules](components/08.15-content-rules.md) (1 KB)
- [9. Banner](components/09-banner.md) (22 KB)
- [10. Dialog (confirm)](components/10-dialog-confirm.md) (5 KB)
- [11. Toast](components/11-toast.md) (3 KB)
- [12. Live region](components/12-live-region.md) (4 KB)
- [13. Countdown](components/13-countdown.md) (4 KB)
- [14. Loading indicator](components/14-loading-indicator.md) (2 KB)
