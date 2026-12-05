# Order-ahead Phase 4: specialist reports

**Date:** 2026-12-04
**Branch:** `claude/order-ahead-phase4` (stacked on Phase 3)

## Summary

Phase 4 produced the UI designs for both Kirk's Cafe order-ahead apps. First, UX settled the open questions left from design-system 0.2.0 at Design Systems' defaults and gave the tablet flow stable state IDs. Then UI built self-contained HTML previews of every screen and state: the customer phone app in `docs/ui/order-ahead-phone/` (390 × 844) and the barista tablet app in `docs/ui/order-ahead-tablet/` (1194 × 834, landscape). UX answered UI's questions, which added contract clarification C1 (the ready-by line). Design Systems reviewed the designs, released 0.3.0 with per-app feature specs, and both UI runs made a fix pass. QA Checkpoint 4 returned "pass with fixes" with 14 issues. UX, Design Systems (0.3.1) and UI resolved them, including the new phone state P6-S5 (swap picker offline). A QA re-check found 4 minor issues, and all 4 were fixed. Final versions: phone flow 2026-12-04e, tablet flow 2026-12-04d, contract revision 4 plus the Phase 4 clarification, design system 0.3.1.

## Reports

| # | agentId | Role | Task | Report |
|---|---|---|---|---|
| 01 | a15339bad7af03cde | general-purpose | Create phase4 branch | [01-general-branch-setup.md](01-general-branch-setup.md) |
| 02 | a3db6d088af0f5e03 | ux | Resolve DS 0.2.0 open questions (first run; interrupted, then resumed and overlapped with 03) | [02-ux-ds-open-questions-first-run.md](02-ux-ds-open-questions-first-run.md) |
| 03 | a10c531f2b50e1342 | ux | Finish DS 0.2.0 open questions, tablet state IDs | [03-ux-ds-open-questions.md](03-ux-ds-open-questions.md) |
| 04 | ae10a408b9cac4358 | ux | Clean up duplicate tablet ID column | [04-ux-tablet-id-cleanup.md](04-ux-tablet-id-cleanup.md) |
| 05 | a057fdccfffde9f8f | ui | Phone HTML designs | [05-ui-phone-designs.md](05-ui-phone-designs.md) |
| 06 | ac9a5e7ed4fd77f31 | ui | Tablet HTML designs | [06-ui-tablet-designs.md](06-ui-tablet-designs.md) |
| 07 | a4d44220272fbea79 | ux | Answer UI questions, contract clarification C1 | [07-ux-answers-ui-questions.md](07-ux-answers-ui-questions.md) |
| 08 | acdf87d77900ee42b | design-systems | Design review (interrupted; superseded by 09) | [08-ds-review-interrupted.md](08-ds-review-interrupted.md) |
| 09 | ad5bb98f092f32364 | design-systems | Design review, 0.3.0, feature specs | [09-ds-review-0.3.0.md](09-ds-review-0.3.0.md) |
| 10 | a3ad9d18481cd6db6 | ui | Phone fix pass after DS review | [10-ui-phone-fix-pass.md](10-ui-phone-fix-pass.md) |
| 11 | a3564b712ef1391e7 | ui | Tablet fix pass after DS review | [11-ui-tablet-fix-pass.md](11-ui-tablet-fix-pass.md) |
| 12 | a51c573741bb21f93 | qa | QA Checkpoint 4 | [12-qa-checkpoint-4.md](12-qa-checkpoint-4.md) |
| 13 | af09c36aa0cd81338 | ux | QA CP4 fixes | [13-ux-qa-fixes.md](13-ux-qa-fixes.md) |
| 14 | af84276cfb8243a3b | design-systems | QA CP4 fixes (interrupted; superseded by 17) | [14-ds-qa-fixes-interrupted.md](14-ds-qa-fixes-interrupted.md) |
| 15 | a784e1848a64a5e54 | ui | Tablet QA CP4 fixes (interrupted; superseded by 18) | [15-ui-tablet-qa-fixes-interrupted.md](15-ui-tablet-qa-fixes-interrupted.md) |
| 16 | a2d683c7e8e1ac278 | ui | Phone QA CP4 fixes | [16-ui-phone-qa-fixes.md](16-ui-phone-qa-fixes.md) |
| 17 | a29cb16d859ec5160 | design-systems | QA CP4 fixes, 0.3.1 | [17-ds-qa-fixes-0.3.1.md](17-ds-qa-fixes-0.3.1.md) |
| 18 | ae53a1d71a4132fbd | ui | Tablet QA CP4 fixes (finish) | [18-ui-tablet-qa-fixes.md](18-ui-tablet-qa-fixes.md) |
| 19 | acfbfc945075dd6c6 | ui | Phone P6-S5 swap picker offline | [19-ui-phone-p6-s5.md](19-ui-phone-p6-s5.md) |
| 20 | a0ac90d656cbdb685 | ui | Phone tokens 0.3.1 and blocked rows | [20-ui-phone-tokens-blocked-rows.md](20-ui-phone-tokens-blocked-rows.md) |
| 21 | a84e28d0af44a8c6d | ux | P6-S5 focus rule (flow 04e) | [21-ux-p6-s5-focus.md](21-ux-p6-s5-focus.md) |
| 22 | af6cbf1f4fe153e0c | ui | Tablet tokens 0.3.1 and labels | [22-ui-tablet-tokens.md](22-ui-tablet-tokens.md) |
| 23 | a0960f1bdae55558f | ui | Phone P6-S5 focus note, flow 04e | [23-ui-phone-focus-note.md](23-ui-phone-focus-note.md) |
| 24 | a894f5aac8ff890f6 | design-systems | Cite phone flow 04e | [24-ds-cite-04e.md](24-ds-cite-04e.md) |
| 25 | a40d3712e3b63bb89 | qa | QA Checkpoint 4 re-check | [25-qa-checkpoint-4-recheck.md](25-qa-checkpoint-4-recheck.md) |
| 26 | a549b78d627233941 | ui | Phone N2, N3 fixes | [26-ui-phone-n2-n3.md](26-ui-phone-n2-n3.md) |
| 27 | a96ea369073dcb087 | ui | Tablet N1, N4 fixes | [27-ui-tablet-n1-n4.md](27-ui-tablet-n1-n4.md) |

