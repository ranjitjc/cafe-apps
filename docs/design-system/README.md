# Kirk's Cafe design system

**Version:** 0.2.0 (2026-12-04)
**Owner:** Design Systems agent. Only Design Systems writes in `docs/design-system/`. UI reads and follows it; Build mirrors it in `packages/design-system/` under the same token and component names.
**Used by:** customer phone app (`order-ahead-phone`) and counter tablet app (`order-ahead-tablet`).
**Built against:** order contract revision 4 and glossary (`docs/ux/order-ahead/`), phone flow and tablet flow (Phase 2, revision 4).

## What this is

One set of tokens, components and patterns shared by both order-ahead apps, so the phone and the tablet look and behave the same apart from size. It is deliberately small: only what order-ahead needs.

| File | What's in it |
| --- | --- |
| [`tokens.css`](./tokens.css) | Every raw value, once, as a CSS custom property. Palette tokens (`--palette-*`) are private; everything else is a role token. |
| [`components.md`](./components.md) | The component catalogue: purpose, anatomy, variants, states, tokens, accessibility, content rules, do and don't. |
| [`patterns.md`](./patterns.md) | Recurring combinations: layouts, forms, empty / loading / error / outcome messages, undo, confirmations, offline and closed, checkout states, timed choice, attention, announcements, lists of orders, blocked controls, collapsible group, start screen, tablet message strip. |
| [`features/order-ahead-phone.md`](./features/order-ahead-phone.md) | Component spec for the customer phone app: every screen and state ID mapped to components, variants, tokens and copy. |
| [`features/order-ahead-tablet.md`](./features/order-ahead-tablet.md) | Component spec for the counter tablet app: every screen and state mapped the same way. |

### How to use it

1. **Use role tokens only.** Name `--color-text-muted`, `--space-4`, `--radius-md` and so on. Never a raw value, never a `--palette-*` token.
2. **Pick a component before you draw anything.** Check the feature spec, then `components.md`, then `patterns.md`. If nothing fits, mark the need **Proposed addition** and Design Systems decides (reuse ladder: existing part, variant, composition, new variant, new token, new component).
3. **Set the device.** The tablet app sets `data-device="tablet"` on `<html>`. That switches the size tokens (type, targets, spacing); nothing else changes. The phone app sets nothing.
4. **Words come from UX.** Status, flag, item-state and reason labels come from the order contract (section 6) by key and are fixed text. All other copy comes from the UX copy decks. This system quotes copy exactly and never writes it.

### Decisions this system stands on

- **No brand (brief, decision 10), confirmed:** neutral palette and system fonts stand. Restyling later means changing `--palette-*` values (and re-checking the contrast table), not renaming roles.
- **Status colours, confirmed:** Received blue, Being made violet, Ready green, Picked up grey, Cancelled red.
- **Icons, decided:** Lucide (see "Icons").
- **"Mark unavailable" confirm, decided:** a confirm dialog with a **primary** (not destructive) confirm (T3, T6).
- **Tablet sizes, confirmed:** 56 px minimum targets, 60 px controls.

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
- Landscape only. Received, Being made, Ready and the changes summary visible together; Later today may be collapsed (patterns.md, "Collapsible group"). The current time always visible on T1.
- Everything the barista must read at a glance (order number, first name, status, flags, cue) uses the tablet's larger type. Single taps on visible buttons only: no hover, swipe, long press or double tap.
- Keep "Mark unavailable" behind order detail and a dialog, never next to the main actions; keep Undo apart from the next action.
- Don't depend on scroll position to see new or changed orders: the attention cues and the changes summary carry them.
- Layout must fit 20-character first names and "10 x" quantities without cutting off the order number, status label or main action.

### Typography

Font stack: `--font-family-base` (system fonts: works offline, fast, familiar on each device). Numbers that update or line up (times, prices, countdowns, order numbers, the tablet clock) use `--font-numeric` (tabular figures).

