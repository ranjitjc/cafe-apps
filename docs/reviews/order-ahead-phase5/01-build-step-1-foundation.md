**Agent role:** build  
**Task:** step 1 foundation  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Phase 5 step 1 (Foundation): done, committed on `claude/order-ahead-phase5`, nothing pushed

**Step 0.** PR #12 was **merged** (2026-12-05T01:51Z, merge commit 3abfdf9). I ran `git fetch origin` and created `claude/order-ahead-phase5` from `origin/main`. Both `docs/ui/order-ahead-phone/index.html` and `docs/design-system/README.md` say 0.3.1. I didn't touch or stage any `.DS_Store` file; they now stop showing as untracked because the new `.gitignore` lists `.DS_Store`.

Note: the branch was created with `origin/main` as its upstream. When it's pushed later, use `git push -u origin claude/order-ahead-phase5`.

There are four commits on top of 3abfdf9: 76554b4 workspace and tooling, 3a14efc `@kirks/orders`, 0b75953 `@kirks/design-system`, 18ccd81 app and server shells, README and build notes.

### Results (Node 22.23.5, pnpm 12.26.0)
- `pnpm install`: up to date.
- `pnpm typecheck`: passes in all 5 packages.
- `pnpm lint`: ESLint finds nothing; Prettier says "All matched files use Prettier code style!"
- `pnpm build`: passes. The phone and tablet build with Vite (CSS 26 kB, JS about 285 kB each); the server bundles with tsup.
- `pnpm test`: **615 tests pass, 0 fail**:
  - `@kirks/orders`: 446 (machine 96, checkout 13, board 5, protocol 6, time 4, strings 322)
  - `@kirks/design-system`: 165 (154 component and pattern tests, 11 token and Tailwind checks)
  - server 2, phone 1, tablet 1
- `pnpm tokens:check`: "Tokens are in sync with docs/design-system/tokens.css."

### How each "Done means" item is met
- **All five commands pass:** see the results above.
- **Token drift check passes:** `pnpm tokens:check` passes, and the same check runs inside `pnpm test`. The generated `tokens.css` matches the source byte for byte.
- **Tailwind default theme is off:**
  - The theme is `@theme inline reference { --*: initial; ... }`, and Tailwind's own `theme.css` is never imported.
  - Tests prove that `bg-red-500`, `p-13`, `text-xl` and `shadow-lg` compile to nothing.
  - A CSS check scans every class used in the design system and both apps. It fails on arbitrary values (`p-[13px]`), raw values (`border-2`, `z-10`, `duration-200`, `opacity-50`) and classes that don't exist in the token theme.
  - The step 3 agents get this check automatically through `pnpm test`.
  - Reduced motion is kept as the source defines it, and the spinner becomes a static ring.
- **Every contract transition and exception has a test:**
  - a full table of every barista action against every status, checking which are allowed, which are refused quietly as repeats, and which are refused as conflicts
  - the Undo window, late Undo, ready confirmed, and Mark picked up inside the window
  - cancel only while Received, and the "too late" refusal
  - item unavailable from an order (B6) and from the menu (B8), make available (B9), swap and refund, a swapped item going unavailable again, the "Swapped from" line never chaining
  - the choice window ending, last item refunded, Running late and Add 5 min, Pickup overdue, start-by
  - the closing sweep, refund confirmed, "Got it", first request wins, and checkout refusals R1 to R4 in order, then the G1 guard
- **Every component the feature specs name exists, with tests:** all of components.md §1 to §14 (with every variant and state, including the 8-slot order status) and the patterns the screens need. Nothing is missing; small gaps are listed below.
- **The build notes cover what steps 2 and 3 need:** `docs/build/order-ahead.md` has the workspace layout, token pipeline, Tailwind mapping, both package APIs, the sync protocol, what step 2 and step 3 must do, and the gaps.

### What's built
- **Workspace:** root `package.json`, `pnpm-workspace.yaml`, `.nvmrc`, shared `tsconfig.base.json`, `eslint.config.js`, Prettier config, `.gitignore`, `.env.example` with placeholders only, and a "Running the apps" section in `README.md`.
- **Tailwind class names** keep the token role names: `bg-surface`, `text-text-muted`, `p-4`, `min-h-control-height`, `rounded-md`, `z-dialog`. Hand-written utilities use tokens only: focus ring, the 0.3.1 badge and tag wrap rule, the spinner, and runtime scroll padding.
- **`@kirks/orders`** (one package for both apps and the server):
  - types using the contract's keys
  - a pure state machine with typed refusals (repeat, conflict, late Undo, too-late cancel, order already cancelled, already refunded)
  - domain events, including which events send a push
  - checkout checks, ordering hours, pickup slots, tablet board grouping and sort order
  - `phoneCopy` and `tabletCopy` keyed exactly as the copy decks, with a test that every string appears word for word in the flow documents
  - Zod schemas for the sync protocol, a protocol version number, and reconnect timing
  - test data in `@kirks/orders/test-fixtures`, using the menu shown in the designs
