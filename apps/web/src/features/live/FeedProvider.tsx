import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createFeed, type Feed } from "./feed";

const FeedContext = createContext<Feed | null>(null);

export function FeedProvider({ socketUrl, clientId, children }: { socketUrl?: string; clientId?: string; children: ReactNode }) {
  const [feed] = useState(() => createFeed(socketUrl, clientId));
  useEffect(() => {
    feed.connect();
    return () => feed.disconnect();
  }, [feed]);
  return <FeedContext value={feed}>{children}</FeedContext>;
}

export function useFeed() {
  const feed = use(FeedContext);
  if (!feed) throw new Error("useFeed must be used inside <FeedProvider>");
  return feed;
}

/** Keeps live prices flowing for these symbols while the calling component is mounted. */
export function useLiveSymbols(symbols: string[]) {
  const feed = useFeed();
  const key = symbols.join(",");
  useEffect(() => feed.watch(key ? key.split(",") : []), [feed, key]);
}

/** The live price, or `fallback` (the last fetched price) until the first tick. */
export function useLivePrice(symbol: string, fallback: number) {
  const feed = useFeed();
  return useStore(feed.store, (s) => s.prices[symbol] ?? fallback);
}
