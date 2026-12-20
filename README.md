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
- Domain terms are defined in [GLOSSARY.md](GLOSSARY.md); significant decisions are in [docs/adr](docs/adr).

### Stress-testing the UI

`npm run dev:break` runs the API with realistic worst-case data: an 80-character name (the schema limit), a one-letter name, CJK and emoji names, a name with no spaces, a $0.03 stock and a $1.2M stock, a micro-cap and a $28T cap, and a very long description. For other states run the API directly with `--break-ui=one`, `many` (400 stocks) or `empty`. The fixtures live in `apps/api/src/dev/` and are only loaded when that flag is passed.

### Developer tooling

`.mcp.json` configures the Chrome DevTools MCP server and the Reticle MCP server, both pinned to exact versions with telemetry off. The commands use `cmd /c npx` because the project was built on Windows; on macOS or Linux change `command` to `npx` and drop the `/c`.

## How it was built

The work was done with Claude Code over two days (19–20 December 2026), in this order. The commit history follows it.

1. **Set-up first, code later.** Before any application code the repository got its rules: [DESIGN.md](DESIGN.md) (the Binance-style design system supplied with the brief) as the single source of truth for visuals, [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) telling every agent to follow it, and `PRODUCT.md` (retail investors, web, tracking only) written through the Impeccable `init` interview. The skill packs described below were installed and committed in separate commits, and the stack was pinned in `PRODUCT.md`.
2. **A throwaway prototype, then a reset.** A first prototype was built to see the screens and critiqued against DESIGN.md. It was then deleted on purpose: the spec says nothing from it carries over, so the real build was not shaped by a rushed first pass.
3. **Grilling the brief.** The brief was put through an interview (`/grill-with-docs`) that questioned each decision and recorded the answers. It produced the glossary ([GLOSSARY.md](GLOSSARY.md)), the scope decisions, and the three ADRs. Examples: is this a trading app (no), what does a watchlist belong to without sign-in (an anonymous client), what does "live" mean with no data provider (a seeded simulation).
4. **Spec, seams, tickets.** The agreed decisions became a spec with 52 user stories and an explicit testing plan: two test seams (the API boundary, and the UI at route level) plus a few browser journeys. The spec was cut into 12 vertical slices, each demonstrable on its own, with the tickets it depends on listed.
5. **Implementation, ticket by ticket.** Tickets were built in dependency order, test-first at the agreed seams, with type-checking after each change, single test files while working, and the full suite at the end of a slice. Each commit names the tickets it closes.

   | Tickets | What landed |
   | --- | --- |
   | 01 | Monorepo, shared contract, test runners at both seams, Playwright, MCP servers, ADR 0001 |
   | 02–03 | Markets list with live prices, day change, sparkline, search, filters |
   | 04–05 | Stock detail and the history chart with periods |
   | 06–07 | Star and the Watchlist, kept consistent across screens and tabs |
   | 08–09 | Reconnect and error states; API hardening with attack tests |
   | 10–11 | Accessibility scan; purposeful motion |
   | 12 | Worst-case data, layout shift, README, whole-branch review |

6. **Improvement passes after the features worked.** These found real problems, and each is a commit:
   - *Worst-case data* (`/break-ui`): a micro-cap stock showed a market cap of "$0B", the chart's price axis was clipped, the `5Y` tab was cut off at 320px, and a list of more than 50 stocks made the whole live subscription invalid because the server accepts 50 symbols per request. All fixed; the fixtures stay in `apps/api/src/dev/` as a regression check.
   - *Layout shift*: the footer jumped when content loaded and the connection notice pushed content down. Both fixed and now guarded by a test that measures shift on a slowed API.
   - *Accessibility*: the axe scan caught red price text at 4.48:1 on cards, just under the AA minimum. That led to one new design token, flagged in DESIGN.md rather than hidden.
   - *A tried-and-reverted optimisation*: batching ticks with `requestAnimationFrame` made long tasks worse (245 ms against 64 ms with 400 rows), so it was reverted and the real fix, virtualisation, is listed under known limitations instead.
   - *Two review rounds.* A whole-branch review by two parallel agents, one checking the code against the documented standards and one against the spec, found among other things that socket payloads were trusted on the client, that one person could multiply their rate limit by opening more sockets, and that the toggle said "Watch" where the glossary says "Star". Those were fixed, along with type and spacing values off DESIGN.md's scale, a focus ring weaker than specified, duplicated style code, and a real bug: the 1D chart stamped live ticks with the device's clock, so a wrong clock hid them. Ticks now carry the server's time, with a test.
   - *Found by looking*: on a 320px phone the "prices paused" notice covered the back link so it could not be tapped while offline. It moved to the bottom on phones, lets taps through, keeps toasts above it, and keyboard focus now scrolls clear of it. Each of these has a test that fails without the fix.
