**Agent role:** build  
**Task:** stage A shared code (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Stage A: done, in two commits, not pushed

The shared code (`packages/orders`, `packages/design-system`, `apps/server`) now follows the US conventions and design system 0.6.3. The three packages pass typecheck, build and test, ESLint and Prettier are clean on them, and `pnpm tokens:check` is in sync. Branch `claude/order-ahead-phase5`; the working tree is clean.

- `676f7d1` Docs: US conventions (contract rev 5), flows, design system 0.6.x, preview updates. This is the 22 uncommitted files under `docs/ux`, `docs/design-system` and `docs/ui`. Contract rev 5 and the glossary were already in `13b2470`.
- `4747288` Stage A: shared code on US conventions and design system 0.6.3. Explicit pathspecs only: `packages/`, `apps/server/`, `docs/build/order-ahead.md`. No `.env` or `.DS_Store` staged.

**Audit of the interrupted run:** the earlier run had already done the orders and server items, the inline-message clearing helper, zero utilities, `List inCard`, the `NavigationRow` layout and `ItemRow actionsPlacement`, and the layout utilities. I kept all of that. I added tests for the `ListRow` changes and finished the rest.

**Moved while I worked:** the phone flow went to 2026-12-07e, which made P6-14 and P6-16 "Urgent (focus)". I updated those two announcement entries, and the strings tests now check for 07e on both flows.

## Results (real counts)

| Check | Result |
|---|---|
| `@kirks/orders` test | 555 passed, 9 files |
| `@kirks/server` test | 90 passed, 8 files |
| `@kirks/design-system` test | 193 passed, 14 files |
| Typecheck and build (all three) | exit 0 |
| `pnpm tokens:check` | in sync |
| ESLint and Prettier on the three packages | clean |

- **Lint:** none of the three packages has a `lint` script (lint is the root `eslint . && prettier --check .`), so `pnpm --filter … lint` fails as "command not found". The ESLint and Prettier result above is from running both directly on the three package paths.
- **Flaky server test:** "S5 + S6 Ordering pauses after 2 min" timed out once in a parallel run. It passed on 3 reruns and in the final run, so it looks like test-harness timing. Watch it.
- **Strings tests:** they read the current `docs/ux` files and pass.

## What changed, by brief item

### `@kirks/orders` and the server
1. **Copy:** matches the decks word for word, keys unchanged. The 5 new phone keys are added, with `checkoutInvalidKey(count)` and `customerActionRefusalKey(refusal, {stillOffered})` to pick them.
2. **Money:** `formatMoney` defaults to `en-US`/`USD`. New `formatPriceDelta` gives "+$0.50". The type is now `Cents`; `Pence` stays as a deprecated alias so the apps still compile until stage B.
3. **Time:** `formatTime` is always 12-hour `en-US` ("7:30 AM", no leading zero). It always puts U+202F before AM/PM: current Node gives a plain space, so it is set explicitly. It's exported as `TIME_SPACE`.
4. **Push:** bodies and server tests updated.
5. **Menu seed:** "2% milk", "Soy milk", "Grilled ham and cheese"; ids unchanged.
6. **Checkout `invalid`:** refused before charging (after R1 and R2, before R3). The refusal carries `lineIndexes`, which is optional in protocol 1. The phone can run the same check with `cartLineProblems(menu, lines)`. Covered by orders tests and a server sync test.
7. **Customer-action refusals:** `invalid`, `failed` and `not_found` are typed for the phone (`isCustomerChangeNotApplied` and related helpers). Build notes §9.3 is updated.
8. **Tablet inline messages:** `nextInlineMessages` and `shouldClearInlineMessage(message, order)`. It needs only the new order, because the message stores the status it names. I also added the two focus helpers: `mainAction(actions)` for rule 2 and `focusAfterCardLeaves(...)` for rule 5. All tested.
9. **Time zone:** the snapshot has an optional `timeZone`, checked with `Intl`. The server always sends it. Tested.

### `@kirks/design-system` 0.6.3
`DESIGN_SYSTEM_VERSION`, the package version and the version test all say 0.6.3.

1. **Zero offsets:** the zero utilities are generated and the token check accepts them, now with a test.
2. **`NavigationRow` and `List inCard`:** large-text layout and the "in card" option as specified, with tests.
3. **`TabletPage`:** new props `leading`, `headingId`, `headingRef`, `headingFocusable`, `clock`, `headerItems`, `banners`. The header is a sticky surface bar with the banners on it.
4. **`OrderCard`:**
   - `header="detail"` gives the two-column layout with no heading inside the card. It is labeled by the page `<h1>` via `headingId`, with an `aria-label` fallback.
   - The phone header is a column, with "for {name}" in `text-title`.
   - The summary variant follows the brief, with the primary-colored chevron.
5. **`ItemRow`:** `actionsPlacement: 'below' | 'trailing'`.
6. **`CollapsibleGroup`:** the summary `<p>` sits after the `<h2>` in a wrapping row with the cue tag. New `toggleRef` for focus rule 5.
7. **`BaristaActions`:**
   - One wrapping row aligned to the end: Undo (`me-auto`), the blocked reason (flex `1 1 0`, floor `*6`), then the buttons.
   - `layout="detail"` makes a lone button full width.
   - In a dialog, the reason sits on its own line at the inline end.
8. **Time values:** new `TimeText` and `fillTime` keep only the time value on one line. Used for pickup, ready-by, timestamps, start-by, the summary time and the clock; never on badges or tags.
9. **`Banner`:** `announce: 'focus' | 'alert' | 'status' | 'off'`. `live` and `focusable` stay as deprecated aliases, and `focusable` always drops the role. The tests include "focusable with an alert still has no role".
10. **Test utils:** `en-US`, 12-hour, USD.
11. **Tests:** the £, "Cancelled", basket and 24-hour expectations are updated, and there are tests for every change. I compared the components against the T2, T4 and T1 preview markup and CSS, but not with a browser or screenshots: QA should check the layouts visually.

## Phone and tablet tests that now fail (not fixed, as asked)

Both apps still typecheck.

- **Phone: 24 of 135 fail.** Files `menu`, `basket`, `pay`, `order`, `swap`. Examples: P1-1, P2-1, P2-2/3, P2-5, P2-8, P2-9, P2-10, P3-1, P5-1, P6-0, P6-2, P6-5, P6-6, P6-15/16, P6-17, P6-19, P6-23, P6-24, P6-C1-C3, P6-C6, P6-N1, P6-S4 (two tests), P7-2.
- **Tablet: 18 of 84 fail.** Files `actions`, `alerts`, `App`, `screens`, `states`. Examples: B1, B3/B4, B7, OC-20, OC-31, OC-43, OC-44, OC-30, T1-5/T1-9, T1b-2, T1c, T2-1, T2 "stays open", T3-6, T4-2, the change-alert test, the start-by-through-reload test, the sweep test.

**Causes:**
- Old expectations: "Cancelled", "basket", "£", and 24-hour times.
- `getByText` on a line holding a time now fails, because the time is in its own `<span>`. Use `toHaveTextContent`, which turns U+202F into a space.
- T2 has no heading inside the card any more.
- The tablet OC-31 `MessageBanner` loses `role="alert"` when focused.
- The new header and group layouts.

## Design gaps and open questions

1. **Where does the cue tag go on T2?** Owner: Design Systems / UI. The detail layout has no card header and nothing says where "Check this order" goes. Placeholder: `TODO(design-gap DS-T2-cue)` in `OrderCard.tsx`, with the tag first in the main column. Recommended: confirm that placement, or rule that it isn't shown on T2.
2. **Is the T2 primary always full width?** Owner: Design Systems. components.md §7 says "the primary action is full width of the column", but the previews draw it full width only when it is the only button (a blocked primary next to its reason is not). The code follows the previews. Recommended: reword §7 to match.
3. **Deprecated aliases:** `Pence`, the `formatTime` and provider `locale`/`hour12` options, and `Banner` `live`/`focusable` should be removed after stage B moves off them. Owner: Build. Removing them later means deleting code, so I'll ask before doing it.

## For stage B
`/Users/ranjit/dev/git/cafe-apps/docs/build/order-ahead.md` §11 lists every new API, which old gaps are resolved (phone: design-gap #1, #2, M-1, M-2, G-3, M-3; tablet: DS-1, DS-2, M1 to M6, gaps 3 and 4, Q1, Q2), and what stage B must change:
- Remove the apps' local `@utility top-0`, `inset-0` and related zero utilities, and the tablet `SubPage.tsx`.
- Pass the T1 clock as `TabletPage`'s `clock`, not inside `headerItems`.
- Pass the T2 `<h1>` id to the order card as `headingId`, and use `<BaristaActions layout="detail">` on T2.
- Read the time zone from the snapshot's `timeZone`.

Main files:
- `/Users/ranjit/dev/git/cafe-apps/packages/orders/src/inline-messages.ts`
- `/Users/ranjit/dev/git/cafe-apps/packages/orders/src/strings.ts`
- `/Users/ranjit/dev/git/cafe-apps/packages/design-system/src/components/OrderCard.tsx`
- `/Users/ranjit/dev/git/cafe-apps/packages/design-system/src/components/Banner.tsx`
- `/Users/ranjit/dev/git/cafe-apps/packages/design-system/src/components/TimeText.tsx` (new)
- `/Users/ranjit/dev/git/cafe-apps/packages/design-system/src/patterns/PageLayout.tsx`
- `/Users/ranjit/dev/git/cafe-apps/packages/design-system/src/patterns/CollapsibleGroup.tsx`
