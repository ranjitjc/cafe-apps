**Agent role:** build  
**Task:** N1, N2, badge split, version, state-ID audit  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

All seven items are done and committed on `claude/order-ahead-phase6`, not pushed. Root checks and `pnpm test:e2e` pass, and I measured N1, N2 and the badge in a browser.

## Fixes
- **N1 (phone cart "empty"):** `useBasket` in `PhoneProvider.tsx` now reads the saved cart whatever day it carries until the first snapshot arrives, then compares days. `readBasket(day: string | null)` in `state/saved.ts` takes `null` for "any day".
  - The new test in `basket.test.tsx` ("F7: a cart saved under another day...") fails without the fix and passes with it.
  - With the server refusing connections and the phone clock a day ahead and a day behind, `/basket` showed no "empty" text, and the saved Latte appeared once the server answered. I measured this in a browser with my own script, which uses a copy of QA's stack. I did not run QA's runner, so `first-load-cart.spec.ts` has not been re-run; QA should do that.
- **N2 (focus under the header):** in `OptionChooser.tsx` the hidden input now sits at the row's top. The row has a new `scroll-margin-ring` utility (ring width plus offset). A keyboard focus calls `scrollIntoView({block:'nearest'})` on the whole row. The 44 px target and the hidden-input rule are unchanged.
  - Browser, 200% text, tabbing through P2, header 80 px tall: at 320 px, Extra shot and Vanilla syrup were at top 36 and -12 before, so under the header. Now both are at top 90, below it. These two rows are 468 and 564 px tall, taller than the 381 px clear area, so their top edge aligns to the header and the bottom runs off the screen.
  - At 390 px, every row's top is below the header and its bottom is above the bottom bar.
  - This follows the 0.6.8 rule in `components.md` §3.
- **Badge split mid-word:** the "Received" badge broke as "Recei / ved" on the order page and the "Your orders" card at 320 px / 200%. Fix in `utilities.css` and `Tags.tsx`: `badge-box`, `tag-box-edged` and `tag-box` now `flex-wrap`, and the label has a new `badge-text` utility (flex basis `min-content`, `overflow-wrap: break-word`).
  - When the longest word doesn't fit beside the icon, the label drops under the icon. It still wraps between words, and a word longer than the whole box still breaks as a last resort.
  - Measured after the fix:
    - At 320 px, "Received" shows no mid-word break (192 px wide, 116 px tall) on both screens.
    - At 390 px it is one line (233 px).
    - "Swap or refund needed" is still one line (221 px) when there is room, and wraps at words at 200 and 120 px.
  - One visible effect: at 320 px / 200% the icon sits alone on the first line and "Received" on the second.
- **Version:** package, `DESIGN_SYSTEM_VERSION`, the `index.ts` header and `tailwind.test.ts` are now 0.6.8. The 0.6.8 README row had landed, so I bumped straight to it.
- **Push recheck test:** `push.test.ts` stores two subscriptions, restarts the server on the same database with a narrower `PUSH_ALLOWED_HOST_SUFFIXES`, and checks that only the still-allowed one is sent to. It fails if the recheck in `PushService.send` is disabled; I confirmed that, then restored the file.
- **Stale notes:** `docs/build/order-ahead.md` §9.10 now says server 102 tests, `push.test.ts` 15, with the other per-file counts refreshed. The phone notes say 166 tests and the tablet notes 108 (`App` 17, `states` 13). I added §12.9 describing this batch.
- **Test setups:** I added a no-op `scrollIntoView` to the three vitest setup files, because jsdom has none.

## Checks, Node 22
- `pnpm typecheck` passes.
- `pnpm lint` has 0 errors and the 19 known warnings; Prettier is clean.
- `pnpm test` passes **1137** tests: orders 561, server 102, design-system 200, phone 166, tablet 108.
- `pnpm build` and `pnpm tokens:check` pass.
- `pnpm test:e2e`, run once: **19 passed**, run `e2e/runs/2026-12-09_0648_c8e8df8`, with its index row in `e2e/runs/README.md`.

