import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { StocksResponseSchema } from "@sarwa/shared";
import { startServer } from "../src/server";

let server: Awaited<ReturnType<typeof startServer>>;
beforeAll(async () => {
  server = await startServer();
});
afterAll(() => server.close());

describe("GET /api/stocks", () => {
  it("returns the catalogue in the shared contract", async () => {
    const res = await fetch(`${server.url}/api/stocks`);

    expect(res.status).toBe(200);
    const body = StocksResponseSchema.parse(await res.json());
    expect(body.stocks.length).toBeGreaterThan(0);
  });

  it("does not advertise the framework", async () => {
    const res = await fetch(`${server.url}/api/stocks`);

    expect(res.headers.get("x-powered-by")).toBeNull();
  });
});
