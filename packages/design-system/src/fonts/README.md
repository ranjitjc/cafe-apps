# Fonts (LEVEL Brew design system 0.8.0)

Two self-hosted variable `woff2` files, latin subset. No third-party font request at runtime
(patterns.md §21). Both fonts are SIL Open Font License 1.1 with no Reserved Font Name, so
instancing and subsetting without renaming is allowed. The license texts are next to the files
and cited in the repo's `NOTICE`.

| File (fixed name)              | Family                                 | Axes kept                                                                       |     Size | License text         |
| ------------------------------ | -------------------------------------- | ------------------------------------------------------------------------------- | -------: | -------------------- |
| `PublicSans-latin-wght.woff2`  | Public Sans 2.001 (Google Fonts build) | `wght` 400 to 700                                                               | 22,772 B | `OFL-PublicSans.txt` |
| `Fraunces-latin-600-700.woff2` | Fraunces 1.000 (Google Fonts build)    | `wght` 600 to 700, `opsz` 9 to 144 (auto), `WONK` default; `SOFT` pinned at 100 | 50,364 B | `OFL-Fraunces.txt`   |

Public Sans keeps `tnum` (tabular figures), `lnum`, `pnum`, `onum`. **Fraunces has no `tnum`**
(checked in the compiled font; `docs/reviews/level-brew-brand/06-build-fonts.md`), so the order
number and the tablet clock are set in Public Sans.

## Sources

- Public Sans: `https://raw.githubusercontent.com/google/fonts/main/ofl/publicsans/PublicSans%5Bwght%5D.ttf`
- Fraunces: `https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf`
- Licenses: `ofl/publicsans/OFL.txt` and `ofl/fraunces/OFL.txt` in the same repository.

## How the subsets were made (one-off; needs Python and `fonttools` + `brotli`; not part of `pnpm build`)

```sh
fonttools varLib.instancer Fraunces.ttf wght=600:700 SOFT=100 -o Fraunces-instanced.ttf
fonttools varLib.instancer PublicSans.ttf wght=400:700 -o PublicSans-instanced.ttf
U=U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2212,U+00B7
pyftsubset Fraunces-instanced.ttf --unicodes=$U --flavor=woff2 --layout-features='*' \
  --output-file=Fraunces-latin-600-700.woff2
pyftsubset PublicSans-instanced.ttf --unicodes=$U --flavor=woff2 --layout-features='*' \
  --output-file=PublicSans-latin-wght.woff2
```

Characters outside the latin subset fall back to the next family in the stack.

## Delivery

`src/styles/fonts.css` declares the `@font-face` rules (and the fallback faces) with
`/fonts/<file>` URLs. `pnpm fonts` copies these two files into `apps/phone/public/fonts/` and
`apps/tablet/public/fonts/`; `pnpm fonts:check` fails if a copy is missing or differs. The apps'
`dev` and `build` scripts run the copy first.
