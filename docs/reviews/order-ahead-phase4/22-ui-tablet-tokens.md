**Agent role:** ui  
**Task:** Tablet tokens 0.3.1 and labels  
**Date:** 2026-12-04

---

The tablet previews are now on design system 0.3.1 and flow 2026-12-04d. Two things needed changing: the `tokens.css` copy, and the version labels in every file. The 0.3.1 rule check found nothing to fix in the designs, and 04d changed nothing in T4, T5 or T6.

All edits are in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/`. Open `index.html` first. Nothing was deleted.

**1. tokens.css re-copied** (`/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/tokens.css`)
- The provenance comment (lines 1–7) now says it is a copy of the 0.3.1 source, unchanged below the comment.
- Everything below it is the whole current `docs/design-system/tokens.css`, written out in full rather than patched line by line.
- **How I checked it:** I had no diff tool. The copy has 318 lines, which is the source's 310 plus the 8-line comment block. I then searched both files for exact text from the four changed passages and from the lines with long whitespace runs:
  - the 0.3.1 header line;
  - the `--color-selected-bg` 7.10 comment;
  - the `--color-success-subtle` "action-primary text 6.40" comment;
  - both changed reduced-motion comment lines;
  - the indented 6.40 focus-ring continuation line;
  - the indented "(tablet flow T1d)" continuation line;
  - the `--color-surface-disabled` line with no space before its comment.

  Each search matched 8 lines in the source and 8 in the copy.

**2. Check against the 0.3.1 rules: nothing differs, no design changes**
I read the 0.3.1 changelog row and the "QA Checkpoint 4 items addressed (0.3.1)" table in `README.md`, components.md §8 ("Key form" and "Badges, tags and flags wrap") and patterns.md §1 ("Sticky parts and focus" and "Large text"). I checked `preview.css` and every HTML file against them.
- **Key form:**
  - All status and item-state classes use the snake-case contract key: `badge--being_made`, `badge--picked_up`, `itag--item_refunded`.
  - No hyphenated status value appears anywhere; a search for `being-made`, `picked-up`, `item-refunded`, `swap-or-refund` and the other keys found nothing in the HTML.
  - The only `data-*` attribute in the markup is `data-device`.
- **Tag wrapping:** the `.badge` and `.tag` rules already follow the rule.
  - They have no `nowrap`, use `min-height` with `max-width: 100%`, and allow `overflow-wrap: anywhere`.
  - Content is aligned to the top, and the icon is centred on the first line.
  - Block padding is half of (minimum height minus one line), and edged tags (flag, new, change) also take the border width off it.
  - The status badge keeps its pill radius when it wraps; tags keep the small radius.
  - Rows that hold a title and a tag can wrap: `.ocard__head`, `.ocard__cue`, `.os-row`, `.os-flag`, `.item__title` and `.mrow__title`.
  - The only `nowrap` left is on `.btn`, `.sr-only` and `.ocard__num`, none of which the rule covers. No inline style overrides tag styling.
- **Scroll padding:**
  - `scroll-padding-top` reserves the sticky `.app-top`, which grows when banners show.
  - `scroll-padding-bottom` reserves the bottom-right toast while it shows.
  - Both add `--focus-ring-width` plus `--focus-ring-offset`.
  - The index's Build note says to measure these heights at runtime.
  - I confirmed that every in-screen toast (T5-6, T6-4, T1f-4) is a direct child of `.screen`, so the toast selector applies to it.

I added a "0.3.1 rule check" row to the QA table in `index.html` recording this.

**3. Revision labels**
- **What 04d changed (flow §10):**
  - The "Add 5 min" accessible name becomes "Add 5 min, Order {n}". It is already on every Add 5 min button (T1-5, OC-13, OC-25, OC-26).
  - On OC-32, "Total refunded {amount}" also shows during "Refund in progress". This is already in the 4th OC-32 panel.
  - The QA #4 item is phone only.
  - **Nothing in T4, T5 or T6 changed**, so I only relabelled `finished-today.html`, `menu.html` and `mark-unavailable-menu.html`.
- **"Built from" lines:** these three files moved from 2026-12-04c to 2026-12-04d. The other eight already cited 04d.
- **"Design system" lines:** moved from 0.3.0 to 0.3.1 in all 11 screen files. I confirmed this afterwards with a search across the folder.
- **`index.html`:** the Sources entry now says 0.3.1, and that the tokens changed in comments only and were re-copied whole. The "Where the flow and the component spec differ" section now says the 0.3.1 spec cites 04d, and lists what 04d changed.
- **`preview.css`:** I also changed its header comment from 0.3.0 to 0.3.1 so it matches; that was not in the brief.

I left the in-body history notes as they were, such as "Design Systems 0.3.0, question 7" and "copy deck 4.1 (flow 2026-12-04c)". They say where a past decision came from rather than which version the file is built from.

**Done means**
- **tokens.css identical below the comment:** met, checked as described in section 1.
- **Every file cites 2026-12-04d and 0.3.1:** met for all 11 screen files and the index; `preview.css` also says 0.3.1.
- **Nothing differs from the 0.3.1 rules:** met; the check found nothing to fix.

**Questions:** none. No proposed additions.
