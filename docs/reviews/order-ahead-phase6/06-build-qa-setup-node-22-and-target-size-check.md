**Agent role:** build  
**Task:** QA setup: Node 22 and target-size check  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

Both fixes are in and committed (9dcacc6 on claude/order-ahead-phase6, not pushed). A default Node 20 shell (v20.20.2, no `nvm use`) now runs `npm --prefix tests/qa run qa -- order-ahead`. The stack starts, both apps open, and the smoke spec passed. QA's phone specs ran: 9 pass, 5 fail, and none of the failures is the old `node:sqlite` error.

**Changed files** (committed with explicit paths: `tests/qa/lib/stack.ts`, `tests/qa/lib/checks.ts`, `tests/qa/README.md`). I did not edit the guard, the runner or `playwright.config.ts`.

**1. Node 22 for the stack (`stack.ts`)**
- A new `findNode22()` looks in your order: `QA_NODE`, then the current process's node if it is 22 or later, then the highest `v22+` under `$NVM_DIR/versions/node/` (default `~/.nvm/versions/node/`).
- It checks each candidate's version by running it. If none works, it throws an error naming the three fixes, with no environment dump.
- The chosen binary's folder goes first on `PATH` for the tsx server, the vite builds and the previews. The `tsx` and `vite` shims therefore run on Node 22. Ports, temp SQLite, `DEV_TOOLS=1`, `America/New_York`, the 10:00 clock, cleanup and "no `.env`" are unchanged.
- **Extra change you didn't ask for:** Node 20 has no global `WebSocket`. My first smoke run failed with `ReferenceError: WebSocket is not defined` in `openSocket`, which `Stack.start` uses to set the clock. I added a small `BridgedWebSocket`. When the global is missing, the socket runs in a helper process on the Node 22 binary and talks to the runner in JSON lines. On Node 22 the native `WebSocket` is still used. It adds no dependency.

**2. Target-size check (`checks.ts`, `findSmallTargets`)**
- A radio or checkbox that is at most 2×2 px is skipped when one of its labels (`input.labels` or a wrapping `<label>`) is visible and meets the same `min` in both directions.
- Everything else, including small inputs without a big label, is flagged as before. The signature is unchanged.
- The 390×844 phone screens run no longer reports any hidden-input target. Its only target-size message is axe's own, on the `a[href$="toastie"]` link.

**3. Proof**
- The throwaway `tests/qa/order-ahead/zz-smoke.spec.ts` opened both apps on the real stack and checked `/health`. Result: 1 passed.
- I deleted the spec, its folder, and the two run folders I created under `docs/qa/order-ahead/runs/` (the first, failed run was also mine), plus the `index.md` the runner wrote there. `docs/qa/order-ahead/reviews/` is untouched.
- **Side effect:** running QA's phone specs, as you asked, created a new run folder at `docs/qa/order-ahead-phone/runs/2026-12-08_213218/` and updated that folder's `index.md`. I left both, since they are QA's record and you said not to delete anything there. The earlier failed run folder `2026-12-08_212610` is untouched.

**QA's `order-ahead-phone` specs, run once** (9 passed, 5 failed; all 5 are findings in the app or the designs, which I did not fix):

Passed:
- Page basics: the dev panel only with `?dev` and the US rules; a placed order's dollars, time and heading; the cart link name.
- States: P0-1 closed; P0-2 and P0-3 paused and resumed; P0-4 offline; P5-12 payment failed; P6-11 to P6-17 unavailable item; P6-C1 cancel dialog.

Failed:
1. `screens.spec.ts`, 390x844. Verbatim:
   - `axe-core WCAG 2.2 AA violations - target-size (serious): All touch targets must be 24px large, or leave sufficient space [wcag22aa, wcag258] at a[href$="toastie"]`
   - `focus hidden behind a sticky or fixed part (WCAG 2.4.11) - "" is covered by another element when focused` (reported 5 times in total across the two soft checks)
   - `axe-core WCAG 2.2 AA violations - color-contrast (serious) ... at .min-w-0.flex-1.gap-2 > .gap-1.flex-col; .bg-transparent > span`
2. `screens.spec.ts`, 320 wide:
   - the same five "covered by another element when focused" messages
   - `color-contrast (serious) ... at .bg-transparent > span`
3. `screens.spec.ts`, 390x844 with text at 200%. Verbatim:
   - `expect(locator).toBeVisible() failed. Locator: getByText(/\$\d+\.\d{2}/).first(). Expected: visible. Timeout: 10000ms. Error: element(s) not found` at `screens.spec.ts:67`. The menu heading was visible but no price appeared within 10 s.
4. `screens.spec.ts`, 320 wide with text at 200%:
   - `page is wider than the viewport (WCAG 1.4.10)` with `Received: 63`, and again with `Received: 165`
   - 2.4.11 "covered by another element when focused", twice
5. `states.spec.ts`, "P6 Received, Being made, Running late, Ready, Pickup overdue":
   - `color-contrast (serious): Elements must meet minimum color contrast ratio thresholds [wcag2aa, wcag143] at .gap-1.flex-col > span`

The 2.4.11 messages show an empty label (`""`), so QA may want to check `expectFocusNotObscured`'s labelling. That helper is in QA's own spec folder, so I did not touch it.

I did not run the tablet specs. Full messages, screenshots and server logs are in `docs/qa/order-ahead-phone/runs/2026-12-08_213218/`.

**4. README.** `tests/qa/README.md` now has "Which Node the stack uses" (the resolution order, `QA_NODE`, the WebSocket helper) and "Target-size rule".

**State of the tree.** The other Build agent's modified files under `apps/`, `packages/`, `.env.example` and `docs/build/` are untouched and unstaged. QA's `docs/qa/` and the two spec folders are still untracked and unstaged.

**Questions:** none. The guard needed no change: the QA agent still runs only `npm --prefix tests/qa run qa -- <feature>`, and the Node lookup happens inside `stack.ts`.
