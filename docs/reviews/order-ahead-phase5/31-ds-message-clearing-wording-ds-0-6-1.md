**Agent role:** design-systems  
**Task:** message clearing wording, DS 0.6.1  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

The design system is now at 0.6.1 and agrees with tablet flow §2.15 (2026-12-07c) on when inline order messages clear and where focus goes. Each place gives a short summary and points to §2.15 for the full rule. `tokens.css` is untouched, and nothing was deleted or deprecated.

One thing goes beyond wording. The flow lists T3-6 as an inline order message, so it changes. It used to be a page-level banner on T2 that takes focus (`tabindex="-1"`). It is now the order's inline message in T2, above the actions, and focus goes back to the item's "Mark unavailable". The approved preview and the tablet code still use the old behavior, so UI and Build need to update them (details at the end).

## Sections changed
**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`** (header now reads 0.6.1)
- **§18 Tablet message strip:**
  - The three per-order rows now say "Inline for the order". Their "Clears" cells point to the new block below, and the page-level case says "next action anywhere".
  - The never-a-timer bullet is split by message type.
  - New block "Inline order messages (0.6.1)":
    - which messages it covers;
    - one message per order, on the card and in T2;
    - what clears it, and what doesn't;
    - focus rules: focus stays on the tapped control, or goes to the order's main action, or else to the "Order {n}" link or the T2 `<h1>`. Only the page-level message (OC-31) takes focus, with `tabindex="-1"`. A message appearing or clearing never moves focus or scroll.
- **§5 Error state:** in the "action refused" row, the tablet cell now says the message shows on the card and in T2, focus stays where it was, and page-level takes focus.
- **§8 Confirmations:** the "Overtaken" bullet now has a separate tablet T3-6 rule.

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`** (header now reads 0.6.1)
- **§7 Order card, "Action refused":** rewritten to match: one message per order, how it clears and how focus works, citing §2.15 and patterns §18.
- **§9 Banner, Accessibility:** on the tablet only the page-level refusal (OC-31) takes focus, never an inline order message.
- **§10 Dialog, "Refused / overtaken":** T3-6 exception added.

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`**
- The header now cites DS 0.6.1 and flow 2026-12-07c, and has a new "Changed in 0.6.1" line.
- "Message strip (T1f)" is shortened, and there is a new "Inline order messages" rule.
- Rows changed: T1f-1, T1f-3, OC-15, OC-31, OC-48 and T3-6.

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`**
- The version line says 0.6.1 and that `tokens.css` is unchanged in 0.6.1.
- "Built against" now cites tablet flow 2026-12-07c §2.15.
- New changelog row for 0.6.1.

## Done means
- **"Next action on that card" only:** the wording is gone. The rule now covers the order on its card or in T2, the message clearing when no longer true, reload, and what doesn't clear it. The phrase is still in the README for 0.2.0 and 0.3.0 history only: older changelog rows and the resolved-questions table. I left that history unchanged on purpose.
- **Focus guidance matches the flow:** focus rules 1 to 4 of §2.15 are in patterns §18 and summarized in components §7 and the tablet spec.
- **Version and changelog updated, `tokens.css` untouched:** yes.

## Reuse ladder
Nothing new was added: no token, component, variant or pattern. Everything reuses the existing error banner and the T2 `<h1>` with `tabindex="-1"` (patterns §1). That is step 1 of the reuse ladder.

## Questions
1. **Is 0.6.1 the right version?** The README's versioning rule says a rule change that makes designs or code change is a minor bump. The T3-6 change does that. I used a patch as you asked, because the decision is UX's and nothing in the system was added or changed.
   - Why it matters: only the version number (0.6.1 or 0.7.0).
   - Recommended default: keep 0.6.1. Say if you want 0.7.0.
2. **For UX: does "the order's main action" include "Got it" when it's the only action?** Focus rule 2 says the main action is "its primary button". But its OC-20 example ("Start making" replaced by "Got it") and T3-6 on a Canceled order both leave only the secondary "Got it".
   - Why it matters: it decides where focus lands after OC-20 and after T3-6 on a Canceled order.
   - Recommended default: yes, "Got it" is the main action when there is no primary; the heading or link is used only when there is no action at all.
   - The system says "the order's main action" and defers to the flow, so nothing in it changes either way.

## Hand-offs
- **UI:** in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/mark-unavailable-order.html`, the T3-6 frame (lines 177 to 200) needs three changes:
  - move the refusal banner from page-level under the header to inline in T2, above the actions;
  - remove its `tabindex="-1"`;
  - change the frame note "focus moves to it" to say focus goes to the main action ("Got it" on that Canceled order, pending question 2).
- **Build:** three changes in `apps/tablet`:
  - T3-6 currently calls `actions.showPage` with focus to the banner: `apps/tablet/src/screens/OrderDetail.tsx:122`, `apps/tablet/src/actions/actions.ts` lines 40, 66 and 325, and the test in `apps/tablet/src/screens.test.tsx:188`. It needs to use the inline order message and the focus fallback.
  - Check that inline messages follow §2.15: one per order, shared between the card and T2, clearing only when an action on that order succeeds, plus the "no longer true" and reload rules, and never taking focus.
  - There is no token or component API change.
