import { z } from "zod";
import { SymbolSchema } from "./stock";
import type { Watchlist } from "./watchlist";

export const TickSchema = z.object({
  symbol: SymbolSchema,
  price: z.number().positive(),
  at: z.number().int().nonnegative(),
});
export type Tick = z.infer<typeof TickSchema>;

export const SubscribeSchema = z.strictObject({ symbols: z.array(SymbolSchema).min(1).max(50) });
export type SubscribeInput = z.infer<typeof SubscribeSchema>;

export type SubscribeAck =
  | { ok: true; quotes: Tick[]; rejected: string[] }
  | { ok: false; error: string };

export interface ServerToClientEvents {
  tick: (tick: Tick) => void;
  /** Sent to every connection of a client whenever its watchlist changes. */
  "watchlist:changed": (watchlist: Watchlist) => void;
}

export interface ClientToServerEvents {
  subscribe: (input: SubscribeInput, ack: (res: SubscribeAck) => void) => void;
  unsubscribe: (input: SubscribeInput) => void;
}
