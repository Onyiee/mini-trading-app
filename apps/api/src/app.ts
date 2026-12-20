import express from "express";
import { StocksResponseSchema } from "@sarwa/shared";
import { catalogue } from "./catalogue";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/stocks", (_req, res) => {
    res.json(StocksResponseSchema.parse({ stocks: catalogue }));
  });

  return app;
}
