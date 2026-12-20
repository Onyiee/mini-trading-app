# Sarwa

A stock-tracking app for retail investors: browse stocks, watch their prices move live, review how they performed over time, and keep the ones they care about. It does not trade.

## Language

**Stock**:
A company's shares that Sarwa lists, identified by its symbol and shown by its name.
_Avoid_: Asset, security, instrument, ticker (as a noun for the stock itself)

**Price**:
The most recent price at which a **Stock** is quoted, in US dollars.
_Avoid_: Quote, last price, value

**Tick**:
One live change to a **Stock**'s **Price**, pushed to every client watching that **Stock**.
_Avoid_: Update, event, price change

**Day change**:
How far a **Stock**'s **Price** has moved since the previous close, as an amount and a percentage.
_Avoid_: 24h change, delta

**Period**:
A span of time (1D, 1W, 1M, 3M, 1Y, 5Y) that a **Stock**'s price history is charted over.
_Avoid_: Range, timeframe, interval

**History**:
The **Price** of a **Stock** sampled across a **Period**, ending at its current **Price**.
_Avoid_: Chart data, candles

**Watchlist**:
The single set of **Stocks** a person has starred. There is exactly one per person, and starring a **Stock** is how it joins.
_Avoid_: Favourites, watchlists (plural), portfolio

**Star**:
The act of adding a **Stock** to the **Watchlist**, and its toggle on screen. Un-starring removes it.
_Avoid_: Favourite, follow, bookmark

**Client**:
An anonymous browser identity that owns one **Watchlist**, with no sign-in.
_Avoid_: User, account
