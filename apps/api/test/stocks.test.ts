import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { StocksResponseSchema } from "@sarwa/shared";
import { startServer } from "../src/server";

let server: Awaited<ReturnType<typeof startServer>>;
beforeAll(async () => {
  server = await startServer({ tickMs: 0, seed: 1 });
});
afterAll(() => server.close());

describe("GET /api/stocks", () => {
  it("returns about twenty stocks in the shared contract", async () => {
    const res = await fetch(`${server.url}/api/stocks`);

    expect(res.status).toBe(200);
    const { stocks } = StocksResponseSchema.parse(await res.json());
    expect(stocks.length).toBeGreaterThanOrEqual(20);
    expect(new Set(stocks.map((s) => s.symbol)).size).toBe(stocks.length);
  });

  it("ends each trend at the current price", async () => {
    const { stocks } = StocksResponseSchema.parse(await (await fetch(`${server.url}/api/stocks`)).json());

    for (const s of stocks) {
      expect(s.trend.at(-1)).toBe(s.price);
      expect(s.trend[0]).toBe(s.previousClose);
    }
  });

  it("reflects the market after it ticks", async () => {
    const before = StocksResponseSchema.parse(await (await fetch(`${server.url}/api/stocks`)).json()).stocks;
    for (let i = 0; i < 20; i++) server.tick();
    const after = StocksResponseSchema.parse(await (await fetch(`${server.url}/api/stocks`)).json()).stocks;

    expect(after.map((s) => s.price)).not.toEqual(before.map((s) => s.price));
  });

  it("does not advertise the framework", async () => {
    const res = await fetch(`${server.url}/api/stocks`);

    expect(res.headers.get("x-powered-by")).toBeNull();
  });
});
