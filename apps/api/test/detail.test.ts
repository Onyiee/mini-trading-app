import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { HistorySchema, PERIODS, StockDetailSchema } from "@sarwa/shared";
import { startServer } from "../src/server";

let server: Awaited<ReturnType<typeof startServer>>;
beforeAll(async () => {
  server = await startServer({ tickMs: 0, seed: 11, now: () => 1_700_000_000_000 });
});
afterAll(() => server.close());

const get = (path: string) => fetch(`${server.url}${path}`);

describe("GET /api/stocks/:symbol", () => {
  it("returns the profile and a day range that matches the 1D chart", async () => {
    for (let i = 0; i < 30; i++) server.tick();

    const res = await get("/api/stocks/AAPL");

    expect(res.status).toBe(200);
    const stock = StockDetailSchema.parse(await res.json());
    const day = HistorySchema.parse(await (await get("/api/stocks/AAPL/history?period=1D")).json()).points.map((p) => p.price);
    expect(stock.name).toBe("Apple Inc.");
    expect(stock.dayLow).toBe(Math.min(...day));
    expect(stock.dayHigh).toBe(Math.max(...day));
    expect(stock.dayLow).toBeLessThanOrEqual(stock.price);
    expect(stock.dayHigh).toBeGreaterThanOrEqual(stock.price);
  });

  it.each(["ZZZZ", "aapl", "AAPL1", "%3Cscript%3E"])("answers 404 for %s without echoing it", async (symbol) => {
    const res = await get(`/api/stocks/${symbol}`);

    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain(decodeURIComponent(symbol));
  });
});

describe("GET /api/stocks/:symbol/history", () => {
  it.each(PERIODS)("returns an ascending %s series that ends at the current price", async (period) => {
    const res = await get(`/api/stocks/MSFT/history?period=${period}`);

    expect(res.status).toBe(200);
    const history = HistorySchema.parse(await res.json());
    const times = history.points.map((p) => p.t);
    expect(history).toMatchObject({ symbol: "MSFT", period });
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(history.points.at(-1)).toEqual({ t: 1_700_000_000_000, price: server.market.quote("MSFT")!.price });
  });

  it("starts the 1D series at the previous close so it agrees with the day change", async () => {
    const history = HistorySchema.parse(await (await get("/api/stocks/MSFT/history?period=1D")).json());

    expect(history.points[0]!.price).toBe(server.market.quote("MSFT")!.previousClose);
  });

  it("covers a longer span for a longer period", async () => {
    const span = async (period: string) => {
      const { points } = HistorySchema.parse(await (await get(`/api/stocks/MSFT/history?period=${period}`)).json());
      return points.at(-1)!.t - points[0]!.t;
    };

    expect(await span("1W")).toBeGreaterThan(await span("1D"));
    expect(await span("5Y")).toBeGreaterThan(await span("1Y"));
  });

  it("follows the live price", async () => {
    server.tick();

    const { points } = HistorySchema.parse(await (await get("/api/stocks/AAPL/history?period=1W")).json());

    expect(points.at(-1)!.price).toBe(server.market.quote("AAPL")!.price);
  });

  it("is repeatable for an unchanged market", async () => {
    const read = async () => (await get("/api/stocks/TSLA/history?period=3M")).json();

    expect(await read()).toEqual(await read());
  });

  it.each(["", "?period=2D", "?period=1d", "?period=1D&period=1W", "?period[]=1D"])("answers 400 for a bad period %s", async (query) => {
    const res = await get(`/api/stocks/AAPL/history${query}`);

    expect(res.status).toBe(400);
  });

  it("answers 404 for an unknown symbol", async () => {
    expect((await get("/api/stocks/ZZZZ/history?period=1D")).status).toBe(404);
  });
});
