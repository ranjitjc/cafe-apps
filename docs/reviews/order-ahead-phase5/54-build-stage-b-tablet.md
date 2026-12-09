**Agent role:** build  
**Task:** stage B tablet (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

The tablet app is brought in line with the US conventions, DS 0.6.6 and flow 07e, and committed on `claude/order-ahead-phase5` as `7b37b94` (30 files, only `apps/tablet` and `docs/build/order-ahead-tablet.md`, not pushed). Typecheck, tests, build, ESLint, Prettier and `pnpm tokens:check` all pass, and the real-server browser run passed after I fixed one tablet bug it exposed.

**Audit.** The interrupted run had already done nearly all the code, uncommitted, with all 18 previously failing tests passing. I kept it. What I did on top:
- Replaced `app/format.ts` with `export {}`. Nothing imports it any more.
- Fixed a T3-6 bug found in the real-server run (details below).
- Added a test for that fix.
- Fixed the run script's races.
- Re-ran the real-server check.
- Rewrote the build notes.
- Committed.

**Results (Node 22)**
- **Typecheck and build:** `pnpm --filter @kirks/tablet` typecheck and build pass.
- **Tests:** 103 passed in 7 files. By file: App 14, actions 16, alerts 9, messages 11, screens 20, states 11, unit 22.
- **Lint:** ESLint and Prettier on `apps/tablet` are clean, and `pnpm tokens:check` passes.

**Must-be-true list**
- **US conventions:** "Canceled", the 12-hour clock via the shared formatter, no `hour12` or `deviceHour12`, USD default, no `Pence`, and Banner `announce`. The time zone comes from the snapshot, and the `.env` read is gone.
- **Shared parts:**
  - The local zero utilities are removed from `index.css`.
  - T1, T2, T4 and T5 use `TabletPage` with `leading` and `clock`.
  - T2 uses `OrderCard header="detail"`, `ItemRow actionsPlacement="trailing"` and `BaristaActions layout="detail"`.
  - T1 uses `CollapsibleGroup` with `toggleRef`.
  - `SubPage.tsx` is left in place and unused.
- **T2 cue tag:** the `DS-T2-cue` TODO marker is removed.
- **Inline messages and focus:** `nextInlineMessages` and `shouldClearInlineMessage` are in use, with the `showPage` route removed. Focus rules 1 to 5 and `focusAfterCardLeaves` are built.
- **Sounds A and B:** built to patterns.md §12.1 and tested with a fake audio context.
- **T5-2:** the load failure is `role="status"`.
- **Notes:** `docs/build/order-ahead-tablet.md` now has the state map including OC-48 and T3-6, DS 0.6.6, flow 07e, the rules, the sounds, results and gaps.

**Real-server check.** I ran a production build in headless Chromium against `apps/server` on a fresh SQLite file with `DEV_TOOLS=1`. The browser time zone was London and the cafe zone New York. Final run: all checks passed, no console errors, no horizontal overflow at 1194, 1024, 1366 or 200% text.
- **Covered:**
  - The clock shows the cafe zone's 12-hour time.
  - "Just in" and Sound A per arrival, with no overlap.
  - Every barista action: Start making, Undo, Mark ready, Mark picked up, Add 5 min, Got it, and Mark unavailable.
  - OC-48 on the card and in T2: both lines, no tabindex, focus stays on the blocked button, kept by Close, by opening T2 and by a tap on the blocked button, and cleared together by the customer's swap, which played Sound B.
  - T3-6 inline in T2: `role="alert"`, focus on "Got it".
  - Rule 5 focus after Mark picked up, and after the last card leaves.
  - A reconnect with both a change and an arrival: B, then A 250 ms after B ends.
  - A reload: restored cues stay silent and a new order alerts once.
  - The closing sweep, and T4.
- **Not covered in the browser:** the 60-second reminder and the OC-34 focus-versus-alert modes are covered by unit tests only.
- **Screenshots:** in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/tablet-shots-b/`, each at the four sizes. The ones I looked at (OC-48 in T2 at 1194, and T1 at 200% text) are consistent with the previews. I did not open the rest or compare every frame.
- **Not run by hand:** the Playwright script lives in the scratchpad `e2e-b/run-a.mjs`, not in the repo.

**Gaps and questions for you**
1. **Shared machine bug (owner: you, shared `@kirks/orders` `markUnavailable`).**
   - **Problem:** from an order, it returns `refusal: invalid` ("unknown order") when the order is already canceled or picked up. The build notes expect `conflict`. The tablet was showing "Couldn't update. Try again." and leaving the dialog open for T3-6.
   - **Workaround:** the tablet now treats `invalid` plus a canceled or picked-up order as a conflict, with a test. It is harmless if the machine is later fixed.
   - **Recommendation:** return `conflict` from the machine.
2. **Deletions awaiting your approval:** `apps/tablet/src/components/SubPage.tsx` and the now-empty `apps/tablet/src/app/format.ts`. Recommendation: delete both.
3. **Untracked `apps/tablet/.vitest/`:** a test cache directory I left uncommitted. It probably belongs in `.gitignore`, which is outside my scope.
4. **UI frame to refresh:** T1-5 says "1 change to check" and the copy deck says "1 order to check". The copy deck wins.

I stopped my server (port 8827) and the preview (port 5204). The phone agent's processes are untouched.
