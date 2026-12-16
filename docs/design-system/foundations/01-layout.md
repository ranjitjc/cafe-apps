> Part of [LEVEL Brew design system](../README.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

### Layout

| | Customer phone | Counter tablet |
| --- | --- | --- |
| Reference | 375 px wide portrait, one hand, on the move | 1024 to 1366 px wide landscape, standing at arm's length, glancing, possibly wet hands |
| Device switch | default (`:root`) | `:root[data-device="tablet"]` |
| Page margin | `--space-page-margin` (16 px) | `--space-page-margin` (24 px) |
| Content width | one column, max `--layout-content-max-width` (480 px), centered on wider screens | full width; `--layout-tablet-columns` (12) with `--layout-grid-gap`. The start screen's block takes the middle 4 columns (patterns.md §17; 0.3.2). `--layout-content-max-width` is phone-only |
| Narrowest card | full width of the column | `--layout-order-card-min-width` (288 px) |
| Gap between cards | `--layout-grid-gap` (16 px) | `--layout-grid-gap` (24 px) |
| Min gap between adjacent targets | `--space-target-gap` (8 px) | `--space-target-gap` (16 px) |

Breakpoints (`--breakpoint-phone-max` 599 px, `--breakpoint-tablet-min` 1024 px) are reference values: custom properties can't be read inside `@media`, so Build mirrors them as constants with the same names.

**Phone guidance (not a screen design):**
- One column. Read top to bottom; the main action for a screen sits at the bottom of the content or in a sticky bottom bar, within easy thumb reach.
- The phone app is a mobile website: it must still work from 320 px wide (WCAG 1.4.10 reflow) and at 200% text zoom without horizontal scrolling. On a desktop browser it stays a centered 480 px column.
- Respect the safe-area insets (`env(safe-area-inset-bottom)`) for any sticky bottom bar.
- **Brand on the phone (0.8.0):** warm cream page (`--color-bg-page`) with cream-white cards; the name "LEVEL Brew" appears only on the Home Screen (manifest `short_name`, the app icon) and in the page title: **no in-app wordmark and no app bar**. The browser and status bar take `theme_color` `#F8F0E0` (= `--color-bg-page`). Fonts are self-hosted and cached by the service worker, so the phone shows Fraunces headings and Public Sans text offline too. Rounder shapes (radius 6 / 12 / 20) do not change any target size.

**Tablet guidance (not a screen design):**
- Landscape only. Received, Being made, Ready and the changes summary visible together; Later today may be collapsed (patterns.md, "Collapsible group"). The current time always visible on T1.
- Everything the barista must read at a glance (order number, first name, status, flags, cue) uses the tablet's larger type. **The order number (Display) and the clock are set in Public Sans, bold and semibold, with tabular figures (0.8.0, decision F1)**, so digits never shift as numbers change; Fraunces is for headings and card titles (the first name) only. The tablet shows no wordmark and takes no `theme_color` or Home Screen name; its page title is "LEVEL Brew counter". Single taps on visible buttons only: no hover, swipe, long press or double tap.
- Keep "Mark unavailable" behind order detail and a dialog, never next to the main actions; keep Undo apart from the next action.
- Don't depend on scroll position to see new or changed orders: the attention cues and the changes summary carry them.
- Layout must fit 20-character first names and "10 x" quantities without cutting off the order number, status label or main action.
- **The 12-column grid starts at `--breakpoint-tablet-min` (0.7.0).** Below it, and at 200% text on a narrow screen, a block is one `minmax(0, 1fr)` column between the page margins: rem-based gaps double with text size and a 12-column grid plus its gaps would be wider than the screen. Grid and flex items holding a field take `min-inline-size: 0` (patterns.md §1, "Grids and narrow widths at large text"). Build mirrors this in the shared package's `grid-single-column` utility. Another generated utility, `option-text` (0.8.0 follow-up 3), is the option row's text basis: `flex: 1 1 calc(var(--type-body-size) * 6)` and `min-width: 0`, so the price wraps beneath the label, at the inline end, before the label is squeezed (components.md §3). A further utility, `option-tag` (0.8.0 follow-up 4), is for the tag inside that text span (such as "Unavailable"): the tag may shrink to the row (`min-width: 0`, `max-width: 100%`) and break inside its word only as a last resort, so it never makes the row wider than its container (components.md §3).