- **Sync protocol:**
  - one WebSocket per app tab; a full snapshot after every connect or reconnect (not a replay)
  - `requestId` on every request so a repeated request gets the same answer, and a checkout key that makes payment happen at most once
  - each order carries a version number, and messages carry a sequence number
  - `serverTime` in every message so countdowns follow the server clock, including the dev panel's clock change
  - dev panel messages are accepted only when the server runs with `DEV_TOOLS=1`
- **`@kirks/design-system` 0.3.1:**
  - one provider for time and money formatting, live regions and toasts
  - every component in components.md, plus `BaristaActions`, which lays out the tablet card actions to the design-system rules
  - Lucide icons pinned at 1.88.0, with the licence notice in `ICONS-LICENSE.md`
  - test helpers in `@kirks/design-system/test-utils`
- **App shells:** Vite, React and Tailwind wired to the design-system theme. `react-router` is installed. Each shell has one placeholder page marked `TODO(phase5-step3)` and one passing test. The tablet sets `data-device="tablet"` and opens on the real start screen.
- **Server shell:** config from environment variables in one root `.env`, a tsup build, and `ws`, `web-push` and `zod` installed.
- **SQLite driver: `node:sqlite`.** It needs no native build and no install script for pnpm to approve, isn't tied to a Node version, and has a synchronous API like `better-sqlite3`. The cost is one "experimental" warning at start. A test proves it works on Node 22.
- **Playwright** is a root dev dependency. The browsers aren't downloaded yet; that's step 4.

No screens exist yet, so I couldn't compare anything with `docs/ui/`. Steps 3 and 4 do that.

### Gaps (owner, and what the code does now)
1. **Design Systems:** in Lucide 1.88 the icon `triangle-alert` has been renamed `triangle-exclamation-point`, and the old name is kept only as an alias. I use the alias, which is the same icon. The README icon table should be updated or the alias confirmed.
2. **Design Systems:** components.md doesn't size the radio dot or the start screen's width. I used `--space-2` for the dot and `--layout-content-max-width` for the width.
3. **UX:** should "{count} changes to check" count orders or changes? I count orders, as tablet flow §2.1 suggests.
4. **UX:** the phone's screen-reader announcements are given as examples, not keys. I built two keys from those examples and marked them as derived.
5. **UX (please confirm):** the closing sweep clears any changes still waiting for "Got it", so swept orders go straight to Finished today.
6. **UX:** should "Just in" and "Time to start" survive a tablet reload? Only "Got it" is stored on the server, so for now these cues last for the session only.
7. **UX:** if Mark ready crosses with an item being marked unavailable, the barista sees the general refusal, which reads "It's now Being made."
8. **Chief of Staff / UX:** I applied the contract's proposals as defaults (OQ 1, 2, 5, 6, 8 to 13, 15). For OQ 3 I followed the tablet flow: marking an item unavailable from an order works exactly like marking it on the Menu screen. All these values sit in one place, `OrdersConfig`.
9. **Chief of Staff, for the owner:** opening hours (07:30 to 17:00), currency (GBP) and time zone (Europe/London) are placeholders. They can be changed in `.env`.

No question blocks steps 2 or 3.

### Notes for other specialists
- **Steps 2 and 3:** read `docs/build/order-ahead.md` §3 to §5 and §7. Always save the order and events a refusal returns; they carry timer changes that happened at the same moment. Call `confirmRefund` straight after any refund, because the payment stub confirms instantly.
- **QA (Phase 6):** axe's colour-contrast check can't run in jsdom, so contrast relies on the token pairs in the design-system README; check it in a browser. Also check the 200% text wrap and scroll padding on real screens.

Key paths:
- /Users/ranjit/dev/git/cafe-apps/docs/build/order-ahead.md
- /Users/ranjit/dev/git/cafe-apps/packages/orders/src/
- /Users/ranjit/dev/git/cafe-apps/packages/design-system/src/
- /Users/ranjit/dev/git/cafe-apps/packages/design-system/scripts/
- /Users/ranjit/dev/git/cafe-apps/apps/phone/
- /Users/ranjit/dev/git/cafe-apps/apps/tablet/
- /Users/ranjit/dev/git/cafe-apps/apps/server/
- /Users/ranjit/dev/git/cafe-apps/.env.example
- /Users/ranjit/dev/git/cafe-apps/README.md