| Level | Token | Phone | Tablet | Line height | Weight | Use for |
| --- | --- | --- | --- | --- | --- | --- |
| Display | `--type-display-size` | 32 px | 40 px | `--line-height-tight` | `--font-weight-bold` | Order number ("Order 42") where it is the main identifier |
| Heading | `--type-heading-size` | 24 px | 28 px | `--line-height-heading` | `--font-weight-bold` | Page heading (one per screen) |
| Title | `--type-title-size` | 20 px | 24 px | `--line-height-heading` | `--font-weight-semibold` | Card and dialog titles, first name on tablet cards, the tablet clock, empty-state titles |
| Body | `--type-body-size` | 16 px | 18 px | `--line-height-body` | `--font-weight-regular` | Body text, descriptions, notices, pickup and ready-by lines, blocked reasons, input text, item names |
| Label | `--type-label-size` | 16 px | 18 px | `--line-height-body` | `--font-weight-semibold` (buttons, badges: `--font-weight-bold`) | Buttons, field labels, status badge, tags |
| Caption | `--type-caption-size` | 14 px | 16 px | `--line-height-body` | `--font-weight-regular` | Timestamps, hints, "Swapped from {old item}", offline countdown note, meta |

Rules: never smaller than caption (14 px phone, 16 px tablet). Sizes are in `rem` so they follow the person's text-size setting. No all-caps. Sentence case everywhere, matching the contract labels exactly.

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
| Attention (tablet) | change ("Check this order"): `--color-attention-border`, `--color-attention-bg`; new ("Just in", "Time to start"): `--color-info-strong`, `--color-info-subtle` |
| Order status | `--color-status-received`, `-being-made`, `-ready`, `-picked-up`, `-cancelled` |
| Flags | `--color-flag-bg`, `--color-flag-border`, `--color-flag-icon` |
| Item states | `--color-item-unavailable-*`, `--color-item-swapped-*`, `--color-item-refunded-*` |
| Countdown | `--color-countdown-track`, `-fill`, `-fill-low` |

**Colour never carries meaning alone** (WCAG 1.4.1): every status, flag, item state, tone, cue and selected state also has a text label and an icon or shape difference.

#### Contrast pairs relied on (WCAG 2.2 AA)

Text needs 4.5:1; large text, UI parts, borders, focus rings and icons need 3:1. Ratios are calculated from WCAG relative luminance (sRGB channel values linearised, luminance to at least five decimals) and **truncated** to two decimals, never rounded up. In 0.2.0 every ratio was recomputed this way; values that 0.1.0 had rounded up by 0.01 were corrected (see the changelog). Rows marked **new in 0.2.0** are pairings first relied on in this version; no new colours were added (every new pair combines existing palette values).

**Text pairs**