## State-ID audit
- **Method:** I used a throwaway script in the scratchpad (`audit.py`, `audit2.py`). It takes every ID in the first column of the flows' tables, 150 for the phone (P0 to P7, P6-C, P6-N, P6-S, P6-P, plus PN-1 to PN-10) and 95 for the tablet (T0 to T6, OC-1 to OC-48). It checks them against the build notes and `apps/<app>/src`, and counts ranges like "P3-2 to P3-9" as covered.
- **Notes:** no ID is missing from the notes. The phone has 71 named in a row and 77 covered by a range row; the tablet has 84 named and 11 covered by a range row (T3-3 to T3-5, T5-5, T5-7, T6-3, OC-13, OC-26, OC-41, OC-42, OC-45). I added no rows, because every one is inside an existing range row.
- **Code and test references:** the script looks for the ID literally in `apps/<app>/src`. A missing reference does not prove the behavior is untested, since tests may carry only a prose name.

**Phone, no reference in the app's code or tests (11):**
- P5-13: refused before payment (the R1 to R4 refusals are tested in `pay.test.tsx` by name).
- P5-14: paid just before a pause or change.
- P5-15: request never arrived.
- P6-21: two flags at once.
- P6-C8: item marked unavailable while the cancel dialog is open.
- P6-P1 to P6-P4: Paid, Partly refunded, Refunded, Refund in progress.
- P7-4: Your orders, order Ready.
- Not found anywhere (apps, packages, server) either: P5-13, P5-14, P6-21, P6-P1 to P6-P4, P7-4.

**Phone, code reference but no test reference (4):**
- P0-1a: ordering hours start.
- P1-9: menu refreshing.
- P6-11b and P6-13: order-level summary, and swap in progress.

**Phone, test reference but no code reference (about 20):** the behavior is probably built under other names, so the ID is not in a comment. Examples: P6-3 to P6-5, P6-8 to P6-12a, P6-19, P6-20.

**Tablet, no reference anywhere (15):**
- T1-7: ordering hours end or start.
- OC-1 to OC-6: arrived ASAP, arrived scheduled, arrived with an unavailable item, start-by reached, no order after payment failed, no order after a refusal.
- OC-10: being made after the undo countdown.
- OC-17: Mark picked up in progress.
- OC-19: canceled by customer.
- OC-21: customer cancel refused.
- OC-22: "Got it" in progress.
- OC-25: Running late.
- OC-26: Add 5 min in progress.
- OC-35: notifications setting changed.
- OC-47: made available again.
- Behavior for several of these exists under other names, for example "Just in" alerts, `start_by` in `alerts.ts` and `too_late` in `actions.ts`.

**Tablet, no test reference (4 more):** T5-1 and T5-2 (menu loading and load error), OC-16 and OC-47. Another 8 have no code reference, for example OC-14 and OC-18.

**Recommended owner:** Build, for adding ID references to test titles and comments and for confirming whether the unreferenced behaviors have tests. P6-P4 (Refund in progress) and P6-P5 (Refund confirmed) can't be seen because the stub confirms at once, so they likely need a unit test with a scripted refund state.

## Questions
1. **Design Systems:** please add a one-line rule to `components.md` §8, "Badges, tags and flags wrap", for the new behavior. A badge or tag label wraps at word boundaries only; when its longest word doesn't fit beside the icon, the label drops under the icon. This is implemented, but it is a visible change at tiny widths and the rule isn't written yet. Owner: Design Systems. Recommended answer: accept it.
2. **UX:** the cart page has no loading state in flow P3. Before the first snapshot, with saved lines and no menu yet, the page shows the "Your cart" heading and the "Choose pickup time" bar, with no list or total until the menu arrives. Owner: UX. Recommended default: add a short cart loading state (or show the saved lines from the cached `shown` snapshot). Until then I kept the saved lines, so nothing says "empty".

## Other points
- **Untouched:** `docs/design-system/`, `docs/ux/`, QA's files, and the contract file. The contract still has its uncommitted UX edit.
- **Throwaway scripts:** all in the scratchpad (`/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad`), including `pw/n.spec.ts` and `pw/t.spec.ts`.
- **Run folder:** the e2e summary records "working tree not clean (27 changed files)", because QA's files and the design-system docs were uncommitted at the time. All 19 tests pass.
- **Commits** (none touch `docs/qa/`, `tests/qa/order-ahead*/`, `.env` or the contract):
  - `3b1bd88`: phone and design-system fixes.
  - `14e73b7`: the push recheck test.
  - `c6a29f6`: build notes.
  - `ddfce41` and a second e2e commit: the e2e run. The first e2e commit missed the new run folder; the second added it.
- **QA should check in a browser:** the 320 px / 200% P2 focus pass, the badge on the order page and "Your orders", and the first-load cart checks.
