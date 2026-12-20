import type { Server } from "socket.io";
import { ClientIdSchema, SubscribeSchema, type ClientToServerEvents, type ServerToClientEvents } from "@sarwa/shared";
import type { createLimiter } from "./limiter";
import type { Market } from "./market";

export const room = (symbol: string) => `stock:${symbol}`;
export const clientRoom = (clientId: string) => `client:${clientId}`;

type Io = Server<ClientToServerEvents, ServerToClientEvents>;

/** Clients subscribe per symbol; only subscribers receive that symbol's ticks. */
export function registerLiveHandlers(io: Io, market: Market, overLimit: ReturnType<typeof createLimiter>) {
  io.on("connection", (socket) => {
    // Connections that identify themselves also receive their own watchlist changes.
    const clientId = ClientIdSchema.safeParse(socket.handshake.auth?.clientId);
    if (clientId.success) socket.join(clientRoom(clientId.data));
    // A client's quota is shared by all its connections, so opening more sockets does not buy more events.
    const quotaKey = clientId.success ? clientId.data : socket.id;
    const limited = () => overLimit(quotaKey);

    socket.on("subscribe", (payload, ack) => {
      if (limited()) return void (typeof ack === "function" && ack({ ok: false, error: "Too many requests" }));
      const parsed = SubscribeSchema.safeParse(payload);
      if (!parsed.success) {
        if (typeof ack === "function") ack({ ok: false, error: "Invalid subscribe request" });
        return;
      }

      const quotes = [];
      const rejected = [];
      for (const symbol of new Set(parsed.data.symbols)) {
        const quote = market.quote(symbol);
        if (!quote) {
          rejected.push(symbol);
          continue;
        }
        socket.join(room(symbol));
        quotes.push({ symbol, price: quote.price, at: market.now() });
      }
      if (typeof ack === "function") ack({ ok: true, quotes, rejected });
    });

    socket.on("unsubscribe", (payload) => {
      if (limited()) return;
      const parsed = SubscribeSchema.safeParse(payload);
      if (parsed.success) for (const symbol of parsed.data.symbols) socket.leave(room(symbol));
    });
  });
}
