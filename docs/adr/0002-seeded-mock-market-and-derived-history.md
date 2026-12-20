# A seeded mock market, with history derived from it on demand

There is no market-data provider, so the API simulates one: each stock's price follows a seeded random walk that is pulled back toward its previous close, ticking once a second, and every client sees the same market. Price history is not stored. It is generated per request as a deterministic noisy path (a Brownian bridge) from the period's start to the live price, so every chart ends exactly at the current price and the 1D chart starts at the previous close, which keeps it consistent with the day change. The day range comes from that same 1D path.

The trade-off is that history is not real or persistent: a longer period's shape shifts slightly as the live price moves, and the market resets when the server restarts. We accepted that because it keeps the headline price, day change, day range and chart in agreement, and the random source and clock are injectable, so tests reproduce exact prices.

## Considered Options

- **Store the ticks and chart those:** real, but it needs a store, and a fresh server would have no 1W or 1Y history to show.
- **Pre-generate fixed history files:** simple, but the final point would not match the live price.
