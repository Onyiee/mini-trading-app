import { z } from "zod";

export const SymbolSchema = z.string().regex(/^[A-Z]{1,5}$/);

export const StockSchema = z.object({
  symbol: SymbolSchema,
  name: z.string().min(1).max(80),
  price: z.number().positive(),
  previousClose: z.number().positive(),
  /** Today's price path, oldest first; the last point is the current price. */
  trend: z.array(z.number().positive()).min(2).max(60),
});
export type Stock = z.infer<typeof StockSchema>;

export const StocksResponseSchema = z.object({ stocks: z.array(StockSchema) });
export type StocksResponse = z.infer<typeof StocksResponseSchema>;

export function dayChange(price: number, previousClose: number) {
  const amount = price - previousClose;
  return { amount, percent: (amount / previousClose) * 100 };
}

export const StockDetailSchema = StockSchema.omit({ trend: true }).extend({
  sector: z.string(),
  /** USD billions. */
  marketCap: z.number().positive(),
  pe: z.number().positive(),
  /** Average daily volume, millions of shares. */
  volume: z.number().positive(),
  description: z.string(),
  dayLow: z.number().positive(),
  dayHigh: z.number().positive(),
});
export type StockDetail = z.infer<typeof StockDetailSchema>;
