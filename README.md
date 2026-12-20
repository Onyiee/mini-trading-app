# Sarwa Mini Trading App

A stock-tracking app: a live **Markets** list, a **stock detail** page with a price-history chart, and a per-person **Watchlist** that stays consistent everywhere. Everything runs locally on a simulated market, with no external data providers.

It is a tracking app only: no trading, no sign-in ([ADR 0001](docs/adr/0001-tracking-only-no-trading.md)).

## Run it

Requires **Node 22.12 or newer** and npm.

```powershell
npm install
npm run dev
```

Open <http://127.0.0.1:5173>. This starts the API on port 3001 and the web app on 5173 (the web dev server proxies `/api` and `/socket.io` to the API).

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Production build of the web app |
| `npm run dev:break` | Runs with worst-case data for UI stress testing (see below) |
| `npm run dev:reticle` | Runs with the [Reticle](https://github.com/reticlehq/reticle) overlay, for agent-driven UI work |

## Test it

```powershell
npm run typecheck   # all workspaces
npm run lint
npm test            # unit + integration (Vitest), about 140 tests
npm run test:e2e    # browser journeys (Playwright); starts the app itself
```

The first end-to-end run needs the browser once: `npx playwright install chromium`.

What the tests cover:

- **API integration tests** start the real server on an ephemeral port and use real HTTP and Socket.IO clients, with no mocks. They include attack tests for the security hardening.
- **UI tests** render the whole app against an in-process real API, so a price tick on the server is asserted as a change on screen.
- **Unit tests** exist only for pure logic (formatting, history generation, the rate limiter, the market simulation).
- **Playwright journeys** cover the main flows, an automated accessibility scan (axe, WCAG 2.2 AA) on every screen, a keyboard journey, reduced motion, and a layout-shift check on a slowed connection at phone and desktop widths.

## What was built

| Feature | Notes |
| --- | --- |
| **Markets** | About 20 stocks with live prices over Socket.IO, day change in amount and percent, a today sparkline, search by name or symbol, and Gainers/Losers filters |
| **Stock detail** | Live price, key figures, description, and a chart for 1D, 1W, 1M, 3M, 1Y and 5Y that always ends at the live price |
| **Watchlist** | Star from the list or the detail page; one Watchlist screen with live prices; undo on removal; changes appear instantly in other open tabs |
| **Resilience** | A notice when live prices pause, automatic reconnect and refetch, retry buttons on every failed load |
| **Security** | Strict validation of every request and event, size limits, rate limits, CORS and socket origin checks, security headers, generic errors ([ADR 0003](docs/adr/0003-anonymous-client-watchlist.md)) |
| **Accessibility** | Keyboard operable, labelled controls, screen-reader text for prices and direction, 44px touch targets, no information by colour alone |
| **Motion** | Price-tick flash, rolling hero price, star toggle, chart period change, route fade; all interruptible and off under reduced motion |

### How it fits together

```
apps/api       Express + Socket.IO mock market (seeded, deterministic) and watchlists
apps/web       React 19, Vite, Tailwind 4, React Router, TanStack Query, Zustand
packages/shared  Zod schemas and types for every request, response and event
```

- **Server state** (stocks, history, watchlist) is in TanStack Query. **Live prices** are in a small Zustand store fed by one socket, with reference-counted per-symbol subscriptions. The watchlist is updated optimistically and rolled back if the server refuses.
- Zod validates requests and event payloads on the server and every response on the client.
- The market is a seeded random walk. History is generated to end at the current price ([ADR 0002](docs/adr/0002-seeded-mock-market-and-derived-history.md)).
- Design follows [DESIGN.md](DESIGN.md) (dark theme). It gained one token during the accessibility pass, `trading-down-text`, because the original red is 4.48:1 on cards, just under the AA minimum for small text.
- Domain terms are defined in [GLOSSARY.md](GLOSSARY.md). The spec and tickets are under `.scratch/mini-trading-app/`.

### Stress-testing the UI

`npm run dev:break` runs the API with realistic worst-case data: an 80-character name (the schema limit), a one-letter name, CJK and emoji names, a name with no spaces, a $0.03 stock and a $1.2M stock, a micro-cap and a $28T cap, and a very long description. For other states run the API directly with `--break-ui=one`, `many` (400 stocks) or `empty`. The fixtures live in `apps/api/src/dev/` and are only loaded when that flag is passed.

### Developer tooling

`.mcp.json` configures the Chrome DevTools MCP server and the Reticle MCP server, both pinned to exact versions with telemetry off. The commands use `cmd /c npx` because the project was built on Windows; on macOS or Linux change `command` to `npx` and drop the `/c`.

## Assumptions

- The market is **always open**, ticks about once a second, and day change is measured against a fixed previous close.
- A **Watchlist** belongs to an anonymous client id kept in local storage. Clearing site data loses it, it does not follow a person between devices, and it resets when the API restarts (it is held in memory).
- All prices, names and figures are **simulated**. The company names are real; the numbers are invented, and the footer says so.
- The API and web app are served from known local origins. Set `WEB_ORIGINS` (comma-separated) on the API to allow others.

## Known limitations

- **Lists are not virtualised.** With about 20 stocks this is irrelevant. With 400 live rows (`--break-ui=many`) every tick re-renders every row and shows roughly a 60 ms hitch per second in a development build. Virtualise before the list grows past roughly 100 rows.
- **Sub-dollar prices show two decimals.** The simulated market rounds to cents, so a $0.03 stock cannot show its real movement.
- **In-memory state and per-process rate limits.** Fine for a demo; a multi-instance deployment needs a shared store for watchlists and limits.
- **History is generated, not recorded**, so a refresh of the same period returns the same shape, but the shape is not a real price history.
- **Period tabs are 40px wide on very narrow phones** (about 320px), slightly under the 44px touch target, because six tabs must fit in one row.
- **Names are truncated in the dense desktop list** (full name in a tooltip and on the detail page).
- The accessibility scan is automated. It does not replace testing with a real screen reader.
