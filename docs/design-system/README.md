# Kirk's Cafe design system

**Version:** 0.1.0 (starter system, 2026-12-04)
**Owner:** Design Systems agent. Only Design Systems writes in `docs/design-system/`. UI reads and follows it; Build mirrors it in `packages/design-system/` under the same token and component names.
**Used by:** customer phone app (`order-ahead-phone`) and counter tablet app (`order-ahead-tablet`).

## What this is

One set of tokens, components and patterns shared by both order-ahead apps, so the phone and the tablet look and behave the same apart from size. It is deliberately small: only what order-ahead needs.

| File | What's in it |
| --- | --- |
| [`tokens.css`](./tokens.css) | Every raw value, once, as a CSS custom property. Palette tokens (`--palette-*`) are private; everything else is a role token. |
| [`components.md`](./components.md) | The component catalogue: purpose, anatomy, variants, states, tokens, accessibility, content rules, do and don't. |
| [`patterns.md`](./patterns.md) | Recurring combinations: forms, empty / loading / error / success, offline and paused, confirmations, undo, timed choices, live announcements, page layouts. |
| `features/<feature>.md` | Per-feature component specs (Phase 3; not yet written). |

### How to use it

1. **Use role tokens only.** Name `--color-text-muted`, `--space-4`, `--radius-md` and so on. Never a raw value, never a `--palette-*` token.
2. **Pick a component before you draw anything.** Check `components.md`, then `patterns.md`. If nothing fits, mark the need **Proposed addition** and Design Systems decides (reuse ladder: existing part, variant, composition, new variant, new token, new component).
3. **Set the device.** The tablet app sets `data-device="tablet"` on `<html>`. That switches the size tokens (type, targets, spacing); nothing else changes. The phone app sets nothing.
4. **Words come from UX.** Status, flag, item-state and reason labels come from the order contract (section 6) by key and are fixed text. All other copy comes from the UX copy decks. This system never writes copy.

### Assumption: no brand (brief, decision 10)

There is no brand yet. This is a **neutral, accessible starting point**: system fonts, a neutral grey base and one blue for actions and focus, with green, amber, red and violet used only where a role needs them. Restyling later means changing `--palette-*` values (and re-checking the contrast table), not renaming roles, so designs and code keep working.

---

## Foundations

### Layout

| | Customer phone | Counter tablet |
| --- | --- | --- |
| Reference | 375 px wide portrait, one hand, on the move | 1024 to 1366 px wide landscape, standing at arm's length, glancing, possibly wet hands |
| Device switch | default (`:root`) | `:root[data-device="tablet"]` |
| Page margin | `--space-page-margin` (16 px) | `--space-page-margin` (24 px) |
| Content width | one column, max `--layout-content-max-width` (480 px), centred on wider screens | full width; `--layout-tablet-columns` (12) with `--layout-grid-gap` |
| Narrowest card | full width of the column | `--layout-order-card-min-width` (288 px) |
| Gap between cards | `--layout-grid-gap` (16 px) | `--layout-grid-gap` (24 px) |
| Min gap between adjacent targets | `--space-target-gap` (8 px) | `--space-target-gap` (16 px) |

Breakpoints (`--breakpoint-phone-max` 599 px, `--breakpoint-tablet-min` 1024 px) are reference values: custom properties can't be read inside `@media`, so Build mirrors them as constants with the same names.

**Phone guidance (not a screen design):**
- One column. Read top to bottom; the main action for a screen sits at the bottom of the content or in a sticky bottom bar, within easy thumb reach.
- The phone app is a mobile website: it must still work from 320 px wide (WCAG 1.4.10 reflow) and at 200% text zoom without horizontal scrolling. On a desktop browser it stays a centred 480 px column.
- Respect the safe-area insets (`env(safe-area-inset-bottom)`) for any sticky bottom bar.

**Tablet guidance (not a screen design):**
- Landscape only. Content may be arranged in columns (for example one per status); each column holds order cards no narrower than `--layout-order-card-min-width`. How the board is laid out is UI's decision.
- Everything the barista must read at a glance (order number, first name, status, flags) uses the tablet's larger type. Never put an action only behind a hover, swipe, long press or double tap: wet fingers make these unreliable. Single taps on visible buttons only.
- Keep destructive or irreversible actions apart from frequent ones by at least `--space-target-gap`, ideally in a different position on the card.
- Don't depend on scroll position to see new or changed orders; changed orders use the attention state (components: Order card).

### Typography

Font stack: `--font-family-base` (system fonts: works offline, fast, familiar on each device). Numbers that update or line up (times, prices, countdowns, order numbers) use `--font-numeric` (tabular figures).

