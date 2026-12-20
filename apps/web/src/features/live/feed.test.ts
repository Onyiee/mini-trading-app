import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startServer } from "@sarwa/api";
import { createFeed } from "./feed";

const symbols = Array.from({ length: 120 }, (_, i) => `Q${String.fromCharCode(65 + Math.floor(i / 26))}${String.fromCharCode(65 + (i % 26))}`);
const profile = (symbol: string) => ({
  symbol,
  name: `Quarry ${symbol}`,
  previousClose: 50,
  sector: "Industrials",
  marketCap: 10,
  pe: 12,
  volume: 3,
  description: "Test stock.",
});

let server: Awaited<ReturnType<typeof startServer>>;
beforeAll(async () => {
  server = await startServer({ tickMs: 0, seed: 1, profiles: symbols.map(profile), webOrigins: [location.origin] });
});
afterAll(() => server.close());

describe("live feed", () => {
  it("subscribes to a long list in batches the server accepts, and still listens to every symbol", async () => {
    const feed = createFeed(server.url);
    feed.connect();
    const release = feed.watch(symbols);

    await expect.poll(() => server.subscriberCount(symbols[0]!)).toBe(1);
    await expect.poll(() => server.subscriberCount(symbols.at(-1)!)).toBe(1);

    release();
    await expect.poll(() => server.subscriberCount(symbols.at(-1)!)).toBe(0);
    feed.disconnect();
  });
});
