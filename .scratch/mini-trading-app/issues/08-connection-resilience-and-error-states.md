# 08: Connection resilience and error states

**What to build:** When live prices stop arriving, the person is told and the numbers are visibly paused; when the connection returns, prices resume on their own. Failed requests show recoverable states rather than blank screens.

**Blocked by:** 06

**Status:** ready-for-agent

- [ ] A lost connection shows a clear "paused" state and dims prices; it announces itself to assistive technology
- [ ] The connection reconnects automatically, resubscribes to what the screen needs, and resumes updates with no reload
- [ ] A failed data request on any screen shows a message and a way to retry
- [ ] A **Watchlist** change that fails to save is rolled back and explained
- [ ] If the lazy-loaded chart fails to load (for example offline), the page shows a recoverable message instead of going blank
- [ ] An ADR records the reconnect and staleness behaviour if it involves a non-obvious trade-off
- [ ] Integration tests cover disconnect, reconnect and resubscription, and a failing request with retry
