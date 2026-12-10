# Design Systems report: tablet passcode step (design system 0.7.0)

Branch `claude/order-ahead-passcode`. Source: `docs/ux/order-ahead-tablet/passcode.md` and `flow.md`, revision 2026-12-10a. Author: Design Systems agent, 2026-12-10.

## Files changed or created

- `docs/design-system/README.md` (version 0.7.0, changelog row, files table, "Built against")
- `docs/design-system/components.md` (§2 text input, §9 banner, §13 countdown; header 0.7.0)
- `docs/design-system/patterns.md` (§2 pointer, §17 start screen, new §20 "Passcode step (tablet)"; header 0.7.0)
- `docs/design-system/features/order-ahead-tablet.md` (header, rows T0 and T0-1 point to the new spec)
- `docs/design-system/features/order-ahead-tablet-passcode.md` (new: T0-2 to T0-16)
- `docs/reviews/order-ahead-passcode/02-design-systems-spec.md` (this report)
- `tokens.css` not touched.

## Reuse ladder: what I checked and decided

| Need | Checked | Rung | Decision |
| --- | --- | --- | --- |
| Passcode field with show/hide | Text input (§2) has label, hint, error, blocked; no adjacent button; only one variant | 3 | Composition of text input + secondary button. Written as the "secret entry" option (§2) and patterns §20. No new component |
| Message about the attempt, not the value (T0-13, T0-14) | Error state paints the edge red and sets `aria-invalid`, which says the entry is wrong | 4 | New text-input state "Message, entry not at fault" (same tokens) |
| "Try again in {s} s." | Countdown "Seconds" is for Undo, wrong words | 4 | New format row "Seconds, wait" (§13) |
| T0-5, T0-11, T0-12, T0-3, T0-2, T0-8 | Banner Warning/Error focused, Banner Info polite, Banner Offline, Loading indicator, Button loading | 1 | Existing parts |
| Any token | Nothing needs a new size, color, space or radius | 5 ruled out | None |
| Eye icon for the toggle | UX wants text; icons never replace labels | ruled out | None |

## UX's notes, answered

- **Text field with show/hide:** rung 3 composition, above.
- **T0-5 and T0-11 on the §9 Focused list:** done (T0-5 Warning tone, T0-11 Error tone). I also made two rules for them: a `role="timer"` countdown may tick inside a focused banner (never inside an alert/status element), and a focused banner that goes away on its own hands focus to the control it was holding back.
- **Field-clearing exception:** recorded in §2 ("Keep what was typed, with one exception"), the Do/Don't table and patterns §2. Only a server-rejected secret clears; T0-7, T0-13, T0-14 keep the entry.
- **Double reading:** the message lives in a fixed, empty `role="alert"` slot; the only announcer is that slot; description is hint then message; Enter keeps focus in the field (no re-focus); a tap on the button moves focus after the text is set; same-text results are cleared and set again. Pre-approved fallback if QA hears it twice: Build leaves the message id out of `aria-describedby` until the field's next blur. Roles are never toggled.
- **Lockout countdown:** `role="timer"` line that is a sibling of the alert slot, never inside it and never in `aria-describedby`; the locked text has its own element and id for the description. In T0-11 the timer is inside the focused (non-live) banner.

## Version and the code/docs test

- Docs 0.6.12 to **0.7.0**, a minor: a pattern, an option, a state and a format are added (README versioning rule). `components.md` and `patterns.md` move 0.6.11 to 0.7.0.
- `packages/design-system/src/tailwind.test.ts` requires: package.json version equals `DESIGN_SYSTEM_VERSION` (0.6.10 literal), the README has a `| 0.6.10 |` changelog row (it does), and the README's `**Version:** x.y.z ` is at least the code's version. Docs at 0.7.0 pass with **no code change**. I could not run the tests (no shell); I read them.
- **A code version change is needed later, not now:** when Build implements 0.7.0, change `version.ts`, `package.json` and the two `0.6.10` literals in `tailwind.test.ts` (the describe title and the `toBe('0.6.10')`) to 0.7.0, and the README changelog already has the `| 0.7.0 |` row. If you want the version test to be untouched by this branch, no action is needed until Build.
- `tokens.css` is untouched, so the token drift check and preview copies in `docs/ui/` stay valid.

## Done means

- Every state T0-2 to T0-16 has a component, variant, token and usage row in `features/order-ahead-tablet-passcode.md`. T0-15 and T0-16 point to T1's existing rows.
- New parts are justified by the ladder and documented with variants, states and rules (components §2, §13; patterns §20).
- Version, changelog, headers and the README files table agree on 0.7.0.
- No deprecations; nothing in `docs/ui/` or code is renamed or retired.

## Conflicts with the UX docs and questions for UX (not resolved silently)