| Level | Token | Phone | Tablet | Line height | Weight | Use for |
| --- | --- | --- | --- | --- | --- | --- |
| Display | `--type-display-size` | 32 px | 40 px | `--line-height-tight` | `--font-weight-bold` | Order number ("Order 42") where it is the main identifier |
| Heading | `--type-heading-size` | 24 px | 28 px | `--line-height-heading` | `--font-weight-bold` | Page heading (one per screen) |
| Title | `--type-title-size` | 20 px | 24 px | `--line-height-heading` | `--font-weight-semibold` | Card and dialog titles, first name on tablet cards, banner titles |
| Body | `--type-body-size` | 16 px | 18 px | `--line-height-body` | `--font-weight-regular` | Body text, descriptions, input text, item names |
| Label | `--type-label-size` | 16 px | 18 px | `--line-height-body` | `--font-weight-semibold` (buttons, badges: `--font-weight-bold`) | Buttons, field labels, status badge, tags |
| Caption | `--type-caption-size` | 14 px | 16 px | `--line-height-body` | `--font-weight-regular` | Timestamps, hints, "Swapped from {old item}", meta |

Rules: never smaller than caption (14 px phone, 16 px tablet). Sizes are in `rem` so they follow the person's text-size setting. Don't use all-caps for labels (harder to read, and screen readers may spell them out). Sentence case everywhere, matching the contract labels exactly.

### Colour

Roles (full list with comments in `tokens.css`):

| Role | Tokens |
| --- | --- |
| Background | `--color-bg-page` |
| Surface | `--color-surface`, `--color-surface-sunken`, `--color-surface-disabled`, `--color-surface-inverse`, `--color-scrim` |
| Text | `--color-text`, `--color-text-muted`, `--color-text-disabled`, `--color-text-on-fill`, `--color-text-inverse`, `--color-text-link` |
| Border | `--color-border-subtle` (decorative only), `--color-border-control` |
| Focus | `--color-focus`, `--color-focus-inverse` |
| Primary action | `--color-action-primary`, `-hover`, `-active`, `-subtle` |
| Destructive action | `--color-action-destructive`, `-hover`, `-active` |
| Selected | `--color-selected-border`, `--color-selected-bg` |
| Info / success / warning / error / neutral | `--color-{tone}-strong`, `--color-{tone}-subtle`, `--color-{tone}-text` |
| Attention (tablet, needs "Got it") | `--color-attention-border`, `--color-attention-bg` |
| Order status | `--color-status-received`, `-being-made`, `-ready`, `-picked-up`, `-cancelled` |
| Flags | `--color-flag-bg`, `--color-flag-border`, `--color-flag-icon` |
| Item states | `--color-item-unavailable-*`, `--color-item-swapped-*`, `--color-item-refunded-*` |
| Countdown | `--color-countdown-track`, `-fill`, `-fill-low` |

**Colour never carries meaning alone** (WCAG 1.4.1): every status, flag, item state, tone and selected state also has a text label and an icon or shape difference.

#### Contrast pairs relied on (WCAG 2.2 AA)

Text needs 4.5:1; large text, UI parts, borders, focus rings and icons need 3:1. Ratios are calculated from WCAG relative luminance and rounded down.

**Text pairs**

| Foreground | Background | Ratio | Passes |
| --- | --- | --- | --- |
| `--color-text` | `--color-surface` | 17.72 | AA, AAA |
| `--color-text` | `--color-bg-page` / `--color-surface-sunken` / `--color-neutral-subtle` | 16.12 | AA, AAA |
| `--color-text` | `--color-info-subtle` | 16.28 | AA, AAA |
| `--color-text` | `--color-success-subtle` | 16.93 | AA, AAA |
| `--color-text` | `--color-warning-subtle` / `--color-flag-bg` / `--color-attention-bg` | 17.08 | AA, AAA |
| `--color-text` | `--color-error-subtle` | 16.20 | AA, AAA |
| `--color-text-muted` | `--color-surface` | 7.73 | AA, AAA |
| `--color-text-muted` | `--color-bg-page` | 7.03 | AA, AAA |
| `--color-text-link` / `--color-action-primary` (as text) | `--color-surface` | 6.70 | AA |
| `--color-text-link` | `--color-bg-page` | 6.10 | AA |
| `--color-action-primary` (as text) | `--color-action-primary-subtle` | 6.16 | AA |
| `--color-text-on-fill` | `--color-action-primary` / `-hover` / `-active` | 6.70 / 8.72 / 10.36 | AA |
| `--color-text-on-fill` | `--color-action-destructive` / `-hover` | 6.47 / 8.31 | AA |
| `--color-text-inverse` | `--color-surface-inverse` | 17.72 | AA, AAA |
| `--color-info-text` | `--color-info-subtle` | 8.01 | AA, AAA |
| `--color-success-text` | `--color-success-subtle` | 4.79 | AA |
| `--color-warning-text` | `--color-warning-subtle` | 6.84 | AA |
| `--color-error-text` | `--color-error-subtle` / `--color-surface` | 5.91 / 6.47 | AA |
| `--color-neutral-text` | `--color-neutral-subtle` | 7.03 | AA, AAA |
| `--color-text-on-fill` | `--color-status-received` | 6.70 | AA |
| `--color-text-on-fill` | `--color-status-being-made` | 7.10 | AA, AAA |
| `--color-text-on-fill` | `--color-status-ready` | 5.02 | AA |
| `--color-text-on-fill` | `--color-status-picked-up` | 7.73 | AA, AAA |
| `--color-text-on-fill` | `--color-status-cancelled` | 6.47 | AA |
| `--color-item-unavailable-text` | `--color-item-unavailable-bg` | 5.91 | AA |
| `--color-item-swapped-text` | `--color-item-swapped-bg` | 8.01 | AA, AAA |
| `--color-item-refunded-text` | `--color-item-refunded-bg` | 7.03 | AA, AAA |
| `--color-text-disabled` | `--color-surface-disabled` | 3.81 | Exempt (disabled, 1.4.3); still above 3:1 |