| Foreground | Background | Ratio | Passes |
| --- | --- | --- | --- |
| `--color-text` | `--color-surface` | 17.71 | AA, AAA |
| `--color-text` | `--color-bg-page` / `--color-surface-sunken` / `--color-neutral-subtle` | 16.11 | AA, AAA |
| `--color-text` | `--color-info-subtle` (info and closed banners, "new" cue tag) | 16.27 | AA, AAA |
| `--color-text` | `--color-success-subtle` (success banners, phone Ready alert) | 16.92 | AA, AAA |
| `--color-text` | `--color-warning-subtle` / `--color-flag-bg` / `--color-attention-bg` (incl. swap-or-refund notices, sound off banner, "Check this order" tag) | 17.08 | AA, AAA |
| `--color-text` | `--color-error-subtle` | 16.19 | AA, AAA |
| `--color-text` | `--color-surface-disabled` | 13.96 | AA, AAA (new in 0.2.0) |
| `--color-text-muted` | `--color-surface` | 7.72 | AA, AAA |
| `--color-text-muted` | `--color-bg-page` / `--color-neutral-subtle` | 7.03 | AA, AAA |
| `--color-text-muted` | `--color-attention-bg` / `--color-warning-subtle` (timestamps and blocked reasons on a change-attention card or inside a notice) | 7.45 | AA, AAA (new in 0.2.0) |
| `--color-text-muted` | `--color-success-subtle` (timestamps inside the phone Ready alert) | 7.38 | AA, AAA (new in 0.2.0) |
| `--color-text-muted` | `--color-surface-disabled` (reason text on a "can't be chosen" option) | 6.09 | AA (new in 0.2.0) |
| `--color-text-link` / `--color-action-primary` (as text) | `--color-surface` | 6.70 | AA |
| `--color-text-link` | `--color-bg-page` | 6.09 | AA |
| `--color-action-primary` (as text) | `--color-action-primary-subtle` / `--color-info-subtle` | 6.15 | AA |
| `--color-text-on-fill` | `--color-action-primary` / `-hover` / `-active` | 6.70 / 8.72 / 10.35 | AA |
| `--color-text-on-fill` | `--color-action-destructive` / `-hover` | 6.47 / 8.31 | AA |
| `--color-text-inverse` | `--color-surface-inverse` | 17.71 | AA, AAA |
| `--color-info-text` | `--color-info-subtle` | 8.01 | AA, AAA |
| `--color-success-text` | `--color-success-subtle` | 4.79 | AA |
| `--color-warning-text` | `--color-warning-subtle` (1-minute warning line) | 6.83 | AA |
| `--color-error-text` | `--color-error-subtle` / `--color-surface` | 5.91 / 6.47 | AA |
| `--color-neutral-text` | `--color-neutral-subtle` | 7.03 | AA, AAA |
| `--color-text-on-fill` | `--color-status-received` / `-being-made` / `-ready` / `-picked-up` / `-cancelled` | 6.70 / 7.10 / 5.01 / 7.72 / 6.47 | AA |
| `--color-item-unavailable-text` | `--color-item-unavailable-bg` | 5.91 | AA |
| `--color-item-swapped-text` | `--color-item-swapped-bg` | 8.01 | AA, AAA |
| `--color-item-refunded-text` | `--color-item-refunded-bg` | 7.03 | AA, AAA |
| `--color-text-disabled` | `--color-surface-disabled` | 3.80 | Exempt (disabled, 1.4.3); never used for text the person must read |

**UI-part pairs (3:1)**

| Part | Against | Ratio |
| --- | --- | --- |
| `--color-border-control` (input, stepper, option edges) | `--color-surface` / `--color-bg-page` | 4.83 / 4.39 |
| `--color-focus` ring | `--color-surface` / `--color-bg-page` | 6.70 / 6.09 |
| `--color-focus` ring (controls inside tinted banners and notices) | `--color-success-subtle` / `--color-error-subtle` / `--color-warning-subtle` / `--color-neutral-subtle` / `--color-info-subtle` | 6.40 / 6.12 / 6.46 / 6.09 / 6.15 (new in 0.2.0) |
| `--color-focus` ring | `--color-surface-disabled` (focused "can't be used" control) | 5.28 (new in 0.2.0) |
| `--color-focus-inverse` ring | `--color-surface-inverse` | 9.82 |
| `--color-selected-border` | `--color-selected-bg` / `--color-surface` | 6.15 / 6.70 |
| `--color-error-strong` (field error border, icon) | `--color-surface` / `--color-error-subtle` | 6.47 / 5.91 |
| `--color-info-strong` icon and banner edge; "new" cue tag edge | `--color-info-subtle` | 6.15 |
| `--color-info-strong` as the "new" attention card edge | `--color-surface` / `--color-bg-page` | 6.70 / 6.09 (new in 0.2.0) |
| `--color-success-strong` icon and banner edge | `--color-success-subtle` / `--color-surface` | 4.79 / 5.01 |
| `--color-warning-strong` / `--color-flag-border` / `--color-flag-icon` / `--color-attention-border` | `--color-warning-subtle` (same as flag and attention fill) / `--color-surface` | 4.84 / 5.02 |
| `--color-attention-border` (changes edge, item "changed" edge) | `--color-bg-page` | 4.56 (new in 0.2.0) |
| `--color-neutral-strong` icon and banner edge | `--color-neutral-subtle` | 7.03 |
| Status badge fills (received, being made, ready, picked up, cancelled) | `--color-surface` | 6.70, 7.10, 5.01, 7.72, 6.47 |
| Status badge fills | `--color-bg-page` | 6.09, 6.46, 4.56, 7.03, 5.88 |
| Status badge fills | `--color-attention-bg` (change-attention card) | 6.46, 6.85, 4.83, 7.45, 6.23 (new in 0.2.0) |
| `--color-action-primary` (primary fill, secondary-button edge) | `--color-attention-bg` / `--color-warning-subtle` | 6.46 (new in 0.2.0) |
| `--color-action-primary` (secondary-button edge in banners) | `--color-error-subtle` / `--color-neutral-subtle` / `--color-success-subtle` / `--color-info-subtle` | 6.12 / 6.09 / 6.40 / 6.15 (new in 0.2.0) |
| `--color-success-strong` (phone Ready alert edge) / `--color-status-ready` badge fill | `--color-success-subtle` | 4.79 / 4.79 (new in 0.2.0; both are the same green on the same fill) |
| `--color-countdown-fill` / `-fill-low` | `--color-countdown-track` | 5.28 / 3.95 (bar is decorative; time left is always text) |
| Primary button fill | `--color-bg-page` | 6.09 |

