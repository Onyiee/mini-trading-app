# 01: Walking skeleton

**What to build:** A person can start the whole app with one command and see one **Stock**'s name, fetched from the API, on a web page. This is the foundation every other ticket builds on: the monorepo (web, API, shared contract), working test runners at both seams, browser tooling, and the first recorded decision.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] One command starts both the web app and the API; the page shows a stock name that came from the API through the shared, validated contract
- [ ] Tests run with one command at both seams: an API-boundary integration test (real server, real HTTP) and a UI route-level integration test against that server
- [ ] A browser smoke journey runs under Playwright (Chromium installed for it), and Chrome DevTools MCP and Reticle are configured in a committed project file with pinned versions, DevTools usage statistics off, and Reticle's SDK absent from production builds
- [ ] The design tokens from the design system are available to the web app on a dark theme
- [ ] An ADR records "tracking only, no trading"
- [ ] Lint and type-check pass across all workspaces
