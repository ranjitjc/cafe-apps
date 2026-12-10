# Design Systems review: tablet passcode step frames

Reviewer: Design Systems. Date: 2026-12-10. Design system 0.7.0.
Checked: `docs/ui/order-ahead-tablet/passcode.html` (all 14 frames, 7 variants at 390 px, 2 keyboard frames, the T0-15/T0-16 link block), its entry in `docs/ui/order-ahead-tablet/index.html`, UI's report `03-ui.md`. Against: `docs/design-system/features/order-ahead-tablet-passcode.md`, `components.md` (§1, §2, §9, §13), `patterns.md` §17 and §20, `tokens.css`, `preview.css`, and UX `passcode.md` rev 2026-12-10c.
Not the final verdict: QA gives that. Nothing was opened in a browser (no shell); layout findings come from reading the CSS.

## Summary

The frames follow the system closely. No raw colours, sizes, radii or shadows were found (only the `--ts` multiplier and one `8 *` field floor, below). No invented parts and no Proposed additions. Copy matches `passcode.md` section 4.1 word for word in every frame (checked each string, including T0-5 lines 1 to 4, `passcode.wrong`, `passcode.wrong_last`, `passcode.offline`, `passcode.failed`, `passcode.locked`, `passcode.locked_count`, `passcode.unlocked`). The announcement structure is right everywhere. There are **4 small issues** and 2 notes. None blocks QA.

Structure checks that pass in every relevant frame:
- **Slots:** an empty `role="alert"` slot and an empty `role="status"` slot are in the page from the start, in the order the spec gives (field row, alert slot, countdown, status slot, "Show orders").
- **T0-17 static element:** the lockout text is in its own `<p id>` outside the alert slot (the slot is empty), and it is the `aria-describedby` target of the field and the button. Same in the 390 px / 200% variant.
- **Countdown:** `role="timer"` is a sibling of the slot in T0-10 and T0-17. In T0-11 it is the extra line inside the focused banner. It is never in an `aria-describedby`.
- **Toggle:** "Show passcode" has no `aria-disabled` or `readonly` in T0-8, T0-10, T0-11, T0-17, so it is usable during checking and every lockout. It is `type="button"` with no `aria-pressed`.
- **Focused banners:** T0-5, T0-11 and T0-17 use `tabindex="-1"`, no `role`, no name, the focus ring drawn with `is-focus`, and the icon `aria-hidden`. Never two focused banners (T0-17 has T0-5 only).
- **Error edge:** red edge and `aria-invalid` only on T0-7 and T0-9. T0-10, T0-11, T0-13, T0-14 and T0-17 have default edges and no `aria-invalid`.
- **Field attributes:** the full attribute set on every field, no `maxlength`.
- **T0-8:** primary button loading state (spinner, label kept, `aria-disabled`, `aria-busy`, `sr-only` "Checking…"), field `readonly`, default look.
- **T0-9 and typing:** the keyboard frame T0-9 shows the message kept and `aria-invalid` cleared after typing, as the spec says.
- **Targets:** field, toggle and "Show orders" use `--control-height` (60 px) and `--target-min` (56 px). The row gap is `--space-target-gap`.
- **Button labels:** `.screen .btn` sets `overflow-wrap: normal; word-break: normal; hyphens: manual`, so labels wrap between words only.
- **Icon:** the sprite id `i-triangle-alert` is the same id every other UI file uses for the warning icon (the system name is `triangle-exclamation-point`). Not a finding.

## Verdict per frame

| Frame | Verdict | Note |
| --- | --- | --- |
| T0-2 Getting ready | **fix** (low) | Issue 2 |
| T0-3 Can't reach the server | **fix** (low) | Issue 1 |
| T0-4 First use | ok | |
| T0-5 Signed out | ok | |
| T0-6 Entering (6a masked, 6b shown) | ok | Same input element switches `type`; focus ring on the toggle in 6b |
| T0-7 Not a valid entry | ok | |
| T0-8 Checking | ok | |
| T0-9 Wrong passcode (9a, 9b) | ok | Field cleared, still masked |
| T0-10 Locked out (started now) | ok | |
| T0-11 Locked out on arrival | ok | |
| T0-12 Lockout ended | ok | |
| T0-13 Connection lost | ok | Entry kept, default edge, no `aria-invalid` |
| T0-14 Server failure | ok | |
| T0-17 Signed out and locked out | ok | Drawn as "opened already locked", the right form |
| V-T0-5-390, V-T0-9-390 | ok | |
| V-T0-4-390-200, V-T0-5-390-200, V-T0-11-390-200, V-T0-13-390-200, V-T0-17-390-200 | ok | Subject to the browser check in Note A |
| V-KB-T0-9, V-KB-T0-13 | ok | Subject to the real-tablet check in Note B |
| T0-15, T0-16 link block | ok | Links to T1-1, T1-6, T1d-4, T1d-5, T1-8 |
| index.html entry | **fix** (low) | Issue 3 |

## Issues

Owner is UI for every issue (frames). None is a gap in the system.

