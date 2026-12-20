# 06: Star and the Watchlist screen

**What to build:** A person can **Star** a **Stock** from the Markets list and see it on a **Watchlist** screen with live prices. The **Watchlist** belongs to an anonymous **Client**, lives on the server, survives page reloads, and updates instantly on screen.

**Blocked by:** 02

**Status:** done

- [x] Starring and un-starring from the list takes effect immediately on screen and is confirmed by the server; a failed request rolls the screen back
- [x] The Watchlist screen shows only starred stocks, with live prices, and a helpful empty state with a way back to the markets
- [x] The navigation shows how many stocks are on the **Watchlist**
- [x] A **Client** is created automatically as an anonymous identifier kept in the browser; the **Watchlist** is still there after a reload
- [x] Two **Clients** never see each other's **Watchlist**
- [x] An ADR records the single, anonymous-**Client** **Watchlist** and its trade-offs
- [x] Integration tests cover read, add, remove, isolation between **Clients**, persistence across reload, and the empty state
