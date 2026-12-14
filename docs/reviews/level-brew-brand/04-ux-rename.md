# 04 UX: rename to LEVEL Brew

**Agent:** UX. **Date:** 2026-12-12 (run resumed after a usage limit).

## Summary

- Product name changed from "Kirk's Cafe" to "LEVEL Brew" (name only) in the UX docs, the order-ahead brief heading and summary, and the feature ideas doc.
- `app.short_name` is 10 characters (limit 12). No push title, closed message or hours message carried the name, so none changed.
- Order contract bumped to revision 6 with the note "brand name only; no behavior change". No locked wording changed.
- Brand decision recorded in both flow docs: name in the page title and Home Screen only; no in-app wordmark yet; brand boards' app bar is illustrative only. On the tablet the line says "page title only", because it has no manifest.
- Older change-log rows keep "Kirk's Cafe" as history, with a note in each flow.

## Where the work is

Full change list, Build's code-facing string list (real keys and lines), the not-changed list with reasons, and owner lists: [docs/ux/order-ahead/rename-to-level-brew.md](../../ux/order-ahead/rename-to-level-brew.md).

Files changed: docs/ux/order-ahead-phone/flow.md, docs/ux/order-ahead-tablet/flow.md, docs/ux/order-ahead/order-contract.md, docs/ux/order-ahead/glossary.md, docs/ideas/order-ahead-feature-ideas.md, docs/briefs/order-ahead.md (the last three by the earlier run, checked).

## Important for Build

`packages/orders/src/strings.test.ts` (lines 152, 165 to 167, 191) pins "Kirk's Cafe" and reads the phone flow doc, so it fails until `strings.ts` (lines 255 to 257, 416), the manifest, both `index.html` files are updated.

## Open questions

1. README line 237 and NOTICE: extend the trademark sentence to "LEVEL Brew"? Default: yes, owner confirms.
2. Rename `@kirks/*` package names? Default: no, not in this change.
3. Keep "LEVEL Brew" exactly as written on the Home Screen (no all-caps)? Default: yes.

## Package scope (2026-12-14)

Code packages were renamed from the old kirks scope to `@levelbrew/*`. Package scope renamed to @levelbrew/*; stored-data keys keep the kirks.* prefix on purpose so devices stay signed in and keep their data. Open question 2 above is therefore answered: yes, renamed.

UX docs updated: `docs/ux/order-ahead-phone/flow.md` (section 10 `resolveOptions` import, and a "since renamed" note on the 2026-12-12 history row), `docs/ux/order-ahead/rename-to-level-brew.md` (filter command, section 3 and 4 package mentions, open question 3, explanatory line). The briefs and ideas docs had no package mentions. The order contract was not touched, so no revision bump.
