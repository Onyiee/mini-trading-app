import { describe, expect, it } from "vitest";
import { StockSchema, StockDetailSchema } from "@sarwa/shared";
import { createMarket } from "../src/market";
import { breakProfiles, type BreakMode } from "../src/dev/breakUi";

describe("break-ui fixtures", () => {
  it.each(["worst", "one", "many"] as BreakMode[])("%s stays inside the shared contract, so only the UI can break", (mode) => {
    const profiles = breakProfiles(mode);
    const market = createMarket({ profiles });

    expect(new Set(profiles.map((p) => p.symbol)).size).toBe(profiles.length);
    for (const q of market.quotes()) {
      expect(StockSchema.safeParse({ ...q, trend: [q.price, q.price] }).success, q.symbol).toBe(true);
      expect(StockDetailSchema.safeParse({ ...q, dayLow: q.price, dayHigh: q.price }).success, q.symbol).toBe(true);
    }
  });

  it("empty works as a market", () => {
    expect(createMarket({ profiles: breakProfiles("empty") }).quotes()).toEqual([]);
  });
});
