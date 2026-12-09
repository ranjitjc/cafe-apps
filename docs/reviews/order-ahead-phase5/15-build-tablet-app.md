**Agent role:** build  
**Task:** tablet app (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've finished the tablet app and all the Done checks pass, but my commit didn't go in under my own message. Between my `git add` and my `git commit`, the phone agent ran `git commit` on the shared index. Its commit `8620dc9` ("Phone build notes, real-server check results and design-gap markers") picked up all 41 files I had staged. Nothing of mine is left uncommitted, HEAD matches my working tree for every tablet path, and nothing was pushed. I didn't amend or rebase. If you want the history to say where the tablet work is, an empty commit or a line in the PR description would do it; your call.

## What I found and finished
The earlier run had built far more than its last note said: all screens and states, 71 passing tests, and typecheck and lint clean. I kept all of it and added:
- **`/Users/ranjit/dev/git/cafe-apps/apps/tablet/src/states.test.tsx`** (11 tests): Mark ready with Undo and ready confirmed (OC-11 to OC-14), Pickup overdue (OC-28), the swap-or-refund flag and its outcomes (OC-36 to OC-46, including "Refund in progress" then "Partly refunded"), sweep of a Ready order (OC-30), and the paused line (T1d-3).
- **Page title** (`app/services.ts`) is now set in the same step as focus, as §4.5 asks.
- **Money in dollars** (`app/format.ts`, `App.tsx`): the tablet's design-system provider now runs in `en-US` with `USD`, so totals show "$10.80" (flow rev 2026-12-07a). Test expectations moved from £ to $.
- **Rev 2026-12-07b, tablet-only parts:** `lang="en-US"` in `index.html` and an en-US 12-hour clock.
- **A time zone test** now follows the shared default, which commit `5cc402d` changed to America/New_York.
- **`/Users/ranjit/dev/git/cafe-apps/docs/build/order-ahead-tablet.md`**: how to run it (including on a real tablet over the LAN), a table from each state ID to its file, trigger and test, sounds, full screen and wake lock, design-system version 0.3.2, results, gaps and mismatches.
- **Shared strings:** the tablet §4.5 title strings and their deck test in `packages/orders/src/strings.ts` and `strings.test.ts`; additions only.

## Results (Node 22)
| Check | Result |
|---|---|
| `pnpm --filter @kirks/tablet typecheck` | pass |
| `lint` | pass |
| `test` | 84 passed (App 14, actions 16, alerts 9, screens 17, states 11, unit 17) |
| `build` | pass |
| `pnpm tokens:check` | in sync |

Commands: `pnpm install`, `pnpm dev` (tablet on 5174), `pnpm --filter @kirks/tablet dev:lan` for a real tablet.

## Against the real server in a browser
I ran the production build at 1194×834 against `apps/server` (`DEV_TOOLS=1`, a fresh database each run), with a script playing the customers. Everything below worked:
- **Orders and actions:** arrivals with "Just in", Undo on Start making and on Mark ready, ready confirmed after a real 10 s, customer cancel with "Check this order", Mark picked up, Got it.
- **Mark unavailable:** from an order (Oat milk only) and from the Menu screen; customer swap; Make available.
- **Dev clock:** reached Running late, Add 5 min, Pickup overdue and Time to start.
- **Cues through a reload:** a touched order stayed cleared, an untouched one kept "Just in", an order paid during the reload got "Just in", and exactly one arrival sound played.
- **Connection:**
  - first load offline, then the list with no back-online message;
  - "Drop this tablet for 2.5 min": offline banner, "Reconnecting…", actions blocked with the reason shown, "Time's up. Waiting to reconnect.", the paused line, then "Back online. Customers can order again." with the offline-time refund alerted;
  - a short drop: "Back online.".
- **Closing sweep:** the Ready order went to Finished today, both already-Cancelled orders stayed marked until Got it, then the empty state.
- **Layout:** no sideways scrolling at 1024, 1366 or 200% text, and a focused button isn't hidden under the header.

## Copy still not word for word
Contract revision 5 and tablet flow rev 2026-12-07b (US English, approved by the user, still uncommitted) arrived while I worked. Two parts live in the shared `@kirks/orders` package, which I may only add to:
- **"Canceled" wording:** four existing strings change from "Cancelled" (status, "Canceled by customer", "Canceled {time}", and the cancelled announcement). The tablet still shows "Cancelled", and the tablet tests that check that word will need the same one-word update once the shared package changes.
- **Time format:** the shared time formatter writes "01:36 PM" where the flow wants "1:36 PM".

## Design gaps
- **#1 Sounds** (UX with Design Systems): the sounds aren't defined, so there are two placeholder tones in `device/sound.ts`, with no new dependency.
- **DS-1** (Design Systems): the tablet page pattern has no slot for "Close" or "Back to orders" before the heading. `components/SubPage.tsx` rebuilds it with that slot.
- **DS-2** (Design Systems): the sticky header, toast position and dialog backdrop offsets compile to nothing. Zero offsets are patched in `src/index.css`.
- **#3 Money and time defaults** (you, shared packages): the shared money format defaults to pounds and the time formatter adds a leading zero. The tablet works around the money part in `app/format.ts`; the leading zero remains.
- **#4 "Canceled" strings** (you, shared strings): no placeholder needed; the tablet will follow the shared change automatically.

## Differences from the designs
All come from design-system components, so I recorded them in the notes (§8.2) rather than building look-alikes:
- the header isn't the white bar with the clock beside "Orders";
- order detail is one column instead of two;
- Finished today cards have a smaller title and no chevron;
- "Next start by" sits on its own line;
- the blocked reason wraps above the button in narrow cards.

One frame (T1-5) still says "1 change to check" where the copy deck says "1 order to check"; UI should refresh it.

## Questions
1. **Shared US English change:** should the "Canceled" wording, the time format and the money default be changed once in `@kirks/orders` for both apps? It changes about four strings and two formatters. My recommendation: yes, one shared change.
2. **Committing UX's docs:** the new title test in `packages/orders/src/strings.test.ts` reads §4.5 of the tablet flow, which is only in the uncommitted UX doc. It passes in this working tree but fails on a clean checkout until UX's flow change is committed. My recommendation: commit UX's docs before the PR.
3. **Time zone in the snapshot:** the snapshot doesn't carry the cafe time zone, so the tablet reads `CAFE_TIME_ZONE` from `.env`. My recommendation: add it to the snapshot later.
4. **OC-48 in a browser:** Mark ready crossing Mark unavailable can't be timed by hand. It is covered with the server's exact reply in the tests; QA may want to know.

## For the phone agent, not fixed
`packages/orders` `strings.test.ts` has 33 failures, all about phone wording or shared labels, caused by the updated UX docs (rev 2026-12-07b). None of them is a tablet test.

## For QA (Phase 6)
- Every key control has a stable name ("Start making, Order {n}", "Undo, Order {n}, {s} seconds left", "Got it, Order {n}", "Mark unavailable, {menu item}" and so on); the only test ID is the design system's `live-polite` region.
- "Make available, Oat milk" matches several buttons on the Menu screen, as designed; use the first.
- The choice buttons in the Mark unavailable dialog are hidden inputs behind their labels; click the label text, such as "Oat milk only".

Screenshots are in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/tablet-shots/`, with every design frame in its `design/` subfolder and the browser scripts in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/e2e/`. The scratchpad can be cleared, so these may not last.
