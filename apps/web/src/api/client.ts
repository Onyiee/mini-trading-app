import type { z } from "zod";
import {
  HistorySchema,
  StockDetailSchema,
  StocksResponseSchema,
  type History,
  type Period,
  type Stock,
  type StockDetail,
} from "@sarwa/shared";

export class NotFoundError extends Error {}

export function createApi(baseUrl: string) {
  async function get<S extends z.ZodType>(path: string, schema: S): Promise<z.infer<S>> {
    const res = await fetch(`${baseUrl}${path}`);
    if (res.status === 404) throw new NotFoundError("Not found");
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return schema.parse(await res.json());
  }

  return {
    stocks: async (): Promise<Stock[]> => (await get("/stocks", StocksResponseSchema)).stocks,
    stock: (symbol: string): Promise<StockDetail> => get(`/stocks/${encodeURIComponent(symbol)}`, StockDetailSchema),
    history: (symbol: string, period: Period): Promise<History> =>
      get(`/stocks/${encodeURIComponent(symbol)}/history?period=${period}`, HistorySchema),
  };
}
export type Api = ReturnType<typeof createApi>;
