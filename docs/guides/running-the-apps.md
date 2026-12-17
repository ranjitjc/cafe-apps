# Running the apps

> Part of the [README](../../README.md). How to run LEVEL Brew order-ahead on this computer and on a phone or iPad, what to do when it doesn't load, and what to know about the local network. When something breaks at the cafe, see the [runbook](../operate/runbook.md).

LEVEL Brew order-ahead: a customer phone app, a counter tablet app and a small sync server, all TypeScript, in one pnpm workspace. Build notes, package APIs and the sync protocol: [`docs/build/order-ahead.md`](../build/order-ahead.md).

Needs Node.js 22 (`.nvmrc`; `nvm use`) and pnpm 12 (`corepack enable`). Fonts (Public Sans and Fraunces) and icons are in the repo; the apps request no third-party fonts.

```sh
pnpm install          # once
cp .env.example .env  # once; placeholders only, never commit .env
pnpm dev              # phone http://localhost:5173, tablet http://localhost:5174, server ws://localhost:8787/ws
pnpm dev:lan          # same, for a phone or iPad on your Wi-Fi: needs BARISTA_PASSCODE in .env, prints the addresses to open
pnpm test             # unit tests (Vitest, Testing Library, axe), token drift and Tailwind token checks
pnpm typecheck
pnpm lint             # ESLint + Prettier
pnpm build
pnpm tokens           # regenerate packages/design-system/src/tokens/ from docs/design-system/tokens.css
```

`pnpm dev:lan` is the same as `pnpm dev`, but for phones and iPads on your Wi-Fi (see below). `pnpm dev` and `pnpm dev:lan` can't run at the same time: stop one before starting the other.

## On this machine

Open **`http://localhost:5173`** (phone app) and **`http://localhost:5174`** (tablet app). Use `localhost`, not `127.0.0.1`: the dev server may listen only on the IPv6 form of localhost, so `http://127.0.0.1:5173` can be refused while `http://localhost:5173` works.

## From a phone or iPad on the same Wi-Fi

1. In `.env`, set `BARISTA_PASSCODE` to 6 to 8 digits (8 recommended). The server won't start on the network without it, and `pnpm dev:lan` checks first.
2. Run `pnpm dev:lan`.
3. Open the two addresses it prints on the other device, for example `http://192.168.1.20:5173` (phone app) and `http://192.168.1.20:5174` (tablet app). The tablet asks for the passcode the first time.

`pnpm dev:lan` finds this computer's local address (Wi-Fi first), starts the server on all network addresses (`HOST=0.0.0.0`) with those two app addresses allowed for this run (`ALLOWED_ORIGINS`, added to any you already list in `.env`), and starts both apps in network mode (`vite --host`). It does not change `.env`, never prints the passcode, and stops everything on Ctrl+C. If it picks the wrong address, give it yours: `LAN_IP=192.168.1.20 pnpm dev:lan`. `pnpm dev:lan --dry-run` shows the plan and starts nothing.

**Doing it by hand instead.** Put these in `.env` (use your own address; on a Mac, `ipconfig getifaddr en0` prints it):

```
HOST=0.0.0.0
BARISTA_PASSCODE=<6 to 8 digits>
ALLOWED_ORIGINS=http://192.168.1.20:5173,http://192.168.1.20:5174
```

Then run these three, each in its own terminal:

```sh
pnpm --filter @levelbrew/server dev
pnpm --filter @levelbrew/phone dev:lan
pnpm --filter @levelbrew/tablet dev:lan
```

`ALLOWED_ORIGINS` takes full addresses (with `http://` and the port), separated by commas, no wildcards. Leave `VITE_SYNC_URL` as it is: an address with `localhost` is switched to the address of the page that is open.

## If it doesn't load

