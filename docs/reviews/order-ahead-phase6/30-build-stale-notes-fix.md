**Agent role:** build  
**Task:** stale notes fix  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

QA issue C2 is fixed and committed as `377b517` on `claude/order-ahead-phase6`. I haven't pushed it. All five root checks pass on Node 22.23.5. Four files changed, 10 insertions and 10 deletions. `docs/qa/`, `tests/qa/`, `docs/ux/`, `docs/ui/` and `docs/design-system/` were not staged or touched.

**Changes**
- **`docs/build/order-ahead.md`**
  - The header now reads "Phases 5 and 6". It says design system 0.6.10 in code, with the docs at 0.6.11 or later and the code allowed to trail for wording-only changes. It names phone flow 2026-12-09a, tablet flow 2026-12-07e and contract rev 5.
  - The Contents line now includes §12.
  - The workspace tree line for `packages/design-system` now says version 0.6.10.
  - §12.9, the N1 row, no longer says the cart has no loading state. It says UX then added P3-12, P3-12a and P3-12b, which replace the interim behaviour.
  - §12.9, the state-ID audit follow-up, now says P3-12, P3-12a and P3-12b are built, citing `5b94293` and `9cbbc97`. It describes loading, then offline or server failure with "Try again", "Choose pickup time" blocked while the menu is missing, and P3-3 only when the cart has no saved lines. It points to the phone notes §9.
  - §12.5 now lists the five Phase 6 e2e runs, all 19 passed, up to `2026-12-09_0723_f466a57`.
- **`docs/build/order-ahead-phone.md`** line 5 now says design system 0.6.10 in code, docs at 0.6.11 or later, first built on 0.6.6 docs.
- **`docs/build/order-ahead-tablet.md`** line 4 now says 0.6.10 in code, docs at 0.6.11 or later. It adds that the tablet's rules date from 0.6.6 and that 0.6.7 to 0.6.10 did not change tablet screens. I based that on the existing notes rather than re-checking the tablet code.
- **`packages/orders/src/checkout.test.ts`** line 40: the `describe` title now reads "R1, R2, `invalid`, R3, R4, G1, before any payment". The tests themselves are unchanged.

**Check results (Node 22)**
- **`pnpm typecheck`:** pass.
- **`pnpm lint`:** 0 errors, 19 warnings (the known ones).
- **`pnpm test`:** 1,176 passed, matching the notes. By package: orders 565, server 102, design-system 207, phone 184, tablet 118.
- **`pnpm build`:** pass.
- **`pnpm tokens:check`:** in sync.
- **`pnpm test:e2e`:** not run, as instructed.

**Left as is**
- The older test-count lines (§12.4, §12.6 and others) are dated history.
- The header says docs "0.6.11 or later" because the README currently reads 0.6.11. If Design Systems lands 0.6.12 it still holds.

No open questions.
