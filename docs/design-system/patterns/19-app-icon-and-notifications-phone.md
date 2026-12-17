> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 19. App icon and notifications (phone)

> **Real LEVEL Brew icon since 0.8.0 (brand direction A "Roast").** This replaces the 0.4.0 placeholder (a Lucide `coffee` on a blue square). The artwork is a UI-drawn cup with two wisps of steam and a gold level line on Espresso brown. The sources are the four SVG files in **`docs/brand/level-brew/icon/`** (`level-brew-icon.svg` master, `level-brew-icon-maskable.svg`, `level-brew-icon-monochrome.svg`, `favicon.svg`, plus `index.html` showing them), already with resolved hex colors. The icon contains **no text** (no font dependency) and is **not a Lucide icon**, so the Lucide license note below no longer applies to it. Nothing here changes what the app's screens look like.

**Uses:** the color roles `--color-surface-inverse` (background), `--color-text-inverse` (cup and steam), `--color-brand-accent` (the gold level line) and `--color-bg-page` (manifest colors). No component. QA's check: cup and steam on the background 15.09:1, level line 8.21:1 (both pass the 3:1 for graphics, 1.4.11); the master's farthest stroke is 37% of the canvas from the center, inside the 40% maskable safe circle.

For: the customer phone app as a website added to the Home Screen (needed for web push on iPhone; phone flow PN-10), and the push notifications in phone flow 4.15 (PN-1 to PN-10). The counter tablet needs none of this; if Build gives it a tab icon, it reuses the favicon files below unchanged.

**Colors come from tokens, but the files hold resolved values: this is a drift risk.** The manifest, PNG and SVG files can't read CSS custom properties, so the hex values are written in (`#281810` = `--color-surface-inverse`, `#F8F0E0` = `--color-text-inverse` and `--color-bg-page`, `#E8A838` = `--color-brand-accent`). **Drift check, as built (2026-12-14).** The files hold literal hex, so Build added **`icons:check`** (also run by root `pnpm tokens:check` and tested in `apps/phone/src/App.test.tsx`). It fails if: (1) a generated text file (manifest, head block, both favicon copies, the licence note, the tablet head) differs from a fresh generation; (2) the hex colors in the four SVG sources are not exactly the resolved roles above (monochrome: `#000000`), or the background rect, cup stroke or level-line stroke uses the wrong one; (3) a source SVG changed since export (hashes in `apps/phone/scripts/icons.lock.json`); (4) the committed PNG and ICO **pixels** no longer match (size, opaque corners equal the background role, cup and gold present, badge transparent and one color and not a filled square, 7 px margin, ICO images 32 then 16). Manifest `theme_color`, `background_color` and the meta `theme-color` come from `--color-bg-page`. It decodes the committed PNGs rather than re-rendering them, so it does not depend on one machine's Chromium. If a palette value used here changes, run `icons` (below) and commit the regenerated files; the check will fail until you do.

### 19.1 Web app manifest

| Member | Value | Why |
| --- | --- | --- |
| `name` | "LEVEL Brew" (UX copy key `app.name`, rename revision 2026-12-12a) | The product name; shown on Android's install prompt and splash. No apostrophe, no "Cafe" |
| `short_name` | "LEVEL Brew" (`app.short_name`) | 10 characters (limit about 12), so it fits under a Home Screen icon without being cut off. Same words as `name` so the customer sees one name everywhere. This is the only place the name shows as text in the phone app besides the page title: the wordmark is not drawn in the app |
| `theme_color` | `--color-bg-page`, resolved **`#F8F0E0`** (was `#f4f4f5`) | The phone app's own background (README "Layout": no app header on P1 and P6), so the status bar runs into the page instead of drawing a colored band the screens don't have. The phone draws dark status-bar icons on it |
| `background_color` | `--color-bg-page`, resolved **`#F8F0E0`** (was `#ffffff`) | The splash and first paint match the page that loads next, so there's no flash of a different color |
| `display` | `standalone` | Required for web push on an iPhone Home Screen app; gives a full-screen app with the phone's status bar. Not `fullscreen` (hides the clock and battery the customer may need on the move); not `minimal-ui` (not supported on iPhone) |
| `orientation` | **not set** | WCAG 1.3.4 Orientation: the app must work in portrait and landscape. The layout is designed for portrait but doesn't lock it |
| `start_url`, `scope`, `id` | The phone app's root (Build confirms the route) | Opens on the menu, as a fresh visit does |
| `lang`, `dir` | `en-US`, `ltr` | Contract A10 (US English, revision 5); phone flow §10 (2026-12-07b) |
| `icons` | The four entries in 19.2 | |

