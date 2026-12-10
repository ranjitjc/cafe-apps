**Agent role:** build  
**Task:** button label rule, package 0.6.10  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

The button-label rule (0.6.10) is implemented and committed on `claude/order-ahead-phase6`, not pushed. One case fails your "no horizontal scroll" criterion: the tablet "Turn on sounds" banner at 320 px / 200% text overflows by 23 px. Everything else passes.

**Commits**
- `7f61b51`: design system 0.6.10, code and tests.
- `f4bd343`: build notes.
- `c3bff8b`: e2e run `e2e/runs/2026-12-09_0723_f466a57` plus the `e2e/runs/README.md` index entry.
- QA files and the `docs/ux`, `docs/ui` and `docs/design-system` edits were not touched or staged.

**What changed** (all in `/Users/ranjit/dev/git/cafe-apps/packages/design-system/src/`)
- **Cause of "Try aga / in":** the banner's message column has `wrap-anywhere`, and the actions group and the button inherited it. The button only had `min-w-target-min`, so `overflow-wrap: anywhere` shrank the label's `min-content` to one letter.
- **`styles/utilities.css`:** three new token-only utilities.
  - `button-box`: `min-block-size: var(--control-height)`, `min-inline-size: max(var(--target-min), min-content)`, `max-inline-size: 100%`, `white-space: normal`, `flex: 0 1 auto`.
  - `button-label`: `text-align: center`, `overflow-wrap: break-word`.
  - `banner-actions`: `flex: 0 1 auto`, `min-inline-size: min-content`, `max-inline-size: 100%`.
- **`components/Button.tsx`:** `button-box` replaces `min-h-control-height min-w-target-min`. The icon or spinner and the label sit in an inner `items-start` wrapper (`data-part="button-content"`), and the icon uses `icon-first-line` so it aligns to the first line. The one-line height at 100% text is unchanged.
- **`components/Banner.tsx`:** the actions wrapper gets `banner-actions` plus `data-part="banner-actions"`. The message column keeps `wrap-anywhere`.
- **`components/Dialog.tsx`:** I only added `data-part="dialog-actions"` to the tablet row. That row and the order card actions row were already `flex-wrap` with `gap-target-gap` and no `overflow: hidden`. Each button is now `flex: 0 1 auto` through `button-box`, so `OrderCard.tsx` needed no change.
- **Version 0.6.10:** `package.json`, `version.ts` (including its comment), the `index.ts` header and `tailwind.test.ts`.
- **Notes:** `docs/build/order-ahead.md` §12.10 has the change, the measurements and the open item. The phone and tablet notes have short version and large-text mentions.

**Checks (Node 22)**
- `pnpm typecheck` and `pnpm build` pass.
- `pnpm lint` has 0 errors and the 19 known warnings.
- `pnpm tokens:check` is in sync.
- `pnpm test`: 1176 passed (orders 565, server 102, design-system 207, phone 184, tablet 118). The design system was 200 before.
- `pnpm test:e2e` ran once: 19 passed.
- New unit tests:
  - Button: 4 variants checking classes, no banned classes, the label part and icon alignment, plus a test that reads `utilities.css` for the min-content floor, `break-word`, and no `anywhere` or `break-all`.
  - Banner actions group, tablet dialog row, order card row.
- Two old assertions on `min-h-control-height` and `min-w-target-min` now check `button-box`. This is the intended class swap, not a weakened test.

**Browser measurements**
- Method: throwaway Playwright script `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/n1/n4.spec.ts`, production builds, real server, root font size 200%. It reads each letter's line with a `Range` and flags a word whose letters sit on different lines.

| Case | 320 px | 390 px |
| --- | --- | --- |
| P3-12b "Try again" | 2 lines, 148x100, no scroll | 2 lines, 193x100, no scroll |
| Menu P1-7 "Try again" | 2 lines, 148x100, no scroll | 2 lines, 193x100, no scroll |
| P6-N9 "Close" | 1 line, no scroll | 1 line, no scroll |
| Tablet "Turn on sounds" | label 3 lines, no mid-word break, scrollWidth 343 vs 320 | 3 lines, 187x166, no scroll |

- No label broke a word in any case.
- At 1024 px with 200% text, the order card actions row (Undo, Mark ready; 832 px wide) and the tablet dialog row (230 and 339 px buttons) each fit on one line with no scroll.
- Screenshots are in `.../scratchpad/n1/m-*.png`.

**Done means**
- **Rule, tests and measurements:** met, except the one 320 px tablet case below.
- **Version and checks:** package is 0.6.10, root checks pass, e2e passed.
- **Committed, not pushed:** met.

**Open questions**
1. **Tablet banner at 320 px / 200% text (owner: Design Systems).** The banner's content box is only 156 px wide there. The icon and gap take 72 px, and "Turn on sounds" needs 187 px (its longest word plus the button padding). The button therefore sticks out 23 px, and so does the message text beside it. Before this change the label broke mid-word instead. The two rules can't both hold here: keeping `min-inline-size: min-content` stops the button shrinking, while case 4 (word wider than the row) says `break-word` applies.
   - 320 px is a phone width, and the tablet targets 1024 px and up.
   - Recommended default: say the tablet banner check starts at 390 px. Alternatively say whether case 4 should win, which would mean allowing a smaller min-inline-size, with ugly letter-per-line breaks at that extreme. I did not change this myself.
2. **Where banner actions sit (owner: Design Systems, optional wording).** §9 says actions wrap "at the inline start, not under the icon". The code nests the `actions` prop under the message text, as before, while "Close" is a direct child of the banner row. I kept the existing look. Please confirm that is intended.

**For QA:** check a real device or browser at 390 px with large text for the three "Try again" banners and "Turn on sounds". The 320 px tablet banner is the open item above.