7. **Verification from scratch.** The final state was cloned into a clean directory and checked there with `npm ci`, lint, type-check, the unit and integration tests, a production build and the browser tests, so nothing depended on files that only exist on one machine.

## Technical decisions

**Why Socket.IO.** The brief asks for bidirectional real-time communication, and the app needs more than a one-way price feed: clients subscribe to the symbols on screen, unsubscribe when they leave, and are told when their watchlist changes in another tab. Socket.IO gives rooms (one per symbol and one per client), acknowledgements for subscribe requests, and reconnection with backoff, so none of that is hand-rolled. A server only sends a tick to clients subscribed to that symbol.

**Why one shared Zod contract.** `packages/shared` holds the schema for every request, response and event, and both sides import it. The server validates everything that comes in; the client validates everything that comes back, including socket payloads, because a price from the network is not trusted just because it came from our own server. Types are inferred from the schemas, so the contract cannot drift between client and server, and a change to it fails the type-check on both sides at once.

**Why TanStack Query for server data and Zustand for live prices.** They have different shapes. Stocks, history and the watchlist are fetched, cached, retried and invalidated, which is what Query does, and starring needs an optimistic update with rollback, which its mutations support. Live prices arrive about once a second per stock and are read by many components, so they sit in a small Zustand store that components select from by symbol: a tick re-renders only the rows showing that stock and never triggers a refetch. One socket feeds the store, with reference-counted subscriptions so a stock stays subscribed while any screen shows it.

**Why a simulated market, derived history.** There must be no external data provider, and the app must be testable. The market is a seeded random walk with an injectable random source and clock, so tests assert exact prices. History is generated on request to end exactly at the live price, so the headline, day change and chart can never disagree. The cost is that history is not real or persistent ([ADR 0002](docs/adr/0002-seeded-mock-market-and-derived-history.md)).

**Why tracking only, not trading.** Every required feature is browse, watch, chart and star. Trading would add money movement, accounts and a real data store, which is a separate product, not a larger version of this one. The app says its data is simulated and builds none of the trading surface ([ADR 0001](docs/adr/0001-tracking-only-no-trading.md)).

**Why the watchlist lives on the server, per anonymous client.** With no sign-in, the choices were local storage only or a server-held list keyed by an anonymous id. The brief asks for a backend that owns state, and one source of truth makes "consistent across the app and across tabs" a property of the design instead of a synchronisation problem. The id is treated as a secret (header only, never logged or echoed) ([ADR 0003](docs/adr/0003-anonymous-client-watchlist.md)).

**Why tests at two seams, without mocks.** API tests drive a real server over real HTTP and sockets; UI tests render the real routes against that same server and assert on the accessibility tree. They check behaviour a user could see and survive refactoring. Unit tests are reserved for pure logic. Browser tests are a thin layer on top, covering the whole stack, accessibility, motion and layout shift.

**Smaller choices.** The chart library (Recharts) was picked by comparing it with visx and lightweight-charts for this use, and is loaded lazily so the list page does not pay for it. Rolling prices use NumberFlow, with a plain-text copy for screen readers. Toasts use Sonner. The design's licensed fonts are replaced by Inter and IBM Plex Sans.

## Tools and AI workflow