**UI-part pairs (3:1)**

| Part | Against | Ratio |
| --- | --- | --- |
| `--color-border-control` (input, stepper, option edges) | `--color-surface` / `--color-bg-page` | 4.83 / 4.40 |
| `--color-focus` ring | `--color-surface` / `--color-bg-page` | 6.70 / 6.10 |
| `--color-focus-inverse` ring | `--color-surface-inverse` | 9.83 |
| `--color-selected-border` | `--color-selected-bg` / `--color-surface` | 6.16 / 6.70 |
| `--color-error-strong` (field error border, icon) | `--color-surface` / `--color-error-subtle` | 6.47 / 5.91 |
| `--color-info-strong` icon and banner edge | `--color-info-subtle` | 6.16 |
| `--color-success-strong` icon and banner edge | `--color-success-subtle` | 4.79 |
| `--color-warning-strong` / `--color-flag-border` / `--color-flag-icon` / `--color-attention-border` | `--color-warning-subtle` (same as flag and attention bg) / `--color-surface` | 4.84 / 5.02 |
| `--color-neutral-strong` icon and banner edge | `--color-neutral-subtle` | 7.03 |
| Status badge fills (received, being made, ready, picked up, cancelled) | `--color-surface` | 6.70, 7.10, 5.02, 7.73, 6.47 |
| Status badge fills | `--color-bg-page` | 6.10, 6.46, 4.56, 7.03, 5.89 |
| `--color-countdown-fill` / `-fill-low` | `--color-countdown-track` | 5.28 / 3.95 (bar is decorative; time left is always text) |
| Primary button fill | `--color-bg-page` | 6.10 |

Not relied on for contrast: `--color-border-subtle` (decorative dividers and card edges only), `--color-scrim`, shadows, and the tinted fills behind tags and banners (the text, icon and edge carry them).

### Spacing

One 4 px-based scale, `--space-1` to `--space-7` (4, 8, 12, 16, 24, 32, 48 px).

| Step | Use for |
| --- | --- |
| `--space-1` | Icon-to-label gap inside a tag or badge |
| `--space-2` | Gaps inside a component (icon to button label, label to hint) |
| `--space-3` | Tag and badge padding; label to field |
| `--space-4` | Card padding on phone; gap between form fields; phone page margin |
| `--space-5` | Gap between groups; tablet card padding; tablet page margin |
| `--space-6` | Between page sections |
| `--space-7` | Top spacing of an empty state |

Device-aware roles: `--space-page-margin`, `--space-card-padding`, `--space-target-gap`, `--layout-grid-gap`. Use these rather than a step when the value should grow on the tablet.

### Targets and sizing

- **Every tap target is at least `--target-min` in both directions:** 44 by 44 px on the phone (team rule; WCAG 2.5.8 minimum is 24 px), **56 by 56 px on the tablet**.
- Controls (buttons, inputs, selects, option rows, stepper buttons) are `--control-height` tall: 48 px phone, **60 px tablet**.
- Adjacent targets are at least `--space-target-gap` apart (8 px phone, 16 px tablet).
- A visually smaller element (a text link inside a sentence is the only allowed case) must still have a 44 px hit area or be an inline link in running text (WCAG 2.5.8 inline exception).

### Shape and depth

