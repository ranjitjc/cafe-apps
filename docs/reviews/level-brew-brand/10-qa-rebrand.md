# 10 QA: LEVEL Brew rebrand checkpoint (2026-12-14)

Verdict at the time of writing: Pass with fixes; the fixes listed under issues 1 to 6 were made afterwards by Build, Design Systems and UI; see the Re-check section if QA appended one.

**Date:** 2026-12-14. **Branch:** `claude/level-brew-brand`.

## 1. Verdict: Pass with fixes

The rebrand works in the running apps (name, titles, manifest, icons, fonts, colours, five status badges, hidden-input fix, no outside requests), but one real regression came with it (issue 1: option rows at 320 px wide with 200% text) and a few smaller items need an owner. No blocker.

## 2. What was reviewed

Build `docs/reviews/level-brew-brand/08-build-rebrand.md`; DS `07-design-systems-apply.md` and `docs/design-system/README.md`, `tokens.css` 0.8.0; UI `09-ui-frames-update.md` and the six changed frames; UX `docs/ux/order-ahead/rename-to-level-brew.md`; `docs/brand/level-brew/direction-a-final-values.md`. Running apps (real stack, production builds), `apps/phone/public/*` assets and `packages/orders/src/strings.ts`.

## 3. Runs relied on and totals

| Suite | Run | Passed | Failed | Last known | Result |
| --- | --- | ---: | ---: | --- | --- |
| order-ahead-phone | `docs/qa/order-ahead-phone/runs/2026-12-14_071317/` | 61 | 2 | 63 passed | 2 new failures (issue 1) |
| order-ahead-tablet | `docs/qa/order-ahead-tablet/runs/2026-12-14_071317/` | 43 | 4 | 43 + 4 KNOWN FAILING | same; the 4 are the known failing rows, untouched |
| order-ahead (cross-device) | `docs/qa/order-ahead/runs/2026-12-14_071915/` | 67 | 0 | 67 | same |
| level-brew-brand | `docs/qa/level-brew-brand/runs/2026-12-14_072412/` | 86 | 1 | 52 + 4 failed | 1 failure (issue 4) |
| tablet passcode step screenshot re-run | `docs/qa/order-ahead-tablet/runs/2026-12-14_072458/` | 1 | 0 | n/a | screenshot only |

Earlier level-brew-brand runs the same day (`_071748`, `_071850`, `_072341`) are the record of the check fixes below. Passcode screens (390 px, 200% text) still pass.

### Failure triage

| Failure | Triage |
| --- | --- |
| phone `large-text.spec.ts:52` (P2 option rows, 320 wide, 200% text) and `screens.spec.ts:41` (320 wide, 200%, P2 item) | Real defect, new since the rebrand: issue 1 (Build) |
| tablet `narrow-large-text.spec.ts` x4 (390 px, text 100% and 200%) | Expected KNOWN FAILING, pre-existing, left as they are |
| level-brew-brand `contrast.spec.ts` "Direction A Roast" (text-link on selected-bg 4.351) | The A board `:root` still has the pre-final link value `#0868A0`; shipped value `#086090` is 4.93. Issue 4 (UI), minor |

### Specs changed this time

- Updated for the name: `order-ahead-phone/helpers.ts` (`APP_TITLE` "LEVEL Brew" and comment), `cart-loading.spec.ts` ("Your cart · LEVEL Brew"), `screens.spec.ts` comment; `order-ahead-tablet/screens.spec.ts` (`APP` "LEVEL Brew counter" and comment), `passcode.spec.ts` (`TITLE`, `ORDERS_TITLE`). No check weakened. `labels-selftest.spec.ts` reviewed: it builds its own page with monospace fonts, so no change needed.
- `grep` was not available to me (guard), so I worked from Build's list; the suites found no other old-name assertion. Left alone: `tests/qa/lib/stack.ts` line 495 (temp prefix `kirks-qa-`, cosmetic, fixed setup). The storage key `kirks.tablet.deviceToken` in `passcode.spec.ts` is intentional (Build kept storage keys).
- `level-brew-brand/final-values.spec.ts`: two check mistakes fixed. (a) The roles check looked for the heading "2. COLOUR ROLES"; tokens.css 0.8.0 says "COLOR ROLES", so it found no roles. (b) It expected the board value `#0868A0` to be "lowest 4.35"; UI corrected its own note (lowest 4.23; 4.35 is the selected-background figure only), so the check now asserts both numbers.
- New: `level-brew-brand/rebrand-app.spec.ts` (running apps), `assets.spec.ts` (PWA files), `frames.spec.ts` (the six rebranded frames), helpers `app-helpers.ts`, `png.ts`. `order-ahead-tablet/passcode.spec.ts` now also saves the passcode-step screenshot.
- Frame check: the documented exempt pair text-disabled on surface-disabled (README T57) is skipped in the computed-contrast scan, because frames mark blocked options by class, not the `disabled` attribute.

