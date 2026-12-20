import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { ErrorNotice } from "../../components/ErrorNotice";
import { useApi } from "../../api/ApiProvider";
import { StockList } from "../markets/StockList";
import { useLiveSymbols } from "../live/FeedProvider";
import { useWatchlist } from "./useWatchlist";

export function WatchlistPage() {
  const api = useApi();
  const stocks = useQuery({ queryKey: ["stocks"], queryFn: api.stocks });
  const watchlist = useWatchlist();
  const symbols = watchlist.data?.symbols ?? [];
  useLiveSymbols(symbols);

  // In the order they were starred.
  const starred = stocks.data ? symbols.flatMap((s) => stocks.data.find((x) => x.symbol === s) ?? []) : [];

  return (
    <>
      <title>Watchlist · Sarwa</title>
      <h1 className="text-2xl font-semibold">Watchlist</h1>
      {(stocks.isPending || watchlist.isPending) && <p className="mt-4 text-muted-strong">Loading your watchlist…</p>}
      {(stocks.isError || watchlist.isError) && (
        <ErrorNotice
          message="Could not load your watchlist."
          onRetry={() => void Promise.all([stocks.isError && stocks.refetch(), watchlist.isError && watchlist.refetch()])}
        />
      )}
      {stocks.data && watchlist.data && (
        <section aria-label="Watchlist" className="mt-6 rounded-xl bg-card">
          {starred.length > 0 ? (
            <StockList stocks={starred} />
          ) : (
            <div role="status" className="flex flex-col items-center gap-4 px-4 py-16 text-center">
              <p className="text-muted-strong">Your watchlist is empty. Star a stock to follow it here.</p>
              <Link to="/" className="inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-semibold text-on-primary pointer-coarse:h-11">
                Browse markets
              </Link>
            </div>
          )}
        </section>
      )}
    </>
  );
}
