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
      // Stamped with the server's time, so a device clock that is wrong cannot hide or misplace ticks on the chart.
      setTrail((t) => [...t.slice(-(MAX_POINTS - 1)), { t: state.at[symbol]!, price }]);
    });
  }, [feed, symbol]);

  return trail;
}
