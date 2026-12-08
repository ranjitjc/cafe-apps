**Agent role:** design-systems  
**Task:** banner focus vs live role, DS 0.6.2  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've settled the conflict as design system 0.6.2. A banner that takes focus now has no live role, and the frame list for UI and the change list for Build are below. `tokens.css` is untouched.

## 1. The rule (components.md §9, "How a banner is announced")
Every banner is announced once, in exactly one way. The way is chosen when the banner appears, by whether focus moves to it. It is the same on phone and tablet.

| Way | Used for | Markup | How it's read |
|---|---|---|---|
| **Focused** | Phone: P3-8 to P3-11a, P4-6, P5-12, P6-C4 to P6-C6, P6-C9, P6-26 to P6-28, P6-N4, and P6-17 or P6-18 when the swap picker or swap mode closes on it. Tablet: **only OC-31** | `<div tabindex="-1">` with a focus ring. **No `role`, no `aria-live`, no accessible name** (no `aria-label` or `aria-labelledby`) | Focus reads its text, then any buttons inside it. Nothing goes to any live region |
| **Urgent live** | Errors after the person's own action that don't take focus: tablet inline order messages, dialog errors (T3-5, T6-5), the menu failure | `role="alert"`, no `tabindex` | Announces itself; focus stays put |
| **Polite live** | Info, closed, success, offline, paused, sound off, can't-load | `role="status"`, no `tabindex` | Announces itself |
| **Silent** | Per-item notices; banners whose words the app's live region announces (phone P6-14, P6-16, P6-17 when no picker was open) | No `role`, no `tabindex` | The app's live region announces it |

Supporting rules:
- Show the banner, then focus it in the next frame.
- Never add or remove a role on a banner that is already on screen. P6-17 and P6-18 get whichever way applies when they appear.
- A follow-on announcement (`a11y.cancelled` after P6-26 and P6-C6) is sent only after focus has moved.

**Why not `role="group"` or `role="region"` with a name:** the screen reader reads the name (the message) and then the content again, so it brings back the double reading. `region` also adds a landmark for every message. A plain focused `<div>` is read the same way as the focusable headings the system already relies on (`<h1 tabindex="-1">` on P6, P6-29 and T2).

**Evidence:**
- MDN says an alert needs no focus to be heard.
- A July 2023 thread on the W3C accessibility mailing list (WAI-IG) reports the message read twice, sometimes more, when `role="alert"` and a focus move are combined, and argues the two shouldn't be used together.
- GOV.UK moved `role="alert"` off the element it focuses in v4.4.0, but still keeps it on an inner element, so practice isn't uniform.

I couldn't test on real devices, so the rule includes a check for Build and QA: each focused banner must be read once and in full with VoiceOver (iOS Safari), TalkBack (Android Chrome), NVDA (Chrome and Firefox), and on the tablet VoiceOver (iPadOS Safari). If any reader says nothing on focus, report it to me rather than adding `role="alert"` back.

