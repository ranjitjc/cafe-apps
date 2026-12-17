# The apps on GitHub Pages

Every merge to `main` publishes the two apps to GitHub Pages ([ADR 0006](../adr/0006-static-apps-on-github-pages.md)):

| Page | Address |
| --- | --- |
| Landing page | https://ranjitjc.github.io/cafe-apps/ |
| Customer phone app | https://ranjitjc.github.io/cafe-apps/phone/ |
| Counter tablet app | https://ranjitjc.github.io/cafe-apps/tablet/ |

The workflow is `.github/workflows/pages.yml`. It runs on each push to `main`, and from the Actions tab (Deploy to GitHub Pages, Run workflow) at any time. It doesn't rerun the checks; CI does that on the pull request. `main` doesn't yet require CI to pass before a merge, so a merge with red checks still deploys.

## Turning it on (once)

1. In the repository on GitHub, open **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Merge to `main`, or run the workflow from the Actions tab. The address shows on the run's deploy step and under Settings > Pages.

## What works there, and what doesn't

GitHub Pages serves files only. The order server (`apps/server`) doesn't run there, so on its own the site shows the apps' screens and their offline states:

- The phone app shows "We can't take orders right now" and the tablet app "Can't load orders", after a few seconds of trying, and both keep retrying in the background. Neither can place, pay for or update an order.
- Payment, live order updates, the barista passcode and web push need the server, so they can't be tried there.
- To try a whole order, run everything on your computer with `pnpm dev` ([Running the apps](running-the-apps.md)).

## Pointing the site at a hosted server (optional)

If the order server runs somewhere public, the published apps can use it. Set these under **Settings > Secrets and variables > Actions > Variables**, then rerun the workflow:

| Variable | Value |
| --- | --- |
| `PAGES_SYNC_URL` | The server's WebSocket, `wss://…/ws`. It must be `wss://`: an `https` page can't open a plain `ws://` connection. |
| `CAFE_TIME_ZONE` | Optional. The phone's time zone until the server answers; default `America/New_York`. |

On that server, add `https://ranjitjc.github.io` to `ALLOWED_ORIGINS` and set a `BARISTA_PASSCODE`. The site is public, so anyone with its address can reach that server.

Use this for a preview only. `https://ranjitjc.github.io` is shared by every GitHub Pages site on the account: any of them can read the tablet's device token and the phone's saved orders from the browser, and passes the server's origin check. For a real cafe, give the apps their own domain ([ADR 0006](../adr/0006-static-apps-on-github-pages.md)).

## Building it the way the workflow does

```sh
APP_BASE=/cafe-apps/phone/ pnpm --filter @levelbrew/phone build
APP_BASE=/cafe-apps/tablet/ pnpm --filter @levelbrew/tablet build
```

Without `APP_BASE`, builds are for the site root, as before.

## Deep links

Pages has no fallback for single-page apps, so opening or reloading an address such as `/cafe-apps/phone/order/abc` first loads the site's `404.html` (`scripts/pages/404.html`). It sends the browser to the app's folder with the path in `?__route=`, and the app puts the address back before it starts. You may see the 404 in the browser's network log; that is expected.
