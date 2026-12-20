import { describe, expect, it } from "vitest";
import { createMarket } from "../src/market";
import { generateSeries } from "../src/history";

const run = (seed: number, ticks: number) => {
  const market = createMarket({ seed, now: () => 0 });
  for (let i = 0; i < ticks; i++) market.tick();
  return market.quotes().map((q) => q.price);
};

describe("market", () => {
  it("is deterministic for a given seed", () => {
    expect(run(42, 50)).toEqual(run(42, 50));
  });

  it("differs between seeds", () => {
    expect(run(1, 50)).not.toEqual(run(2, 50));
  });

  it("keeps every price positive and near the previous close", () => {
    const market = createMarket({ seed: 3, now: () => 0 });
    for (let i = 0; i < 5000; i++) market.tick();
    for (const q of market.quotes()) {
      expect(q.price).toBeGreaterThan(0);
      expect(Math.abs(q.price / q.previousClose - 1)).toBeLessThan(0.25);
    }
  });

  it("emits one tick per stock stamped with the injected clock", () => {
    const market = createMarket({ seed: 1, now: () => 1234 });
    const ticks = market.tick();
    expect(ticks).toHaveLength(market.quotes().length);
    expect(ticks.every((t) => t.at === 1234)).toBe(true);
  });
});

describe("generateSeries", () => {
  it("starts and ends exactly where asked", () => {
    const s = generateSeries({ key: "AAPL:1D", start: 100, end: 104.5, points: 24 });
    expect(s).toHaveLength(24);
    expect(s[0]).toBe(100);
    expect(s.at(-1)).toBe(104.5);
  });

  it("is deterministic and always positive", () => {
    const a = generateSeries({ key: "X", start: 10, end: 9, points: 40 });
    expect(a).toEqual(generateSeries({ key: "X", start: 10, end: 9, points: 40 }));
    expect(a.every((p) => p > 0)).toBe(true);
  });
});
