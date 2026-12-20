import express from "express";
import {
  HistorySchema,
  PeriodSchema,
  StockDetailSchema,
  StocksResponseSchema,
  SymbolSchema,
} from "@sarwa/shared";
import { buildHistory, generateSeries } from "./history";
import type { Market } from "./market";

const TREND_POINTS = 24;

export function createApp(market: Market) {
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

  return app;
}