Check against QA Checkpoint 3: QA's figures for the secondary-button edge and the focus ring on `--color-error-subtle` (6.13) and on `--color-neutral-subtle` (6.10) truncate to 6.12 and 6.09 (6.126 and 6.097 before truncation). QA's other figures (6.40, 6.46, 5.28, 7.38, 4.79) match.

Not relied on for contrast: `--color-border-subtle` (decorative dividers and card edges only), `--color-scrim`, shadows, and the tinted fills behind tags and banners (the text, icon and edge carry them).

### Spacing

One 4 px-based scale, `--space-1` to `--space-7` (4, 8, 12, 16, 24, 32, 48 px).

| Step | Use for |
| --- | --- |
| `--space-1` | Icon-to-label gap inside a tag or badge |
| `--space-2` | Gaps inside a component (icon to button label, label to hint); between stacked flags |
| `--space-3` | Tag and badge padding; label to field |
| `--space-4` | Card padding on phone; gap between form fields; phone page margin |
| `--space-5` | Gap between groups; tablet card padding; tablet page margin; option-row indent on the Menu screen |
| `--space-6` | Between page sections |
| `--space-7` | Top spacing of an empty state |

Device-aware roles: `--space-page-margin`, `--space-card-padding`, `--space-target-gap`, `--layout-grid-gap`. Use these rather than a step when the value should grow on the tablet.

### Targets and sizing

- **Every tap target is at least `--target-min` in both directions:** 44 by 44 px on the phone (team rule; WCAG 2.5.8 minimum is 24 px), **56 by 56 px on the tablet**.
- Controls (buttons, inputs, selects, option rows, stepper buttons) are `--control-height` tall: 48 px phone, **60 px tablet**.
- Adjacent targets are at least `--space-target-gap` apart (8 px phone, 16 px tablet).
- A visually smaller element (a text link inside a sentence is the only allowed case) is an inline link in running text (WCAG 2.5.8 inline exception).

### Shape and depth

- Radius: `--radius-sm` (tags), `--radius-md` (buttons, inputs, option rows, banners), `--radius-lg` (cards, dialogs, toasts), `--radius-pill` (status badge only, so the status shape is recognisable).
- Borders: `--border-width` decorative; `--border-width-control` on inputs, secondary buttons, option rows, stepper, flag and cue tags; `--border-width-accent` on the banner's leading edge and the item row "changed" edge; `--border-width-attention` on tablet cards in either attention state.
- Depth: `--shadow-raised` for cards; `--shadow-overlay` for dialogs and toasts. Depth is never the only way to show something is interactive or separate.

### Focus

