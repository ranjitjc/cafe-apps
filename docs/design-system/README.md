# LEVEL Brew design system

**Version:** 0.8.0 (2026-12-14). **Brand applied: direction A "Roast"** (owner decision). `tokens.css` changed in 0.8.0 for the first time since 0.3.1 (palette, role values, radius, shadow tint, font stacks, two new roles: `--color-brand-accent` and `--font-family-display`); **no role was removed or renamed**, so every design and the code keep working by name, but every color, radius and font changes, so preview copies in `docs/ui/` must be re-copied (done for the two copies in 0.8.0) and Build regenerates its tokens. `tokens.css` was unchanged in 0.3.2 to 0.7.0. `components.md` and `patterns.md` read 0.8.0. **Code is at 0.8.0** too (`packages/design-system`: `version.ts`, `package.json` and the tests; Build bumped it, reported 2026-12-14), so docs and code are at the same version. The version test needs the docs at least at the code's version, with a changelog row for it. 0.8.0 is the brand (see the 0.8.0 row and "Build checklist for 0.8.0" in `docs/reviews/level-brew-brand/07-design-systems-apply.md`). Code packages are `@levelbrew/*` (the old `@kirks/*` scope appears only in history rows).
**Owner:** Design Systems agent. Only Design Systems writes in `docs/design-system/`. UI reads and follows it; Build mirrors it in `packages/design-system/` under the same token and component names.
**Used by:** customer phone app (`order-ahead-phone`) and counter tablet app (`order-ahead-tablet`).
**Built against:** order contract **revision 6** (the product name "LEVEL Brew" only, no behavior change, on top of revision 5: US English wording and the §3 `{time}` rule, and revision 4 with its Phase 4 and Phase 5 clarifications), the glossary and the rename change list (`docs/ux/order-ahead/`, `rename-to-level-brew.md`); phone and tablet flows carry the **rebrand revision 2026-12-12a** (name only; the behavior revisions below are unchanged); brand: `docs/brand/level-brew/direction-a-final-values.md` (+ `.json`), QA's recomputation `docs/qa/level-brew-brand/contrast/a-final-values.md` (the authority for the contrast tables below), Build's fonts report `docs/reviews/level-brew-brand/06-build-fonts.md`; phone flow at **Phase 6, revision 2026-12-09a** (change log §11; 09a adds the cart loading states P3-12, P3-12a, P3-12b and their keys, 0.6.12), built on **Phase 5, revision 2026-12-07e** (07b US English, 07c §5.4 rule 3, §6 item 6, §4.9a and states P3-11, P3-11a, P6-27 to P6-29, P6-C9, P2-13; 07d §5.4 rules 3 to 5 and §5.4.2, which answer the 0.6.2 open questions, 0.6.4; 07e §5.4.2 and §6 items 4 and 6: P6-14 and P6-16 focused on every route, P6-S2 → P6-15 focus, P6-N9 not announced, 0.6.5), and the tablet passcode step (`docs/ux/order-ahead-tablet/passcode.md` and flow, **revision 2026-12-10d**; states T0-2 to T0-17; 0.7.0), and tablet flow at **Phase 5, revision 2026-12-07e**, including §2.15 at **2026-12-07e** (inline order messages, 07c; focus rule 2's main-action order, 07d; focus rule 5, a card leaving the board, 07e; change log §10; tablet state IDs T0-1 to T6-5, T1-9, OC-1 to OC-48; phone adds P6-S5).

**Language and format (0.5.0):** US English, `lang` **`en-US`** on both apps (document, manifest, notifications). Copy uses "Canceled", "cart", "anymore", "to continue"; prose here uses US spelling ("color", "behavior", "center"). Times are 12-hour `en-US` ("7:30 AM", "12:45 PM"), and "AM"/"PM" never wraps away from its time (components.md §8, "Times on one line"). Money is "$4.60", "+$0.50", "$1,020.00", never "US$". **Names that don't change:** copy keys (`status.cancelled`, `basket.heading`), data keys (`cancelled`, the internal checkout state `Basket`) and token names (`--color-status-cancelled`) keep their spelling; they are never shown.

**Versioning (0.x):** *patch* (0.3.x) for wording and clarifications that change no design and no code; *minor* (0.x.0) for anything added (token, component, variant, option, pattern) or any rule change that makes designs or code change; from 1.0, *major* for removing or renaming anything in use (always through **Deprecated** first). Every change gets a changelog row.

## What this is

One set of tokens, components and patterns shared by both order-ahead apps, so the phone and the tablet look and behave the same apart from size. It is deliberately small: only what order-ahead needs.

| File | What's in it |
| --- | --- |
| [`tokens.css`](./tokens.css) | Every raw value, once, as a CSS custom property. Palette tokens (`--palette-*`) are private; everything else is a role token. |
| [`components.md`](./components.md) | The component catalog: purpose, anatomy, variants, states, tokens, accessibility, content rules, do and don't. |
| [`patterns.md`](./patterns.md) | Recurring combinations: layouts, forms, empty / loading / error / outcome messages, undo, confirmations, offline and closed, checkout states, timed choice, attention (with the tablet's order sounds, still a placeholder: the rebrand did not change them), announcements, lists of orders, blocked controls, collapsible group, start screen, tablet message strip, and the phone app's manifest, app icon, notification and favicon spec (the real LEVEL Brew icon since 0.8.0). |
| [`features/order-ahead-phone.md`](./features/order-ahead-phone.md) | Component spec for the customer phone app: every screen and state ID mapped to components, variants, tokens and copy. |
| [`features/order-ahead-tablet.md`](./features/order-ahead-tablet.md) | Component spec for the counter tablet app: every screen and state mapped the same way. |
| [`features/order-ahead-tablet-passcode.md`](./features/order-ahead-tablet-passcode.md) | Component spec for the tablet's barista passcode step (T0-2 to T0-17), added in 0.7.0. |

### How to use it

1. **Use role tokens only.** Name `--color-text-muted`, `--space-4`, `--radius-md` and so on. Never a raw value, never a `--palette-*` token.
   **One allowed literal: `0` (0.6.0).** A unitless `0` is not a design value: it means "flush to the edge" or "nothing". It may be written as is, with no token, for **position offsets** (`top`, `right`, `bottom`, `left`, `inset`, `inset-inline`, `inset-block`, and their start/end forms: sticky headers and bars, the toast region, the dialog scrim) and for **resetting** margin, padding and gap to nothing (as in the button's padding `0 var(--space-4)`). No other number, and no `0` with a unit, is allowed without a token. There is no `--space-0` token and none is needed. Build: the shared package's theme generates the zero utilities (`top-0`, `right-0`, `bottom-0`, `left-0`, `start-0`, `end-0`, `inset-0`, `inset-x-0`, `inset-y-0`, and zero margin, padding and gap if missing), and the token-only check accepts a unitless `0` for these properties.
2. **Pick a component before you draw anything.** Check the feature spec, then `components.md`, then `patterns.md`. If nothing fits, mark the need **Proposed addition** and Design Systems decides (reuse ladder: existing part, variant, composition, new variant, new token, new component).
3. **Set the device.** The tablet app sets `data-device="tablet"` on `<html>`. That switches the size tokens (type, targets, spacing); nothing else changes. The phone app sets nothing.
4. **Words come from UX.** Status, flag, item-state and reason labels come from the order contract (section 6) by key and are fixed text. All other copy comes from the UX copy decks. This system quotes copy exactly and never writes it.
5. **HTML previews (UI, decided in 0.3.0).** A preview folder in `docs/ui/<feature>/` may link a local copy of `tokens.css` and a shared `preview.css` with relative paths, so previews open offline by double-click. Rules: (a) the copy is **byte-identical to `docs/design-system/tokens.css`** (since 0.8.0 with no extra provenance comment: the file's own header names the system and the version, and a byte-identical copy can be checked by a plain compare); nothing in it may differ; (b) re-copy it whenever `tokens.css` changes (the changelog says when; 0.3.0 did not change it; 0.3.1 changed comments only, which still needs a re-copy because the copy must be identical; 0.8.0 changed the values and re-copied both); (c) `preview.css` belongs to UI, uses role tokens only in the part that draws the app (raw sizes only in clearly marked preview chrome: frames, labels, notes), and is never a source for Build: Build implements from this folder; (d) previews never add or override a token.

### Decisions this system stands on

- **Brand (0.8.0): LEVEL Brew, direction A "Roast", chosen by the owner.** It replaces the neutral starting point (brief decision 10). Values are final and QA-verified; roles keep their names (restyling again means changing `--palette-*` values and re-checking the contrast table, not renaming roles). No coral. Links and the focus ring are **one blue** (`--palette-steam-700`).
- **The name shows only on the app icon, the Home Screen label and page titles.** No in-app wordmark and no app bar (UX rename change list). The wordmark exists as logo artwork in `docs/brand/level-brew/`, not in the apps.
- **Status colors, confirmed again by the owner in 0.8.0:** Received blue (slate), **Being made plum** (was violet), Ready green (moss), **Picked up brown** (was gray), Canceled red (cherry). Every status keeps its icon and label; Received and Being made are near-equal in lightness, so the icon and label carry the difference (never shrink or drop them).
- **`--color-brand-accent` (0.8.0), decoration only:** the gold level line in the logo, app icon and favicon. Never text, never a control edge, never meaning (1.97 on surface, 1.83 on page: it would fail).
- **Icons, decided:** Lucide (see "Icons").
- **"Mark unavailable" confirm, decided:** a confirm dialog with a **primary** (not destructive) confirm (T3, T6).
- **Tablet sizes, confirmed:** 56 px minimum targets, 60 px controls.

---

## Foundations

One file per foundation, in `foundations/`. Read only the one you need.

- [Layout](foundations/01-layout.md) (4 KB)
- [Typography](foundations/02-typography.md) (6 KB)
- [Color](foundations/03-color.md) (16 KB)
- [Spacing](foundations/04-spacing.md) (1 KB)
- [Targets and sizing](foundations/05-targets-and-sizing.md) (1 KB)
- [Shape and depth](foundations/06-shape-and-depth.md) (1 KB)
- [Focus](foundations/07-focus.md) (1 KB)
- [Motion](foundations/08-motion.md) (1 KB)
- [Icons](foundations/09-icons.md) (3 KB)

## Open questions (0.6.2): all answered

None open. All three were answered by UX in **phone flow 2026-12-07d** with the defaults below, and are built into 0.6.4 (components.md §9 and §12; phone spec rows P3-7, P6-17, P6-18, P6-26):

| 0.6.2 Q | Answer (phone flow 2026-12-07d) | Where it lands |
| --- | --- | --- |
| 1 `a11y.cancelled` after a focused message | **Polite**, sent only after focus has moved to the message, after P6-26, P6-C6 or P2-12; never assertive (§5.4 rule 5, §5.4.1, §6 item 4) | components.md §9 rule "Follow-on announcements", §12 "Follow-on announcements"; phone spec P6-26 |
| 2 P3-7 connection dropped | **Focused** ("Urgent (focus)"), also when reached from P5-15 (§5.4.2, §6 item 6) | components.md §9 Focused row, §12; phone spec P3-7 |
| 3 P6-18 from "Refund this item" | **Focused** however it's reached (§5.4.2, §6 item 6). Also decided: P6-17 is focused only when it closes a swap picker or swap mode, otherwise polite (silent banner, polite region) | components.md §9 Focused and Silent rows, "Never switch modes"; §12; phone spec P6-17, P6-18 |

The questions as raised (kept for history):

1. **Priority of `a11y.cancelled` after a focused message (P6-26, P6-C6).** Phone flow §5.4.1 makes it urgent (assertive), sent "straight after the focused message". An assertive announcement can cut off the focused message while it is still being read (TalkBack and JAWS interrupt for assertive). *Default:* send it after focus has moved, through the **polite** region, so it queues behind the message.
2. **P3-7 (connection dropped, not charged).** The preview and patterns.md §10 move focus to its banner, but phone flow §5.4.2 and §6 item 6 don't list it, so it is neither focused nor announced in the flow. *Default:* focused, like P3-8 (same moment, same place); UX adds `checkout.connection_dropped` to §5.4.2 as "Urgent (focus)" and P3-7 to §6 item 6.
3. **P6-18 reached straight from "Refund this item"** (not from a closing picker). Phone flow §5.4.2 says `refund.already` is polite; the preview draws it focused, as for the other refused customer actions (P6-26 to P6-28). *Default:* focused (no `role`, `tabindex="-1"`), and UX changes the §5.4.2 row to "Urgent (focus)".

**Before 0.6.2:** none open. The 0.4.0 copy check (manifest `name` and `short_name`, the cafe's name at the time) was confirmed by UX in phone flow 2026-12-05c (`app.name`, `app.short_name`). Every 0.2.0 question is answered and built in (below). The 0.4.0 app icon is a neutral placeholder under brief decision 10 (no brand), not a new visual direction: it reuses the existing primary blue and white and an icon already in the set.

Assumptions: light theme only (no dark mode); US English (`en-US`) per contract A10, revision 5; 12-hour `en-US` times per contract §3 and A8; US dollars per contract A9.

**Resolved in 0.3.0 (0.2.0 questions 1 to 8, answered by UX in flow revision 2026-12-04b):**

| 0.2.0 Q | Answer | Where it lands |
| --- | --- | --- |
| 1 Tablet state IDs | Rows now have IDs (T0-1 to T6-5, T1-9, OC-1 to OC-47) | `features/order-ahead-tablet.md` refers to rows by ID |
| 2 Tablet "time's up" rendering | "Swap or refund needed. Waiting for {first name}" (`offline.times_up.flag`), then "Time's up. Waiting to reconnect." as its own next line | components.md §8 slot 6, §13; patterns.md §11; tablet spec OC-38 |
| 3 ASAP ready-by after a moved time passes | "Ready around {time}" with the moved time, alongside Running late | components.md §8 "Ready-by line rule"; phone P6-19, tablet OC-25 |
| 4 Later today on load | Collapsed on load, then kept for the session | patterns.md §14, §16; tablet T1c-1, T1c-2 |
| 5 Tablet refusals | Cleared on the barista's next action, never by a timer | components.md §7 "Action refused"; patterns.md §18; tablet T1f-1, T1f-3 |
| 6 Success banners dismissible | Yes, "Close" (`common.close_message`, "Close message") | components.md §9 Success row; patterns.md §6; phone P6-14, P6-16 |
| 7 T4 empty text key | `finished.empty` | tablet spec T4-1 |
| 8 Tablet §3.2 preamble | Timestamps on every card; money T2-only | components.md §7 anatomy 5 and 6, §8 slot 8; tablet spec §3.2 |

Resolved since 0.1.0: Q1 brand (neutral stands), Q2 status colors (kept), Q3 icon set (Lucide), Q4 Mark unavailable confirm (primary confirm), Q5 announcement words (UX flows), Q6 Pickup overdue on the phone (info notice), Q7 countdown rules (round up, 1-minute warning), Q8 tablet size (56/60 px), Q9 several unavailable items (label once, notice per item).

---

## Changelog

The changelog is in [CHANGELOG.md](CHANGELOG.md) (one row per version; add new rows there).
