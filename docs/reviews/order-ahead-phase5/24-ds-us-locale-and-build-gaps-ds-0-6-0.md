**Agent role:** design-systems  
**Task:** US locale and build gaps, DS 0.6.0 (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Design system 0.6.0: Part A finished, Part B decided, `tokens.css` untouched

**What I found when I resumed:** the earlier run had done almost all of Part A (0.5.0), including the checkout table rows 195–205 in `patterns.md`. What was left was US spelling in the README's QA and reuse-ladder tables. Part B adds rules and a page-header slot, so the system is now at **0.6.0** (a minor bump), with a changelog row and a "Reuse-ladder decisions (0.6.0)" table in the README.

**Files changed** (all under `/Users/ranjit/dev/git/cafe-apps/docs/design-system/`):
- `README.md`
- `components.md`
- `patterns.md`
- `features/order-ahead-phone.md`
- `features/order-ahead-tablet.md`

I did not touch `tokens.css` or anything in `docs/ui/`.

### Part A: what changed, by file and section
- **`README.md`:**
  - Header and "Language and format": `en-US`, "Canceled", "cart", "anymore", "to continue", "$" amounts, and which names stay unchanged.
  - Typography: the 12-hour time note.
  - Focus: time units never break.
  - Colour section renamed "Color"; the status colors line now ends "Canceled red".
  - The 0.5.0 changelog row.
  - This session fixed the remaining prose in the QA #13, QA #4, board-label and 0.2.0/0.3.0/0.4.0 reuse-ladder rows ("Color", "Canceled", "labeled", "color", "cart", "behavior") and the status badge contrast row ("canceled").
- **`components.md`:**
  - §1 "Canceling…" and "Back to cart".
  - §3 dropdown times.
  - §6 cart wording.
  - §7 "Canceled {time}".
  - §8: the badge and reason tables, slot 8, the new "Times on one line" rule, and the do/don't examples now in 12-hour times.
  - §13 example time.
- **`patterns.md`:**
  - §1 "Cart ({count})" and the "Times" paragraph.
  - §5 "Back to cart".
  - §6 cart messages.
  - §10 checkout table: the `basket` key is kept, "Back to cart", "Your cart is saved", "anymore", "to continue".
  - §11 "canceled".
  - §16 example time.
  - §19.1 and §19.3 `lang` are `en-US`.
- **Feature specs:** both cite contract rev 5 and flows rev 2026-12-07b. Copy quotes are updated; copy keys (`basket.*`, `status.cancelled`, …) are kept. The tablet spec has the time fit list and row OC-48; the phone spec has the P4-2 time options.
- **Fit check:**
  - On the narrowest tablet card (240 px of text), "Ready around 12:45 PM", "Start by 12:45 PM" and "Next start by 12:45 PM" fit on one line.
  - "Now ready around 12:45 PM." may wrap, but only before the time.
  - Timestamps wrap between items.
  - The T1 clock is a single unit and never wraps.
  - The phone's P4 dropdown (native select) fits easily.
  - The rule I added: each time plus AM/PM is one unit. Keep the U+202F space, and Build may put `nowrap` on the time value only, never on the line. The 0.3.1 rule that badges, tags and flags wrap is unchanged.
- **Done check:** a search outside `tokens.css` finds "Cancelled", "basket", "colour", "behaviour" and "en-GB" only in:
  - changelog rows (history);
  - `aria-labelledby`;
  - data keys (`Basket`, `basket`, `cancelled`) and token names.

  There are no 24-hour examples, no "any more", no "to carry on" and no "£".

### Part B: decisions, and what Build must change in code
Every decision goes with the approved preview. None needs a preview change.

1. **Zero offsets: decided.** A unitless `0` is now an allowed literal, with no token, for position offsets (`top`, `right`, `bottom`, `left`, `inset*`, and their start/end forms) and for resetting margin, padding or gap to nothing (README "How to use it", rule 1).
   - **Build:** the shared package theme or `utilities.css` generates `top-0`, `right-0`, `bottom-0`, `left-0`, `start-0`, `end-0`, `inset-0`, `inset-x-0`, `inset-y-0`, plus zero margin, padding and gap if missing.
   - The token-only check accepts a unitless `0` for these properties.
   - Remove the local patches in `apps/phone/src/index.css` and `apps/tablet/src/index.css`.
2. **List rows at 200% text: decided** (components.md §6, "Navigation row layout and large text"). The row splits into leading content (title, tag, secondary text, compact status) and a trailing group (price, or "View order", plus the chevron).
   - **Build, in `NavigationRow`:**
     - Make it a wrapping flex row with `gap-3`, items centered.
     - Leading content: `flex: 1 1 calc(var(--type-body-size) * 8)` and `min-inline-size: min(100%, calc(var(--type-body-size) * 8))`.
     - Trailing group: wrap price, `trailingText` and the chevron in one element with `flex: 0 0 auto`, `margin-inline-start: auto`, no internal wrap.
     - No `nowrap` on the leading content or the row.
   - At 200%, the trailing group wraps under the leading content, at the end, and the badge gets the full leading width. P1 then has no horizontal scroll.
3. **Tablet page header slot (DS-1): added** (patterns.md §1, "Tablet page header"). In order:
   - an optional leading slot: one secondary as-link, "Close" on T2 or "Back to orders" on T4 and T5;
   - the `<h1>`;
   - the clock (T1 only), directly after the heading;
   - a flexible space;
   - trailing items.

   The sticky top uses `top: 0`, `--z-banner`, a `--color-surface` bar with a bottom edge of `--border-width` `--color-border-subtle`, and the banners sit on that bar. Header padding is `--space-3` block and `--space-page-margin` inline, with gap `--space-target-gap`.
   - **Build, in `TabletPage`:**
     - Add a `leading` prop, an optional `clock` prop placed right after the `h1`, and a `flex-1` spacer before `headerItems`.
     - Add the surface bar and border; put the banners inside the bar.
     - Allow `tabIndex={-1}` or a ref on the `h1`.
   - Then replace `apps/tablet/src/components/SubPage.tsx` with `TabletPage`. Note that 0.5.0 said "clock at the inline end"; that wording is now corrected to match the previews.
4. **Tablet layouts: the preview is right in all five cases.**
   - **T1 header:** as in item 3.
   - **T2 (components.md §7, "Detail layout"):**
     - Use two columns: main `minmax(0, 2fr)` holds the status, start-by line and items; side `minmax(var(--layout-order-card-min-width), 1fr)` holds the money block, the refusal banner, then the actions, with the primary full width.
     - Column gap `--space-6`, gap inside a column `--space-5`. It falls back to one column (main, then side) when the card is narrower than 2 × card-min-width + `--space-6`.
     - No heading inside the card: the `<article>` is labeled by the page `<h1>`.
     - Item rows get a new `actions: 'below' | 'trailing'` placement. With `trailing`, the price and "Mark unavailable" sit on the item's own row (gap `--space-target-gap`) and wrap under the text when narrow.
     - **Build:** add a `detail` layout to `OrderCard` and the `trailing` placement to `ItemRow`.
   - **T4 summary (§7, "Summary variant look"):**
     - "Order {n}" at `text-display font-bold font-numeric`, not underlined.
     - Name at title size, semibold.
     - Last part of the card: `chevron-right` in `--color-action-primary`, aligned to the end.
     - Gap `--space-3`, hover `--color-surface-sunken`.
   - **"Next start by" (patterns.md §16):**
     - It sits in the same wrapping row as the `h2`; the cue tag follows it.
     - Row gap `--space-2`, column gap `--space-target-gap`, items centered.
     - It is a `<p>` after the `h2`, not inside it.
     - **Build:** move the summary and cue into a flex-wrap row alongside the heading in `CollapsibleGroup`.
   - **Blocked reason (§7, "Actions area layout"):** in `BaristaActions`, give `BlockedReasonLine` `flex: 1 1 0` and `min-width: calc(var(--type-body-size) * 6)`. Put the reason and the buttons in one wrapping row aligned to the end, with Undo using `margin-inline-end: auto`. The reason then sits beside the button and gets its own line only at 200% text on narrow cards. Dialogs keep the reason on its own line.
5. **Phone layouts: the preview is right in both cases.**
   - **P6 (§7, anatomy 1):** the phone header is a column. "Order {n}", then "for {first name}" on its own line at `--type-title-size`, `--font-weight-regular`, `--line-height-heading`, gap `--space-1`. **Build:** in `OrderCard`, when `header='phone'`, use `flex-col gap-1` and `text-title` for the name.
   - **P7 (§6, "List inside a card"):** rows inside a card have no inline padding and no fill of their own. Block padding, min height, dividers and the hover fill stay. The focus ring moves outside the row, using `--focus-ring-offset`. **Build:** add an inset or "in card" option to `List` or `NavigationRow` that sets `px-0` and a transparent background, and use it in `YourOrders`.
6. **Alert sounds** (patterns.md §12.1, placeholder until the rebrand). I followed tablet flow §2.5 rule 4: there are **two** sounds, and arrival and start-by share one. Your brief asked for arrival and start-by to differ; the flow wins, and their cue text already tells them apart. If you want three sounds, UX needs to change rule 4.

   | | Sound A (arrival and start-by, once) | Sound B (change to check, and every 60 s while one waits) |
   | --- | --- | --- |
   | Notes | Sine: 660 Hz for 180 ms, 20 ms gap, then 990 Hz for 280 ms | Triangle: 880 Hz, 660 Hz, 440 Hz for 160, 160 and 300 ms, 30 ms gaps |
   | Total length | About 0.5 s | About 0.7 s |
   | Peak gain | 0.4 | 0.3 |
   | Envelope | 15 ms rise, then exponential fall to silence | Same |

   - **Telling them apart without looking:** three differences at once, any one is enough: note count (two or three), direction (up or down) and tone (smooth or buzzy). All notes are between 440 and 990 Hz.
   - **Rules:**
     - Never overlap or stack. If both are due, play B, then A 250 ms after B ends.
     - The reminder timer restarts from the last B.
     - Nothing plays on reload restores, sound off, or the events the flow excludes.
   - **Volume:** the app plays at the fixed levels and has no volume control. The café sets the tablet's volume at setup so B is audible over the espresso machine from about 3 m.
   - **Build, in `apps/tablet/src/device/sound.ts`:**
     - Make B use a `triangle` waveform at gain 0.3 and the timings above.
     - Adjust A's timings and the 15 ms attack.
     - Add the no-overlap queue and the reminder-timer reset.

### `tokens.css`
It is byte-identical, and nothing in Part B needs a token. At its next real change, fix these comments and bump its header from 0.3.1 (now listed in the README header):
- "colour" on lines 10, 18, 146, 251 and 299;
- "centred" on line 219 and "behaviour" on line 259 (both missed in the 0.5.0 list);
- line 24 still points to the README section by its old heading, "Colour".

### For the other agents
- **UI:** nothing to change; the rules match the previews. One leftover: frame T1-5 still says "1 change to check", but the copy is "1 order to check" (Build's M7).
- **Build:** besides the code changes above, mirror the system version as 0.6.0.
- **Deprecations:** none.
- **Assumptions:** the sound values are placeholders. The 6× and 8× body-size floors are ratios of an existing token, not new values.
- **Open questions:** none that block. If you want arrival and start-by to sound different, UX needs to change tablet flow §2.5 rule 4.
