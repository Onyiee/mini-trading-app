import { io, type Socket } from "socket.io-client";
import { createStore } from "zustand/vanilla";
import { TickSchema, WatchlistSchema, type ClientToServerEvents, type ServerToClientEvents, type Watchlist } from "@sarwa/shared";

type Status = "connecting" | "live" | "lost";

interface PriceState {
  /** `lost` while the socket is down; prices on screen are then stale. */
  status: Status;
  /** Latest live price per symbol; absent until the first tick or subscribe ack. */
  prices: Record<string, number>;
  /** When each price was set, by the server's clock (the same clock as chart history), never this device's. */
  at: Record<string, number>;
  setPrice: (symbol: string, price: number, at: number) => void;
}

/** The server accepts at most 50 symbols per request. */
const MAX_SYMBOLS_PER_REQUEST = 50;

type FeedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

function* batches(symbols: string[]) {
  for (let i = 0; i < symbols.length; i += MAX_SYMBOLS_PER_REQUEST) yield symbols.slice(i, i + MAX_SYMBOLS_PER_REQUEST);
}

/** One socket and one price store per app. Screens subscribe by symbol, reference-counted. */
export function createFeed(url?: string, clientId?: string) {
  const store = createStore<PriceState>()((set) => ({
    status: "connecting",
    prices: {},
    at: {},
    setPrice: (symbol, price, at) => set((s) => ({ prices: { ...s.prices, [symbol]: price }, at: { ...s.at, [symbol]: at } })),
  }));
  // The client id lets the server tell this person's other tabs when the watchlist changes.
  const socket: FeedSocket = io(url, { autoConnect: false, auth: { clientId } });
  const refs = new Map<string, number>();

  function subscribe(symbols: string[]) {
    if (!socket.connected) return;
    for (const batch of batches(symbols)) {
      socket.emit("subscribe", { symbols: batch }, (res) => {
        if (res.ok) for (const q of res.quotes) applyTick(q);
      });
    }
  }

  // Anything arriving over the socket is checked against the shared contract before it reaches the UI.
  function applyTick(raw: unknown) {
    const tick = TickSchema.safeParse(raw);
    if (tick.success) store.getState().setPrice(tick.data.symbol, tick.data.price, tick.data.at);
  }
  socket.on("tick", applyTick);
  // Re-subscribe after any (re)connect: the server forgets rooms when a socket drops.
  socket.on("connect", () => {
    store.setState({ status: "live" });
    subscribe([...refs.keys()]);
  });
  // socket.io retries on its own with backoff; we only report the state.
  const lost = () => store.setState({ status: "lost" });
  socket.on("disconnect", lost);
  socket.on("connect_error", lost);

  return {
    store,
    /** Calls `listener` when the watchlist changes in any of this person's tabs. */
    onWatchlistChanged(listener: (watchlist: Watchlist) => void) {
      const checked = (raw: unknown) => {
        const watchlist = WatchlistSchema.safeParse(raw);
        if (watchlist.success) listener(watchlist.data);
      };
      socket.on("watchlist:changed", checked);
      return () => void socket.off("watchlist:changed", checked);
    },
    connect: () => void socket.connect(),
    disconnect: () => void socket.disconnect(),
    /** Returns a function that releases this caller's interest in `symbols`. */
    watch(symbols: string[]) {
      const added: string[] = [];
      for (const symbol of symbols) {
        const count = (refs.get(symbol) ?? 0) + 1;
        refs.set(symbol, count);
        if (count === 1) added.push(symbol);
      }
      subscribe(added);

      return () => {
        const removed: string[] = [];
        for (const symbol of symbols) {
          const count = (refs.get(symbol) ?? 1) - 1;
          if (count > 0) {
            refs.set(symbol, count);
          } else {
            refs.delete(symbol);
            removed.push(symbol);
          }
        }
        if (socket.connected) for (const batch of batches(removed)) socket.emit("unsubscribe", { symbols: batch });
      };
    },
  };
}
export type Feed = ReturnType<typeof createFeed>;