| What you see | Likely cause and fix |
| --- | --- |
| Blank page on the phone or iPad | An app error on plain HTTP. Open the page's console (Safari: Develop menu, or Web Inspector on a Mac with the iPad plugged in) and report the message. The apps are built to work without the secure-browser features that plain HTTP lacks. |
| Page loads but says offline or "Getting ready" never ends | The server isn't reachable or refuses the page. Check the server terminal. Check that `/health` opens: `http://<your address>:8787/health`. |
| Server log says "refused a WebSocket from origin ..." | That page's address isn't in `ALLOWED_ORIGINS`. `pnpm dev:lan` adds the two app addresses itself; with the manual setup, add the exact address from the log and restart the server. |
| It worked yesterday, not today | This computer's address changed (new Wi-Fi or router restart). Press Ctrl+C, run `pnpm dev:lan` again and open the new addresses. |
| Nothing loads from the other device | The computer's firewall may block incoming connections (macOS: allow Node when asked). Also check both devices are on the same Wi-Fi, and that the router doesn't isolate devices ("client isolation", often on guest networks). |
| Works on some Wi-Fi, not others | A VPN on either device can hide the local network. Turn it off while testing. |
| "Found another Vite dev process" | `pnpm dev` is still running. Stop it first. |

## Security on a network

Plain HTTP on a local network sends the passcode and the tablet's sign-in token unencrypted, so anyone on that network who can capture traffic could read them. Use a network you trust (not a guest or public Wi-Fi), and use HTTPS if the network isn't yours alone. Web push notifications also need HTTPS (and, on iPhone, adding the site to the Home Screen), so they don't work over plain `http://192.168...`; the in-app status updates still do.

**Barista passcode.** `BARISTA_PASSCODE` is one cafe passcode of 6 to 8 digits. With it set, the server accepts the barista role only from a tablet that has entered it: the tablet shows a passcode step on its start screen the first time, the server then gives that browser a long-lived device token (kept in its localStorage, never expiring), and phones never need it. Five wrong tries lock the whole cafe out of the passcode step for one minute (a line in the server log, never the digits); the count of wrong tries also starts again after 15 minutes with no wrong try, and a server restart clears the count and any lockout. It applies in every mode, `DEV_TOOLS=1` included. With no passcode and `HOST=127.0.0.1`, nothing changes and the passcode step never shows. **To sign every tablet out** (a lost tablet, a former employee), change `BARISTA_PASSCODE` in `.env` and restart the server; restarting with the same passcode signs nobody out, and one tablet cannot be revoked on its own. **Use HTTPS if the network isn't yours alone:** on plain HTTP (`ws://`), the passcode and the device token cross the network unencrypted, so someone on the same network who can capture traffic can read them. The passcode keeps a customer on the cafe Wi-Fi from using the tablet's role; it is not strong protection on an untrusted network. Keep `.env` out of source control and shared folders, as it holds the passcode in plain text.

The server keeps orders in SQLite at `apps/server/data/orders.db` (gitignored; delete the file to start empty). Web push is off until you run `pnpm --filter @levelbrew/server vapid` and paste the printed lines into `.env`. `DEV_TOOLS=1` (off by default; `.env.example` ships `DEV_TOOLS=0`) is needed for the apps' `?dev` panel: with it, the panel can fail the next payment, move the server clock and drop connections; without it, `?dev` shows nothing in a built app. With a barista passcode set, only a signed-in tablet's `?dev` panel works; the phone's `?dev` panel does not. Server details, env vars and the protocol: [`docs/build/order-ahead.md`](../build/order-ahead.md) §4 and §9.

## What's in the workspace

| Folder | What it is |
| --- | --- |
| `packages/orders` | The one orders package: types, the order state machine, all wording, the sync protocol |
| `packages/design-system` | Design system 0.8.0 in code: generated tokens, the token-only Tailwind theme, React components and patterns |
| `apps/phone` | Customer phone app (mobile website), Vite + React |
| `apps/tablet` | Counter tablet app (full screen in the browser), Vite + React |
| `apps/server` | Local order server: WebSockets (`ws`), SQLite (`node:sqlite`), scheduler, stubbed payment, web push |

