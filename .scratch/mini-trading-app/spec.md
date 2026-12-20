Status: ready-for-agent

# Spec: Sarwa Mini Trading App

## Problem Statement

A retail investor who wants to keep an eye on stocks has no quick, calm place to do it. They want to see what a list of stocks costs right now, watch those prices move as they happen, open one stock and judge how it has performed over a day, a week or a year, and keep the handful they care about in one place that stays consistent wherever they look. Sarwa Investment wants a working, well-built prototype of that experience, with no dependency on any external market-data provider, so it can be run and reviewed anywhere.

## Solution

A web app with three connected screens, backed by a mock market service Sarwa owns.

- **Markets**: a list of **Stocks** showing name and **Price**, with every **Price** updating live.
- **Stock detail**: one **Stock**'s live **Price**, its **Day change**, and a chart of its **History** over a selectable **Period** (1D, 1W, 1M, 3M, 1Y, 5Y).
- **Watchlist**: the **Stocks** the person has starred. A **Star** toggle appears wherever a **Stock** appears, and a change made in one place shows up immediately everywhere, including in other open tabs.

The app is tracking-only: there is no buying, selling, portfolio or sign-in. A **Client** is an anonymous browser identity that owns one **Watchlist**. Prices come from a simulated market that is always open. The look follows the project's design system on a dark theme, and motion is used sparingly and never blocks interaction.

## User Stories

1. As a retail investor, I want to see a list of stocks with their names and current prices, so that I can scan the market at a glance.
2. As a retail investor, I want each stock's symbol shown next to its name, so that I can recognise it unambiguously.
3. As a retail investor, I want prices in the list to update by themselves, so that I never act on stale numbers.
4. As a retail investor, I want to see whether a stock is up or down today and by how much, so that I can spot movers quickly.
5. As a retail investor, I want up and down shown with an arrow and text as well as colour, so that I can read direction without relying on colour.
6. As a retail investor, I want a small trend line per stock in the list, so that I get a sense of today's shape without opening it.
7. As a retail investor, I want to search the list by name or symbol, so that I can find a stock I already have in mind.
8. As a retail investor, I want to filter the list to gainers or losers, so that I can focus on what moved.
9. As a retail investor, I want a clear message when my search matches nothing, so that I know it is not a loading problem.
10. As a retail investor, I want to open a stock from the list, so that I can look at it in detail.
11. As a retail investor, I want to see a stock's live price prominently on its detail page, so that the number I care about is the first thing I read.
12. As a retail investor, I want the live price to animate smoothly when it changes, so that I can follow it without it jarring.
13. As a retail investor, I want to see the stock's day change next to its price, so that I know how today is going.
14. As a retail investor, I want a chart of a stock's history, so that I can judge its performance over time.
15. As a retail investor, I want to switch the chart between 1D, 1W, 1M, 3M, 1Y and 5Y, so that I can look at the horizon that matters to me.
16. As a retail investor, I want the change shown on the detail page to match the selected period, so that the number agrees with the chart.
17. As a retail investor, I want the chart's line coloured by whether the period was up or down, so that the direction is obvious.
18. As a retail investor, I want to hover or touch the chart to read the price at a point in time, so that I can inspect specific moments.
19. As a retail investor, I want the 1D chart to keep extending as live prices arrive, so that it reflects what is happening now.
20. As a retail investor, I want the last point of every chart to equal the current price, so that the chart and the headline never disagree.
21. As a retail investor, I want to see key figures for a stock (previous close, day range, market cap, volume, P/E, sector), so that I have context beyond the price.
22. As a retail investor, I want a short description of the company, so that I know what I am looking at.
23. As a retail investor, I want to return to the list from a stock's page, so that I can keep browsing.
24. As a retail investor, I want to star a stock from the list, so that I can save it without leaving the list.
25. As a retail investor, I want to star a stock from its detail page, so that I can save it after reading about it.
26. As a retail investor, I want the star control labelled on the detail page, so that I know what it does.
27. As a retail investor, I want starring to feel instant, so that the app seems responsive.
28. As a retail investor, I want a brief confirmation when I star or un-star, so that I know it registered.
29. As a retail investor, I want to undo an un-star, so that a mis-tap costs me nothing.
30. As a retail investor, I want a Watchlist screen showing only my starred stocks, so that I can check just what I follow.
31. As a retail investor, I want the Watchlist prices to update live like the main list, so that it is as trustworthy.
32. As a retail investor, I want the navigation to show how many stocks are on my Watchlist, so that I can see it at a glance.
33. As a retail investor, I want a star to show the same state on the list, the detail page and the Watchlist, so that the app never contradicts itself.
34. As a retail investor, I want a Watchlist change in one browser tab to appear in my other open tabs, so that my view stays consistent.
35. As a retail investor, I want my Watchlist to still be there after I reload the page, so that I do not have to rebuild it.
36. As a retail investor, I want a helpful empty state on an empty Watchlist, with a way back to the markets, so that I know what to do next.
37. As a retail investor, I want to know when live prices have stopped arriving, so that I do not trust frozen numbers.
38. As a retail investor, I want prices to resume on their own when the connection returns, so that I do not have to reload.
39. As a retail investor, I want a clear, friendly message if a stock or page does not exist, so that I can get back on track.
40. As a retail investor, I want to be told that the data is simulated, so that I never mistake it for real market prices.
41. As a keyboard user, I want to reach and operate every control with the keyboard and see where focus is, so that I can use the app without a mouse.
42. As a screen-reader user, I want prices, changes, the chart and star states announced meaningfully, so that I get the same information as sighted users.
43. As a person who prefers reduced motion, I want animations switched off, so that the app is comfortable for me.
44. As a phone user, I want large enough tap targets and a layout that fits my screen, so that I can use it one-handed.
45. As a low-vision user, I want text that meets contrast requirements, so that I can read every label and figure.
46. As a reviewer, I want one command to start the whole app, so that I can try it in seconds.
47. As a reviewer, I want one command to run the tests, so that I can trust the behaviour.
48. As a reviewer, I want the app to need no external market-data service or API key, so that it runs anywhere offline.
49. As a developer, I want the client and server to share one validated contract for requests and live events, so that they cannot drift apart.
50. As a developer, I want the mock market to be deterministic under test, so that tests are stable and fast.
51. As a developer, I want significant decisions recorded with their reasons, so that I can understand why the system is shaped this way.
52. As a developer, I want an agent connected to a real browser and to a proof tool during development, so that changes are verified against the running app.

