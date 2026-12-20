# 09: Security hardening

**What to build:** The API refuses bad, oversized, abusive or cross-origin input and leaks nothing it should not, and this is proven by tests that attack it.

**Blocked by:** 06

**Status:** ready-for-agent

- [ ] Every request and every inbound live event is validated against a strict schema; identifiers are format- and length-checked; unknown fields are rejected
- [ ] Request bodies and event payloads have size limits
- [ ] Requests and live events are rate-limited per **Client**, with a clear response when exceeded
- [ ] The number of stored watchlists is capped, so minting endless client ids cannot exhaust server memory
- [ ] Cross-origin access is allowed only from the web app's origin; standard security headers are set
- [ ] Responses never echo raw input or expose internals in errors
- [ ] A **Client** cannot read or change another **Client**'s **Watchlist**, including by guessing or malformed identifiers
- [ ] Tests probe malformed, oversized, repeated and cross-**Client** requests at the API boundary
