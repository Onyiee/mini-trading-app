import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Watchlist } from "@sarwa/shared";
import { useApi } from "../../api/ApiProvider";

export const WATCHLIST_KEY = ["watchlist"] as const;
const MUTATION_KEY = ["watchlist", "update"] as const;

export function useWatchlist() {
  const api = useApi();
  return useQuery({ queryKey: WATCHLIST_KEY, queryFn: api.watchlist });
}

interface Change {
  symbol: string;
  name: string;
  starred: boolean;
  /** Skip the confirmation toast (used when undoing). */
  quiet?: boolean;
}

/** Stars or un-stars a stock: instantly on screen, rolled back if the server refuses. */
export function useStarToggle() {
  const api = useApi();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: MUTATION_KEY,
    // Run one at a time, so quick taps reach the server in the order they were made.
    scope: { id: "watchlist" },
    mutationFn: ({ symbol, starred }: Change) => (starred ? api.addToWatchlist(symbol) : api.removeFromWatchlist(symbol)),
    onMutate: async ({ symbol, starred }) => {
      await queryClient.cancelQueries({ queryKey: WATCHLIST_KEY });
      const previous = queryClient.getQueryData<Watchlist>(WATCHLIST_KEY);
      queryClient.setQueryData<Watchlist>(WATCHLIST_KEY, (w) => {
        const others = (w?.symbols ?? []).filter((s) => s !== symbol);
        return { symbols: starred ? [...others, symbol] : others };
      });
      return { previous };
    },
    onError: (_error, _change, context) => {
      queryClient.setQueryData(WATCHLIST_KEY, context?.previous);
      toast.error("Couldn’t update your watchlist. Please try again.");
    },
    // Confirmations live here, not in `mutate(…, { onSuccess })`: the row that was tapped can disappear
    // (un-starring on the Watchlist screen), and per-call callbacks do not run once their component is gone.
    onSuccess: (_watchlist, change) => {
      if (change.quiet) return;
      if (change.starred) return void toast(`Added ${change.name} to your watchlist`);
      toast(`Removed ${change.name} from your watchlist`, {
        action: { label: "Undo", onClick: () => mutation.mutate({ ...change, starred: true, quiet: true }) },
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: WATCHLIST_KEY }),
  });

  return mutation.mutate;
}

/** Whether `symbol` is starred, and a function to flip it. `ready` is false until the list has loaded. */
export function useStar(symbol: string, name: string) {
  const { data } = useWatchlist();
  const toggle = useStarToggle();
  const starred = data?.symbols.includes(symbol) ?? false;
  return { starred, ready: data !== undefined, toggle: () => toggle({ symbol, name, starred: !starred }) };
}