Also in the phone app's `<head>`: `<meta name="theme-color" content="#F8F0E0">` (the same `--color-bg-page` value, in `apps/phone/index.html`; was `#f4f4f5`); `<link rel="apple-touch-icon">` to the 180 px file; `<meta name="apple-mobile-web-app-title">` with the `short_name`; and `<meta name="apple-mobile-web-app-status-bar-style" content="default">` (dark status-bar text on a light bar, matching `theme_color`). Don't add an add-to-home-screen prompt (CoS Q10).

### 19.2 App icon (Home Screen, manifest, splash)

**Artwork (three drawings, one idea: a cup, steam, and a gold level line):**

- **Master** (`level-brew-icon.svg`, 1024 x 1024, purpose `any`): full-bleed Espresso square (`#281810`), opaque, no transparency, no rounded corners, no drop shadow drawn in (the phone applies its own mask: rounded square on iPhone, circle or squircle on Android; an iPhone turns transparent pixels black). Cream cup, handle and two steam wisps (`#F8F0E0`), gold level line (`#E8A838`). The farthest stroke is 37% of the canvas from the center, inside the 40% safe circle. Source for the 180, 192 and 512 PNGs.
- **Maskable** (`level-brew-icon-maskable.svg`, 1024 x 1024, purpose `maskable`): the same drawing, smaller, so its farthest stroke is about 32% of the canvas from the center (QA measured 32.4%), well inside the 80%-wide safe circle; full-bleed Espresso, no transparent pixels. Source for `icon-maskable-512.png`. Declared as its own manifest entry, never `"any maskable"` in one.
- **Monochrome** (`level-brew-icon-monochrome.svg`, **96 x 96**, not 1024): one color (`#000000`), transparent background, the cup and steam only, 7 px or more clear of the edge. Android uses only its alpha and tints it, so the color doesn't show. Source for `badge-96.png`. No fill square, or the badge becomes a solid blob.
- **Favicon** (`favicon.svg`, `viewBox` 0 0 180 180): its **own drawing**, not the app icon scaled down: no steam, heavier strokes (15 units), the cup enlarged so it stays distinct at 16 px; Espresso background, cream cup, gold line. Serve it directly as the SVG favicon.
- **No text, no monogram.** The icon has no font dependency. The Home Screen label is the OS drawing the manifest `short_name`, not artwork.
- **Not Lucide.** The 0.4.0 `coffee` placeholder is gone from every icon file (Lucide `coffee` still appears as the Being made status icon in the apps).

**Files to export, as built (2026-12-14).** Tool: **Chromium through Playwright** (`@playwright/test`, already a dev dependency; no dependency added; not `resvg` or `sharp`). `apps/phone/scripts/icons.ts` renders each SVG source in a headless page at the target size and re-encodes the pixels into a fixed PNG container (8-bit RGB; RGBA for the badge; sRGB chunk) with the repo's own encoder; `favicon.ico` holds PNG images 32 then 16. Run **`pnpm --filter @levelbrew/phone icons`** (needs Chromium once: `pnpm test:e2e:install`); it is a developer step, **not** part of `pnpm build`; `icons:check` needs no browser. The tablet also gets `apps/tablet/public/favicon.svg` and `favicon.ico` (same bytes as the phone's). `ICONS-LICENSE.md` is rewritten (own artwork; Lucide notices stay for the in-app icons). File names are exactly those in the table; push `icon` and `badge` stay `/icon-192.png` and `/badge-96.png`. The master must be well-formed XML (no `--` inside an XML comment):

| File (suggested name, `apps/phone/public/`) | Size (px) | Format | Source SVG | Manifest `purpose` | Used for |
| --- | --- | --- | --- | --- | --- |
| `apple-touch-icon.png` | 180 x 180 | PNG, opaque, sRGB | master | (not in the manifest; `<link rel="apple-touch-icon">`) | iPhone Home Screen. iPhone doesn't accept SVG here |
| `icon-192.png` | 192 x 192 | PNG, opaque, sRGB | master | `any` | Android Home Screen and app list; notification large icon (19.3) |
| `icon-512.png` | 512 x 512 | PNG, opaque, sRGB | master | `any` | Android splash screen, install prompt |
| `icon-maskable-512.png` | 512 x 512 | PNG, opaque, sRGB | maskable | `maskable` | Android adaptive icon shapes |
| `badge-96.png` | 96 x 96 | PNG, **transparent**, one color | monochrome | (notification `badge`, not in the manifest) | Android status bar badge (19.3) |
| `favicon.svg` | scalable | SVG | favicon | (`<link rel="icon" type="image/svg+xml">`) | Browser tab and bookmarks (19.4) |
| `favicon.ico` | 32 x 32 **and** 16 x 16 images in one file | ICO | favicon | (`<link rel="icon" sizes="32x32">`) | Browsers that ask for `/favicon.ico` on their own |

