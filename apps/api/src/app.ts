import express from "express";
import {
  CLIENT_ID_HEADER,
  ClientIdSchema,
  HistorySchema,
  PeriodSchema,
  StockDetailSchema,
  StocksResponseSchema,
  SymbolSchema,
  type Watchlist,
} from "@sarwa/shared";
import { buildHistory, generateSeries } from "./history";
import type { Market } from "./market";
import type { Watchlists } from "./watchlists";

const TREND_POINTS = 24;

interface Deps {
  market: Market;
  watchlists: Watchlists;
  /** Called after a client's watchlist changes, so its other tabs can update. */
  notify: (clientId: string, watchlist: Watchlist) => void;
}

export function createApp({ market, watchlists, notify }: Deps) {
  const app = express();
  app.disable("x-powered-by");

  const findStock = (param: string) => {
    const symbol = SymbolSchema.safeParse(param);
    return symbol.success ? market.quote(symbol.data) : undefined;
  };

  app.get("/api/stocks", (_req, res) => {
    const stocks = market.quotes().map((q) => ({
      symbol: q.symbol,
      name: q.name,
      price: q.price,
      previousClose: q.previousClose,
      trend: generateSeries({
        key: `${q.symbol}:1D`,
        start: q.previousClose,
        end: q.price,
        points: TREND_POINTS,
        volatility: 0.0022,
      }),
    }));
    res.json(StocksResponseSchema.parse({ stocks }));
  });

  app.get("/api/stocks/:symbol", (req, res) => {
    const quote = findStock(req.params.symbol);
    if (!quote) return void res.status(404).json({ error: "Stock not found" });
    // The day range comes from the same 1D series the chart draws, so the two always agree.
    const day = buildHistory({ ...quote, period: "1D", now: market.now() }).points.map((p) => p.price);
    res.json(StockDetailSchema.parse({ ...quote, dayLow: Math.min(...day), dayHigh: Math.max(...day) }));
  });

  app.get("/api/stocks/:symbol/history", (req, res) => {
    const quote = findStock(req.params.symbol);
    if (!quote) return void res.status(404).json({ error: "Stock not found" });

    const period = PeriodSchema.safeParse(req.query.period);
    if (!period.success) return void res.status(400).json({ error: "Invalid period" });

    const { symbol, previousClose, price } = quote;
    res.json(HistorySchema.parse(buildHistory({ symbol, period: period.data, previousClose, price, now: market.now() })));
  });

  // The client id is the only credential, so it is checked before anything else and never echoed back.
  app.use("/api/watchlist", (req, res, next) => {
    const clientId = ClientIdSchema.safeParse(req.get(CLIENT_ID_HEADER));
    if (!clientId.success) return void res.status(401).json({ error: "Unauthorized" });
    res.locals.clientId = clientId.data;
    next();
  });

  app.get("/api/watchlist", (_req, res) => {
    res.json({ symbols: watchlists.get(res.locals.clientId) });
  });

  const changeWatchlist = (change: Watchlists["add"]): express.RequestHandler => (req, res) => {
    const quote = findStock(req.params.symbol as string);
    if (!quote) return void res.status(404).json({ error: "Stock not found" });

    const watchlist = { symbols: change(res.locals.clientId, quote.symbol) };
    notify(res.locals.clientId, watchlist);
    res.json(watchlist);
  };
  app.put("/api/watchlist/:symbol", changeWatchlist(watchlists.add));
  app.delete("/api/watchlist/:symbol", changeWatchlist(watchlists.remove));

  return app;
}
