> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 2. Token pipeline and Tailwind mapping

**Source of truth:** `docs/design-system/tokens.css` (Design Systems owns it). `packages/design-system/scripts/generate-tokens.ts` (`pnpm tokens`) writes three files to `packages/design-system/src/tokens/`, never edited by hand:

| File | Contents |
| --- | --- |
| `tokens.css` | The source **byte for byte**, below a 5-line provenance comment. Imported by the apps, so the phone defaults, the `:root[data-device="tablet"]` size overrides and the `prefers-reduced-motion` overrides (all durations 0 ms) apply unchanged. |
| `tokens.ts` | `TOKENS_VERSION` (`'0.3.1'`, the version in the `tokens.css` header; `DESIGN_SYSTEM_VERSION` (now `'0.6.6'`) lives in `src/version.ts`), `tokens` (every role token as `var(--name)`, camelCased: `colorTextMuted`), `roleTokenNames`, raw values per block (`rootValues`, `tabletOverrides`, `reducedMotionOverrides`), `breakpointPhoneMax = 599`, `breakpointTabletMin = 1024`, and `timing` (`toastDuration` 6000, `loadingShowDelay` 300, `bannerAutoClearDuration` 6000, `countdownLowThresholdUndo` 3 s, `countdownWarningThresholdChoice` 1 min). |
| `theme.css` | The Tailwind v4 theme (below). |

**Drift check:** `pnpm tokens:check` exits 1 if any generated file differs from a fresh generation; the same check runs in `pnpm test` (`packages/design-system/src/tailwind.test.ts`), plus a byte comparison of `tokens.css` with the source and a check that the `tokens.css` header version is 0.3.1 and reduced motion is kept. A second test keeps `DESIGN_SYSTEM_VERSION` equal to `package.json` and requires a changelog row for it in the README; the README may be ahead of the code (a later version not yet built), never behind.

**Tailwind default theme is off.** `src/styles/index.css` imports only `tailwindcss/preflight.css` and `tailwindcss/utilities.css` (never `theme.css`), and `theme.css` is `@theme inline reference { --*: initial; ... }`: every default (palette, spacing scale, font sizes, radii, shadows, breakpoints) is cleared, and each line maps one **role** token. `inline` makes a utility compile to `var(--role-token)` directly; `reference` stops Tailwind emitting its own variables, so the role tokens in `tokens.css` stay the only definitions and the tablet and reduced-motion overrides work. Palette tokens are never mapped. `bg-red-500`, `p-13`, `text-xl` compile to nothing (tested).

| Role tokens | Tailwind classes (examples) |
| --- | --- |
| `--color-{role}` | `bg-{role}`, `text-{role}`, `border-{role}`: `bg-surface`, `text-text-muted`, `border-border-control`, `bg-status-being-made`, `bg-item-unavailable-bg` |
| `--space-1` … `--space-7`, `--space-page-margin`, `--space-card-padding`, `--space-target-gap` | `p-4`, `gap-2`, `px-page-margin`, `p-card-padding`, `gap-target-gap` |
| `--target-min`, `--control-height`, `--icon-size`, `--icon-size-status`, `--status-badge-min-height`, `--tag-min-height`, `--countdown-bar-height`, `--spinner-size`, `--layout-grid-gap`, `--layout-order-card-min-width` | `min-w-target-min`, `min-h-control-height`, `size-icon-size`, `h-countdown-bar-height`, `gap-layout-grid-gap`, `min-w-layout-order-card-min-width` |
| `--layout-content-max-width`, `--dialog-max-width`, `--toast-max-width` | `max-w-layout-content-max-width`, `max-w-dialog-max-width`, `max-w-toast-max-width` |
| `--type-{caption,body,label,title,heading,display}-size` (+ line heights) | `text-caption` … `text-display` (line height from the matching `--line-height-*`) |
| `--line-height-*`, `--font-weight-*`, `--font-family-base` | `leading-body`, `font-semibold`, `font-base` |
| `--radius-*` | `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-pill` |
| `--border-width`, `--border-width-{control,accent,attention}` | `border-base`, `border-control`, `border-s-accent`, `border-s-attention` |
| `--shadow-*`, `--z-*`, `--easing-*` | `shadow-raised`, `z-dialog`, `ease-standard` |
| `--duration-*`, `--font-numeric`, `--layout-tablet-columns` | generated utilities `duration-fast/base/slow`, `font-numeric`, `grid-cols-layout-tablet-columns` |
| `--breakpoint-tablet-min` | `tablet-min:` variant (raw value copied by the generator; media queries can't read custom properties) |

**Hand-written utilities** (`src/styles/utilities.css`, token values only): `focus-ring`, `focus-ring-inverse`, `focus-ring-within`, `focus-ring-programmatic`, `icon-stroke`, `transition-colors-fast`, `transition-highlight-slow`, `enter-base`, `animate-spinner` (static ring under reduced motion), `underline-token`, `badge-box`, `tag-box`, `tag-box-edged` (the 0.3.1 wrap rule: min-height, computed block padding, never nowrap), `icon-first-line`, `icon-status-first-line`, `icon-body-first-line`, `bottom-sticky-offset`, `pb-safe-area`, `size-radio-dot` (0.3.2: `calc(var(--icon-size) / 2)`), `min-h-viewport` (`100dvh`, the start screen's full-height page; the CSS check allows `100dvh` like `100%`, other viewport units stay refused). `@source not inline(...)` blocks the bare utilities that carry raw values even with the theme off (`border`, `ring`, `outline`, `shadow`, `rounded`, `rounded-full`, `divide-*`).

**No arbitrary or raw values: the CSS check.** `scripts/css-check.ts`, run by `pnpm test`, scans every `.ts`/`.tsx` in `packages/design-system/src`, `apps/phone/src` and `apps/tablet/src` (not tests), compiles the classes found with the token theme, and fails on: any arbitrary value or variant (`p-[13px]`, `bg-[var(--x)]`, `[&>*]:`), any raw length, time, percentage or colour (`border-2`, `duration-200`, `opacity-50`, `#fff`), and bare numbers for `z-index`, `opacity`, `line-height`, `font-weight` (`z-10`, `leading-none`). Allowed: `0`, `100%` (`w-full`), Tailwind's own `sr-only`. A second check fails on utility-looking classes that compile to nothing (typos, or classes from Tailwind's default theme). **Step 3 agents get this check for free: just run `pnpm test`.** Inline `style` is only for data (for example the Undo bar's width) and runtime measurements.

**Runtime values, not tokens:** `--sticky-top-offset`, `--sticky-bottom-offset` (set by `useStickyOffsets`) and `--toast-offset` (set by the toast region) feed `scroll-padding-top/bottom` in `base.css`, plus the focus ring width and offset (patterns.md §1, WCAG 2.4.11).

---
