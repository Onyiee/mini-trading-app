import { useEffect } from "react";
import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { useFeed } from "../live/FeedProvider";
import { WATCHLIST_KEY } from "./useWatchlist";

/** Keeps cached server state fresh: mirrors this person's other tabs, and catches up after a lost connection. */
export function WatchlistSync() {
  const feed = useFeed();
  const queryClient = useQueryClient();
  const saving = useIsMutating({ mutationKey: ["watchlist", "update"] });

  useEffect(
    // While this tab has changes in flight the server's list is stale; its own refetch settles it.
    () => feed.onWatchlistChanged((watchlist) => saving === 0 && queryClient.setQueryData(WATCHLIST_KEY, watchlist)),
    [feed, queryClient, saving],
  );

  // Events missed while offline are gone, so refetch everything once the feed is back.
  useEffect(
    () =>
      feed.store.subscribe((state, previous) => {
        if (previous.status === "lost" && state.status === "live") void queryClient.invalidateQueries();
      }),
    [feed, queryClient],
  );
  return null;
}
