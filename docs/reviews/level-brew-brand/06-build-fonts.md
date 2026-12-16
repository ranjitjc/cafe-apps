# 06 Build: Fraunces `tnum` check and font delivery (LEVEL Brew, Direction A "Roast")

**Date:** 2026-12-14. **Author:** Build. **Branch:** `claude/level-brew-brand`. **Repo changes:** this file only. No font files were added to the repo.

## 1. Verdict

**Fraunces has NO `tnum`.** Confirmed in the compiled binaries (Google Fonts build, the upstream 1.000 release variable font, and its static instances). Its default digits are also proportional (not tabular), and it has no `lnum`, `pnum` or `onum` either. **UI's fallback F1 is needed:** set the order number (Display role) and the tablet clock in Public Sans with `--font-numeric` (`tabular-nums`). Public Sans does have `tnum` (and `lnum`, `pnum`, `onum`) and its default digits are proportional, so `font-variant-numeric: tabular-nums` is required there (the token already does that).

## 2. What was inspected (sources, versions, commands)

| Item | Source | Version / size |
| --- | --- | --- |
| Fraunces variable TTF (Google Fonts, the build Google serves) | `https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf` | "Version 1.000;[b76b70a41]", 360,440 B, 698 glyphs |
| Fraunces upstream release | `https://github.com/undercasetype/Fraunces/releases/download/1.000/UnderCaseType_Fraunces_1.000.zip` (14.7 MB) | "Version 1.000;[0bf87f6ff]": variable TTF plus 108 static TTFs (and woff2) |
| Fraunces npm (cross-check) | `npm pack @fontsource-variable/fraunces` | 5.3.2 (latin subset files already) |
| Public Sans variable TTF (Google Fonts) | `https://raw.githubusercontent.com/google/fonts/main/ofl/publicsans/PublicSans%5Bwght%5D.ttf` | "Version 2.001", 103,316 B, 648 glyphs |
| Public Sans npm (cross-check) | `npm pack @fontsource-variable/public-sans` | 5.3.1 |
| Licenses | `ofl/fraunces/OFL.txt`, `ofl/publicsans/OFL.txt` in `google/fonts` | OFL 1.1 both |

Note: `https://fonts.google.com/download?family=Fraunces` returned an HTML page (not a zip) from the command line, so I used the `google/fonts` GitHub repo (the same files Google serves), the upstream release, and npm.

Commands (a venv in the session scratchpad with `fonttools` and `brotli`; downloaded files read only by fontTools, nothing executed from them; Python run with `-I`):

```
fonttools varLib.instancer F.ttf wght=600:700 SOFT=100 [WONK=0] [opsz=36] -o out.ttf
pyftsubset out.ttf --unicodes=U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2212,U+00B7 --flavor=woff2 --layout-features='*'
```
plus small fontTools scripts to list GSUB/GPOS feature tags, fvar axes and digit advance widths.

## 3. Feature tags and axes (real binaries)

| | GSUB | GPOS | Axes (min, default, max) |
| --- | --- | --- | --- |
| **Fraunces** variable (Google Fonts) | `case`, `liga`, `rvrn`, `ss01` | `kern` | opsz 9, 9, 144; wght 100, 900, 900; SOFT 0, 0, 100; WONK 0, 1, 1 |
| Fraunces upstream release variable | same four | `kern` | same four axes |
| Fraunces static (e.g. 72pt SuperSoft Bold, 9pt Soft SemiBold) | `case`, `liga`, `ss01` | `kern` | none (baked) |
| **Public Sans** variable | `aalt`, `calt`, `ccmp`, `dnom`, `frac`, `liga`, **`lnum`**, `locl`, `numr`, **`onum`**, `ordn`, **`pnum`**, `salt`, `sinf`, `ss01`, `subs`, `sups`, **`tnum`** | `kern`, `mark`, `mkmk` | wght 100, 100, 900 |

