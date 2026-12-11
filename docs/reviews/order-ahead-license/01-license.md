# License review: Apache-2.0

Not legal advice. This is a practical check by an agent, not a legal opinion.

## What was added

- `LICENSE`: the unmodified Apache License 2.0 text, downloaded from apache.org (202 lines, starts "Apache License / Version 2.0, January 2004", ends with the appendix). GitHub detects the license badge from this file.
- `NOTICE`: "Kirk's Cafe order-ahead / Copyright 2026 Ranjit J / This product includes software developed by the contributors listed in the git history."
- `README.md`: a "License" section at the end, with a line that the sample menu, the "Kirk's Cafe" name and any logo are not licensed as trademarks (Apache-2.0 section 6 grants no trademark rights).
- `"license": "Apache-2.0"` in: `package.json`, `apps/phone`, `apps/tablet`, `apps/server`, `packages/orders`, `packages/design-system`, `tests/qa`. (`e2e/` has no package.json.) No other field changed.

## Holder name: please confirm

The copyright holder is "Ranjit J", taken from `docs/briefs/order-ahead.md`. The owner should confirm whether the holder should be a person or a business name. It appears only in `NOTICE`.

## Dependency license audit (all installed packages, 265)

| License | Count |
| --- | --- |
| MIT | 223 |
| Apache-2.0 | 18 |
| ISC | 10 |
| BSD-2-Clause | 7 |
| BlueOak-1.0.0 | 2 |
| BSD-3-Clause | 1 |
| Python-2.0 | 1 |
| MPL-2.0 | 1 |
| CC-BY-4.0 | 1 |
| CC0-1.0 | 1 |

No GPL, AGPL, LGPL, SSPL, CC-BY-NC, UNLICENSED or missing licenses. Nothing appears incompatible with distributing this project under Apache-2.0.

Note: root-level `pnpm licenses list --prod` returns nothing in this workspace. Per-package `--filter ... --prod` works. Production dependencies of the apps are MIT/ISC/BSD/Apache only (react, react-dom, react-router, cookie-es, scheduler, @remix-run/route-pattern; server: web-push and its crypto helpers, ws, zod).

Items worth a look, none blocking:

- `axe-core` 4.14.1, MPL-2.0. Dev dependency only (design-system, phone, tablet tests and eslint-plugin-jsx-a11y). File-level copyleft, fine for use as an unmodified dependency, not shipped.
- `caniuse-lite` 1.0.30001830, CC-BY-4.0. Dev tooling (browserslist/Babel), data only, not shipped. Attribution is satisfied by the package itself.
- `argparse` 2.0.1, Python-2.0 (permissive, PSF-style). Dev only (via eslint, js-yaml).
- `minimatch` 11.0.10 and `@isaacs/nonrecursive-glob-match`, BlueOak-1.0.0. Permissive.
- `language-subtag-registry`, CC0-1.0. Public domain dedication.

## Vendored or copied third-party material

- App icons in `apps/phone/public/` (favicon, apple-touch, icon-192/512, maskable, badge) draw the Lucide `coffee` icon. Lucide is ISC and the icon came from Feather (MIT). The required notices are already in `apps/phone/public/ICONS-LICENSE.md` (and `packages/design-system/ICONS-LICENSE.md`). Keep these files.
- No font files are committed; no other image assets with their own license were found (other PNGs are QA screenshots from our own runs).

## To confirm

1. Copyright holder name (above).
2. The "Kirk's Cafe" name and any logo: confirm that the owner wants to keep them unlicensed as trademarks (the README now says so).
3. Whether the sample menu content is something the owner is happy to have published under Apache-2.0 (it is part of the code).