| # | Issue | Where | Rule | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- |
| 1 | T0-3 uses `cols--centred` (8 of 12 columns, columns 3 to 10), while T0-2 and every passcode frame use `cols--start` (4 columns, columns 5 to 8). The block jumps from the middle 4 columns to a wider block when T0-2 turns into T0-3. | `passcode.html` T0-3 frame, line 140: `<div class="cols cols--centred"><div class="t0-3">` (copied from T1-2, which sits in the T1 content area, not in the T0 block) | `patterns.md` §17 ("Three faces": one block of the same width and place); spec row T0-3 ("Replaces T0-2's block") | UI | T0-3 uses `cols--start`, so heading and banner sit where T0-2's heading and block sit. (If UI keeps 8 columns on purpose, say so in the frame note; I recommend `cols--start`.) |
| 2 | T0-2 has a one-off inline style on the loading block: `style="padding-top:0;align-items:flex-start;"`. It overrides the shared `.loading-block` (top padding, centred) with local values. | `passcode.html` line 125 | README "values live once" (one-off values in HTML, not named classes). Zero and a keyword are not new colours or sizes, so this is low. | UI | The override moves into the inline `<style>` block as a rule under `.t0-2` (the page already has `.t0-2, .t0-3 { ... }`), and the `style` attribute is gone. Same picture. |
| 3 | The UX revision in the header and index still says 2026-12-10b, but UX is at 2026-12-10c. The frames themselves are unaffected (10c is wording only). | `passcode.html` line 92 ("Built from ... revision 2026-12-10b"); `index.html` line 47 ("passcode.md revision 2026-12-10b"); `docs/reviews/order-ahead-passcode/03-ui.md` line 3 | Reference accuracy | UI | All three read 2026-12-10c. In `03-ui.md` also the "Pointer for UX" note (item 5 of "Questions and notes") should say the wording was fixed in 10c. |
| 4 | The field's minimum width is derived with a bare multiplier: `flex: 1 1 calc(var(--type-body-size) * 8 * var(--ts))`. The `8` is an unnamed layout number. Low: it is derived from a token and only sets when the toggle wraps. | `passcode.html` line 35 (`.pc__input`) | README "one source of truth" | UI | Either keep it and add a one-line comment saying why 8 (room for 8 digits), or use an existing size token. No change to the look is required. Build, not UI, decides how the field floor is coded. |

## Notes (no change required)

- **A. 200% text is simulated** by doubling the type tokens with `--ts`. Real browser zoom also scales line heights, icons and gaps in some browsers. The five 200% frames and the T0-13 line count are unverified in a browser. QA, or whoever opens the file first, should check: T0-13 wraps whole, T0-17 at 200% scrolls without clipping, and the toggle drops under the field at 390 px. This matches UI's own note 4.
- **B. Keyboard frames** assume the keyboard takes exactly half the screen, and the layout is a drawing. The real check is on the tablet (UX a11y note 13, patterns.md §20).
- **C. `.pc__row .btn { flex: 0 1 auto }`** lets the toggle shrink, where the base `.btn` is `flex-shrink: 0`. With `flex-wrap` it only shrinks when it is alone on a line, so I expect no harm. If a browser check shows "Show passcode" wrapping inside the button at 390 px and 200% text, set it back to `flex-shrink: 0` (the label may wrap between words only, never shrink the target below `--target-min`).
- **D. T0-5 line 4** ("If this tablet isn't back within 2 minutes...") is drawn in T0-5, T0-17 and the variants. This is correct until Build answers UX question 5. If it is dropped, UI removes it from `passcode.html` (T0-5, T0-17, V-T0-5-390, V-T0-5-390-200, V-T0-17-390-200).

## Decisions on proposed additions

None proposed by UI (confirmed: no new token, component, variant or pattern in the file; every class is either a passcode layout class built from role tokens or an existing `preview.css` class). Nothing to accept or reject.

## Housekeeping done (design system)

- `docs/design-system/features/order-ahead-tablet-passcode.md`:
  - Header (line 3): UX revision 2026-12-10b to **2026-12-10c**.
  - "Still open (UX, one wording point)" replaced by "Closed in UX revision 2026-12-10c". The wording is fixed (focus stays where it is), matching this spec.
  - Hand-off "UX" bullet now says nothing is open.
  - Left alone: "Decided conflicts (all closed by revision 2026-12-10b)" and the "UX 2026-12-10b" cite in the rules (they name the revision that made those decisions), and my own "0.7.0" and "Follow-up 2026-12-10" labels.
- `docs/design-system/README.md` line 6 ("Built against"): the passcode UX revision cited as 2026-12-10b is now 2026-12-10c. The changelog line (~307) is history and was left.
- `docs/design-system/patterns.md` lines 361 and 507: already read "T0-4 to T0-14 and T0-17" and "T0-2 to T0-14 and T0-17". They include T0-17, so **no change was needed**.
- `features/order-ahead-tablet.md` line 3 also cites a UX revision; it is the tablet flow revision, not the passcode one, so it was not touched.

## Done means

- Every frame checked: 14 state frames, 7 variants, 2 keyboard frames, the T0-15/T0-16 link block, and the index entry (table above).
- Each issue gives file, location and what "fixed" looks like (Issues table).
- Housekeeping edits made (section above).

## Questions

None blocking. For the Chief of Staff: README line 6 was outside the three places named in the brief, but it is a plain citation of the UX revision, so I updated it.