Digit advances (units of 2000 upem) at Fraunces wght 600/700, SOFT 100, various opsz, zero to nine: 1226, 794, 1111, 1031, 1103, 1053, 1137, 963, 1123, 1137 (wght 600, opsz 144) and 1407, 983, 1287 ... 1297 (wght 700, opsz 9). The widths differ per digit, and the glyph list has no tabular alternates, so the figures are proportional and cannot be made tabular with CSS. Public Sans digits are also proportional by default (1224, 814, 1192 ... at wght 400), with `tnum` supplying the tabular set.

Source note: UI's reading of `Fraunces.fea` was right (no `tnum`). The feature file lists `aalt` and `locl`, but the compiled binary has only `case`, `liga`, `rvrn`, `ss01` (so no `aalt` or `locl` in the compiled font).

**License:** both OFL 1.1. Copyright lines: "Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces)" and "Copyright 2015 The Public Sans Project Authors (https://github.com/uswds/public-sans)". Neither `OFL.txt` declares a Reserved Font Name (the copyright lines have no "with Reserved Font Name"), so instancing and subsetting is allowed without renaming. Ship each `OFL.txt` next to the fonts and cite it in `NOTICE`.

## 4. Sizes (measured, woff2)

All subsets use the latin unicode list from the brief and `--layout-features='*'`.

| File | Bytes | KB (1 KB = 1000 B) |
| --- | ---: | ---: |
| Fraunces full variable, all 4 axes, all glyphs (woff2) | 194,928 | 195 |
| Fraunces latin subset, all 4 axes, wght 100-900 | 113,872 | 114 |
| **Fraunces latin, wght 600-700, SOFT 100 pinned, opsz kept, WONK kept** | 50,364 | **50.4** |
| Fraunces latin, wght 600-700, SOFT 100, WONK 0 pinned, opsz kept | 50,348 | 50.3 |
| Fraunces latin, wght 600-700, SOFT 100, WONK 0, opsz 36 pinned | 29,276 | 29.3 |
| Fraunces static SuperSoft 72pt Bold, latin subset | 15,292 | 15.3 |
| Fraunces static SuperSoft 72pt SemiBold, latin subset | 15,136 | 15.1 |
| Fraunces static SuperSoft 9pt Bold, latin subset | 15,000 | 15.0 |
| Public Sans full variable (woff2) | 42,064 | 42.1 |
| Public Sans latin, full wght 100-900 | 24,684 | 24.7 |
| **Public Sans latin, wght 400-700** | 22,772 | **22.8** |
| Fontsource Public Sans latin wght (cross-check) | 26,832 | 26.8 |

- **Recommended pair total: 50.4 + 22.8 = about 73 KB**, under the UI target of at most about 100 KB. Static alternative (SuperSoft SemiBold plus Bold at one optical size, plus the Public Sans variable): 15.1 + 15.3 + 22.8 = about 53 KB.
- UI's estimates held: Public Sans 20-30 KB (measured 22.8), Fraunces 30-60 KB (measured 50.4 with opsz kept, 29.3 with opsz pinned).
- **The subsets keep the features.** Public Sans latin kept `tnum`, `lnum`, `pnum`, `onum` (and the rest). Fraunces latin kept `case`, `liga`, `rvrn`, `ss01`, `kern`. Nothing was lost; Fraunces never had `tnum`.
- **Page-load budget:** no font-size or page-weight budget exists in `docs/design-system/` (grep for budget, KB, gzip found none; the only size note is the JS chunk, M-4 in `docs/build/order-ahead-phone.md`: 513 kB minified, 154 kB gzip). The only budget is UI's "about 100 KB of fonts in total" in `direction-a-final-values.md` section 5.1. Woff2 is already compressed; do not gzip it again.
- Instancing details: after `wght=600:700` the instanced Fraunces default wght becomes 700 (the old default was 900, clamped). Declare the range in CSS and the browser will reach 600 and 700. Public Sans default stays 400.

