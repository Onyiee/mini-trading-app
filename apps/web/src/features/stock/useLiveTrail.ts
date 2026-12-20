import { useEffect, useState } from "react";
import type { Point } from "@sarwa/shared";
import { useFeed } from "../live/FeedProvider";

const MAX_POINTS = 600;

/** The live prices seen for `symbol` since the caller mounted, oldest first. Remount per symbol. */
export function useLiveTrail(symbol: string) {
  const feed = useFeed();
  const [trail, setTrail] = useState<Point[]>([]);

  useEffect(() => {
    return feed.store.subscribe((state, prev) => {
      const price = state.prices[symbol];
      if (price === undefined || price === prev.prices[symbol]) return;
      setTrail((t) => [...t.slice(-(MAX_POINTS - 1)), { t: Date.now(), price }]);
    });
  }, [feed, symbol]);

  return trail;
}