## Implementation Decisions

- **Scope.** Tracking only. No trading, orders, portfolio or authentication. Recorded as an ADR so the product name does not pull scope in.
- **Repository shape.** A monorepo with three workspaces: a web app, an API service, and a shared package. The shared package owns the schemas and live-event types that both sides validate against, so the contract exists in one place. A single command starts both services for development.
- **Frontend.** React with Vite, Tailwind CSS, React Router, Zustand for client-side state, TanStack Query for server state, and Lucide for icons. Prefer composition over configuration-heavy components, and follow the project's React best-practices guidance. Dark theme only; the project design system wins wherever any design guidance disagrees with it. Inter and IBM Plex Sans stand in for the design system's licensed fonts, and stocks are identified with monogram circles instead of logos.
- **Backend.** Node with Express, Socket.IO and Zod. Every request and every inbound live event is validated at the boundary. Outbound events conform to the shared contract.
- **Mock market.** The server owns a catalogue of about twenty **Stocks**, each with name, symbol, previous close, market cap, volume, P/E, sector and a description. The market is always open. Prices move by a seeded random walk about once per second per **Stock**. **Day change** is measured against the previous close. The random source and the clock are injectable so tests are deterministic.
- **History.** Generated deterministically per **Stock** and **Period** (1D, 1W, 1M, 3M, 1Y, 5Y). Every series ends at the **Stock**'s current **Price**, and the 1D series starts at the previous close so it agrees with **Day change**. Live **Ticks** extend the 1D chart on the client.
- **Live prices.** Clients subscribe to **Stocks** through Socket.IO rooms: the markets and watchlist screens subscribe to every stock they show, and the detail page to one. The server emits a **Tick** only to subscribers. Subscription requests are validated, and an unknown symbol is rejected without affecting others.
- **API surface.** Request/response endpoints for the stock catalogue, a single stock, a stock's history by **Period**, and the **Watchlist** (read, add, remove). Live events cover **Ticks** and **Watchlist** change notifications.
- **Watchlist.** One **Watchlist** per **Client**, held on the server in memory. A **Client** is an anonymous random identifier created in the browser and kept in local storage; it is sent with watchlist requests and treated as a secret. Star and un-star go through TanStack Query mutations with optimistic updates and rollback on failure. The server notifies the **Client**'s other open tabs of every change over the live connection. The **Watchlist** survives page reloads and resets when the server restarts.
- **Consistency.** All three screens read stock state from the same sources: server state through the query cache, live prices through the client store. There is no per-screen copy of a **Price** or **Star** state.
- **Resilience.** The live connection reconnects automatically. While disconnected the UI says so and dims prices, then resumes without a reload. Failed requests show a recoverable error state rather than a blank screen.
- **Security.** All inputs are validated with strict schemas. Identifiers are length- and format-checked, request bodies are size-limited, requests and live events are rate-limited, CORS is restricted to the web app's origin, security headers are set, and responses never echo raw input. No secrets are involved because there are no accounts.
- **Accessibility.** Semantic landmarks and headings, labelled controls, visible focus, state conveyed beyond colour, a text alternative for the chart, tap targets of at least 44px on touch, contrast of at least 4.5:1 for text, and reduced-motion support.
- **Motion.** Limited to a price-change flash, a rolling number, the star toggle, the chart's period change and route transitions. All motion is interruptible and disabled under reduced-motion.
- **Tooling for the agent.** Chrome DevTools MCP and Reticle are configured in a committed project file with pinned versions. The DevTools server's usage statistics are turned off. Reticle's SDK is development-only and absent from production builds.
- **Delivery.** Work on a dedicated branch in six slices: tooling and scaffold; API; stock list; stock detail and chart; watchlist; polish with documentation. Each slice is committed only after its tests pass, its code has been simplified, bugs and security findings are addressed, and it has passed code review. Nothing is pushed.

