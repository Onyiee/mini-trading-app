import type { z } from "zod";
import {
  CLIENT_ID_HEADER,
  HistorySchema,
  StockDetailSchema,
  StocksResponseSchema,
  WatchlistSchema,
  type History,
  type Period,
  type Stock,
  type StockDetail,
  type Watchlist,
} from "@sarwa/shared";

export class NotFoundError extends Error {}

export function createApi(baseUrl: string, clientId: string) {
  async function request<S extends z.ZodType>(path: string, schema: S, method = "GET"): Promise<z.infer<S>> {
    const res = await fetch(`${baseUrl}${path}`, { method, headers: { [CLIENT_ID_HEADER]: clientId } });
    if (res.status === 404) throw new NotFoundError("Not found");
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return schema.parse(await res.json());
  }
  const symbolPath = (symbol: string) => `/watchlist/${encodeURIComponent(symbol)}`;

  return {
    stocks: async (): Promise<Stock[]> => (await request("/stocks", StocksResponseSchema)).stocks,
    stock: (symbol: string): Promise<StockDetail> => request(`/stocks/${encodeURIComponent(symbol)}`, StockDetailSchema),
    history: (symbol: string, period: Period): Promise<History> =>
      request(`/stocks/${encodeURIComponent(symbol)}/history?period=${period}`, HistorySchema),
    watchlist: (): Promise<Watchlist> => request("/watchlist", WatchlistSchema),
    addToWatchlist: (symbol: string): Promise<Watchlist> => request(symbolPath(symbol), WatchlistSchema, "PUT"),
    removeFromWatchlist: (symbol: string): Promise<Watchlist> => request(symbolPath(symbol), WatchlistSchema, "DELETE"),
  };
}
export type Api = ReturnType<typeof createApi>;