- Radius: `--radius-sm` (tags), `--radius-md` (buttons, inputs, option rows, banners), `--radius-lg` (cards, dialogs, toasts), `--radius-pill` (status badge only, so the status shape is recognisable).
- Borders: `--border-width` decorative; `--border-width-control` on inputs, secondary buttons, option rows, stepper and flag tags; `--border-width-accent` on the banner's leading edge; `--border-width-attention` on tablet cards that need "Got it".
- Depth: `--shadow-raised` for cards; `--shadow-overlay` for dialogs and toasts. Depth is never the only way to show something is interactive or separate.

### Focus

Every interactive element shows a visible focus indicator on keyboard focus (`:focus-visible`): an outline of `--focus-ring-width` in `--color-focus`, offset by `--focus-ring-offset`, so the ring sits on the page or surface colour, not on the control. On `--color-surface-inverse` (toast) use `--color-focus-inverse`. Never remove the outline without this replacement. Focused elements must not be hidden behind sticky bars, banners or toasts (WCAG 2.4.11).

### Motion

- Durations: `--duration-fast` (colour changes on hover and press), `--duration-base` (toast, banner and dialog entering), `--duration-slow` (attention highlight fading in). Easing: `--easing-standard` for entering, `--easing-exit` for leaving.
- Nothing essential depends on motion. Status changes are shown by the new label, not by an animation.
- **`prefers-reduced-motion: reduce`:** `tokens.css` sets every duration to 0 ms, so transitions become instant. Spinners stop rotating (see components: Loading indicator). Countdown bars update in steps rather than sliding. Nothing slides, scales or bounces.
- No flashing: nothing flashes more than three times a second (WCAG 2.3.1), including tablet alerts.

### Icons

No icon library is chosen yet (open question 3). Until then: simple inline SVG line icons, drawn in `currentColor`, sized with `--icon-size` (or `--icon-size-status` in the status badge), `aria-hidden="true"` whenever a text label is next to them. An icon never replaces a text label in this system. The icon for each status, flag and item state is fixed in components.md (Order status) so it means the same on both devices.

---

## Open questions (0.1.0)

Each has a recommended default that applies until answered. Numbers are referenced from `components.md` and `patterns.md`.

1. **Do brand colours or fonts exist?** (Chief of Staff / owner) Changes the palette and font stack. Default: neutral palette and system fonts as defined; restyle later through `--palette-*`.
2. **Status colour mapping** (Chief of Staff / owner): Received blue, Being made violet, Ready green, Picked up grey, Cancelled red. Changes the look of the most visible component on both apps. Default: as defined; every pair already passes AA and icons plus labels carry the meaning.
3. **Icon set** (Build, Chief of Staff): which icon source draws the status, flag, item-state and tone icons. Default: one open-source line icon set with a permissive licence, inline SVG, using the shapes named in components.md.
4. **Does "Mark unavailable" need a confirmation?** (UX) It has no undo, sends a push and blocks Mark ready, and sits as a repeated per-item button on a busy tablet. Default: yes, a confirm dialog with a primary (not destructive) confirm.
5. **Words for screen-reader announcements** (UX), especially on the tablet. Default: "Order {n}: {status label}" plus the reason label or flag label when they change.
6. **How the customer's Pickup overdue reminder appears in the app** (UX). The contract gives no label, only the one-off reminder. Default: an info banner on the order screen once the flag applies, until Picked up or Cancelled; the order-status component shows no tag for the customer.
7. **Countdown rules** (UX): round "{m} min left" up (never "0 min left" while time remains), and should the customer be warned before the choice window ends (WCAG 2.2.1)? Default: round up; one visible and announced note at 1 minute left.
8. **Tablet size** (Build / owner): the actual tablet model and viewing distance. Default: 56 px minimum targets, 60 px controls, 18 px body, 40 px order number.
9. **Several unavailable items at once** (UX): the flag details use one {item} and one {m}. Default: one flag per order; the customer detail names each unavailable item in its own row; the barista detail shows the window that ends soonest.

Assumptions: light theme only in 0.1.0 (no dark mode); British English per contract A10; times and amounts formatted per contract A8 and A9.

---

## Changelog

| Date | Version | Change | Needed by |
| --- | --- | --- | --- |
| 2026-12-04 | 0.1.0 | Starter system: foundations (layout, typography, colour, spacing, targets, shape, focus, motion, icons), tokens with phone and tablet sizes, 14 components (button, text input, option chooser, quantity stepper, card, list row, order card, order status, banner, dialog, toast, live region, countdown, loading indicator) and patterns. Neutral, unbranded palette (assumption, brief decision 10). | order-ahead (phone and tablet), Phase 2 |