Every interactive element shows a visible focus indicator on keyboard focus (`:focus-visible`): an outline of `--focus-ring-width` in `--color-focus`, offset by `--focus-ring-offset`. On `--color-surface-inverse` (toast) use `--color-focus-inverse`. Banners that receive focus programmatically (refusal outcomes) show the same ring. Focused elements must not be hidden behind sticky bars, banners or toasts (WCAG 2.4.11).

### Motion

- Durations: `--duration-fast` (colour changes on hover and press), `--duration-base` (toast, banner and dialog entering), `--duration-slow` (attention highlight fading in). Easing: `--easing-standard` for entering, `--easing-exit` for leaving.
- Nothing essential depends on motion. Status changes are shown by the new label, not by an animation.
- **`prefers-reduced-motion: reduce`:** `tokens.css` sets every duration to 0 ms, so transitions become instant. Spinners stop rotating. Countdown bars update in steps. Nothing slides, scales or bounces.
- No flashing: nothing flashes more than three times a second (WCAG 2.3.1), including tablet alerts.

### Icons

**Set: [Lucide](https://lucide.dev)** (open source). **Licence: ISC**, with a few icons derived from Feather under the **MIT** licence (of those used here: `x` and `circle-x`). Both notices must be kept in `packages/design-system/` wherever the SVG source is copied; no attribution is needed in the apps' UI.

**How:** inline SVG copied from Lucide (no icon font, no runtime CDN, so it works offline): 24-unit `viewBox`, `fill="none"`, `stroke="currentColor"`, `stroke-width` = `--icon-stroke-width`, round caps and joins, sized with `--icon-size` (or `--icon-size-status` in the status badge), `aria-hidden="true"` and `focusable="false"`. An icon never replaces a text label in this system.

| Use | Lucide icon |
| --- | --- |
| Status: Received / Being made / Ready / Picked up / Cancelled | `inbox` / `coffee` / `bell-ring` / `circle-check` / `circle-x` |
| Flags: Swap or refund needed / Running late / Pickup overdue | `triangle-alert` / `clock` / `hourglass` |
| Item states: Unavailable / Swapped / Item refunded | `ban` / `arrow-left-right` / `undo-2` |
| Banners: info / closed / success / warning / sound off / error / offline / paused | `info` / `door-closed` / `circle-check` / `triangle-alert` / `volume-x` / `circle-x` / `cloud-off` / `pause` |
| Tablet cues: Just in / Time to start / Check this order (also changes summary, changed item) | `sparkles` / `alarm-clock` / `eye` |
| 1-minute warning (phone notice) | `timer` |
| Controls: stepper / dismiss / navigation row / dropdown / disclosure collapsed, expanded | `minus`, `plus` / `x` / `chevron-right` / `chevron-down` / `chevron-right`, `chevron-down` |

Build: pin the Lucide version and check these names exist in it (Lucide renamed some icons before 1.0; the names above are the current canonical ones).

---

## Open questions (0.2.0)

None blocks UI from starting. Each has a default that applies until answered.

1. **Tablet state IDs** (UX). The tablet state inventory has no row IDs, so `features/order-ahead-tablet.md` refers to rows by their exact "Screen or component" and "State" text. Default: keep that; recommend UX add IDs (for example T1-3, OC-12) in the next flow revision so QA can trace rows.
2. **Tablet "time's up" rendering** (UX). The copy deck says "Time's up. Waiting to reconnect." replaces "({m} min left)" in "Swap or refund needed. Waiting for {first name} ({m} min left).", but the joined punctuation isn't given. Default: show "Swap or refund needed. Waiting for {first name}" with "Time's up. Waiting to reconnect." as the next line of the flag detail, until UX gives the exact string.
3. **ASAP ready-by line after a moved time passes** (UX). When Running late applies again after Add 5 min, the contract removes the time-added line but doesn't say what the ASAP ready-by line shows. Default: "Ready around {time}" with the current (moved) ready-by time, alongside "Running late".
4. **Later today on load** (UX). Collapsed or expanded by default? Default: collapsed on load, kept as the barista left it for the session.
5. **"Self-clearing" refusals on the tablet** (UX). This system clears refusal and failure banners on the barista's next action rather than on a timer, because errors must not vanish unread. Default: as specified in patterns.md, "Tablet message strip".
6. **Should success banners be dismissible?** (UX) The phone flow gives no "Close" for the success messages "Thanks, we'll make {new item} instead." (P6-14) and "We've refunded {amount} for {item}." (P6-16), so this system follows the flow: they aren't dismissible and stay until another outcome replaces them or the customer leaves the order page. **Recommended: yes, add "Close" (`common.close_message`, accessible name "Close message")** to both, as for P0-3 and P6-N9, so a customer can clear a message they've read from a busy order page. Design Systems will then switch the two rows to dismissible.
7. **T4 Finished today empty text has no copy-deck key** (UX). The state inventory gives "No finished orders yet today." (tablet flow §3.1, T4 Empty), but copy deck §4.2 has no key for it. The tablet spec quotes the text directly. Recommended: add a key (for example `finished.empty`) to the copy deck.
8. **Tablet flow §3.2 preamble vs its rows** (UX). The preamble lists "Placed {time}", "Started {time}" and the other timestamps under "Added in T2", but rows such as "Arrived, ASAP" ("Placed {time}") and "Being made, Undo open" ("Started {time}") show them on the board card. `features/order-ahead-tablet.md` follows the rows (those timestamps show on the board card; money stays T2-only). Recommended: UX corrects the preamble to match the rows.

Assumptions: light theme only (no dark mode); British English per contract A10; times and amounts per contract A8 and A9.

Resolved since 0.1.0: Q1 brand (neutral stands), Q2 status colours (kept), Q3 icon set (Lucide), Q4 Mark unavailable confirm (primary confirm), Q5 announcement words (UX flows), Q6 Pickup overdue on the phone (info notice), Q7 countdown rules (round up, 1-minute warning), Q8 tablet size (56/60 px), Q9 several unavailable items (label once, notice per item).

---

## Changelog

| Date | Version | Change | Needed by |
| --- | --- | --- | --- |
| 2026-12-04 | 0.1.0 | Starter system: foundations, tokens with phone and tablet sizes, 14 components and patterns. Neutral, unbranded palette. | order-ahead (phone and tablet), Phase 2 |
| 2026-12-04 | 0.2.0 | Aligned to contract revision 4 and both Phase 2 flows; QA notes fixed (below). **Order status:** slots redefined (pickup line, ready-by line holding the time-added line, notices slot with per-item swap-or-refund notices, 1-minute warning and offline end states, Pickup overdue reminder); Not picked up description completed; same slots, variants and tokens on both apps. **Order card:** two attention levels (new / change) and the attention cue tag; start-by line; money hidden on the tablet board. **Button:** "as link" option; in-progress labels from the copy deck; blocked reason. **List row:** navigation row "unavailable" state; item row actions area and "changed" state; new menu entry row variant. **Banner:** new Closed and Sound off variants; warning tone for refusals R1 to R4; auto-clear for "Back online.". **Stepper:** accessible names. **Countdown:** customer formats, warning threshold, offline end states. **Dialog:** primary confirm for Mark unavailable (T3, T6). **Toast:** tablet confirmations. **Patterns:** checkout states with R1 to R4 and G1; new blocked controls, collapsible group, start screen and tablet message strip. **Tokens:** `--icon-stroke-width`, `--countdown-warning-threshold-choice`, `--banner-auto-clear-duration`; comments updated; no colour changes. **Icons:** Lucide chosen. "order screen" renamed "order page" throughout. New contrast pairs stated. Feature specs for phone and tablet added. No deprecations (nothing in `docs/ui/` or code yet). | order-ahead Phase 3 (UI next) |
| 2026-12-04 | 0.2.0 (QA Checkpoint 3 fixes, same version: nothing has been built from 0.2.0 yet) | **Order status:** new state "Ready alert (phone, ready confirmed)" with tokens, contrast and reduced-motion rule; §8 "States" now says content swaps instantly and only the decorative highlight may fade. **Banner:** the dismiss button shows the visible text "Close" (optional `x`), accessible name "Close message", at least `--target-min`; success banners for P6-14 and P6-16 not dismissible, as in the flow. **Button:** why the changes summary stays a `<button>`. **Patterns:** P1-8 only under server unreachable (§5); `--loading-show-delay` replaces the raw 300 ms (§4); the menu-failure banner also clears on leaving T5 (§18). **Tokens:** `--loading-show-delay`; ratio comments corrected. **Contrast:** every ratio recomputed and truncated: 17.72→17.71, 16.12→16.11, 16.28→16.27, 16.93→16.92, 16.20→16.19, 7.73→7.72, 6.16→6.15, 6.10→6.09 (blue-700 on page), 10.36→10.35, 9.83→9.82, 6.84→6.83, 5.02→5.01 (green-700 on white only; amber stays 5.02), 5.89→5.88, 4.40→4.39, 3.81→3.80; Ready fill on the success fill 4.65→4.79. New pairs added for focus rings and secondary edges on every tinted fill, the focus ring on surface-disabled and muted text on the success fill. **README:** five new reuse-ladder rows plus the Ready alert; open questions 6 to 8. No ratio change moves any pair below its AA threshold. | QA Checkpoint 3 |

### QA notes addressed (0.2.0)

| QA note | Where it is fixed |
| --- | --- |
| Not picked up description ends "If you need help, talk to us at the counter." | components.md §8, slot 2 and 3 table |
| Time-added line is a separate slot in order status; on ASAP it replaces "Ready around {time}" | components.md §8, slots table (slot 5) and "Ready-by line rule"; features: P6-20, tablet "Time added" |
| Swap or refund: label once; per-item notices with "Choose within {m} min or we'll refund it."; 1-minute warning; offline "Time's up…" end states | components.md §8 slot 6 and slot 7; §13 Countdown "Ended, offline"; patterns.md §11; features: P6-11, P6-11a, P6-N1a, tablet "Time's up while offline" |
| "order screen" becomes "order page" | All files in `docs/design-system/` (tokens.css comment, components.md, patterns.md, README.md) |
| Attention cues "Just in", "Time to start" (clear on first touch), "Check this order" (until Got it) | components.md §7, states and "Attention cue tag"; patterns.md §12 |
| Tablet message strip mapped to toast or banner | patterns.md §18; components.md §11 |
| Banner tones for "We're closed" and "Order sounds are off." | components.md §9 (Closed, Sound off variants); patterns.md §9 |
| Checkout-states pattern includes R1, R3, R4 and G1 | patterns.md §10 (also R2 and the dropped connection) |
| Stepper accessible names "Decrease quantity" / "Increase quantity" | components.md §4, Accessibility |

### Reuse-ladder decisions (0.2.0)

| Need | Rung | Decision and why |
| --- | --- | --- |
| T0 start screen | 3, composition | Empty-state layout + heading + one primary button (patterns.md §17). Nothing new is needed; a dedicated component would duplicate the empty state. |
| T1b changes summary | 2, existing variant | Secondary button with the `eye` icon in the T1 header. A banner was ruled out (it's a control that navigates, not a message); a new attention button variant was ruled out because rung 2 works. |
| T1c collapsible Later today | 3, composition | Heading + quiet button with leading chevron (`aria-expanded`) + always-visible summary line + optional cue tag, documented as patterns.md §16 so it can recur. Leading icon avoids changing the button's anatomy. |
| Menu screen rows | 4, new variant | List row "menu entry row": title, optional `unavailable` tag, one trailing secondary button. Item row was ruled out (its title format is "{quantity} x {menu item}", for order items); built only from existing tokens. |
| Phone "Your orders" panel | 3, composition | Card + navigation rows each holding "Order {n}" and the compact order status (patterns.md §14). The order card summary variant was ruled out (it carries items and money P7 doesn't show, and nests cards). |
| Attention cue tag and two attention levels | 4, new variant | Variant of the order card attention state and of the tag anatomy, using existing info and attention tokens. No new colour tokens. |
| Closed and Sound off banners | 4, new variant | Banner variants (like the existing Paused): existing tone colours with their own icon. |
| Navigation row "unavailable", item row "changed" and actions area | 4, new state / option | Needed by P1-4, tablet change cues and the basket; existing tokens only. |
| Button "as link" | 4, new option | Navigation actions ("Back to menu", "View order", "Back to orders") need button-sized targets but must be links. |
| `--icon-stroke-width`, `--countdown-warning-threshold-choice`, `--banner-auto-clear-duration`, `--loading-show-delay` | 5, new tokens | Raw values the icon rule, the 1-minute warning, the "Back online." auto-clear and the loading delay need; no existing role held them (`--banner-auto-clear-duration` aliases `--toast-duration`). `--loading-show-delay` replaces the raw "about 300 ms" that 0.2.0 first had in patterns.md §4. |
| Message strip | 1, existing | Not a component: toast for confirmations, error banner for refusals and failures. |
| Phone in-page Ready alert (P6-7) | 4, new state of the order-status component | "Ready alert (phone, ready confirmed)" in components.md §8, States: a success highlight (existing success tokens and the banner's accent-edge width) around the order-status block. Ruled out: a **success banner** (rung 3), because it would repeat "Your order is ready. Pick it up at the counter." right under the same description, confirming Ready twice (patterns.md §6), and a banner would compete with the swap and Pickup overdue notices; a **toast** (rung 1), because it disappears, and Ready must stay visible while the customer walks to the counter; a **new component** (rung 6), not needed. |
| Order-status slot 7: per-item notices | 3, composition inside an existing component | Each swap-or-refund notice is an existing warning **banner** (inline, not dismissible) holding the minutes countdown and two secondary buttons, placed in the order-status component so both apps keep the same slots. Ruled out: putting notices in the order page outside the component (the contract and phone flow want them with the flag label, and the shared component would then differ by app); an info-tone notice (0.1.0's choice), because the notice needs a decision within a time limit; a new "notice" component, because the banner already has the anatomy (icon, message lines, actions). |
| 1-minute warning line with the `timer` icon | 3, composition | An extra line inside the warning notice: existing `--color-warning-text` (6.83) and `--color-warning-strong` icon, with `--countdown-warning-threshold-choice` (rung 5) for when it starts. Ruled out: a separate warning banner per item (would double the notice and its announcement); changing the countdown text colour alone (colour can't carry the warning; the line adds words and an icon); a dialog (would interrupt the customer and steal focus). |
| Blocked controls pattern (patterns.md §15) and the button's blocked-reason sub-part | 3, composition, plus a sub-part of the button (rung 4) | The existing "can't be used" state plus a visible reason in existing muted-text tokens, linked with `aria-describedby`. Ruled out: native `disabled` (removes the control from focus, so the reason isn't heard); a tooltip (hover-only, no touch, breaks the single-tap rule); a banner per blocked control (noisy; one reason line serves an action area); hiding the control (the flows require it to stay visible). |
| Order card start-by line (tablet) | 2, existing slot of the order card | Plain text in the order card after the order status, `--type-body-size`. Ruled out: a slot in the order-status component, which would add a barista-only slot and break "same slots on both apps"; a flag tag, because start-by isn't a flag (contract §2.1); merging it into the timestamps (it is a target time, not something that happened, and the barista must read it at a glance). |
| Toast with action on the tablet ("Make available" after Mark unavailable) | 2, existing variant (toast "message with action") | The toast already had a one-action variant (0.1.0 used it for Undo). 0.2.0 moves Undo to the card and uses the variant for the menu-result shortcut, with the rule that the action must also exist somewhere permanent (the Menu screen), so the toast leaving never blocks the task (WCAG 2.2.1). Ruled out: a success banner with the action (would stay on the board and push cards down); no shortcut at all (the flow asks for it). |
