**Agent role:** build  
**Task:** phone app (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Phone app (`apps/phone`): work report

The phone app is built, tested and checked against the real server, but one of my two commits also committed the tablet agent's work by mistake.

**Read this first (needs your action).** My second commit, `8620dc9` ("Phone build notes, real-server check results and design-gap markers"), also committed the tablet agent's work. They had files staged in the shared git index, and my `git commit` took the whole index instead of only my paths (I should have used `git commit -- <paths>`). The commit contains:
- 39 files under `apps/tablet/`;
- `docs/build/order-ahead-tablet.md`;
- the tablet hunks in `packages/orders/src/strings.ts` and `strings.test.ts`.

I didn't touch their working tree. I also didn't undo the commit: a revert would overwrite their working files, and reset or amend rewrites history, which the brief forbids. Please tell the tablet agent that whatever they had staged is now committed under my message, so they check it against their working tree. Nothing is pushed.

### What I found on resuming
The interrupted run had left most of the app built but uncommitted, with almost no tests (1). It had built:
- every screen;
- the sync client;
- checkout;
- push and `sw.js`;
- the manifest and icon generator;
- the `?dev` panel;
- the phone strings.

I kept all of it. I fixed two typecheck errors and the lint script (Prettier was checking `dist/`). Then I wrote the tests, ran the app against the real server, wrote the notes and committed.

### Commits on `claude/order-ahead-phase5`
- `fbfc1f6`: the phone app, plus only the phone hunks of `packages/orders/src/strings.ts` and `strings.test.ts` (staged through a filtered patch).
- `8620dc9`: the build notes and gap markers, plus the tablet files above.

### Commands (Node 22)
- `pnpm --filter @kirks/phone dev`, or `dev:lan` to test on a real phone.
- `test`, `typecheck`, `lint` and `build` on the same filter.
- `pnpm --filter @kirks/phone icons` and `icons:check` (the drift check).
- Open the app with `?dev` for the developer panel.

### Results (real counts)
| Check | Result |
| --- | --- |
| Phone typecheck | Pass |
| Phone lint | 0 errors, 19 warnings, all react-refresh "only export components" |
| Phone tests | 135 passed in 8 files, stable over repeated runs |
| Phone build | Pass, with a chunk-size warning (502 kB minified, 151 kB gzip) |
| `pnpm tokens:check` (root) | Pass |
| Tablet tests (their area, just observed) | 84 passed |
| `@kirks/orders` tests | **33 failures** in `strings.test.ts`, explained below |

Why `@kirks/orders` fails: during my run, the working tree gained contract revision 5 and phone flow rev 2026-12-07a/b. Both are uncommitted, and neither is mine. They switch to US English ("cart", "Canceled", "anymore"), dollars and 12-hour times. The copy tests compare the strings with the docs on disk, so they fail until the copy change is applied to the shared strings.

### Done means, point by point
- **Every phone state is built and mapped.** `docs/build/order-ahead-phone.md` §4 maps each state ID to its file, its real cause, how to reach it (including through the dev panel) and its test. The one I couldn't produce is P6-P4 "Refund in progress": the stub refunds instantly, so it never shows.
- **Copy is word for word** from `phoneCopy` at rev 2026-12-05d. The new keys `app.*` and `title.*` are in the deck and have tests.
- **Sync client** follows build notes §9.3:
  - stable `clientId` and a full snapshot on every connect;
  - updates ordered by `version`, never `seq`;
  - every request settled by `requestId`, including `error` replies;
  - the new order taken from `checkout_result`;
  - close codes 1001, 4000 and 4001 handled as normal drops, then reconnect with `reconnectDelay`;
  - ping and pong, plus the offline, reconnecting and unreachable states;
  - guest order access stored per business day.
- **Checkout:** R1 to R4 and G1, payment failed, and "Checking payment" recovery after a drop or a reopen, always reusing the same key.
- **Accessibility:**
  - the §5.4 announcements are tested with their exact text and priority, including rules 1 to 3;
  - titles change on every screen change, but not for dialogs or states, and switch once from "Your order" to "Order {n}";
  - focus follows the §6 rules, including the P6-S5 back-online rule;
  - accessible names follow "{label}, {target}", and blocked buttons use `aria-disabled` with a visible reason;
  - axe passes on the main screens.
- **Push:** `sw.js` shows the server's title, body, tag `order-{orderId}` and `renotify: true`, with `icon-192.png` and `badge-96.png` and no `vibrate`. Tapping focuses an open window on that order or opens a new one (PN-3, PN-4). The order page closes its notification when it becomes visible (PN-8). Push is off when the server has no key. iPhone Safari outside a Home Screen app shows P6-N8.
- **Home Screen:** the manifest (name, short name, token colours), icons, Apple touch icon and favicons are generated from tokens and Lucide `coffee`, with a drift check and the licence notices. **No dependency was added**: the PNG and ICO encoding is a small script.
- **Against the real server:** I ran my own server (`DEV_TOOLS=1`, VAPID keys kept in the scratchpad) and drove the phone at 390×844 with Playwright, with a Node WebSocket client acting as the tablet. I tried:
  - ordering with options, and a payment failure from the dev panel followed by "Try again";
  - tracking through Received, Being made, Running late, Add 5 min, Ready, ready confirmed and Picked up, checking the phone matched the tablet's version at each step;
  - an item marked unavailable, the swap picker, swap mode and Swapped;
  - cancel through the dialog;
  - an item refund, the 1-minute warning, and the window ending on the last item, giving "All items unavailable";
  - offline, reconnecting and back online;
  - paused and resumed;
  - closed, with paying blocked;
  - order not found (P6-0c);
  - the `?dev` panel (hidden without `?dev`).
  
  There were no console errors. Run log: `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/phone-run.log`.
- **Screenshots:** 42 in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/phone-shots/`. I compared them with the design frames in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/design-shots/`.
- **Narrow screens and large text:** 320 px wide on P1, P3, P5 and P6 is fine. 200% text is fine on P5 and P6 but fails on P1 (gap #2 below).

### Mismatches and gaps
1. **Gap #1, Design Systems.** The token-only Tailwind theme produces nothing for the zero-inset classes the design-system package uses (`top-0`, `bottom-0`, `inset-0` and two more), so sticky bars and the dialog backdrop break. The fix belongs in the shared package. Until then the phone defines them in `apps/phone/src/index.css`, marked `TODO(design-gap #1)`.
2. **Gap #2, Design Systems.** At 200% text, the list row component (`NavigationRow`) won't wrap. In "Your orders" the status badge squeezes to one letter per line, and P1 overflows (a 422 px page on a 390 px screen). Marked `TODO(design-gap #2)` in `YourOrders.tsx` and `MenuScreen.tsx`.
3. **Design Systems or UI.** The P6 header shows "for Sam" beside "Order 42"; the design puts it on the line below.
4. **Design Systems.** The rows in "Your orders" are indented compared with the design.
5. **UX.** A few customer-action refusals (`invalid`, `failed`, `not_found`) and the checkout `invalid` refusal have no customer copy. The app logs them and shows the current server state without claiming anything.
6. **Build, later.** The bundle size warning above.

### Questions
1. **Revision 5 copy (owner: you, routing UX, both apps).** Should the phone switch to contract rev 5 and phone flow 2026-12-07b (US English, dollars, 12-hour en-US times)? It changes the shared `phoneCopy`, `tabletCopy` and the locked contract copy, so it isn't a phone-only edit. Recommendation: one shared-strings change after the docs are committed, then set `locale: 'en-US'` in the phone's provider. Until then, times follow the device locale: an en-US browser shows "12:20 PM", an en-GB one "12:20".
2. **Uncommitted docs (owner: you).** The phone strings test I committed reads rev 2026-12-05d text from `docs/ux/order-ahead-phone/flow.md`, which isn't committed. That test passes only with the docs as they are in the working tree. Recommendation: commit the UX and design-system docs.

### Notes for QA
- The design system's radio buttons and checkboxes are hidden inputs under a label. Playwright needs `check({ force: true })` or a click on the label text.
- Everything else is reachable by role and name; I added no test IDs.
- I couldn't test the real push subscription in a browser: headless Chromium has no push service, so it correctly shows P6-N8. Test push on Chrome on localhost, or on an HTTPS phone.
- Another phone Vite (port 5183) and other servers (8797, 8807, 8817) were running and aren't mine; I left them alone. I stopped the two I started (18931, 18932).
