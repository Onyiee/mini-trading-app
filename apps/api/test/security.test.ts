import { afterAll, describe, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { CLIENT_ID_HEADER } from "@sarwa/shared";
import { startServer, type ServerOptions } from "../src/server";

const WEB = "http://127.0.0.1:5173";
const EVIL = "https://evil.example";
const servers: Awaited<ReturnType<typeof startServer>>[] = [];
const boot = async (options: ServerOptions = {}) => {
  const server = await startServer({ tickMs: 0, seed: 3, webOrigins: [WEB], ...options });
  servers.push(server);
  return server;
};
afterAll(() => Promise.all(servers.map((s) => s.close())));

const id = () => crypto.randomUUID();
const connect = (url: string, extraHeaders: Record<string, string> = {}) =>
  io(url, { extraHeaders, reconnection: false, auth: { clientId: id() } });
const settle = (socket: Socket) =>
  new Promise<"connected" | "refused">((resolve) => {
    socket.on("connect", () => resolve("connected"));
    socket.on("connect_error", () => resolve("refused"));
  });

describe("headers and cross-origin access", () => {
  it("sets restrictive headers and does not advertise the framework", async () => {
    const { url } = await boot();
    const res = await fetch(`${url}/api/stocks`);

    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(res.headers.get("content-security-policy")).toContain("default-src 'none'");
    expect(res.headers.get("x-powered-by")).toBeNull();
  });

  it("keeps watchlists out of shared caches", async () => {
    const { url } = await boot();
    const res = await fetch(`${url}/api/watchlist`, { headers: { [CLIENT_ID_HEADER]: id() } });

    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("allows the web app's origin and nobody else", async () => {
    const { url } = await boot();

    const ours = await fetch(`${url}/api/stocks`, { headers: { Origin: WEB } });
    const theirs = await fetch(`${url}/api/stocks`, { headers: { Origin: EVIL } });

    expect(ours.headers.get("access-control-allow-origin")).toBe(WEB);
    expect(theirs.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("answers preflights for the web app only, and only for what it uses", async () => {
    const { url } = await boot();
    const preflight = (origin: string) =>
      fetch(`${url}/api/watchlist/AAPL`, {
        method: "OPTIONS",
        headers: { Origin: origin, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": CLIENT_ID_HEADER },
      });

    const ours = await preflight(WEB);
    const theirs = await preflight(EVIL);

    expect(ours.status).toBe(204);
    expect(ours.headers.get("access-control-allow-headers")).toContain(CLIENT_ID_HEADER);
    expect(ours.headers.get("access-control-allow-methods")).toContain("PUT");
    expect(theirs.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("lets live connections in from the web app or a non-browser, and refuses other sites", async () => {
    const { url } = await boot();
    const sockets = [connect(url), connect(url, { Origin: WEB }), connect(url, { Origin: EVIL })];

    const results = await Promise.all(sockets.map(settle));
    sockets.forEach((s) => s.close());

    expect(results).toEqual(["connected", "connected", "refused"]);
  });
});

describe("errors", () => {
  it("never echo input or internals", async () => {
    const { url } = await boot();
    const probes = [
      `/api/stocks/%3Cscript%3Ealert(1)%3C%2Fscript%3E`,
      `/api/stocks/%E0%A4%A`, // malformed percent-encoding
      `/api/nope`,
      `/api/stocks/AAPL/history?period=%3Cimg%20src%3Dx%3E`,
    ];

    for (const probe of probes) {
      const res = await fetch(`${url}${probe}`);
      const body = await res.text();

      expect(res.status, probe).toBeGreaterThanOrEqual(400);
      expect(res.status, probe).toBeLessThan(500);
      expect(res.headers.get("content-type"), probe).toContain("application/json");
      expect(Object.keys(JSON.parse(body)), probe).toEqual(["error"]);
      expect(body, probe).not.toMatch(/script|img|URIError|decode|node_modules|\bat \w+/i);
    }
  });

  it("reject query parameters nobody asked for", async () => {
    const { url } = await boot();

    expect((await fetch(`${url}/api/stocks/AAPL/history?period=1D&debug=1`)).status).toBe(400);
    expect((await fetch(`${url}/api/stocks?limit=5`)).status).toBe(400);
  });

  it("refuse bodies larger than any request needs", async () => {
    const { url } = await boot();
    const res = await fetch(`${url}/api/watchlist/AAPL`, {
      method: "PUT",
      headers: { [CLIENT_ID_HEADER]: id() },
      body: "x".repeat(5000),
    });

    expect(res.status).toBe(413);
  });
});

describe("live events", () => {
  it("reject unknown fields", async () => {
    const { url } = await boot();
    const socket = connect(url);
    await settle(socket);

    const ack = await socket.timeout(2000).emitWithAck("subscribe", { symbols: ["AAPL"], admin: true } as never);
    socket.close();

    expect(ack).toEqual({ ok: false, error: "Invalid subscribe request" });
  });

  it("drop a connection that sends an oversized payload", async () => {
    const { url } = await boot();
    const socket = connect(url);
    await settle(socket);
    const closed = new Promise((resolve) => socket.on("disconnect", resolve));

    socket.emit("subscribe", { symbols: ["A".repeat(50_000)] } as never, () => {});

    await expect(closed).resolves.toBeTruthy();
  });
});

describe("rate limits", () => {
  const window = 60_000;

  it("slow down a caller that makes too many requests, then recover", async () => {
    const { url } = await boot({ rateLimits: { http: { max: 5, windowMs: 300 } } });

    const statuses: number[] = [];
    let limited!: Response;
    for (let i = 0; i < 7; i++) {
      const res = await fetch(`${url}/api/stocks`);
      statuses.push(res.status);
      if (res.status === 429) limited = res;
    }

    expect(statuses).toEqual([200, 200, 200, 200, 200, 429, 429]);
    expect(await limited.json()).toEqual({ error: "Too many requests" });
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);

    await new Promise((r) => setTimeout(r, 350));
    expect((await fetch(`${url}/api/stocks`)).status).toBe(200);
  });

  it("limit watchlist changes per client, without affecting other clients", async () => {
    const { url } = await boot({ rateLimits: { writes: { max: 3, windowMs: window } } });
    const put = (clientId: string, symbol: string) => fetch(`${url}/api/watchlist/${symbol}`, { method: "PUT", headers: { [CLIENT_ID_HEADER]: clientId } });
    const greedy = id();

    const statuses = [];
    for (const symbol of ["AAPL", "MSFT", "TSLA", "NVDA"]) statuses.push((await put(greedy, symbol)).status);

    expect(statuses).toEqual([200, 200, 200, 429]);
    expect((await put(id(), "AAPL")).status).toBe(200);
  });

  it("share one live-event quota across all of a client's connections", async () => {
    const { url } = await boot({ rateLimits: { events: { max: 3, windowMs: window } } });
    const clientId = id();
    const [one, two] = [io(url, { reconnection: false, auth: { clientId } }), io(url, { reconnection: false, auth: { clientId } })];
    await Promise.all([settle(one), settle(two)]);

    const acks = [];
    for (const socket of [one, two, one, two]) acks.push(await socket.timeout(2000).emitWithAck("subscribe", { symbols: ["AAPL"] }));
    one.close();
    two.close();

    expect(acks.map((a) => a.ok)).toEqual([true, true, true, false]);
  });

  it("limit live events per connection", async () => {
    const { url } = await boot({ rateLimits: { events: { max: 3, windowMs: window } } });
    const socket = connect(url);
    await settle(socket);

    const acks = [];
    for (let i = 0; i < 4; i++) acks.push(await socket.timeout(2000).emitWithAck("subscribe", { symbols: ["AAPL"] }));
    socket.close();

    expect(acks.map((a) => a.ok)).toEqual([true, true, true, false]);
    expect(acks[3]).toEqual({ ok: false, error: "Too many requests" });
  });
});

describe("stored watchlists", () => {
  it("are capped, so minted client ids cannot exhaust memory", async () => {
    const { url } = await boot({ maxWatchlists: 2 });
    const put = (clientId: string) => fetch(`${url}/api/watchlist/AAPL`, { method: "PUT", headers: { [CLIENT_ID_HEADER]: clientId } });
    const [first, second] = [id(), id()];

    expect((await put(first)).status).toBe(200);
    expect((await put(second)).status).toBe(200);
    const refused = await put(id());

    expect(refused.status).toBe(503);
    expect(await refused.json()).toEqual({ error: "Service unavailable" });
    expect((await put(first)).status).toBe(200); // existing clients are unaffected
  });

  it("free their space when emptied", async () => {
    const { url } = await boot({ maxWatchlists: 1 });
    const call = (clientId: string, method: string) => fetch(`${url}/api/watchlist/AAPL`, { method, headers: { [CLIENT_ID_HEADER]: clientId } });
    const [one, two] = [id(), id()];

    await call(one, "PUT");
    await call(one, "DELETE");

    expect((await call(two, "PUT")).status).toBe(200);
  });
});