1. **Focus when T0-11 ends.** UX T0-12: "Unchanged". But T0-11's focus is on the banner, which is removed at 0. My spec moves focus to the now-usable field (no focus on a removed element). Default: keep mine; UX please confirm.
2. **T0-5 and a lockout at once** is not covered (two focused banners can't both take focus). Default: T0-5 focused above, lockout shown as the T0-10 message below the field.
3. **T0-2 before the loading delay.** UX shows heading and line only after `--loading-show-delay` (empty page first). I followed it. Alternative: `<h1>` at once, only the line delayed.
4. **Toggle during lockout and checking.** UX blocks only the field and "Show orders". I keep "Show passcode" usable in both (assumption).
5. **Look difference, by design:** T0-10 is an inline message under the field (the field's own message), T0-11 is a page-level Error banner above the heading (UX requires different focus targets). If UI finds that jarring, raise it; it is not a system rule.

## Notes for others

- **Build:** secret-entry field with Show/Hide (same element, `type` toggled; no `maxlength`, no paste blocking); "entry not at fault" message state; wait countdown; two empty live slots; focus rules; focus to the field when T0-11 ends; keep UX open items (server "is a passcode needed", paused line, `autocomplete="current-password"` prompt). Bump the package to 0.7.0 afterwards.
- **UI:** frames for T0-2 to T0-14 using the spec; confirm the on-screen keyboard fit on the real tablet size; check at 390 px and 200% text. No `docs/ui/` file changes are required by the system itself.
- **QA:** VoiceOver on iPadOS Safari for double reading or a cut-off alert; countdown not announced per second.
- **Contrast:** one pair is new to a surface: error text and edge on `--color-bg-page`, 5.88 (same red as `--color-status-cancelled`, which the README already lists on page at 5.88). I added it to the feature spec; I did not add a README table row.

## Commit status

I had no shell, so **nothing is committed**. Paths for whoever commits (new file first needs `git add`):

- `docs/design-system/features/order-ahead-tablet-passcode.md` (new, `git add` first)
- `docs/reviews/order-ahead-passcode/02-design-systems-spec.md` (new, `git add` first)
- `docs/design-system/README.md`
- `docs/design-system/components.md`
- `docs/design-system/patterns.md`
- `docs/design-system/features/order-ahead-tablet.md`

Suggested: `git commit -m "Design system 0.7.0: tablet passcode step spec" -- <those six paths>`

---

## Follow-up (2026-12-10): aligned with UX revision 2026-12-10b

The Chief of Staff decided the five conflicts above; UX updated `passcode.md` and `flow.md`. The spec now covers **T0-2 to T0-17**. Version stays **0.7.0** (no new part, no token, nothing released between; a changelog follow-up sentence is added to the 0.7.0 row).

### Decisions applied

1. **Focus when the lockout ends (was conflict 1).** After the T0-11 banner, it is removed and focus moves to the field; T0-12 is polite and never moves focus. After the inline lockout (T0-10, T0-17) nothing is removed and focus stays.
2. **Signed out and locked out (was conflict 2), new state T0-17.** T0-5 stays the one focused banner; the lockout is T0-10's inline message and countdown under the field. No second banner.
3. **T0-2 loading delay (was conflict 3).** UX kept it; spec unchanged.
4. **"Show passcode" toggle (was conflict 4).** Usable while checking and in every lockout; only the field and "Show orders" are blocked.
5. **T0-10 inline vs T0-11 banner (was conflict 5).** Kept, different focus targets; rationale added to both rows.

### UX's assumption for T0-17: accepted, no UX line to change

When T0-17 opens already locked, the lockout text is **not** also sent to the alert region. Reasons: T0-5's focus reads first, and a second announcement would double or cut it; the blocked field and button carry the text as their description, so nothing is lost; it is announced once (urgent) only if the lockout starts while the step is showing. One system detail added so Build does it right: the already-locked text must be a **static element with an id, outside the `role="alert"` slot** (the slot stays empty), because components.md §9 forbids toggling roles and content set into the slot is announced.

### One small wording point for UX (not blocking, no change needed to proceed)

passcode.md section 3.2 rule 7 and the T0-17 "Clears when" cell say focus "was already in the field" when an inline lockout ends. After T0-17 opens already locked, focus may be on T0-5's container. The spec says "focus doesn't move" for every inline case, which is true of both. Suggested wording: "focus stays where it is".

### Reuse ladder

Nothing new: T0-17 is rung 3, a composition of two existing states (T0-5 and T0-10). No token, component, variant or format added.

### Files changed

- `docs/design-system/features/order-ahead-tablet-passcode.md` (header, whole-step rules for the toggle and focus, T0-8, T0-10, T0-11, T0-12 rows, new T0-17 row, tests 2 to 4, "Decided conflicts", hand-off)
- `docs/design-system/patterns.md` (§17 line, §20: intro, order item 1, state table T0-17, rules 3, 5, 6, 8)
- `docs/design-system/components.md` (§9 Focused list note and "Banner removed" rule, §13 row)
- `docs/design-system/features/order-ahead-tablet.md` (header, row T0)
- `docs/design-system/README.md` (files table, "Built against", 0.7.0 changelog row)
- `docs/reviews/order-ahead-passcode/02-design-systems-spec.md` (this section)

### Other specialists

- **UI:** add a T0-17 frame (T0-5 above, lockout under the field). Frames T0-2 to T0-14 and T0-17.
- **Build:** also carry the T0-17 static lockout element and focus to the field when T0-11 ends. Package bump to 0.7.0 still pending, as above.
- **QA:** check the already-locked T0-17 is read once (T0-5, then the field's description) with VoiceOver on iPadOS Safari.
- **Not touched:** UX docs, `docs/ui/`, code, `tokens.css`. Still uncommitted (no shell).

---

## Follow-up 2026-12-10d: aligned with UX revision 2026-12-10d

UX changed one string and added one rule. Version stays **0.7.0**; no token, component, variant or format changes.

- **Copy:** `passcode.signed_out.body` is now "...Enter it to continue." (was "...carry on."). The design-system docs never quoted the string (copy is cited by key), so there was nothing to fix; no "carry on" remains in `docs/design-system/`.
- **Rule:** the cafe-wide wrong-try count resets after 15 minutes with no wrong try (UX passcode.md section 3.1 rule 7, 4.1). No new copy, T0-9 unchanged. Added a one-line pointer to UX in the T0-12 row (where the spec mentions try counting).
- **Revision references moved from 2026-12-10c to 2026-12-10d:** the header line 3 of `features/order-ahead-tablet-passcode.md` and "Built against" in `README.md`.
- **Left alone as history:** the "Closed in UX revision 2026-12-10c" paragraph and the UX hand-off line in "Decided conflicts", the README changelog rows, and `features/order-ahead-tablet.md` ("aligned with 10b").

Files changed: `docs/design-system/features/order-ahead-tablet-passcode.md`, `docs/design-system/README.md`, this file. Not touched: `components.md`, `patterns.md` (no revision reference to update), UX docs, `docs/ui/`, code, `tokens.css`. Uncommitted (no shell).

---

## Decision 2026-12-10: UI's proposed addition (min-inline-size and minmax track) for narrow widths at large text

**Decision: accepted, widened.** Version stays **0.7.0** (no bump).

**Proposal (UI, `03-ui.md` "QA fix 2026-12-10"):** inside a grid or flex layout, the field and its form need `min-inline-size: 0` and the form's grid track `minmax(0, 1fr)`.

**Reuse ladder.** Rung 1/2: it adds no component, variant, state or token. It is a usage rule for the existing text input (components.md §2) and the existing tablet grid (README "Layout"). Nothing existing was wrong; the rule was missing. So it is recorded as wording, not as an addition to the parts list. It is widened because UI's wording covers only the field, while the two fixes (UI's frames, Build's `PasscodeStep.tsx` and `grid-single-column`) show the cause is the layout: rem-based gaps double with text size, so the 12-column grid plus gaps exceeds the screen, and grid items default to `min-inline-size: auto`. The extra clause (below `--breakpoint-tablet-min` a block is one `minmax(0, 1fr)` column; the 12-column grid and gap start at it) is Build's finding and is the rule that keeps any block on the grid safe.

**Why 0.7.0 and not 0.7.1.** Nothing is added, renamed or retired; the rule records behavior already built and approved in frames, and 0.7.0 was not released (same-day follow-ups to 0.7.0 are already recorded this way). A bump would make Build change `version.ts`, `package.json` and the describe title and `toBe` in `packages/design-system/src/tailwind.test.ts` for no reader benefit. **Code version test: no change.** README stays 0.7.0, code stays 0.7.0.

**Where it is written**
- `components.md` §2 Secret entry: new bullet "Never wider than its container (0.7.0)", stated for every text input.
- `patterns.md` §1 (after "Large text"): new "Grids and narrow widths at large text" with three rules; §20 new rule 12 pointing to it.
- `README.md` Tablet guidance: one bullet; it names the `grid-single-column` utility because the README already mentions generated utilities; changelog 0.7.0 row extended.
- Not touched: `tokens.css`, feature specs (they don't quote layout widths; the tablet passcode spec's large-text bullet is already covered by §20 rule 11 and 12).

**StartScreen (T1-0 per Build; T0-1 in the docs).** The docs say the start screen block is the middle 4 of 12 columns (patterns.md §17, "Block width"), with no rule for narrow widths. So the same overflow is possible at 390 px and 200% text. I wrote rule 1 of the new section to cover it and rule 3 asks for the check; I did not mark it as confirmed (QA is checking). It has no input, so rule 2 doesn't apply.

**Code and frames**
- **Frames (UI):** nothing further for `passcode.html`; the QA fix already follows the rule. UI to check other 12-column frames at 390 px and 200% text (T0-1 start screen) if QA finds an overflow.
- **Code (Build):** nothing required for the passcode step. Check `StartScreen` and any other component on the 12-column grid for `grid-single-column` below `tablet-min` once QA reports. No token change, no version change, no test change.

**Questions:** none blocking. Assumption: T0-1's frames and `StartScreen` are the only other 12-column single-block screens; the T1 board uses its own card grid, which wraps and isn't covered here.

Files changed: `docs/design-system/README.md`, `docs/design-system/components.md`, `docs/design-system/patterns.md`, this file. Not touched: `tokens.css`, `docs/ui/`, code. Uncommitted (no shell).
