import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { CLIENT_ID_HEADER, WatchlistSchema, type ClientToServerEvents, type ServerToClientEvents, type Watchlist } from "@sarwa/shared";
import { startServer } from "../src/server";

let server: Awaited<ReturnType<typeof startServer>>;
beforeAll(async () => {
  server = await startServer({ tickMs: 0, seed: 2 });
});
afterAll(() => server.close());

const newId = () => crypto.randomUUID();
const call = (id: string | undefined, method: string, path: string) =>
  fetch(`${server.url}/api/watchlist${path}`, { method, headers: id ? { [CLIENT_ID_HEADER]: id } : {} });
const read = async (id: string) => WatchlistSchema.parse(await (await call(id, "GET", "")).json()).symbols;

describe("watchlist", () => {
  it("starts empty and keeps stocks in the order they were starred", async () => {
    const id = newId();
    expect(await read(id)).toEqual([]);

    await call(id, "PUT", "/TSLA");
    await call(id, "PUT", "/AAPL");

    expect(await read(id)).toEqual(["TSLA", "AAPL"]);
  });

  it("adds and removes idempotently, answering with the new list", async () => {
    const id = newId();

    const first = await call(id, "PUT", "/AAPL");
    const again = await call(id, "PUT", "/AAPL");
    const removed = await call(id, "DELETE", "/AAPL");
    const removedAgain = await call(id, "DELETE", "/AAPL");

    expect(WatchlistSchema.parse(await first.json()).symbols).toEqual(["AAPL"]);
    expect(WatchlistSchema.parse(await again.json()).symbols).toEqual(["AAPL"]);
    expect(WatchlistSchema.parse(await removed.json()).symbols).toEqual([]);
    expect(removedAgain.status).toBe(200);
  });

  it("keeps every client's watchlist private", async () => {
    const a = newId();
    const b = newId();

    await call(a, "PUT", "/AAPL");
    await call(b, "PUT", "/MSFT");
    await call(b, "DELETE", "/AAPL");

    expect(await read(a)).toEqual(["AAPL"]);
    expect(await read(b)).toEqual(["MSFT"]);
  });

  it.each([
    ["missing", undefined],
    ["not a uuid", "admin"],
    ["too long", "a".repeat(5000)],
    ["a sql-ish string", "1' OR '1'='1"],
  ])("refuses a %s client id and stores nothing", async (_label, id) => {
    for (const [method, path] of [["GET", ""], ["PUT", "/AAPL"], ["DELETE", "/AAPL"]] as const) {
      const res = await call(id, method, path);
      expect(res.status).toBe(401);
      expect(await res.text()).not.toContain(String(id ?? "\u0000"));
    }
  });

  it.each(["ZZZZ", "aapl", "AAPL1", "%3Cscript%3E"])("answers 404 for the symbol %s", async (symbol) => {
    const id = newId();

    expect((await call(id, "PUT", `/${symbol}`)).status).toBe(404);
    expect((await call(id, "DELETE", `/${symbol}`)).status).toBe(404);
    expect(await read(id)).toEqual([]);
  });
});

describe("watchlist sync", () => {
  type Client = Socket<ServerToClientEvents, ClientToServerEvents>;
  const sockets: Client[] = [];
  afterEach(() => sockets.splice(0).forEach((s) => s.disconnect()));

  async function connect(clientId?: string) {
    const socket: Client = io(server.url, { transports: ["websocket"], auth: clientId ? { clientId } : {} });
    sockets.push(socket);
    await new Promise<void>((resolve) => socket.on("connect", resolve));
    return socket;
  }
  const collect = (socket: Client) => {
    const seen: Watchlist[] = [];
    socket.on("watchlist:changed", (w) => seen.push(w));
    return seen;
  };
  const settle = () => new Promise((r) => setTimeout(r, 80));

  it("tells every connection of the same client, and nobody else", async () => {
    const id = newId();
    const tabOne = await connect(id);
    const tabTwo = await connect(id);
    const stranger = await connect(newId());
    const anonymous = await connect();
    const [one, two, other, none] = [tabOne, tabTwo, stranger, anonymous].map(collect);

    await call(id, "PUT", "/NVDA");
    await settle();

    expect(one).toEqual([{ symbols: ["NVDA"] }]);
    expect(two).toEqual([{ symbols: ["NVDA"] }]);
    expect(other).toEqual([]);
    expect(none).toEqual([]);
  });

  it("ignores a malformed client id on the socket", async () => {
    const socket = await connect("not-a-uuid");
    const seen = collect(socket);

    await call(newId(), "PUT", "/AAPL");
    await settle();

    expect(seen).toEqual([]);
  });
});
