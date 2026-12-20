import express from "express";
import { z } from "zod";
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
import { createLimiter, type RateLimits } from "./limiter";
import type { Market } from "./market";
import type { Watchlists } from "./watchlists";

const TREND_POINTS = 24;
/** No request needs a body, so anything beyond a token one is refused. */
const MAX_BODY_BYTES = 1024;
const HistoryQuery = z.strictObject({ period: PeriodSchema });

interface Deps {
  market: Market;
  watchlists: Watchlists;
  /** Called after a client's watchlist changes, so its other tabs can update. */
  notify: (clientId: string, watchlist: Watchlist) => void;
  /** The only origins whose pages may call this API from a browser. */
  webOrigins: string[];
  limits: RateLimits;
}

export function createApp({ market, watchlists, notify, webOrigins, limits }: Deps) {
  const app = express();
  app.disable("x-powered-by");
  const tooMany = (res: express.Response, retryAfter: number) =>
    void res.set("Retry-After", String(retryAfter)).status(429).json({ error: "Too many requests" });

  app.use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      // This API only serves JSON, so nothing it sends should ever load or run anything.
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    });
    next();
  });

  app.use((req, res, next) => {
    const origin = req.get("Origin");
    if (origin && webOrigins.includes(origin)) {
      res.set({ "Access-Control-Allow-Origin": origin, Vary: "Origin" });
      if (req.method === "OPTIONS") {
        res.set({
          "Access-Control-Allow-Methods": "GET, PUT, DELETE",
          "Access-Control-Allow-Headers": CLIENT_ID_HEADER,
          "Access-Control-Max-Age": "600",
        });
        return void res.sendStatus(204);
      }
    }
    next();
  });

  app.use((req, res, next) =>
    Number(req.get("Content-Length") ?? 0) > MAX_BODY_BYTES ? void res.status(413).json({ error: "Request too large" }) : next(),
  );

  const perAddress = createLimiter(limits.http);
  app.use("/api", (req, res, next) => {
    const retryAfter = perAddress(req.ip ?? "unknown");
    return retryAfter ? tooMany(res, retryAfter) : next();
  });

  const noQuery: express.RequestHandler = (req, res, next) =>
    Object.keys(req.query).length ? void res.status(400).json({ error: "Bad request" }) : next();

  const findStock = (param: string) => {
    const symbol = SymbolSchema.safeParse(param);
    return symbol.success ? market.quote(symbol.data) : undefined;
  };

  app.get("/api/stocks", noQuery, (_req, res) => {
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

  app.get("/api/stocks/:symbol", noQuery, (req, res) => {
    const quote = findStock(req.params.symbol as string);
    if (!quote) return void res.status(404).json({ error: "Stock not found" });
    // The day range comes from the same 1D series the chart draws, so the two always agree.
    const day = buildHistory({ ...quote, period: "1D", now: market.now() }).points.map((p) => p.price);
    res.json(StockDetailSchema.parse({ ...quote, dayLow: Math.min(...day), dayHigh: Math.max(...day) }));
  });

  app.get("/api/stocks/:symbol/history", (req, res) => {
    const quote = findStock(req.params.symbol as string);
    if (!quote) return void res.status(404).json({ error: "Stock not found" });

    const query = HistoryQuery.safeParse(req.query);
    if (!query.success) return void res.status(400).json({ error: "Bad request" });

    const { symbol, previousClose, price } = quote;
    res.json(HistorySchema.parse(buildHistory({ symbol, period: query.data.period, previousClose, price, now: market.now() })));
  });

  // The client id is the only credential, so it is checked before anything else and never echoed back.
  app.use("/api/watchlist", (req, res, next) => {
    const clientId = ClientIdSchema.safeParse(req.get(CLIENT_ID_HEADER));
    if (!clientId.success) return void res.status(401).json({ error: "Unauthorized" });
    res.locals.clientId = clientId.data;
    res.set("Cache-Control", "no-store");
    next();
  });

  const perClient = createLimiter(limits.writes);
  app.use("/api/watchlist", (req, res, next) => {
    if (req.method === "GET") return next();
    const retryAfter = perClient(res.locals.clientId);
    return retryAfter ? tooMany(res, retryAfter) : next();
  });

  app.get("/api/watchlist", noQuery, (_req, res) => {
    res.json({ symbols: watchlists.get(res.locals.clientId) });
  });

  const changeWatchlist = (change: Watchlists["add"] | Watchlists["remove"]): express.RequestHandler => (req, res) => {
    const quote = findStock(req.params.symbol as string);
    if (!quote) return void res.status(404).json({ error: "Stock not found" });

    const symbols = change(res.locals.clientId, quote.symbol);
    if (!symbols) return void res.status(503).json({ error: "Service unavailable" });

    const watchlist = { symbols };
    notify(res.locals.clientId, watchlist);
    res.json(watchlist);
  };
  app.put("/api/watchlist/:symbol", noQuery, changeWatchlist(watchlists.add));
  app.delete("/api/watchlist/:symbol", noQuery, changeWatchlist(watchlists.remove));

  // Errors are answered generically: no input is echoed and no internals leak.
  app.use((_req, res) => void res.status(404).json({ error: "Not found" }));
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express only treats four-argument handlers as error handlers
  app.use((err: { status?: number }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? "Internal error" : "Bad request" });
  });

  return app;
}