**Claude Code did the building.** The project was built in Claude Code (the desktop app) with a Claude Sonnet model; commits carry a `Co-Authored-By` line. The human decisions were the brief, the answers in the interview, scope, and approving or rejecting each step. Nothing was pushed until it was asked for.

**Instructions the agent reads every session.**

- [AGENTS.md](AGENTS.md) makes [DESIGN.md](DESIGN.md) mandatory for any UI work and says that a conflict with it must be raised, not silently overridden. [CLAUDE.md](CLAUDE.md) points to it and records where issues, triage labels and domain docs live (`docs/agents/`).
- [GLOSSARY.md](GLOSSARY.md) fixes the vocabulary (Stock, Tick, Watchlist, Star, Client) so code, tests and copy use the same words. Review caught the UI using "Watch" where the glossary says "Star", and it was changed to match.
- ADRs in [docs/adr](docs/adr) record the decisions above.
- A "ponytail" plugin (enabled in `.claude/settings.json`) kept changes to the smallest complete diff, with a note on what was skipped.

**Skills.** Skills are packaged instructions the agent loads for a type of task. The brief named several, and they were installed up front and committed under `.agents/skills/` (sources and hashes in `skills-lock.json`):

| Source | Installed for |
| --- | --- |
| mattpocock/skills | Planning and delivery: `grill-with-docs`, `to-spec`, `to-tickets`, `implement` with `tdd`, `code-review` |
| Impeccable (`.claude/skills/impeccable`) | Project design context (`PRODUCT.md`) and design critique against DESIGN.md |
| Leonxlnx/taste-skill (`design-taste-frontend`), `pick-ui-library` | Design direction and choosing UI libraries |
| emilkowalski/skills | Motion guidance: purposeful, interruptible, reduced-motion aware |
| jakubkrehel/skills | Accessibility, layout, typography, colour and motion checklists |
| `break-ui` | The worst-case-data pass |
| getsentry/skills (`find-bugs`, `code-simplifier`), `sentry-code-review` | Bug, security and simplification review lenses |
| vercel-labs/agent-skills, `modern-web-guidance`, `playwright-cli` | React performance and composition, current web-platform practice, browser automation |

Most of these packs are far larger than this project needed. The ones actually run as steps in this build were `grill-with-docs`, `setup-matt-pocock-skills`, `to-spec`, `to-tickets`, `implement` (and through it `tdd`), `code-review`, `break-ui`, Impeccable (`init` and a critique) and `pick-ui-library`. Bug-finding, security and simplification review happened through the hardening ticket (09), the worst-case pass and the whole-branch review rounds, not as separate runs of the Sentry skills.

**MCP servers** (`.mcp.json`, versions pinned, telemetry off). *Chrome DevTools MCP* gives an agent a real browser's console, network, layout and performance data. *Reticle* connects an agent to the running UI through a development-only Vite plugin (`npm run dev:reticle`); it is absent from production builds, and a Playwright check confirms that. Both are configured as the brief asked. The visual checks in this build, including every phone-width inspection, were made with the Claude app's built-in browser pane and Playwright, so neither MCP server was the main way the UI was checked.

**Sub-agents.** The whole-branch review ran as two parallel sub-agents with fresh context: one for standards (DESIGN.md, AGENTS.md, GLOSSARY.md, ADRs), one for the spec. Their findings were checked before being acted on, and reported separately rather than merged.

**Working rules that mattered.**

- Decide before building: the interview and the written spec came first, and the spec is what the tests were derived from.
- Verify in the running app, not only in tests: several real bugs above were found by looking at 320px, or by feeding the worst data, and then each was pinned with a test that fails without the fix.
- Treat tool and sub-agent output as input to be checked, not as instructions.
- Keep local, machine-specific things out of git: `.claude/settings.local.json` and the duplicate copies of skills under `.claude/skills/` are not committed.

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
- **Names are truncated in the dense desktop list** (full name in a tooltip and on the detail page).
- The accessibility scan is automated. It does not replace testing with a real screen reader.