**Contrast (QA, a-final-values.md):** cup and steam `#F8F0E0` on Espresso `#281810` **15.09:1** (same pair as `--color-text-inverse` on `--color-surface-inverse`, T43: 15.08, rounded down), gold level line on Espresso **8.21:1** (U27); the graphic needs 3:1 (1.4.11). The Espresso icon square against the splash `background_color` `#F8F0E0` is the same pair as text on page, **15.08:1**, so the icon's edge is clear on the splash. The wallpaper behind a Home Screen icon is the customer's and can't be checked; the cream-on-Espresso drawing doesn't rely on it. Gold on cream (1.83) is never used: the accent only sits on Espresso.

**Real device checks still to do (QA could not):** maskable circle, squircle and rounded-square crops on Android (Chrome DevTools "Manifest" maskable preview or a device), the iPhone Home Screen rendering, the Android badge tint, and the favicon in a light and a dark browser tab at 16 px.

### 19.3 Notifications

What the notification says, its tag and what a tap does are UX's (phone flow 4.15; title `push.title` "Order {n}", body the `push.*` text). This section sets only how it looks and alerts.

| Option (Notifications API) | Value | Why |
| --- | --- | --- |
| `icon` (large icon) | `icon-192.png` (19.2) | The app's own icon, so the notification is recognizably LEVEL Brew's. No separate artwork to keep in step |
| `badge` (Android status bar, monochrome) | `badge-96.png`: 96 x 96 PNG, **transparent** background, exported from `level-brew-icon-monochrome.svg` (one opaque color, the cup and steam, 7 px or more clear of the edge). Android uses only the shape (alpha) and tints it itself, so the color doesn't show; no fill square, or the badge becomes a solid blob | Same cup as the app icon, so the status bar and the Home Screen agree |
| `vibrate` | **Not set** (no custom pattern) | The phone's own alert, as the customer has set it (sound, vibration or neither; Do Not Disturb respected), is what alerts again on replacement (4.15 "Grouping"). A custom pattern would add haptics beyond the customer's settings, which goes against the reduced-motion expectation; a service worker can't read `prefers-reduced-motion`, and many platforms ignore `vibrate` anyway (iPhone always; Android Chrome uses its notification channel). |
| `renotify` | `true` (with the `order-{orderId}` tag from 4.15) | Makes the replacing notification alert again, as 4.15 requires. `renotify` only works with a `tag` |
| `silent` | Not set (false) | It must alert |
| `requireInteraction` | Not set (false) | The order page is the truth (phone flow U11); the notification can leave on its own |
| `image`, `actions` | Not set | Nothing in 4.15 needs a picture or buttons; the tap target is the whole notification |
| `lang`, `dir` | `en-US`, `auto` | Contract A10 (US English, revision 5); the same `lang` as the document and the manifest |

The in-page Ready alert's single vibration (components.md §8, "Ready alert (phone, ready confirmed)") is a separate, in-app rule and is unchanged.

### 19.4 Favicon (browser tab, bookmarks)

| File (suggested name, `apps/phone/public/`) | Spec |
| --- | --- |
| `favicon.svg` | The favicon drawing from `docs/brand/level-brew/icon/favicon.svg`, copied as is (resolved hex colors, full-bleed square, no steam, heavier strokes). `<link rel="icon" href="../…/favicon.svg" type="image/svg+xml">` |
| `favicon.ico` | **Two images in one file, 32 x 32 and 16 x 16**, rendered from `favicon.svg`. Served at the root for browsers that ask for `/favicon.ico` on their own; `<link rel="icon" href="../…/favicon.ico" sizes="32x32">` listed before the SVG link |

Contrast as 19.2 (cup 15.09:1, level line 8.21:1 on Espresso). QA rendered it at 16 and 32 px and the cup outline, gold line and handle stay distinct. Against the browser's tab bar the Espresso square needs nothing: the tab title names the page.

### 19.5 License

The icon drawings are LEVEL Brew's own artwork, not Lucide, so the Lucide and Feather notices are **not** needed for them. (They are still needed wherever Lucide SVG is copied for the in-app icons, README "Icons".) The `OFL` notices for the fonts are separate (§21). Whether the "LEVEL Brew" name and logo are licensed with the code is a legal question for the owner (UX rename change list, open question 2), not a design-system rule.

### 19.6 At the next rebrand

Replace the SVG sources in `docs/brand/level-brew/icon/`, keep the file names, sizes, purposes and the 80% safe circle, re-check the cup-on-background and icon-on-`background_color` contrast rows, run the drift check (19, intro), and ask UX whether `name` and `short_name` change. If the new brand mark isn't a single color shape, the Android badge still has to be one: design a monochrome version for it.

---
