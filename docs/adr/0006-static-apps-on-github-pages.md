# 0006. Publish the phone and tablet apps to GitHub Pages

- Status: Proposed
- Date: 2026-12-17
- Requirements: none new; a preview host for the apps, not a production host for the cafe

## Context

The owner wants the apps online at `https://ranjitjc.github.io/cafe-apps/` from every merge to `main`, without running anything by hand. GitHub Pages serves static files only, from one folder per repository, and has no fallback for single-page apps: an address it has no file for returns the site's `404.html`.

The apps are static Vite builds, but everything they do goes through the order server (ADR 0002): the menu, orders, payment, the barista passcode (ADR 0005) and web push (ADR 0004). The server is a Node process with a SQLite file (ADR 0003), which Pages can't run.

## Decision

- `.github/workflows/pages.yml` builds both apps on each push to `main` (and on demand) and publishes them with GitHub's own Pages actions: the phone app at `<site>/phone/`, the tablet app at `<site>/tablet/`, and a short landing page at `<site>/` (`scripts/pages/index.html`).
- Each app reads its folder from `APP_BASE` at build time (Vite `base`; `/` when unset, so local runs don't change). The router's `basename`, the service worker's address, the worker's icon, badge, font and order paths, and the web manifest all follow it. The manifest uses relative paths (`./`).
- Deep links: the site's `404.html` (`scripts/pages/404.html`) sends `<site>/<app>/<path>` to `<site>/<app>/?__route=<path>`, and the app puts the original address back with `history.replaceState` before its router starts. Only a path starting with a single `/` is accepted.
- The server is not deployed. The workflow passes the repository variable `PAGES_SYNC_URL` to both apps as `VITE_SYNC_URL`. Unset, the apps open and show their own "can't reach the cafe" states.
- The workflow does not rerun the checks: `ci.yml` runs them on every pull request before it can merge.

## Options considered

- **The `gh-pages` branch, pushed from CI:** needs write access to the repository from the workflow and keeps build output in git. Rejected for GitHub's artifact-based Pages deploy, which needs only `pages: write` and `id-token: write`.
- **Hash routing (`/#/order/abc`):** no 404 trick needed, but changes every address in the apps, the push notification links and the tests. Rejected.
- **A `404.html` copy of each app:** Pages serves only the site's top-level `404.html`, so this can't work for two apps in sub-folders.
- **A mock server in the browser, so the preview works on its own:** a bigger change to the apps and their tests; left as a possible next step.

## Consequences

- Without a hosted server the preview shows the apps' screens and offline states, not a working order. Payment, live order updates, the barista passcode and push can't be tried there.
- A hosted server would need: a `wss://` address (an `https:` page may not open a plain `ws://` socket), `https://ranjitjc.github.io` in its `ALLOWED_ORIGINS`, and a `BARISTA_PASSCODE` (any `HOST` other than `127.0.0.1` requires one).
- Pages is public: anyone with the address can open the apps. With a server configured, anyone can also place orders on it.
- A reload of a deep link costs one extra hop through `404.html`, and Pages returns it with a 404 status.

## Security and privacy

No secret reaches the build: `PAGES_SYNC_URL` is a public address and is compiled into public JavaScript, so it is a repository variable, not a secret. The deploy job has only `pages: write` and `id-token: write`; the build job only `contents: read`. The deep-link restore accepts only a same-origin path, so `?__route=` can't send the browser to another site.