Runs 08, 14 and 15 were cut off by a usage limit before they wrote a final report. Each of their files holds a note and the run's last assistant text. Run 02 was resumed and did finish with a report, which explains the overlap with 03.

## Chief of Staff decisions

- **Scope and defaults.** The user confirmed the Phase 4 scope and defaults:
  - UI designs for both apps, then a Design Systems review, then QA Checkpoint 4;
  - DS 0.2.0 open questions accepted at the DS defaults;
  - branch stacked on Phase 3;
  - previews at 390 × 844 (phone) and 1194 × 834 (tablet, landscape);
  - Design Systems decides proposed additions.
- **Ready-by line.** The ready-by line (slot 5) shows only while the order is Received or Being made, on both apps. It is recorded in the contract as "Revision 4, Phase 4 clarification", with no renumbering.
- **Timestamps.** Timestamps are separated by the gap alone, with no visible "·" (per components.md §8).
- **P2-11.** Back goes to P6-S ("Back to swaps").
- **QA CP4:**
  - the accessible names are "Refund this item, {item}" and "Add 5 min, Order {n}" (WCAG 2.5.3);
  - both apps show "Total refunded {amount}" while a refund is in progress;
  - the new phone state P6-S5 (swap picker offline) is accepted, with the new string `blocked.refund_offline`.
- **Design system.** 0.3.0 (including PA-1, the tablet order-number open link) is accepted, and 0.3.1 is accepted as a patch. The blocked navigation row counts as a clarification, not a new state.
- **Process note.** Usage limits interrupted several runs. Each one was restarted with an "audit first" brief. One resumed UX run (02) overlapped a new one (03) and doubled the tablet ID column. Run 04 repaired this, and no content was lost.

## Manual checks for the user

1. Open both `docs/ui/*/index.html` in a browser at the preview sizes.
2. Do a keyboard pass. Check that focus is never hidden under sticky headers, bars or toasts.
3. Do a screen reader pass (VoiceOver on iOS; the tablet's browser screen reader).
4. Voice control: say "Refund this item" and "Add 5 min".
5. At 200% text and 320 px width, check tags, flags, the tablet card buttons and the order number.
6. Reduced motion: the spinner ring should be static.
7. Byte diff of the token copies:
   - `tail -n +4 docs/ui/order-ahead-phone/tokens.css | diff - docs/design-system/tokens.css`
   - `tail -n +9 docs/ui/order-ahead-tablet/tokens.css | diff - docs/design-system/tokens.css`

   Result on 2026-12-04 at commit time: both diffs were empty (identical).
8. P6-S5 back-online focus behaviour (can only be checked once built).
