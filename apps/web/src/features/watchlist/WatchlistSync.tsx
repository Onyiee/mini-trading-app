import { useEffect } from "react";
import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { useFeed } from "../live/FeedProvider";
import { WATCHLIST_KEY } from "./useWatchlist";

/** Mirrors watchlist changes made in this person's other tabs into the cache. */
export function WatchlistSync() {
  const feed = useFeed();
  const queryClient = useQueryClient();
  const saving = useIsMutating({ mutationKey: ["watchlist", "update"] });

  useEffect(
    // While this tab has changes in flight the server's list is stale; its own refetch settles it.
    () => feed.onWatchlistChanged((watchlist) => saving === 0 && queryClient.setQueryData(WATCHLIST_KEY, watchlist)),
    [feed, queryClient, saving],
  );
  return null;
}
