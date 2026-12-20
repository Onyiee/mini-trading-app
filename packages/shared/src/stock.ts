import { z } from "zod";

export const SymbolSchema = z.string().regex(/^[A-Z]{1,5}$/);

export const StockSchema = z.object({
  symbol: SymbolSchema,
  name: z.string().min(1).max(80),
  price: z.number().positive(),
});
export type Stock = z.infer<typeof StockSchema>;

export const StocksResponseSchema = z.object({ stocks: z.array(StockSchema) });
export type StocksResponse = z.infer<typeof StocksResponseSchema>;