## 4. Requirements check

| Requirement (brief, Build report, UX list) | Status |
| --- | --- |
| Page titles "Menu · LEVEL Brew", "Your cart · LEVEL Brew", "Order n · LEVEL Brew"; tablet "Orders · LEVEL Brew counter" | Met |
| Manifest `name`, `short_name` "LEVEL Brew" (10 chars), `theme_color` and `background_color` #F8F0E0, meta theme-color, apple-mobile-web-app-title | Met |
| Icons: 192, 512, maskable 512 resolve, right sizes; apple-touch 180 opaque; badge 96 alpha, one colour; favicon.ico 16 + 32; favicon.svg; tablet copies identical; served files equal committed files | Met (run `_072412`, `assets.spec.ts`, `rebrand-app.spec.ts`) |
| Icon colours = tokens (surface-inverse, text-inverse, brand-accent); maskable drawing within 33% radius | Met |
| Fonts: both woff2 from the app origin, 200, `font/woff2`, magic `wOF2`, `document.fonts` loaded; no external request on either app | Met |
| Headings Fraunces (SOFT 100, opsz auto, never below 20 px); body, buttons, badges Public Sans; order number, prices, times, tablet clock Public Sans with tabular figures | Met |
| Five status badges: fill = token, white label, icon beside label, contrast, icon hidden from AT; Being made (plum) and Picked up (brown) | Met (phone x5, tablet x4; also from painted pixels) |
| axe WCAG 2.2 AA, target sizes, focus visible and not obscured, computed text and icon contrast, links underlined, success-text placement, on the phone flow (menu, item, cart, pickup, pay, order page) and tablet (start, board, detail, Finished today) | Met |
| Reflow at 320 px (phone), tablet at 1194 with 200% text | Partly: menu, item, cart, pickup, pay, order page pass at 320; the P2 option rows fail at 320 with 200% text (issue 1) |
| Passcode screens at 390 px and 200% text | Met (as before) |
| Hidden radio/checkbox moved to `start-4` | Met (section 6) |
| Push notification strings | Partly: read from `packages/orders/src/strings.ts` (title "Order {n}", no product name, no old name); the server output through a live push was not reachable (push is off in the stack) |
| Frames: new name, no old name, no network, axe, computed contrast, links, order number and clock in base face, badges with icon | Met for the six frames |

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | Regression since the rebrand: at 320 px wide with text at 200% the P2 option rows are wider than the screen and the page scrolls sideways (13 px over). Rows end at 324 to 333 px (viewport 320): "Regular", "Large +$0.50", "Whole milk", "2% milk", "Oat milk +$0.40", "Soy milk +$0.40", "Extra shot +$0.60", "Vanilla syrup +$0.50". These tests passed before the rebrand. The hidden input is 1 px and is not the cause; likely cause is the wider Public Sans figures and the `shrink-0` price span plus `px-4` and the 12 px gap at 200% size. | `packages/design-system/src/components/OptionChooser.tsx` (`OptionRow`: the `secondary` span has `shrink-0`; `rowBase` `px-4 gap-3`). Failing checks: `docs/qa/order-ahead-phone/runs/2026-12-14_071317/summary.md`, `large-text.spec.ts:52` and `screens.spec.ts:41` ("320 wide with text at 200%") | WCAG 1.4.10 (Reflow), 1.4.4; design-system README large-text rule | Build | Rows wrap inside the column at 320 px and 200% (let the price wrap or shrink, or relax padding at large text); both failing checks pass with no new checks weakened. If DS must change the rule, name it in the changelog |
| 2 | Minor | README line 3 says "Code is at 0.7.0 ... docs are ahead"; Build reports the package is at 0.8.0 (`version.ts`, `package.json`, tests). The README also still shows `@kirks/...` names per Build's note. DS said it is updating docs; check it lands. | `docs/design-system/README.md`, header paragraph (line 3), and `@kirks` mentions | Design-system README accuracy (versioning section) | Design Systems | README says code and docs are at 0.8.0 and uses `@levelbrew/*` |
| 3 | Minor | The disabled ("can't be chosen") option name is drawn in `text-disabled` (3.29 on surface-disabled), while README table T9 (and the UI doc) says a blocked option name is `text` on surface-disabled (12.06). The code (`rowClasses(disabled)` uses `text-text-disabled`) and the frame (`.option__name` #887058 on #E0D8C8) follow the first; the README table says the second. Disabled text is exempt (1.4.3), but the name carries the reason ("unavailable") a person must read. Same as before the rebrand (then 3.80), so not a regression. | `docs/design-system/README.md` colour table row for `surface-disabled` / T9; `OptionChooser.tsx` `rowClasses`; `docs/ui/order-ahead-phone/p2-item-options.html` `.option__name` in blocked rows | WCAG 1.4.3 (exempt, judgment), README consistency | Design Systems (decide), then Build and UI | DS states which colour a blocked option name uses (recommended: `text` for the name, `text-disabled` only for the control), code and frame follow |
| 4 | Minor | The direction A board still draws the link and focus as `#0868A0` (4.35 on selected-bg, below 4.5), so `contrast.spec.ts` "Direction A Roast" fails. The shipped system uses `#086090` (4.93), so the app is fine. | `docs/brand/level-brew/direction-a-roast.html`, `:root` `--color-text-link` and `--color-focus`; failing check in `docs/qa/level-brew-brand/runs/2026-12-14_072412/summary.md` | WCAG 1.4.3 on the board only; board and shipped system disagree | UI | Board uses `#086090` for link and focus (as the final-values file says), or the board is marked superseded; the check then passes |
| 5 | Minor | `a.row` (phone navigation rows) and `a.ocard--summary` are not underlined; UI asks whether "links always underlined" covers them. UI also underlined every `a.btn` frame link and asks DS to confirm. Open DS questions in the UI report section 5. | `docs/reviews/level-brew-brand/09-ui-frames-update.md` section 5, items 1 to 3; `docs/ui/*/preview.css` (`a.btn` rule) | README colour rule "links always underlined" (1.4.1, depends on the answer) | Design Systems | DS records the answer in the README colour rule; UI keeps or removes the `a.btn` rule to match |
| 6 | Minor | `docs/ui/order-ahead-phone/preview.css` header comment still cites design system 0.3.1, and the frame headers may still cite 0.3.x (UI's own note). Frames must carry the design-system version. | `docs/ui/order-ahead-phone/preview.css` header; frame headers in `docs/ui/order-ahead-phone/*.html` | Team rule: each frame names the design-system version | UI | Headers say 0.8.0 |
| 7 | Minor | Build's untracked failed e2e run folder `e2e/runs/2026-12-14_0656_56a7102/` (about 18 MB of traces) is still untracked; Build asked what to do. | `e2e/runs/2026-12-14_0656_56a7102/` | Repo hygiene | Chief of Staff (decide), Build | Either committed as history or removed by the owner; not for QA to delete |

## 6. Build-reported finding: hidden radio and checkbox at `start-4`

Verified (spec `rebrand-app.spec.ts`, "the hidden radio and checkbox of the option rows", passes in run `_072412`):

- The element at the centre of every hidden input on the Latte page is the input or its row (the original failure: it was the fieldset behind the corner), and every input sits at least 12 px in from the row's left edge.
- Real mouse taps at the middle of the first four rows select the radios and toggle the checkboxes; points 4 px in from each corner of a row are inside a label.
- `check({ force: true })` works (all QA and e2e flows that use it passed: cross-device 67 of 67, phone flow screens).
- Keyboard: focus on a radio shows a visible ring on its row; ArrowDown moves the choice; Add to cart completes.

## 7. Screenshots (JPEG, `docs/qa/level-brew-brand/shots/rebrand/`)

`phone-menu.jpg`, `phone-item-options.jpg`, `phone-cart.jpg`, `phone-pickup.jpg`, `phone-pay.jpg`, `phone-order-1-received.jpg`, `phone-order-2-being-made.jpg`, `phone-order-3-ready.jpg`, `phone-order-4-picked-up.jpg`, `phone-order-5-canceled.jpg`, `tablet-start.jpg`, `tablet-orders-board.jpg`, `tablet-order-detail.jpg`, `tablet-finished-today.jpg`, `tablet-passcode-step.jpg`. I looked at the Ready order page and the board: cream page, serif headings, brown buttons, plum Being made, green Ready, blue Received.

## 8. Not checked (needs a person or a device)

- Real devices: Home Screen on iPhone (180 px icon, the name under it, no black corners), Android adaptive-icon masks and badge tint, a real push with the new icon and badge, favicon at 16 px in light and dark tabs.
- Fonts on a real iPad and iPhone (Safari rendering of Fraunces `opsz` and `SOFT`, first-load swap shift with the fallback faces, `size-adjust` estimates, a throttled first load).
- The installed service worker caching the fonts offline (Build's open question 1: it added a fonts-only cache; not exercised in a browser here).
- VoiceOver and TalkBack; zoom to 200% in a real browser (my 200% is the root font size doubled); colour-vision simulation of Received (blue) against Being made (plum), which are near-equal in lightness: the label and icon carry the difference, and I confirmed both are there, but a person with colour-vision deficiency should look.
- Push text from a live server: push is off in the stack, so only the strings file was read.
- The 4 KNOWN FAILING tablet rows (390 px with 200% text on non-passcode screens) are unchanged and not re-triaged.

## 9. Questions

1. **Issue 3: which colour for a blocked option's name?** Matters because README, code and frame disagree. Recommended: name in `text`, reason in `text-muted`, only the control disabled-coloured.
2. **Issue 4: update the A board or mark it superseded?** Recommended: update the two values; it is a historical board, so either is fine, but the check should not stay red.
3. **Build question 1 (service worker font cache).** Not mine to decide; recommended default is Build's: keep it.

## Final re-check (2026-12-14): Pass with fixes

Runs: phone `2026-12-14_074255` 63/63; tablet `2026-12-14_074706` 43 passed plus the 4 KNOWN FAILING rows (unchanged, pre-existing); cross-device `2026-12-14_075127` 67/67; level-brew-brand `2026-12-14_075701` 99/101 (the 2 failures were issue 8, fixed afterwards in commit c9fdbc2: `final-recheck` 14/14, phone suite 63/63).

Issue status: 1 fixed (option rows inside the screen at 320 px and 200% text; prices at the inline end; cart rows fine). 2 fixed (README header 0.8.0). 3 fixed (blocked option name is `text` on `surface-disabled`, at least 4.5:1, in code, frame and running app). 4 fixed (A board link `#086090`; contrast check passes). 5 fixed (`a.btn` underlined; `a.row` and `a.ocard--summary` exempt). 6 fixed (frame headers 0.8.0). 7 open, with the owner (untracked `e2e/runs/2026-12-14_0656_56a7102/`). Numerals fix works (digits Public Sans with tabular figures; text and accessible names unchanged). 8 fixed by Build (Unavailable tag may shrink to the row; `option-tag` utility).

Not checked: real devices, real iPad fonts and Home Screen icon, VoiceOver and TalkBack, real browser zoom, color-vision simulation, push text from a live server, the service-worker font cache offline.
