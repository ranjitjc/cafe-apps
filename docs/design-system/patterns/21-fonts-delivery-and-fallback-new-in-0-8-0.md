> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 21. Fonts (delivery and fallback; new in 0.8.0)

**Uses:** tokens `--font-family-base` (Public Sans), `--font-family-display` (Fraunces), `--font-numeric`, `--font-weight-*`. No component. Source: Build's fonts report `docs/reviews/level-brew-brand/06-build-fonts.md` (measured from the real binaries) and `docs/brand/level-brew/direction-a-final-values.md` section 5.

**Which text uses which face** (README "Typography"): Public Sans for everything except Heading and Title words (Fraunces, 20 px and up). **Order number and tablet clock: Public Sans, tabular** (Fraunces has no `tnum`; checked in the compiled Google Fonts file and the upstream 1.000 release). Fraunces settings: `font-optical-sizing: auto; font-variation-settings: "SOFT" 100;` and `WONK` not set. The display face is never used for buttons, prices, times, badges or below 20 px.

### 21.1 Delivery

| Rule | Value |
| --- | --- |
| Hosting | **Self-hosted `woff2` shipped with the app; no third-party request at runtime** (no Google Fonts stylesheet, no CDN, no `@import` of a remote URL). Works offline and keeps customers' requests on our own origin |
| Files | One variable file per family, **latin subset**. **Public Sans:** `wght` 400 to 700 (measured 22.8 KB). **Fraunces:** `wght` 600 to 700, `SOFT` pinned at 100, `opsz` kept (auto optical sizing), `WONK` left at the font's default (measured 50.4 KB). About **73 KB together**, under the 100 KB target. The latin subset covers the cafe's US English copy; characters outside it fall back to the next name in the stack |
| Where the source files live | In the design-system package source (**`packages/design-system/src/fonts/`**: the two woff2 files, `OFL-Fraunces.txt`, `OFL-PublicSans.txt`, a README with sources and the subset commands). A **copy script** (with a `--check`, like `tokens:check`) puts them into each app's **`public/fonts/`** under fixed names, so the preload link and the service-worker cache stay simple. Built: `pnpm fonts` / `pnpm fonts:check` (the check is part of `pnpm tokens:check`); the apps' `dev`, `dev:lan` and `build` scripts run `pnpm fonts` first; the tablet's `public/` now exists |
| `@font-face` | In `packages/design-system/src/styles/fonts.css`, imported by the package's styles: `font-display: swap` on both; Public Sans `font-weight: 400 700`; Fraunces `font-weight: 600 700`; `src` the same fixed file names the preload uses |
| Preload | `<link rel="preload" href="/fonts/<file>.woff2" as="font" type="font/woff2" crossorigin>` for **both** files in each app's `index.html` (`crossorigin` is required even on the same origin, or the preload is wasted; the href must equal the `@font-face` URL exactly). Fraunces is above the fold on every screen because headings use it |
| Offline | **As built (2026-12-14):** the phone's `sw.js` had no cache (push only), so Build added a **fonts-only cache**: on install it caches exactly the two font files (`FONT_CACHE = 'level-brew-fonts-v1'`; **bump the version number whenever the font files change**), answers GETs for those two URLs from the cache, deletes older `level-brew-fonts-*` caches on activate, and leaves every other request alone (no app-shell or page caching). Decided to keep it. The fonts are **also** covered by the HTTP cache and the preload, so removing the cache would cost only the offline first paint. Not yet run in a real browser (unit-tested with a fake Cache Storage). The tablet has no service worker; it relies on the HTTP cache and the preload |
| `font-display` | `swap` for both (readable text before the brand font, small shift thanks to the fallback faces). Not `optional` (it would hide the brand on a first visit) |
| License | Both are **SIL OFL 1.1** with no Reserved Font Name, so subsetting and instancing without renaming is allowed. Keep each `OFL.txt` and its copyright line next to the files and cite both in `NOTICE`: "Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces)" and "Copyright 2015 The Public Sans Project Authors (https://github.com/uswds/public-sans)". **Open item for the owner: confirm the Fraunces copyright year line before publishing.** `NOTICE` uses the font file's 2020; the verbatim Google Fonts `OFL.txt` says 2018. Not resolved by the design system |
| Reproducible subsets | A documented one-off script (`fonttools varLib.instancer` and `pyftsubset`, in Build's report section 2). Needs Python and `fonttools`; not part of `pnpm build` |
| Test | A unit test that the `@font-face` rules and both preload targets exist, and (once the files exist) that the Public Sans subset kept `tnum` |

### 21.2 Fallback faces (estimates: confirm on a rendered page)

The stacks in `tokens.css` name two fallback families, `"Public Sans Fallback"` and `"Fraunces Fallback"`, placed **right after the web font and before `system-ui`** (otherwise they never apply). They are `@font-face` rules over `local()` fonts with size and metric overrides, so the swap to the real font shifts the layout as little as possible. **The numbers below come from Build's letter-frequency measurement (good to about 1 to 2 percent), not from a rendering. Treat them as a first estimate: someone must look at a rendered page and QA compares a throttled first load, then tune.**

```css
@font-face { font-family: "Fraunces Fallback"; src: local("Georgia Bold"), local("Georgia"); font-weight: 600 700;
  size-adjust: 95%; ascent-override: 103%; descent-override: 26.8%; line-gap-override: 0%; }
@font-face { font-family: "Public Sans Fallback"; src: local("Arial"); font-weight: 400;
  size-adjust: 105.6%; ascent-override: 90%; descent-override: 21.3%; line-gap-override: 0%; }
@font-face { font-family: "Public Sans Fallback"; src: local("Arial Bold"); font-weight: 600 700;
  size-adjust: 99%; ascent-override: 96%; descent-override: 22.7%; line-gap-override: 0%; }
```

- **Where they help:** iPhone, macOS and Windows (Georgia and Arial exist). **Android and most Linux have neither**, so the fallback faces do nothing there and the next names in the stack apply (`serif`, Roboto) with no adjustment. They are optional: dropping them costs a small layout shift on a first visit only.
- **The order number (Public Sans plus Arial) matches best**, which is another reason for F1.
- **The numbers in the stacks above are not design values**: they do not live in `tokens.css`; they live in `fonts.css` and may be tuned without a design-system version bump (a patch note is enough).

### 21.3 Do and don't

| Do | Don't |
| --- | --- |
| Use `--font-family-display` only for Heading and Title words. | Use it for the order number, the clock, prices, times, countdowns, buttons or badges. |
| Set tabular figures with `--font-numeric` on Public Sans. | Expect digits in Fraunces to line up: it has no tabular figures. Wrap a number inside a Fraunces heading ("Total $4.30", "Order 42, Sam") in its own element set in the base family with `--font-numeric`. |
| Serve the two files from our own origin and preload them with `crossorigin`. | Link a Google Fonts stylesheet or any other third-party font host. |
| Keep both OFL texts in the package and cite them in `NOTICE`. | Ship the files without their license text. |
