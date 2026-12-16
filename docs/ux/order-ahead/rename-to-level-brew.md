# Rename to LEVEL Brew: change list

**Date:** 2026-12-12. **Author:** UX. **Status:** UX docs finished. Build items below are open.
**Scope:** the name only ("Kirk's Cafe" to "LEVEL Brew"). Owner chose brand direction A "Roast". No tagline, no visual identity, no behavior change. Contract revision 6 records this.

**Name rules** (also in the [glossary](./glossary.md)): always "LEVEL Brew" (LEVEL in capitals, "Brew" in title case), no apostrophe, no "Cafe" after it. "the cafe" in lowercase still means the place. The tablet's title "LEVEL Brew counter" is a title, not a second name.

**Brand decision:** the name shows in the page title and Home Screen only. There is no in-app wordmark and no app bar yet. The app bar on the brand boards (`docs/brand/level-brew/`) is illustrative only. Recorded in both flow docs ("How to read this file"). On the tablet the line reads "page title only", because the tablet has no manifest or Home Screen name.

**Length checks:** `app.short_name` "LEVEL Brew" is 10 characters (limit 12; was 11). Longest title in the phone table, "Choose a swap for Latte · LEVEL Brew", is 1 character shorter than before (name 10 characters, was 11), so no title gets longer. Push titles do not carry the name (`push.title` is "Order {n}"), so push length is unchanged.

## 1. What UX changed (all done)

