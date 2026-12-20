# 06: Star and the Watchlist screen

**What to build:** A person can **Star** a **Stock** from the Markets list and see it on a **Watchlist** screen with live prices. The **Watchlist** belongs to an anonymous **Client**, lives on the server, survives page reloads, and updates instantly on screen.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Starring and un-starring from the list takes effect immediately on screen and is confirmed by the server; a failed request rolls the screen back
- [ ] The Watchlist screen shows only starred stocks, with live prices, and a helpful empty state with a way back to the markets
- [ ] The navigation shows how many stocks are on the **Watchlist**
- [ ] A **Client** is created automatically as an anonymous identifier kept in the browser; the **Watchlist** is still there after a reload
- [ ] Two **Clients** never see each other's **Watchlist**
- [ ] An ADR records the single, anonymous-**Client** **Watchlist** and its trade-offs
- [ ] Integration tests cover read, add, remove, isolation between **Clients**, persistence across reload, and the empty state
