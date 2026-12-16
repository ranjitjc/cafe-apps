> Part of [LEVEL Brew design system](../README.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

### Icons

**Set: [Lucide](https://lucide.dev)** (open source). **License: ISC**, with a few icons derived from Feather under the **MIT** license (of those used here: `x` and `circle-x`). Both notices must be kept in `packages/design-system/` wherever the SVG source is copied; no attribution is needed in the apps' UI.

**How:** inline SVG copied from Lucide (no icon font, no runtime CDN, so it works offline): 24-unit `viewBox`, `fill="none"`, `stroke="currentColor"`, `stroke-width` = `--icon-stroke-width`, round caps and joins, sized with `--icon-size` (or `--icon-size-status` in the status badge), `aria-hidden="true"` and `focusable="false"`. An icon never replaces a text label in this system.

| Use | Lucide icon |
| --- | --- |
| Status: Received / Being made / Ready / Picked up / Canceled | `inbox` / `coffee` / `bell-ring` / `circle-check` / `circle-x` |
| Flags: Swap or refund needed / Running late / Pickup overdue | `triangle-exclamation-point` / `clock` / `hourglass` |
| Item states: Unavailable / Swapped / Item refunded | `ban` / `arrow-left-right` / `undo-2` |
| Banners: info / closed / success / warning / sound off / error / offline / paused | `info` / `door-closed` / `circle-check` / `triangle-exclamation-point` / `volume-x` / `circle-x` / `cloud-off` / `pause` |
| Tablet cues: Just in / Time to start / Check this order (also changes summary, changed item) | `sparkles` / `alarm-clock` / `eye` |
| 1-minute warning (phone notice) | `timer` |
| Controls: stepper / dismiss / navigation row / dropdown / disclosure collapsed, expanded | `minus`, `plus` / `x` / `chevron-right` / `chevron-down` / `chevron-right`, `chevron-down` |
| Checkbox tick (option chooser, multiple choice, selected; new in 0.3.0) | `check` |
| Order status Being made (in the badge). The phone app icon, notification badge and favicon are **not** Lucide since 0.8.0: they are the LEVEL Brew cup drawing (patterns.md §19) | `coffee` |

Build: pin the Lucide version and check these names exist in it (Lucide renamed some icons before 1.0; the names above are the canonical ones in the pinned version, Lucide 1.88.0, checked 2026-12-05). Use the canonical name, not an alias: aliases can be dropped in a later Lucide release.

Renamed in Lucide (0.3.2): `triangle-alert` is now **`triangle-exclamation-point`**. Same glyph, same SVG paths; Lucide keeps `triangle-alert` (and the older `alert-triangle`) only as aliases. Previews in `docs/ui/` that inline the paths under the id `i-triangle-alert` draw the right icon and need no change; the id is preview-local.

---