| Doc | Location / key | Old | New |
| --- | --- | --- | --- |
| docs/briefs/order-ahead.md | Heading (line 1) and summary (line 8) | Kirk's Cafe / Kirk's | LEVEL Brew (done in the earlier run) |
| docs/ideas/order-ahead-feature-ideas.md | Heading; "Evidence" bullet | Kirk's Cafe | LEVEL Brew |
| docs/ux/order-ahead/glossary.md | New term; change note | (none) | LEVEL Brew added; avoid-list: Kirk's, Kirk's Cafe, Level Brew, LEVEL BREW, Level, LEVEL Brew Cafe |
| docs/ux/order-ahead/order-contract.md | Status line; changelog rows (revisions 4 and 5); A10 row | Kirk's Cafe is in New York | LEVEL Brew is in New York. Revision 6 added: "brand name only; no behavior change". Locked wording never named the cafe, so no locked string changed |
| docs/ux/order-ahead-phone/flow.md | 1.2 user job (line 38) | on my way to Kirk's | on my way to LEVEL Brew |
| same | 5.2 `app.name` | Kirk's Cafe | LEVEL Brew |
| same | 5.2 `app.short_name` | Kirk's Cafe (11 chars) | LEVEL Brew (10 chars) |
| same | 5.2 `app.title` and its example | Kirk's Cafe; "Your cart · Kirk's Cafe" | LEVEL Brew; "Your cart · LEVEL Brew" |
| same | 5.5 `title.format` note; fallback rule 6; section 6 item 10; U12 | Kirk's Cafe | LEVEL Brew |
| same | 5.5 table, examples for `title.menu`, `title.item`, `title.item_swap`, `title.basket`, `title.pickup`, `title.pay`, `title.order`, `title.order_unknown`, P6-C, `title.swap`, P7 | "... · Kirk's Cafe" | "... · LEVEL Brew" (keys and screen titles unchanged) |
| same | Section 10 Build notes: App name; Page titles | Kirk's Cafe | LEVEL Brew; `<title>LEVEL Brew</title>` |
| same | Change log 2026-12-07a rationale | Kirk's Cafe is in New York | LEVEL Brew is in New York |
| same | Status line, "How to read this file", change log | (none) | Rebrand revision 2026-12-12a, brand line, new row |
| docs/ux/order-ahead-tablet/flow.md | 4.5 `app.title` note | "Kirk's Cafe" (phone's title), "Kirk's Cafe orders" | "LEVEL Brew"; the shell's current text noted as "Kirk's Cafe counter" |
| same | Open question 1 (third round) | Kirk's Cafe | LEVEL Brew |
| same | Section 9 Build note (page titles) | "Kirk's Cafe orders" | marked as the pre-rebrand text |
| same | Change log 2026-12-07a rationale | Kirk's Cafe is in New York | LEVEL Brew is in New York |
| same | Status line, "How to read this file", change log | (none) | Rebrand revision 2026-12-12a, brand line, history note, new row |
| docs/ux/order-ahead-tablet/passcode.md | Copy and notes | no "Kirk" found in the audit (earlier run did the edits; 10 "LEVEL Brew" mentions) | no further change |

Grammar: no sentence used the possessive as live copy ("Kirk's is closed" does not exist). Closed, hours, offline and start-screen copy say "We're closed", "the cafe" or nothing, so none changed. Only the job statement needed a fix ("on my way to LEVEL Brew").

## 2. What Build must change (code-facing strings)

Real keys from `packages/orders/src/strings.ts` (read-only for UX):

| File | Line | Key | Old | New |
| --- | --- | --- | --- | --- |
| packages/orders/src/strings.ts | 255 | `app.name` (phone) | "Kirk's Cafe" | "LEVEL Brew" |
| same | 256 | `app.short_name` (phone) | "Kirk's Cafe" | "LEVEL Brew" |
| same | 257 | `app.title` (phone) | "Kirk's Cafe" | "LEVEL Brew" |
| same | 416 | `app.title` (tablet) | "Kirk's Cafe counter" | "LEVEL Brew counter" |
| apps/phone/public/manifest.webmanifest | 3, 4 | `name`, `short_name` | "Kirk's Cafe" | "LEVEL Brew" (or regenerate via the icons script) |
| apps/phone/index.html | 7, 9 | `<title>`, `apple-mobile-web-app-title` (generated block) | "Kirk's Cafe" | "LEVEL Brew" (run `pnpm --filter @levelbrew/phone icons`, then `icons:check`) |
| apps/tablet/index.html | 6 | `<title>` | "Kirk's Cafe counter" | "LEVEL Brew counter" |
| apps/phone/public/sw.js | 1 | comment | Kirk's Cafe phone | LEVEL Brew phone (comment only) |

Keys that need no change, because they carry no name: `title.menu`, `title.item`, `title.item_swap`, `title.basket`, `title.pickup`, `title.pay`, `title.order`, `title.order_unknown`, `title.swap`, `title.orders`, `title.finished`, `title.passcode`, `title.format`, `push.title` ("Order {n}"), every `push.*` body, `refusal.r1_closed`, `ordering.closed`, `blocked.pay_closed`, start-screen and passcode keys. The final page titles are "Menu · LEVEL Brew", "Your cart · LEVEL Brew", "Orders · LEVEL Brew counter" and so on, built from `title.format`.

Tests that will fail until updated (they pin the old name; `strings.test.ts` also reads the phone flow doc):

- packages/orders/src/strings.test.ts lines 152, 165 to 167, 191 (the regexes on lines 165 to 167 match `| LEVEL Brew |` now in the doc, so they fail today against the old code strings).
- Other tests, QA specs and e2e files in the owner list below that assert the old name.

## 3. Places NOT changed, and why

| Place | Why |
| --- | --- |
| `docs/reviews/**`, `docs/qa/**` run records, `e2e/runs/**` | History. Not rewritten. |
| Change-log rows in the phone and tablet flows dated before 2026-12-12 (for example 2026-12-05c, 2026-12-05d, 2026-12-07a rows that quote "Kirk's Cafe", "Kirk's Ca…" or "Kirk's Cafe orders") | They record what the text said at the time. A history note in each flow says so. |
| Phone flow 2026-12-05c/05d rows: `app.title` "Kirk's Cafe" quotes | Same reason. |
| Package names `@levelbrew/orders`, `@levelbrew/phone`, `@levelbrew/tablet`, `@levelbrew/server`, `@levelbrew/design-system` (phone flow section 10, build docs) | Code identifiers, not copy. Package scope renamed to @levelbrew/*; stored-data keys keep the kirks.* prefix on purpose so devices stay signed in and keep their data. |
| Stored-data keys such as `kirks.tablet.cues.v1`, `kirks.tablet.clientId` | Package scope renamed to @levelbrew/*; stored-data keys keep the kirks.* prefix on purpose so devices stay signed in and keep their data. |
| Glossary avoid-list entries "Kirk's", "Kirk's Cafe" | They name what not to write. |
| Contract locked wording | Never named the cafe. |
| `{cafe site}` placeholder in `order.saved_here` | Means the site address, not the name. |
| README license line "the 'Kirk's Cafe' name ... not licensed" and NOTICE | Legal text, outside UX. Owner to decide (question 2). |

## 4. Files outside UX that still say "Kirk" (read-only audit; counts are matches)

Many matches were package names (now `@levelbrew/...`), which are code identifiers (see section 3). Files whose count is only package names need no copy change.

**UI (frames in `docs/ui/`):**
docs/ui/order-ahead-phone/index.html (1), p2-item-options.html (1), p3-basket.html (1), p6-order-page.html (2), p6c-cancel-confirmation.html (1), tokens.css (1); docs/ui/order-ahead-tablet/passcode.html (7), preview.css (1), tokens.css (1). The visible frame copy (headers, titles) needs the new name; CSS matches are likely comments or package paths.

**Design Systems:**
docs/design-system/patterns.md (3, including §19.1 app name), README.md (5), tokens.css (1), features/order-ahead-tablet-passcode.md (2); docs/brand/level-brew/index.html (2, brand boards, probably "was Kirk's Cafe" notes). Also packages/design-system sources (package names only, plus `provider.tsx`, `tokens.css`, `styles/index.css`: check for comments).

**Build (code, manifest, tests, README, NOTICE, package names):**
- Copy and metadata to change: packages/orders/src/strings.ts, apps/phone/public/manifest.webmanifest, apps/phone/index.html, apps/tablet/index.html, apps/phone/public/sw.js, README.md (lines 64 and 237), NOTICE (line 1), packages/orders/src/money.ts (comment).
- Tests and QA specs asserting the name: packages/orders/src/strings.test.ts, apps/phone/src/App.test.tsx, screens/*.test.tsx, apps/tablet/src/*.test.tsx, tests/qa/order-ahead-phone/*.spec.ts, tests/qa/order-ahead-tablet/*.spec.ts, e2e/tests-passcode/passcode.spec.ts, e2e/global-setup.ts (check each match: most are `@levelbrew/` imports).
- Package names and storage keys (identifiers; Build's call): every `package.json` (root, apps/*, packages/*), pnpm-lock.yaml, `scripts/lan.ts`, `scripts/dev-lan.ts`, `.env.example`, `apps/server/tsup.config.ts`, `apps/phone/src/lib/storage.ts`, `packages/orders/src/cues.ts`, `apps/tablet/src/config.ts`.
- Build docs: docs/build/order-ahead.md (47), order-ahead-phone.md (13), order-ahead-tablet.md (18), docs/plan/order-ahead-work-plan.md (2). These are mostly package names; the product-name mentions should be updated by the Build owner.

## 5. Left for later

- The phone and tablet flows and glossary still say "Matches contract revision 5" in their header lines. Revision 6 changes the name only, so nothing in them is wrong. Update the revision number on the next real edit.
- Icon artwork (the glyph and colors) is a UI and Design Systems job, not part of this rename.

## 6. Open questions

1. **Should "LEVEL Brew" be in a visually different form on the Home Screen, for example all capitals?** Why: manifest names are plain text; we only set the characters. Recommended: keep "LEVEL Brew" exactly as written.
2. **README line 237 and NOTICE say the "Kirk's Cafe" name is not licensed as a trademark.** Should the same sentence cover "LEVEL Brew"? Why: legal wording is not UX. Recommended: yes, same sentence with the new name; owner confirms.
3. **Are the code package names renamed?** Why: affects imports everywhere and the UX docs that mention them. Answered later: yes, renamed to `@levelbrew/*` (see section 3).
4. **Should the tablet title stay "LEVEL Brew counter"?** Recommended: yes; it is already the wording in the flow.
