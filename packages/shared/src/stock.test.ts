import { describe, expect, it } from "vitest";
import { dayChange, StockSchema } from "./stock";

const valid = { symbol: "AAPL", name: "Apple", price: 190.5, previousClose: 188, trend: [188, 190.5] };

describe("StockSchema", () => {
  it("accepts a well-formed stock", () => {
    expect(StockSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ["lowercase symbol", { symbol: "aapl" }],
    ["overlong symbol", { symbol: "ABCDEF" }],
    ["non-positive price", { price: 0 }],
    ["empty name", { name: "" }],
    ["single-point trend", { trend: [188] }],
  ])("rejects %s", (_label, override) => {
    expect(StockSchema.safeParse({ ...valid, ...override }).success).toBe(false);
  });
});

describe("dayChange", () => {
  it("measures the move against the previous close", () => {
    const { amount, percent } = dayChange(110, 100);
    expect(amount).toBeCloseTo(10);
    expect(percent).toBeCloseTo(10);
  });

  it("is negative when the price fell", () => {
    expect(dayChange(95, 100).percent).toBeCloseTo(-5);
  });
});
