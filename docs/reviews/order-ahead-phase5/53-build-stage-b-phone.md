**Agent role:** build  
**Task:** stage B phone (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

The phone app is finished and committed on `claude/order-ahead-phase5` as `ba058d9`, not pushed. The commit covers `apps/phone` and `docs/build/order-ahead-phone.md` only.

**What I found.** The interrupted run had already done the code for every "Must be true" item except the real-server check and the notes. The gate was green on first run, so I changed no source files, only `docs/build/order-ahead-phone.md`. I audited rather than rebuilt: no leftover `Pence`, `hour12`, `locale`, `live`/`focusable` or `design-gap` TODOs, and `lang="en-US"` is in `index.html`, the manifest, `sw.js` and `scripts/icons.ts`. I did not re-read every announcement mode and focus rule in the code. They are covered by the passing tests.

**Gate results (Node 22).**
- `pnpm --filter @kirks/phone typecheck` passes.
- `pnpm --filter @kirks/phone test`: 159 of 159 tests pass in 8 files, so the 24 previously failing tests pass.
- `pnpm --filter @kirks/phone build` passes. It warns that the JS chunk is 513 kB (154 kB gzip).
- ESLint reports 0 errors and 19 `react-refresh/only-export-components` warnings. Prettier on `apps/phone` is clean.
- `pnpm tokens:check` and `icons:check` both pass.

**State IDs.** P3-11/P3-11a, P6-27, P6-28, P6-29, P6-C9 and P2-13 are in the §4 state map of the notes, with their files and tests. They are built as specified: P6-28 keeps the progress label, fetches with `watch_order`, then branches to success, `action.failed` or `action.not_applied`, and P6-N4 if offline. P6-29 uses the P6-0c layout with `action.order_not_found` as the focusable `<h1>`. They are tested in `pay.test.tsx`, `order.test.tsx`, `swap.test.tsx`, `App.test.tsx` and `SyncClient.test.ts`. The notes now record DS 0.6.6, flow 07e, the resolved gaps and what is still open.

**Real-server check, done this run.** I ran the server with `DEV_TOOLS=1`, VAPID keys, `America/New_York` and a fresh database, with Chromium at 390×844 and a Node client standing in for the tablet.
- **Passed:** order, pay and a failed payment then retry (P5-12 focused, no role); swap (the swap reached the tablet); offline, reconnecting and back online; Running late, Add 5 min, Ready, Picked up; cancel through the dialog; item refund, the one-minute warning and the closing sweep; P6-0c; paused, resumed and closed states; the `?dev` panel.
- **Layout:** 320 wide and 200% text give no horizontal scroll, and there were no console errors.
- **Screenshots:** 43 in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/phone-shots-b/`. The scripts are `run-phone-b.mjs` and `run-invalid.mjs` next to them. I compared the P1 with "Your order" and P6 swap-success shots with the previews and they match. I did not compare every shot.
- **Checkout `invalid`, forced differently from your brief.** The server only reads its seed from a fixed path, so a seed copy could not force it. Instead I used Playwright to rewrite the phone's checkout so it sent an unknown menu item to the real server. The server refused with `invalid`, and the phone showed P3-11a (`refusal.invalid_unknown`) on the cart, focused and with no role. The retry used a new key and placed the order. The committed seed is untouched.

**Not shown in a browser, unit tests only (mocked replies):**
- P3-11, the marked-lines case.
- P6-27, P6-28 and P6-29 from a real refusal.
- P6-N5: headless Chromium shows P6-N8 because it has no push service.
These are listed as open items for QA.

**Open gaps.** None for Design Systems, UX or UI. The only open items are the 513 kB chunk (no code splitting yet) and the QA notes above.

I left alone the tablet agent's changes and the modified `docs/design-system/*` files. I started my own Vite dev server and order server on ports 18931 and 18932 and stopped both afterward. Vite needed `--bypass-lock` because another Vite process for this project was already running (PID 39620 on port 5183).
