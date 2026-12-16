> Part of [LEVEL Brew design system](../README.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

### Color

Roles (full list with comments in `tokens.css`):

| Role | Tokens |
| --- | --- |
| Background | `--color-bg-page` |
| Surface | `--color-surface`, `--color-surface-sunken`, `--color-surface-disabled`, `--color-surface-inverse`, `--color-scrim` |
| Text | `--color-text`, `--color-text-muted`, `--color-text-disabled`, `--color-text-on-fill`, `--color-text-inverse`, `--color-text-link` |
| Border | `--color-border-subtle` (decorative only), `--color-border-control` |
| Focus | `--color-focus`, `--color-focus-inverse` |
| Brand accent (0.8.0, decoration only) | `--color-brand-accent` |
| Primary action | `--color-action-primary`, `-hover`, `-active`, `-subtle` |
| Destructive action | `--color-action-destructive`, `-hover`, `-active` |
| Selected | `--color-selected-border`, `--color-selected-bg` |
| Info / success / warning / error / neutral | `--color-{tone}-strong`, `--color-{tone}-subtle`, `--color-{tone}-text` |
| Attention (tablet) | change ("Check this order"): `--color-attention-border`, `--color-attention-bg`; new ("Just in", "Time to start"): `--color-info-strong`, `--color-info-subtle` |
| Order status | `--color-status-received`, `-being-made`, `-ready`, `-picked-up`, `-cancelled` |
| Flags | `--color-flag-bg`, `--color-flag-border`, `--color-flag-icon` |
| Item states | `--color-item-unavailable-*`, `--color-item-swapped-*`, `--color-item-refunded-*` |
| Countdown | `--color-countdown-track`, `-fill`, `-fill-low` |

**Color never carries meaning alone** (WCAG 1.4.1): every status, flag, item state, tone, cue and selected state also has a text label and an icon or shape difference.

**Color rules (0.8.0, brand direction A "Roast"):**
- **Links are always underlined.** `--color-text-link` against body text is only 2.51:1, under the 3:1 a link needs to be told from body text by color alone (WCAG 1.4.1), so the underline is required, everywhere (inline links, **every `<a class="btn">` "as link" button**, the tablet "Order {n}" open link). **One exemption (decided 2026-12-14): whole-row and whole-card links** (`a.row`, the navigation row; `a.ocard--summary`, the order card's summary variant) are **not underlined**, because the whole row or card is the link and there is no link text to underline. They keep what tells a person it opens: the focus ring around the whole row or card and the trailing chevron (`chevron-right`). The exemption covers only those two; a link inside a row or card, or a button that navigates, is underlined as usual. The link color passes 4.5:1 on every surface and tint (lowest 4.80, on `--color-surface-disabled`), so there is no "never on selected rows" placement rule.
- **One blue.** Links and the focus ring are the same value (`--palette-steam-700`), so the palette has one blue for "you can act or you are here", plus the slate of the info tone and the Received status.
- **Hover and pressed darken.** Primary: `--color-action-primary` to `-hover` to `-active`, each a visibly darker step (1.30:1 apart); destructive the same (1.29:1 apart). It was already darker before 0.8.0, so the rule is unchanged; destructive pressed was the same value as hover until 0.8.0 and is now its own step.
- **`--color-success-text` only on `--color-success-subtle`, `--color-surface`, `--color-bg-page` and `--color-surface-sunken`** (5.17, 5.73, 5.33, 4.96). **Never on `--color-selected-bg` / `--color-action-primary-subtle` (4.38) or `--color-surface-disabled` (4.27): both fail 4.5:1** (QA issue 4). The same rule covers `--color-success-strong` used as text. Use `--color-text` or `--color-text-muted` there.
- **`--color-brand-accent` is never text, a control, an edge or a carrier of meaning** (1.97:1 on surface, 1.83:1 on page). It appears only in the logo, the app icon and the favicon, on `--color-surface-inverse` (8.21:1). Nothing in the apps' screens uses it.
- **Status colors with icon and label.** Being made is plum and Picked up is brown (owner decision, reconfirmed). Received (slate) and Being made (plum) are near-equal in lightness (7.18 and 7.28 against white), so a person with low color vision cannot tell them by color: the icon (`inbox` against `coffee`) and the word always carry the difference. Never remove the icon or label, and never shrink them.
- **Disabled text is exempt, but only for a control or price that carries no reason** (`--color-text-disabled` 3.29 on `--color-surface-disabled`, WCAG 1.4.3 inactive component). It is never used for text a person must read. **A blocked ("can't be chosen") option row (decided 2026-12-14, QA rebrand issue 3):** the option's **name is `--color-text` on `--color-surface-disabled`** (12.06, T9), the **reason line is `--color-text-muted`** (4.81, T15), and **only the control (the radio or checkbox indicator) and the price use the disabled colors** (`--color-text-disabled`); the price carries no reason, so it keeps the exemption. The name is not disabled-colored because it is what the person reads to learn which option is unavailable. Same for any blocked row whose name carries the meaning.
- **Not relied on:** `--color-border-subtle` and `--color-countdown-track` (1.32 on surface; decorative; never the only edge of a control; the countdown time is text), `--color-brand-accent`, `--color-scrim` and shadows.

#### Contrast pairs relied on (WCAG 2.2 AA)

Text needs 4.5:1; large text, UI parts, borders, focus rings and icons need 3:1. **All ratios below were recomputed in 0.8.0 for the Roast palette by QA's script** (`docs/qa/level-brew-brand/contrast/a-final-values.md`, 121 pairs, no pair fails, thinnest margin 0.30 over its threshold; it is the authority for this table) from WCAG relative luminance (sRGB channels linearized) and **rounded down** (truncated) to two decimals, never rounded up. Six numbers differ from the printed values in the brand file because that file rounded them to nearest; the rounded-down figures are used here: 12.06, 7.26 (twice), 5.97 (twice), 6.53. Pair ids (T1, U10a ...) are QA's, so a number can be traced. Before 0.8.0 the table held the neutral-blue palette's numbers; they are history (changelog rows 0.2.0, 0.3.1).

**Text pairs**

| Foreground | Background | Ratio | Passes | QA id |
| --- | --- | --- | --- | --- |
| `--color-text` | `--color-surface` | 16.23 | AA, AAA | T1 |
| `--color-text` | `--color-bg-page` | 15.08 | AA, AAA | T2 |
| `--color-text` | `--color-surface-sunken` / `--color-neutral-subtle` / `--color-item-refunded-bg` | 14.03 | AA, AAA | T3 |
| `--color-text` | `--color-selected-bg` / `--color-action-primary-subtle` (selected row, secondary hover) | 12.39 | AA, AAA | T4 |
| `--color-text` | `--color-info-subtle` / `--color-item-swapped-bg` (info and closed banners, "new" cue tag) | 13.81 | AA, AAA | T5 |
| `--color-text` | `--color-success-subtle` (success banners, phone Ready alert) | 14.63 | AA, AAA | T6 |
| `--color-text` | `--color-warning-subtle` / `--color-flag-bg` / `--color-attention-bg` (incl. swap-or-refund notices, sound off banner, "Check this order" tag) | 14.02 | AA, AAA | T7 |
| `--color-text` | `--color-error-subtle` / `--color-item-unavailable-bg` | 13.55 | AA, AAA | T8 |
| `--color-text` | `--color-surface-disabled` (a blocked option's name; also any text on a blocked surface) | 12.06 | AA, AAA | T9 |
| `--color-text-muted` | `--color-surface` | 6.47 | AA | T10 |
| `--color-text-muted` | `--color-bg-page` | 6.02 | AA | T11 |
| `--color-text-muted` | `--color-surface-sunken` / `--color-neutral-subtle` / `--color-item-refunded-bg` | 5.60 | AA | T12 |
| `--color-text-muted` (option price on a selected row, phone P2) | `--color-selected-bg` | 4.94 | AA | T13 |
| `--color-text-muted` | `--color-attention-bg` / `--color-warning-subtle` (timestamps and blocked reasons on a change-attention card or inside a notice) | 5.59 | AA | T14 |
| `--color-text-muted` | `--color-surface-disabled` (reason text on a "can't be chosen" option) | 4.81 | AA | T15 |
| `--color-text-muted` | `--color-info-subtle` ("Marked at" line in an info banner) | 5.51 | AA | T16 |
| `--color-text-muted` | `--color-success-subtle` (timestamps inside the phone Ready alert) | 5.83 | AA | T17 |
| `--color-text-muted` | `--color-error-subtle` (meta in an error banner) | 5.40 | AA | T18 |
| `--color-text-on-fill` | `--color-action-primary` / `-hover` / `-active` | 8.25 / 10.89 / 14.13 | AA, AAA | T19 to T21 |
| `--color-text-on-fill` | `--color-action-destructive` / `-hover` / `-active` | 7.26 / 10.10 / 13.04 | AA, AAA | T22 to T24 |
| `--color-text-on-fill` | `--color-status-received` / `-being-made` / `-ready` / `-picked-up` / `-cancelled` | 7.18 / 7.28 / 6.04 / 6.82 / 7.26 | AA | T25 to T29 |
| `--color-action-primary` (as text: secondary button label) | `--color-surface` / `--color-bg-page` | 7.83 / 7.28 | AA | T30, T31 |
| `--color-action-primary` (as text) | `--color-action-primary-subtle` (secondary hover) | 5.97 | AA | T32 |
| `--color-action-primary` (as text) | `--color-surface-sunken` | 6.77 | AA | T33 |
| `--color-action-primary` (as text: quiet "Close", secondary button in a banner) | `--color-info-subtle` / `--color-success-subtle` / `--color-error-subtle` | 6.66 / 7.06 / 6.53 | AA | T34a to c |
| `--color-action-primary` (as text: "Got it") | `--color-warning-subtle` / `--color-attention-bg` | 6.76 | AA | T35 |
| `--color-text-link` (always underlined) | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 6.46 / 6.00 / 5.58 | AA | T36 to T38 |
| `--color-text-link` | `--color-selected-bg` | 4.93 | AA | T39 |
| `--color-text-link` | `--color-info-subtle` / `--color-success-subtle` / `--color-error-subtle` | 5.49 / 5.82 / 5.39 | AA | T40a to c |
| `--color-text-link` | `--color-warning-subtle` / `--color-attention-bg` | 5.58 | AA | T41 |
| `--color-text-link` | `--color-surface-disabled` (the lowest link ratio) | 4.80 | AA | T42 |
| `--color-text-inverse` | `--color-surface-inverse` | 15.08 | AA, AAA | T43 |
| `--color-info-text` | `--color-info-subtle` | 5.80 | AA | T44 |
| `--color-info-text` | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 6.81 / 6.33 / 5.89 | AA | T45a to c |
| `--color-success-text` | `--color-success-subtle` | 5.17 | AA | T46 |
| `--color-success-text` | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` (**only these four backgrounds**) | 5.73 / 5.33 / 4.96 | AA | T47a to c |
| `--color-success-text` | `--color-selected-bg` / `--color-surface-disabled` (**forbidden**) | 4.38 / 4.27 | **Fails** | role matrix (QA issue 4) |
| `--color-warning-text` | `--color-warning-subtle` (1-minute warning line) | 6.49 | AA | T48 |
| `--color-warning-text` | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 7.52 / 6.98 / 6.50 | AA, AAA on surface | T49a to c |
| `--color-error-text` | `--color-error-subtle` | 5.76 | AA | T50 |
| `--color-error-text` | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 6.90 / 6.41 / 5.96 | AA | T51a to c |
| `--color-neutral-text` | `--color-neutral-subtle` | 5.60 | AA | T52 |
| `--color-item-swapped-text` | `--color-item-swapped-bg` | 5.80 | AA | T53 |
| `--color-item-refunded-text` | `--color-item-refunded-bg` | 5.60 | AA | T54 |
| `--color-item-unavailable-text` | `--color-item-unavailable-bg` | 5.76 | AA | T55 |
| `--color-text` | `--color-brand-accent` (text on an accent chip: brand board chrome only, never in the apps) | 8.21 | AA, AAA | T56 |
| `--color-text-disabled` | `--color-surface-disabled` (only a blocked option's control and price, which carry no reason) | 3.29 | Exempt (disabled, 1.4.3); never used for text the person must read, so never a blocked option's name or reason | T57 |

**UI-part pairs (3:1)**

| Part | Against | Ratio | QA id |
| --- | --- | --- | --- |
| `--color-border-control` (input, stepper, option edges) | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 4.42 / 4.11 / 3.82 | U1 to U3 |
| `--color-border-control` | `--color-selected-bg` / `--color-warning-subtle` / `--color-info-subtle` (edges on tinted rows) | 3.37 / 3.82 / 3.76 | U4a to c |
| `--color-focus` ring | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 6.46 / 6.00 / 5.58 | U5a to c |
| `--color-focus` ring | `--color-selected-bg` (focused option row) | 4.93 | U6 |
| `--color-focus` ring (controls inside tinted banners and notices) | `--color-warning-subtle` / `--color-info-subtle` / `--color-success-subtle` / `--color-error-subtle` (neutral-subtle is the sunken value, 5.58) | 5.58 / 5.49 / 5.82 / 5.39 | U7a to d |
| `--color-focus` ring | `--color-surface-disabled` (focused "can't be used" control) | 4.80 | U8 |
| `--color-focus-inverse` ring | `--color-surface-inverse` | 9.34 | U9 |
| `--color-action-primary` (primary fill, secondary-button edge) | `--color-bg-page` / `--color-surface` / `--color-selected-bg` | 7.28 / 7.83 / 5.97 | U10a to c |
| `--color-action-primary` (primary fill, secondary-button edge) | `--color-surface-sunken` / `--color-attention-bg` / `--color-warning-subtle` | 6.77 / 6.76 / 6.76 | U11a, b |
| `--color-action-primary` (secondary-button edge in banners) | `--color-info-subtle` / `--color-success-subtle` / `--color-error-subtle` | 6.66 / 7.06 / 6.53 | T34a to c |
| `--color-selected-border` | `--color-selected-bg` / `--color-surface` | 5.97 / 7.83 | U12 |
| `--color-warning-strong` / `--color-flag-border` / `--color-flag-icon` / `--color-attention-border` | `--color-warning-subtle` (same as flag and attention fill) | 4.94 | U13 |
| the same amber | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 5.72 / 5.32 / 4.95 | U14a to c |
| `--color-info-strong` icon and banner edge; "new" cue tag edge | `--color-info-subtle` | 5.80 | U15 |
| `--color-info-strong` as the "new" attention card edge | `--color-surface` / `--color-bg-page` / `--color-surface-sunken` | 6.81 / 6.33 / 5.89 | T45a to c |
| `--color-success-strong` icon and banner edge | `--color-success-subtle` / `--color-surface` | 5.17 / 5.73 | U16, T47a |
| `--color-error-strong` (field error border, icon) | `--color-error-subtle` / `--color-surface` | 5.76 / 6.90 | U17, T51a |
| `--color-neutral-strong` icon and banner edge | `--color-neutral-subtle` | 5.60 | U18 |
| `--color-status-received` fill | `--color-surface` / `--color-bg-page` / `--color-attention-bg` / `--color-surface-sunken` | 6.81 / 6.33 / 5.89 / 5.89 | U19a to d |
| `--color-status-being-made` fill | the same four | 6.91 / 6.42 / 5.97 / 5.97 | U20a to d |
| `--color-status-ready` fill | the same four | 5.73 / 5.33 / 4.95 / 4.96 | U21a to d |
| `--color-status-ready` badge fill / `--color-success-strong` (phone Ready alert edge) | `--color-success-subtle` | 5.17 / 5.17 (the same moss on the same fill) | U22 |
| `--color-status-picked-up` fill | `--color-surface` / `--color-bg-page` / `--color-attention-bg` / `--color-surface-sunken` | 6.47 / 6.02 / 5.59 / 5.60 | U23a to d |
| `--color-status-cancelled` fill | the same four | 6.90 / 6.41 / 5.96 / 5.96 | U24a to d |
| `--color-countdown-fill` / `-fill-low` | `--color-countdown-track` | 5.89 / 4.31 (bar is decorative; time left is always text) | U25, U26 |
| `--color-brand-accent` (the level line in the icon and logo) | `--color-surface-inverse` | 8.21 | U27 |

The focus ring and the link share one value (`--palette-steam-700`). An earlier draft of the focus ring used a slightly lighter blue (`#0868A0`); its lowest ratio was 4.23 (on `--color-surface-disabled`), still above 3:1, but the two blues were nearly identical, so the palette keeps one (4.80 lowest). The 4.35 in the brand file was that draft's value on `--color-selected-bg` only.

Not relied on for contrast: `--color-border-subtle` and `--color-countdown-track` (1.32 on surface; decorative dividers, card edges and the countdown bar only), `--color-brand-accent` on surface (1.97) or page (1.83), `--color-scrim`, shadows, and the tinted fills behind tags and banners (the text, icon and edge carry them). Link against body text is 2.51:1, which is why links are always underlined. Large-text relaxations are not used anywhere: Title at 600 weight is treated as normal text.
