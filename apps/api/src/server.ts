import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "@sarwa/shared";
import { createApp } from "./app";
import { createLimiter, DEFAULT_LIMITS, type RateLimits } from "./limiter";
import { clientRoom, registerLiveHandlers, room } from "./live";
import { createMarket, type MarketOptions } from "./market";
import { createWatchlists } from "./watchlists";

export interface ServerOptions extends MarketOptions {
  port?: number;
  /** Milliseconds between market ticks; 0 disables the timer so tests can call `tick()` themselves. */
  tickMs?: number;
  /** Origins allowed to call the API from a browser; defaults to the Vite dev server. */
  webOrigins?: string[];
  rateLimits?: Partial<RateLimits>;
  maxWatchlists?: number;
}

const DEV_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173"];
/** A subscribe of the maximum 50 symbols is well under 1 KB. */
const MAX_EVENT_BYTES = 4096;

export async function startServer({
  port = 0,
  tickMs = 1000,
  webOrigins = DEV_ORIGINS,
  rateLimits,
  maxWatchlists,
  ...marketOptions
}: ServerOptions = {}) {
  const market = createMarket(marketOptions);
  const watchlists = createWatchlists({ maxClients: maxWatchlists });
  const limits = { ...DEFAULT_LIMITS, ...rateLimits };
  const http = createServer(
    createApp({
      market,
      watchlists,
      webOrigins,
      limits,
      notify: (clientId, watchlist) => io.to(clientRoom(clientId)).emit("watchlist:changed", watchlist),
    }),
  );
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(http, {
    maxHttpBufferSize: MAX_EVENT_BYTES,
    // WebSockets ignore CORS, so the origin is checked here. Non-browser clients send none.
    allowRequest: (req, allow) => allow(null, !req.headers.origin || webOrigins.includes(req.headers.origin)),
  });
  registerLiveHandlers(io, market, () => createLimiter(limits.events));

  let ticks = 0;
  const tick = () => {
    ticks++;
    for (const t of market.tick()) io.to(room(t.symbol)).emit("tick", t);
  };
  const timer = tickMs > 0 ? setInterval(tick, tickMs) : undefined;

  await new Promise<void>((resolve) => http.listen(port, "127.0.0.1", resolve));
  const { port: boundPort } = http.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${boundPort}`,
    market,
    tick,
    get ticks() {
      return ticks;
    },
    /** Closes every transport as a network failure would, so clients reconnect on their own. */
    dropConnections: () => io.sockets.sockets.forEach((socket) => socket.conn.close()),
    subscriberCount: (symbol: string) => io.sockets.adapter.rooms.get(room(symbol))?.size ?? 0,
    close: () =>
      new Promise<void>((resolve) => {
        clearInterval(timer);
        void io.close(() => resolve());
        http.closeAllConnections();
      }),
  };
}
