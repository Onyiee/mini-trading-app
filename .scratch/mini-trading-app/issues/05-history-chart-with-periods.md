# 05: History chart with periods

**What to build:** The detail page shows a chart of the **Stock**'s **History** over a selectable **Period** (1D, 1W, 1M, 3M, 1Y, 5Y). The headline change matches the selected **Period**, the chart always ends at the live **Price**, and the 1D chart keeps extending as **Ticks** arrive.

**Blocked by:** 04

**Status:** done

- [x] The history for each **Period** is generated deterministically, ends at the stock's current **Price**, and for 1D starts at the previous close
- [x] Switching **Period** updates the chart and the change figure together; the line is coloured by whether the **Period** was up or down
- [x] Hovering or touching the chart reads the price and time at that point
- [x] On 1D, new **Ticks** extend the chart live
- [x] The chart has a text alternative summarising start, end and direction
- [x] An ADR records the seeded mock market and how history is derived from it
- [x] Unit tests cover the history generator's invariants; integration tests cover each **Period** at the API boundary and switching **Periods** in the UI