## 5. Recommendation

1. **Fraunces: ship one variable file, instanced, not static.** `wght=600:700`, `SOFT=100` pinned, **keep `opsz`** (auto optical sizing is part of the brand's heading voice and costs about 21 KB over a single-opsz file), `WONK` left as the font's default (keeping the axis costs only 16 bytes; pinning `WONK=0` saves nothing, so there is no reason to pin it and risk differing from UI's "default"). Note the fvar WONK default is 1 and the font's `rvrn` feature switches wonky forms by size, so "WONK default" in the CSS means do not set `WONK` in `font-variation-settings`. UI's page has not seen the real font; the first real render needs a look by UI (open question 2).
2. **SOFT and WONK in static builds:** the upstream release has static instances named Soft and SuperSoft (and plain), at 9pt, 72pt and 144pt optical sizes, weights Thin to Black, roman and italic. WONK is not a choice in them (baked; there are no WONK variants). The Google Fonts website serves the variable font with all four axes (METADATA.pb lists SOFT 0-100, WONK 0-1, opsz 9-144); it does not serve static files with SOFT chosen. So static builds with SOFT are only available from the upstream release, not from Google Fonts.
3. **Static fallback if size matters more:** `Fraunces9ptSuperSoft-SemiBold/Bold` or the 72pt pair, latin-subset: about 30 KB for both weights. Trade-off: one fixed optical size (9pt is sturdier at small heading sizes; 72pt has finer contrast and tighter spacing and looks harsh at 20-28 px), and the "Brew" outline in the logo (SemiBold Italic, about 22 pt) would be taken from the 9pt or 36pt cut by eye. I recommend the variable file (about 20 KB more) because Heading and Title sit between 20 and about 48 px.
4. **F1 is needed.** Display role (order number, tablet order cards) and the tablet clock use `--font-family-base` (Public Sans) with `--font-numeric` on. Fraunces stays for Heading and Title words only. Check that every other place Fraunces could meet a changing number (for example a Title that contains a count, "3 items") also stays in Public Sans or accept the shifting width. Order number size is already large (Display), so a Public Sans 700 order number is a visible change from the board; UI to redraw (their section 5.2).
5. **Public Sans: one variable file, `wght` 400 to 700, latin subset** (22.8 KB). Use `font-variant-numeric: tabular-nums` from `--font-numeric` (already in the pipeline).
6. **`font-display`:** `swap` for both (UI's proposal). A tablet on a counter and a phone on mobile data both prefer readable text to invisible text. Combined with the fallbacks in section 6 the swap shift is small. `optional` would keep the fallback on first visit, which hides the brand, so not recommended. Fraunces is used only on Heading, Title and Display text, so a swap there is visible but brief.
7. **Preload:** preload both woff2 files (they are the two files every screen needs; Fraunces is above the fold on every screen because the headings use it). Format:
   ```html
   <link rel="preload" href="/fonts/PublicSans-latin-wght.woff2" as="font" type="font/woff2" crossorigin />
   <link rel="preload" href="/fonts/Fraunces-latin-600-700.woff2" as="font" type="font/woff2" crossorigin />
   ```
   `crossorigin` is required even for same-origin fonts or the preload is wasted. Use Vite-hashed URLs (import the CSS so the hash is in the build) or fixed file names under `public/` as long as the preload href matches the `@font-face` URL exactly. If Fraunces appears on only some screens, preload just Public Sans (UI's proposal); I recommend both here since headings are on every screen I checked in the design.
8. **Service worker:** `apps/phone/public/sw.js` exists; add the two font files to its cache (same-origin, no third-party requests). Tablet has no `public/` dir today.

## 6. Metric-compatible fallbacks (computed)

Method: average advance of English lowercase letters weighted by letter frequency (plus a space), measured with fontTools on the real instances against the macOS Georgia, Times New Roman and Arial files. Ratio is the font's average advance divided by the fallback's. These are estimates from letter frequencies, not from rendering; they are good to about 1-2 percent. Please confirm by looking at a rendered page.

| Fraunces (SOFT 100, WONK 0) | opsz | Georgia Bold | Times New Roman Bold |
| --- | ---: | ---: | ---: |
| wght 600 | 20 | 0.936 | 1.128 |
| wght 600 | 36 | 0.922 | 1.111 |
| wght 700 | 20 | 0.966 | 1.164 |
| wght 700 | 36 | 0.952 | 1.147 |
| wght 700 | 72 | 0.898 | 1.082 |

| Public Sans | Arial (Regular for 400, Bold for 600-700) |
| --- | ---: |
| wght 400 | 1.056 |
| wght 600 | 0.987 |
| wght 700 | 0.998 |

Fraunces vertical metrics (hhea = typo, upem 2000): ascent 0.978, descent 0.255, line gap 0. Public Sans: ascent 0.950, descent 0.225, line gap 0 (both set USE_TYPO_METRICS). Georgia: 0.917 / 0.219 / 0. Arial: 0.905 / 0.212 / 0.033.

Suggested CSS (to be tuned when the real font renders; the override values are the font's metric divided by `size-adjust`):

```css
@font-face { font-family: "Fraunces Fallback"; src: local("Georgia Bold"), local("Georgia"); font-weight: 600 700;
  size-adjust: 95%; ascent-override: 103%; descent-override: 26.8%; line-gap-override: 0%; }
@font-face { font-family: "Public Sans Fallback"; src: local("Arial"); font-weight: 400;
  size-adjust: 105.6%; ascent-override: 90%; descent-override: 21.3%; line-gap-override: 0%; }
@font-face { font-family: "Public Sans Fallback"; src: local("Arial Bold"); font-weight: 600 700;
  size-adjust: 99%; ascent-override: 96%; descent-override: 22.7%; line-gap-override: 0%; }
```

Stacks:

- `--font-family-display: "Fraunces", "Fraunces Fallback", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;`
- `--font-family-base: "Public Sans", "Public Sans Fallback", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;`

Caveats: (a) Georgia and Arial exist on macOS and Windows but not on Android or most Linux (they fall through to `serif` or Roboto, with no size-adjust); the adjusted fallbacks only help iOS, macOS and Windows. (b) The adjusted `local()` fallback must come right after the web font and before `system-ui` or it never applies. (c) Georgia's 9-pt-like old-style figures are different from Fraunces's digits, so the order-number swap (if ever shown in a fallback) shifts; with F1 the order number is Public Sans plus Arial, which matches better. (d) Alternative with the same maintenance: skip the custom fallbacks and accept the shift; the cost of leaving them out is a small layout shift on first load only.

## 7. Where the files and rules live in the repo (proposal; nothing done)

Today (`packages/design-system/scripts/token-pipeline.ts` line 141) the generator maps only `--font-family-base` to `--font-base` and Tailwind `font-base`; it also maps `--font-weight-*` and `--font-numeric`. There is no mapping for `--font-family-display`, and no `@font-face` anywhere (the app `index.html` files have no font links, and `packages/design-system/src/styles/base.css` sets `font-family: var(--font-family-base)` on the body).

1. **Token pipeline:** add one branch in `token-pipeline.ts` so `--font-family-display` becomes `--font-display` and `font-display` (a Tailwind utility name; note it is also a CSS property name, so call the utility `font-heading` if there is a clash, which needs a DS decision), and let `pnpm tokens:check` cover it. This is a Build change that waits for DS to put the role in `docs/design-system/tokens.css`.
2. **Font files:** put them **in the design-system package**, not in each app's `public/`: `packages/design-system/src/fonts/` (the woff2 files, `OFL-Fraunces.txt`, `OFL-PublicSans.txt`, a short `README.md` with sources and the subset commands) and `packages/design-system/src/styles/fonts.css` (the `@font-face` rules and the fallback faces, imported by `src/styles/index.css`). Reasons: one copy for both apps, the license text lives with the files, and Vite hashes and copies the files from the CSS `url()`, so no per-app copy can drift. `apps/phone/public/fonts/` and `apps/tablet/` (which has no `public/` yet) would mean two copies.
3. **Preload:** because Vite hashes the font URLs, the preload link needs the hashed name. Either use a tiny Vite plugin or `transformIndexHtml` hook in each app's `vite.config.ts` that emits the preload from the bundle, or serve the two fonts under fixed names from each app's `public/fonts/` (copied from the package by a script, with a `--check`, like `tokens:check`). My recommendation: the package holds the source files, and a small script copies them into each app's `public/fonts/` with fixed names so the preload and the service-worker list stay simple. Cost: a generated copy in each app (about 73 KB each).
4. **Build script:** add `packages/design-system/scripts/build-fonts.sh` (or `.ts`) documenting the exact `fonttools varLib.instancer` and `pyftsubset` commands from section 2 so the subsets are reproducible; it needs Python and `fonttools`, so keep it as a documented one-off, not part of `pnpm build`.
5. **NOTICE and license:** add both OFL texts and the copyright lines; the root `NOTICE` has only a copyright line today.
6. **Tests:** a unit test that the `@font-face` rules and the two preload targets exist, and (once the files exist) that the subset keeps `tnum` on Public Sans (a simple fontTools check or a skip-if-no-Python script).

## 8. Open questions

1. **Is F1 accepted?** Fraunces has no `tnum`, so the order number and tablet clock go to Public Sans 700 (Display role switches family). Owner: UI to redraw the three frames; DS to update the role table in `tokens.css`/README (Display uses `--font-family-base`). *Default:* accept F1. If the owner wants the serif order number anyway, the digits will not be tabular; that is a visible regression on the live tablet board (digits shift), so I advise against it.
2. **Optical size and softness by eye.** UI has only seen fallback fonts. Someone (UI, with Build supplying the instanced file) should render Heading, Title and Display at 20-48 px with the real file before the numbers are final. *Default:* variable file, opsz auto, SOFT 100, WONK default.
3. **Variable (50 KB, auto opsz) or static SuperSoft pair (30 KB, one optical size)?** Owner: DS/UI. *Default:* variable (about 73 KB total).
4. **Where the files live:** package copy plus per-app copy script (my recommendation) or only per-app `public/fonts/`. Owner: Chief of Staff/DS. *Default:* package source plus a checked copy script.
5. **`--font-family-display` utility name** (`font-display` collides with the CSS property name `font-display` conceptually, not technically in Tailwind v4; `font-heading` is clearer). Owner: DS. *Default:* `font-heading`... or keep `font-display`, DS decides.
6. **Fallback faces:** keep them (about 4 small `@font-face` blocks) or skip? *Default:* keep, but treat the numbers as a first estimate and have QA compare a throttled first load.
7. **The logo "Brew" outline** (UI's TODO) needs Fraunces SemiBold Italic. This research used roman only. The italic file exists in both sources (`Fraunces-Italic[SOFT,WONK,opsz,wght].ttf`, 414,904 B; static `...SemiBoldItalic.ttf`). Owner: UI. It is not needed in the app bundle.

## 9. Cleanup

Removed from the session scratchpad (my downloads only): `dl-fraunces/`, `dl-ps/`, `npm-f/`, `npm-fi/`, `npm-p/`, `x-f/`, `x-p/`, `gh-f/`, `gh-fx/`, `gf-f/`, `gf-p/`. Left: `venv/` (fonttools), `work/` (my four small scripts) and `out/` (the instanced and subset woff2 files from section 4, for reuse when the files are added to the repo) under the scratchpad directory.