## 2. Files changed (all in `docs/design-system/`)
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`: §9 table, rules and a do/don't row; §10 "Refused / overtaken"; §12 "Not for"; §7 "Action refused" pointer; version 0.6.2.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`: §5, §8, §10, §13 and §18 (OC-31 has no role); version 0.6.2.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md`: "Changed in 0.6.2" note, a rule for every phone screen, rows P5-12 (it said `role="alert"`) and P6-N4.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`: version, "Changed in 0.6.2" note, the inline-messages rule, rows T1f-1 and OC-31.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`: version 0.6.2, "Built against" now cites phone flow 07c, open questions Q1 to Q3, and a changelog row.

This is a patch, not a minor version, although the README's versioning rule calls for a minor when designs or code must change. I followed the brief and the 0.6.1 precedent: nothing is added, renamed or retired, and §9 now matches rules the system already had (§12 "don't announce twice", "each change is announced once").

No reuse-ladder step was needed (no new token, component or variant), and there are no deprecations.

## 3. Frames for UI to change
**Phone:**
1. `p3-basket.html`
   - P3-7 (line 168): remove `role="alert"`, keep `tabindex="-1"`. This depends on Q2.
   - P3-8 (211), P3-9 (247), P3-10 (278), P3-11 (321), P3-11a (370): remove `role="alert"`.
   - Notes at lines 230, 266 and 311: change "announce (assertive)" to "focus reads it; not sent to a live region".
2. `p4-pickup-time.html` P4-6 (line 193): remove `role="alert"`; fix the note at line 221 the same way.
3. `p5-check-and-pay.html` P5-12 (line 322): remove `role="alert"`; fix the note at line 340.
4. `p6c-cancel-confirmation.html`
   - P6-C4 (line 101): remove `role="alert"`; fix the note at line 120.
   - P6-C6 note (line 136): "(focus, assertive)" becomes "(focus)".
   - P6-C9 (line 212): remove `role="alert"`.
5. `p6-order-page.html`
   - P6-17 (line 633): this frame shows the direct case, so remove both `tabindex` and `role="status"` (silent, announced politely by the app, which is what the phone code does). Add a note that from P2-10 or P6-S4 it is shown focused.
   - P6-18 (668), P6-26 (963), P6-27 (1005), P6-28 (1055): remove `role="alert"`. P6-26's note (983) also changes.
   - P6-N4 (1282): remove `role="status"` and **add** `tabindex="-1"`, with a note "Focus to the banner".
6. `p2-item-options.html` P2-12 note (line 395): change "Announce (assertive)" to "focus reads it".

**Tablet:**
7. `order-card.html` OC-31 (line 435): remove `role="alert"`, keep `tabindex="-1"`; fix the note at line 429.
8. `mark-unavailable-order.html` T3-6 (line 188): still owed from 0.6.1. Make it an inline message in T2 with `role="alert"` and no `tabindex`, and remove the "out of date" note at line 182.
9. `order-list-messages.html` note at line 29: add "and no role" for the page-level message.

**No change needed:** P6-29 (it's a heading), the P2-10, P2-13, P6-S4 and P6-C5 transition notes, every `role="status"` connection or ordering banner, the tablet's inline messages and dialog banners, and both `preview.css` focus rules.

## 4. What Build must change
- **`packages/design-system/src/components/Banner.tsx`:** make `focusable` and a live role mutually exclusive. When `focusable` is set, render no `role`, whatever `live` says. Today `<Banner tone="error|warning" focusable>` without `live` renders `role="alert"` plus `tabindex="-1"`. The cleaner fix is one prop, `announce: 'focus' | 'alert' | 'status' | 'off'`. Update the doc comment at lines 65–72.
- **`packages/design-system/src/__tests__/Banner.test.tsx`:** the test at lines 40–54 should assert no `role` on a focusable banner. Add a test that `focusable` with `live="alert"` still has no role.
- **`apps/tablet/src/components/Banners.tsx`:**
  - The OC-31 page message comes from `MessageBanner`, which currently has `role="alert"` and `tabindex="-1"`. It must have no role; the package fix does this, or pass `live="off"` when focusable.
  - Update the header comment at lines 2–4.
  - Add a test that OC-31 has no role, has `tabindex="-1"` and has focus, and that inline messages keep `role="alert"` with no `tabindex`.
- **Phone:** the focused banners already render with `live="off" focusable` (Basket, Pickup and Pay screens, and the order screen's `OutcomeBanner`), so no markup change. Three things remain:
  - `apps/phone/src/screens/PayScreen.tsx:79`: the comment says `role="alert"`; fix it.
  - `OrderScreen.tsx:143–146` sends `a11y.cancelled` as assertive in the same frame as `focus()`, which can cut off the focused message. Apply the Q1 default (polite, after focus); `order.test.tsx` lines 356 and 417 would change with it.
  - Confirm the P6-N4 path takes focus.
- **Side finding (not part of 0.6.2):** `apps/tablet/src/screens/MenuScreen.tsx:82` renders the T5-2 load failure through `MessageBanner`, so it gets `role="alert"`. It should be `role="status"`.
- Then run the screen-reader check from section 1.

## 5. "Done means"
- **One clear rule:** the §9 table, repeated in patterns and both feature specs.
- **Frame list for UI:** section 3.
- **Change list for Build:** section 4.
- **Version and tokens:** 0.6.2 with a changelog row; `tokens.css` not touched.

## Questions for UX (in the README; each has a default)
1. **Should `a11y.cancelled` after P6-26 or P6-C6 stay urgent?** An assertive announcement can cut off the focused message on TalkBack and JAWS. *Default:* send it through the polite region after focus moves.
2. **P3-7 isn't in phone flow §5.4.2 or §6 item 6**, so the flow neither focuses nor announces it. *Default:* focused, like P3-8. UX adds it as "Urgent (focus)".
3. **P6-18 reached straight from "Refund this item":** the flow says polite, but the preview focuses it. *Default:* focused, and §5.4.2 changes to "Urgent (focus)".

One more for the Chief of Staff: the phone feature spec still has no row-by-row entries for the 2026-12-07c states (P3-11, P6-27 to P6-29, P6-C9). The new rule covers them, but a full row update is separate work.

Sources:
- [MDN: ARIA alert role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role)
- [W3C WAI-IG thread, July 2023 (Nick Bromley)](https://lists.w3.org/Archives/Public/w3c-wai-ig/2023JulSep/0145.html)
- [W3C WAI-IG reply (Michael Livesey)](https://lists.w3.org/Archives/Public/w3c-wai-ig/2023JulSep/0146.html)
- [GOV.UK Design System: Error summary](https://design-system.service.gov.uk/components/error-summary)
- [govuk-frontend issue #1999](https://github.com/alphagov/govuk-frontend/issues/1999)
