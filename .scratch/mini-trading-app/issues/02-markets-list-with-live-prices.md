# 02: Markets list with live prices

**What to build:** The Markets screen lists about twenty **Stocks** by name and symbol with their **Price**, and every **Price** updates live. The mock market is seeded and deterministic under test, and clients receive **Ticks** only for the **Stocks** they subscribe to.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The list shows each stock's name, symbol and price on first load
- [ ] Prices change on screen without any user action, driven by **Ticks** over the live connection
- [ ] A client receives **Ticks** only for stocks it subscribed to; an unknown symbol is rejected without affecting valid subscriptions
- [ ] With the random source and clock injected, a test can predict the exact sequence of prices
- [ ] Integration tests cover the catalogue, subscription and **Ticks** at the API boundary, and the live list at the UI route level
