import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents, SubscribeAck, Tick } from "@sarwa/shared";
import { createMarket } from "../src/market";
import { startServer } from "../src/server";

type Client = Socket<ServerToClientEvents, ClientToServerEvents>;

let server: Awaited<ReturnType<typeof startServer>>;
const clients: Client[] = [];

beforeAll(async () => {
  server = await startServer({ tickMs: 0, seed: 5 });
});
afterEach(() => clients.splice(0).forEach((c) => c.disconnect()));
afterAll(() => server.close());

async function connect(): Promise<Client> {
  const client: Client = io(server.url, { transports: ["websocket"] });
  clients.push(client);
  await new Promise<void>((resolve) => client.on("connect", resolve));
  return client;
}

const subscribe = (client: Client, payload: unknown) =>
  new Promise<SubscribeAck>((resolve) => client.emit("subscribe", payload as never, resolve));

const nextTick = (client: Client) => new Promise<Tick>((resolve) => client.once("tick", resolve));

describe("live prices", () => {
  it("sends ticks only for subscribed symbols", async () => {
    const client = await connect();
    const received: Tick[] = [];
    client.on("tick", (t) => received.push(t));

    const ack = await subscribe(client, { symbols: ["AAPL"] });
    expect(ack).toMatchObject({ ok: true, rejected: [] });
    const first = nextTick(client);
    server.tick();
    await first;
    await new Promise((r) => setTimeout(r, 50));

    expect(received.length).toBeGreaterThan(0);
    expect(received.every((t) => t.symbol === "AAPL")).toBe(true);
  });

  it("replays the seeded price sequence exactly", async () => {
    const reference = createMarket({ seed: 5, now: () => 0 });
    const client = await connect();
    await subscribe(client, { symbols: ["MSFT"] });
    // The shared test server has already ticked in earlier tests, so advance the reference to match.
    for (let i = 0; i < server.ticks; i++) reference.tick();

    const next = nextTick(client);
    server.tick();
    const expected = reference.tick().find((t) => t.symbol === "MSFT")!;

    expect((await next).price).toBe(expected.price);
  });

  it("returns current quotes in the ack so a late subscriber is never stale", async () => {
    const client = await connect();

    const ack = await subscribe(client, { symbols: ["TSLA"] });

    expect(ack.ok && ack.quotes[0]?.price).toBe(server.market.quote("TSLA")!.price);
  });

  it("rejects an unknown symbol without affecting valid ones", async () => {
    const client = await connect();

    const ack = await subscribe(client, { symbols: ["AAPL", "ZZZZ"] });

    expect(ack).toMatchObject({ ok: true, rejected: ["ZZZZ"] });
    expect(ack.ok && ack.quotes.map((q) => q.symbol)).toEqual(["AAPL"]);
  });

  it.each([
    ["lowercase symbols", { symbols: ["aapl"] }],
    ["an empty list", { symbols: [] }],
    ["too many symbols", { symbols: Array.from({ length: 51 }, () => "AAPL") }],
    ["a non-object", "AAPL"],
    ["null", null],
  ])("refuses a malformed subscribe: %s", async (_label, payload) => {
    const client = await connect();

    expect(await subscribe(client, payload)).toMatchObject({ ok: false });
  });

  it("stops sending after unsubscribe", async () => {
    const client = await connect();
    const received: Tick[] = [];
    client.on("tick", (t) => received.push(t));
    await subscribe(client, { symbols: ["NVDA"] });
    client.emit("unsubscribe", { symbols: ["NVDA"] });
    await new Promise((r) => setTimeout(r, 50));

    server.tick();
    await new Promise((r) => setTimeout(r, 50));

    expect(received).toHaveLength(0);
  });
});
