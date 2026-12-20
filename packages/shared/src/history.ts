import { z } from "zod";
import { SymbolSchema } from "./stock";

export const PERIODS = ["1D", "1W", "1M", "3M", "1Y", "5Y"] as const;
export const PeriodSchema = z.enum(PERIODS);
export type Period = z.infer<typeof PeriodSchema>;

export const PointSchema = z.object({ t: z.number().int().nonnegative(), price: z.number().positive() });
export type Point = z.infer<typeof PointSchema>;

export const HistorySchema = z.object({
  symbol: SymbolSchema,
  period: PeriodSchema,
  /** Oldest first; the last point is the stock's current price. */
  points: z.array(PointSchema).min(2),
});
export type History = z.infer<typeof HistorySchema>;
