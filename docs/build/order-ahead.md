# Build notes: order-ahead

**Status:** Phases 5 and 6. Phase 6 (QA Checkpoint 6 fixes, design system 0.6.7 to 0.6.10, the cart before the first snapshot: **§12.6 to §12.10**) follows Phase 5 step 4 (shared fix, end-to-end test: **§12**) on top of the phone and tablet apps. Earlier: Phase 5 step 1 (foundation) and step 2 (sync server, §9) done, brought in line with the step 1 and step 2 gap decisions (design system 0.3.2, flows 2026-12-05b; §10), then with the US conventions and the 0.5.0 to 0.6.3 design-system decisions (**stage A, §11**). Stage B (phone and tablet apps) builds on §11. App agents connect to the server using §4 and §9 only.
**Built from:** **LEVEL Brew rebrand (2026-12-14): design system 0.8.0 in code, see §13** (the rest of this line describes the earlier 0.6.10 build). Design system **0.6.10 in code** (package and `DESIGN_SYSTEM_VERSION`; the docs in `docs/design-system/` are at 0.6.11 or later, and the code can trail them for wording-only changes) ( `tokens.css` unchanged since 0.3.1, its header still reads 0.3.1), order contract **revision 5** with its Phase 4 and Phase 5 clarifications (including §5.6 checkout `invalid`), phone flow rev **2026-12-09a** (the cart before the first snapshot, P3-12 to P3-12b; copy from 07c, 07d and 07e change announcements and focus only), tablet flow rev **2026-12-07e** (§2.15), glossary, UI designs in `docs/ui/order-ahead-phone/` and `docs/ui/order-ahead-tablet/`.
**Stack (fixed by the brief and the user's Phase 5 choices):** TypeScript, React 19, Vite 8, Tailwind CSS 4 (default theme off), pnpm 12 workspaces, Node 22, `ws`, `node:sqlite`, `web-push`, Zod 4, Vitest 5 + Testing Library + axe-core, Playwright (installed, used in step 4), ESLint 9 + Prettier.

## Contents

This document is split into one file per section, so a run can read only the part it needs. Find the section here, or search the folder for a state, row or copy key ID, then open just that file. When you add, rename or remove a section, update this list.

- [1. Workspace and commands](order-ahead/01-workspace-and-commands.md) (5 KB)
- [2. Token pipeline and Tailwind mapping](order-ahead/02-token-pipeline-and-tailwind-mapping.md) (6 KB)
- [3. Package API: `@levelbrew/orders`](order-ahead/03-package-api-levelbrew-orders.md) (11 KB)
- [4. Sync protocol (`protocol.ts`)](order-ahead/04-sync-protocol-protocol-ts.md) (7 KB)
- [5. Package API: `@levelbrew/design-system`](order-ahead/05-package-api-levelbrew-design-system.md) (10 KB)
- [6. App and server shells](order-ahead/06-app-and-server-shells.md) (1 KB)
- [7. What steps 2 and 3 must do (pointers)](order-ahead/07-what-steps-2-and-3-must-do-pointers.md) (2 KB)
- [8. Gaps, assumptions and open questions](order-ahead/08-gaps-assumptions-and-open-questions.md) (4 KB)
- [9. Order server (`apps/server`, Phase 5 step 2)](order-ahead/09-order-server-apps-server-phase-5-step-2.md) (1 KB)
  - [9.1 Run it](order-ahead/09.01-run-it.md) (2 KB)
  - [9.2 Environment variables (root `.env`; placeholders in `.env.example`)](order-ahead/09.02-environment-variables-root-env-placeholders-in.md) (4 KB)
  - [9.3 Connecting from an app (what step 3 builds against)](order-ahead/09.03-connecting-from-an-app-what-step-3-builds.md) (8 KB)
  - [9.3a Who may connect: origin check and roles (QA code review issue 1)](order-ahead/09.03a-who-may-connect-origin-check-and-roles-qa-code.md) (7 KB)
  - [9.4 HTTP endpoints (same port)](order-ahead/09.04-http-endpoints-same-port.md) (1 KB)
  - [9.5 Storage (SQLite, `src/store.ts`)](order-ahead/09.05-storage-sqlite-src-store-ts.md) (2 KB)
  - [9.6 Scheduler rules (server clock) mapped to the contract](order-ahead/09.06-scheduler-rules-server-clock-mapped-to-the.md) (2 KB)
  - [9.7 Dev tools (`DEV_TOOLS=1` only; the apps' `?dev` panel)](order-ahead/09.07-dev-tools-dev-tools-1-only-the-apps-dev-panel.md) (2 KB)
  - [9.8 Web push](order-ahead/09.08-web-push.md) (7 KB)
  - [9.9 Code layout (`apps/server/src`)](order-ahead/09.09-code-layout-apps-server-src.md) (1 KB)
  - [9.10 Tests (`pnpm --filter @levelbrew/server test`: 102 tests, about 2.5 s; counts per file refreshed 2026-12-09)](order-ahead/09.10-tests-pnpm-filter-levelbrew-server-test-102.md) (5 KB)
  - [9.11 Step 2 gaps, assumptions and open questions](order-ahead/09.11-step-2-gaps-assumptions-and-open-questions.md) (2 KB)
  - [9.12 Changes to the protocol and to `@levelbrew/orders` in step 2](order-ahead/09.12-changes-to-the-protocol-and-to-levelbrew-orders.md) (1 KB)
- [10. Gap decisions applied (DS 0.3.2, flows 2026-12-05b): what step 3 wires in](order-ahead/10-gap-decisions-applied-ds-0-3-2-flows-2026-12.md) (7 KB)
- [11. Stage A: US conventions and design system 0.6.3 (2026-12-07)](order-ahead/11-stage-a-us-conventions-and-design-system-0-6-3.md) (12 KB)
- [12. Phase 5 step 4: shared fix, version 0.6.6, end-to-end test (2026-12-07)](order-ahead/12-phase-5-step-4-shared-fix-version-0-6-6-end-to.md) (1 KB)
  - [12.1 Shared bug: Mark unavailable from a Canceled or Picked up order](order-ahead/12.01-shared-bug-mark-unavailable-from-a-canceled-or.md) (1 KB)
  - [12.2 Version 0.6.6](order-ahead/12.02-version-0-6-6.md) (1 KB)
  - [12.3 End-to-end test (`e2e/`)](order-ahead/12.03-end-to-end-test-e2e.md) (10 KB)
  - [12.4 Test counts (step 4)](order-ahead/12.04-test-counts-step-4.md) (1 KB)
  - [12.5 Phase 5 follow-up: cleanup, flaky phone test, versioned e2e runs](order-ahead/12.05-phase-5-follow-up-cleanup-flaky-phone-test.md) (5 KB)
  - [12.6 Phase 6: fixes from QA code review 1 (2026-12-08)](order-ahead/12.06-phase-6-fixes-from-qa-code-review-1-2026-12-08.md) (3 KB)
  - [12.7 Phase 6: fixes from QA Checkpoint 6 (2026-12-09)](order-ahead/12.07-phase-6-fixes-from-qa-checkpoint-6-2026-12-09.md) (4 KB)
  - [12.8 Phase 6: follow-up batch (2026-12-09)](order-ahead/12.08-phase-6-follow-up-batch-2026-12-09.md) (2 KB)
  - [12.9 Phase 6: QA final re-check fixes (2026-12-09)](order-ahead/12.09-phase-6-qa-final-re-check-fixes-2026-12-09.md) (6 KB)
  - [12.10 Phase 6: button labels wrap between words only (design system 0.6.10, QA N1, 2026-12-09)](order-ahead/12.10-phase-6-button-labels-wrap-between-words-only.md) (5 KB)
  - [12.11 Barista passcode (design system 0.7.0, 2026-12-10)](order-ahead/12.11-barista-passcode-design-system-0-7-0-2026-12-10.md) (2 KB)
- [13. LEVEL Brew rebrand: design system 0.8.0 (2026-12-14)](order-ahead/13-level-brew-rebrand-design-system-0-8-0-2026-12.md) (3 KB)
