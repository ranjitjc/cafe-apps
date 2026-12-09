**Agent role:** design-systems  
**Task:** phone spec rows and headers, DS 0.6.12  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

The three P3 rows are in, both spec headers are current, and the version is 0.6.12. I edited only `docs/design-system/` and did not touch `tokens.css`. Nothing was run or measured; this is documentation only.

**Files changed**
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`

**Sections changed**
1. **Phone spec, P3 table.** I added rows P3-12, P3-12a and P3-12b after P3-11a, in the file's row format (ID, State, Component and variant, Tokens, Copy slots, Notes). Every part is reused (reuse-ladder rung 1), and I added no component, token or variant.
   - **P3-12:**
     - Parts: the "Your cart" heading and the P1-1 loading block, with no lines, prices or total. "Choose pickup time" is blocked with `aria-disabled`, and `blocked.basket_loading` is its description.
     - Keys: `basket.loading` and `blocked.basket_loading`.
     - Announcement: none (§9 Silent). Focus starts on the heading and does not move.
   - **P3-12a:**
     - Parts: the Offline banner replaces the loading block and works as P1-7. It has a secondary "Try again" and no P0-4 banner or "Last updated". The button stays blocked with the same reason.
     - Keys: `basket.first_load_offline`, `common.try_again` and `blocked.basket_loading`.
     - Announcement: polite live (`role="status"`), once. A retry that fails again is not announced again. Focus stays on the heading.
   - **P3-12b:** the same as P3-12a, but the banner works as P1-8 and uses `basket.first_load_server`. I noted that P3-12a versus P3-12b is chosen the way P1-7 versus P1-8 is.
2. **Phone spec header.**
   - Now cites design system 0.6.12, flow 2026-12-09a and contract revision 5. The flow is described as built on 07b through 07e.
   - Added a "Changed in 0.6.12" note.
3. **Tablet spec header.**
   - Now cites design system 0.6.12 and flow 2026-12-07e. It says the tablet rows are unchanged since 0.6.4, apart from the 0.6.11 large-text width scope.
   - Added a "Changed in 0.6.12" note: header only, no row, part or token changes.
4. **README.**
   - Version is 0.6.12, and the `tokens.css`-unchanged list now includes 0.6.12.
   - "Built against" now names phone flow 2026-12-09a and tablet flow 2026-12-07e. The README line was stale for both, so I updated it.
   - Added the changelog row for 0.6.12.
   - Replaced "components.md and patterns.md read 0.6.11" with "still read 0.6.11 (0.6.12 changed neither)".

**Done means**
- The three rows exist.
- Both headers are current.
- The version is bumped.
- `tokens.css` is untouched.

**Assumptions**
- Your brief says headers should read 0.6.11 and also says to bump to 0.6.12 and add a "Changed in 0.6.12" note. I used **0.6.12** in both spec headers so they match the version that last changed them. If you want 0.6.11 there, it is a one-word change.
- I left `components.md` and `patterns.md` at 0.6.11 because I did not edit them.
- The tablet spec's flow header now says "Phase 5 revision 2026-12-07e". The 07b-through-07d details are still quoted in the text after it.

**For other specialists**
- **UI and Build:** nothing needs to change. The previews (`#f-p3-12`, `#f-p3-12a`, `#f-p3-12b`) and the Build state map already match the new rows.

No open questions.
