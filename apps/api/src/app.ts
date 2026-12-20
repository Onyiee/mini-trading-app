import express from "express";
import { StocksResponseSchema } from "@sarwa/shared";
import { generateSeries } from "./history";
import type { Market } from "./market";

const TREND_POINTS = 24;

export function createApp(market: Market) {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/stocks", (_req, res) => {
    const stocks = market.quotes().map((q) => ({
      symbol: q.symbol,
      name: q.name,
      price: q.price,
      previousClose: q.previousClose,
      trend: generateSeries({ key: `${q.symbol}:1D`, start: q.previousClose, end: q.price, points: TREND_POINTS, volatility: 0.0022 }),
    }));
    res.json(StocksResponseSchema.parse({ stocks }));
  });

  return app;
}
