import { describe, expect, it } from "vitest";
import { StockSchema } from "./stock";

describe("StockSchema", () => {
  it("accepts a well-formed stock", () => {
    expect(StockSchema.safeParse({ symbol: "AAPL", name: "Apple", price: 190.5 }).success).toBe(true);
  });

  it.each([
    ["lowercase symbol", { symbol: "aapl", name: "Apple", price: 1 }],
    ["overlong symbol", { symbol: "ABCDEF", name: "X", price: 1 }],
    ["non-positive price", { symbol: "AAPL", name: "Apple", price: 0 }],
    ["empty name", { symbol: "AAPL", name: "", price: 1 }],
  ])("rejects %s", (_label, input) => {
    expect(StockSchema.safeParse(input).success).toBe(false);
  });
});