## Testing Decisions

- **What a good test is.** It exercises external behaviour through a public boundary and would still pass if the implementation were rewritten. It never asserts on internal state, component structure, or call counts.
- **Seam 1: the API boundary.** The real API service is started on an ephemeral port and driven with ordinary HTTP requests and a real Socket.IO client. This covers the catalogue, history by **Period**, subscriptions and **Ticks**, **Watchlist** reads and writes, **Watchlist** change notifications to a second connection, validation failures, and rate limiting. No mocks.
- **Seam 2: the UI route level.** The web app's real routes are rendered and operated through the accessibility tree, against that same in-process API. This covers the markets list, search and filters, live price updates, opening a stock, switching **Periods**, starring from each screen with all three staying in agreement, the **Watchlist** screen and its empty state, undo, and the disconnected state.
- **End-to-end smoke.** A small number of browser journeys run the whole stack for the three core flows and run an accessibility scan. They are smoke checks, not a third seam.
- **Unit tests only for pure logic:** price-step arithmetic, the history generator (including "ends at current price" and "1D starts at previous close"), formatters, and the shared schemas.
- **Determinism.** The injectable random source and clock make every price-related test repeatable.
- **Prior art.** None in this repo yet; the first slice establishes the pattern and later slices follow it.

## Out of Scope

- Buying, selling, orders, portfolios, balances, or any money movement.
- Accounts, sign-in, or multiple people sharing a **Watchlist**.
- Multiple named watchlists.
- Real market data, real logos, real news, or any external service.
- Persistence beyond server memory; a database.
- A light theme.
- Internationalisation and currencies other than US dollars.
- Deployment, hosting, and CI configuration.
- Native mobile apps.

## Further Notes

- The earlier throwaway prototype was removed; this spec is for the real build, and nothing from it carries over.
- The tracking-only decision, the anonymous-**Client** **Watchlist**, and the seeded mock market are each worth an ADR, since each is hard to reverse, surprising without context, and a real trade-off.
- The product's `PRODUCT.md` says "watchlists" in the plural; it should be corrected to the single **Watchlist** defined in the glossary.
- The stock list and detail screens take their layout from the project's design system and the reference screenshots, with the design system taking precedence.
