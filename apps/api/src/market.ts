import type { Tick } from "@sarwa/shared";
import { catalogue, type StockProfile } from "./catalogue";
import { gaussian, mulberry32, round2 } from "./rng";

const VOLATILITY = 0.0012; // per-tick standard deviation
const PULL = 0.0015; // per-tick reversion towards the previous close

export interface Quote extends StockProfile {
  price: number;
}

export interface MarketOptions {
  seed?: number;
  now?: () => number;
  profiles?: StockProfile[];
}

/** The simulated, always-open market. Random source and clock are injectable for deterministic tests. */
export function createMarket({ seed = 1, now = Date.now, profiles = catalogue }: MarketOptions = {}) {
  const rand = mulberry32(seed);
  const quotes = new Map<string, Quote>(
    profiles.map((p) => [p.symbol, { ...p, price: round2(p.previousClose * (1 + (rand() - 0.5) * 0.02)) }]),
  );

  return {
    now,
    quote: (symbol: string) => quotes.get(symbol),
    quotes: () => [...quotes.values()],
    /** Moves every stock one step and returns the new prices. */
    tick(): Tick[] {
      const at = now();
      return [...quotes.values()].map((q) => {
        const pull = ((q.previousClose - q.price) / q.previousClose) * PULL;
        q.price = Math.max(0.01, round2(q.price * (1 + pull + gaussian(rand) * VOLATILITY)));
        return { symbol: q.symbol, price: q.price, at };
      });
    },
  };
}
export type Market = ReturnType<typeof createMarket>;
