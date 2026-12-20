# 03: Day change, trend line, search and filters

**What to build:** Each row shows how the **Stock** is doing today and lets the person narrow the list: **Day change** with an arrow and text, a small trend line, search by name or symbol, a gainers/losers filter, and a clear empty state.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] **Day change** is shown as an amount and percentage against the previous close, with an arrow and accessible text as well as colour
- [ ] Each row has a trend line consistent with the day's direction
- [ ] Searching by name or symbol narrows the list; filtering to gainers or losers does too, and both update as live prices cross zero without rows jumping unexpectedly mid-read
- [ ] A search with no matches shows a clear message
- [ ] Integration tests cover search, each filter, and the empty state
