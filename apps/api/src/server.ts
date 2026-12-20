import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "@sarwa/shared";
import { createApp } from "./app";
import { clientRoom, registerLiveHandlers, room } from "./live";
import { createMarket, type MarketOptions } from "./market";
import { createWatchlists } from "./watchlists";

export interface ServerOptions extends MarketOptions {
  port?: number;
  /** Milliseconds between market ticks; 0 disables the timer so tests can call `tick()` themselves. */
  tickMs?: number;
}

export async function startServer({ port = 0, tickMs = 1000, ...marketOptions }: ServerOptions = {}) {
  const market = createMarket(marketOptions);
  const watchlists = createWatchlists();
  const http = createServer(
    createApp({
      market,
      watchlists,
      notify: (clientId, watchlist) => io.to(clientRoom(clientId)).emit("watchlist:changed", watchlist),
    }),
  );
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(http);
  registerLiveHandlers(io, market);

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
    subscriberCount: (symbol: string) => io.sockets.adapter.rooms.get(room(symbol))?.size ?? 0,
    close: () =>
      new Promise<void>((resolve) => {
        clearInterval(timer);
        void io.close(() => resolve());
        http.closeAllConnections();
      }),
  };
}
