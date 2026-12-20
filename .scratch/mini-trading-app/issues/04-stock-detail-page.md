# 04: Stock detail page

**What to build:** Opening a **Stock** from the list shows its live **Price**, **Day change**, key figures (previous close, day range, market cap, volume, P/E, sector) and a short description, with a way back to the list. An unknown symbol shows a friendly page.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Selecting a stock opens its page at a stable address that can be reloaded or shared
- [ ] The page shows the live price (updating), day change, key figures and description
- [ ] Only this stock's **Ticks** are subscribed to while the page is open
- [ ] A way back to the list is always visible
- [ ] An unknown symbol shows a recoverable not-found page, not a blank screen or an error
- [ ] Integration tests cover opening a stock, live updates on the page, and the not-found case
