import { useState } from "react";
import { Search, X } from "lucide-react";
import type { Stock } from "@sarwa/shared";
import { useFeed, useLiveSymbols } from "../live/FeedProvider";
import { COLUMNS, StockRow } from "./StockRow";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "gainers", label: "Gainers" },
  { id: "losers", label: "Losers" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

const matches = (s: Stock, query: string) => {
  const q = query.trim().toLowerCase();
  return !q || s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q);
};

export function StockTable({ stocks }: { stocks: Stock[] }) {
  const feed = useFeed();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  // Gainers/Losers membership is fixed when the filter is chosen, so rows don't pop in and out
  // of the list while someone is reading it as prices cross the previous close.
  const [members, setMembers] = useState<Set<string> | null>(null);

  useLiveSymbols(stocks.map((s) => s.symbol));

  function chooseFilter(next: FilterId) {
    setFilter(next);
    if (next === "all") return setMembers(null);
    const prices = feed.store.getState().prices;
    const wanted = (s: Stock) => {
      const price = prices[s.symbol] ?? s.price;
      return next === "gainers" ? price > s.previousClose : price < s.previousClose;
    };
    setMembers(new Set(stocks.filter(wanted).map((s) => s.symbol)));
  }

  const visible = stocks.filter((s) => matches(s, query) && (!members || members.has(s.symbol)));

  return (
    <section aria-label="Stocks" className="mt-6 rounded-xl bg-card">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div role="group" aria-label="Filter" className="flex gap-1">
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => chooseFilter(id)}
              className={`h-9 rounded-md px-4 text-sm font-semibold pointer-coarse:h-11 ${
                filter === id ? "bg-elevated text-body" : "text-muted-strong hover:text-body"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">Search stocks</span>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-strong" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or symbol"
            className="h-10 w-full rounded-lg border border-hairline bg-canvas pr-3 pl-9 text-sm placeholder:text-muted-strong pointer-coarse:h-11 [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
      </div>

      {visible.length > 0 ? (
        <div className="border-t border-hairline">
          <div aria-hidden="true" className={`hidden ${COLUMNS} gap-x-4 px-6 py-2 text-xs font-medium text-muted-strong sm:grid`}>
            <span>Name</span>
            <span className="text-right">Price</span>
            <span className="text-right">Day change</span>
            <span className="text-right">Today</span>
          </div>
          <ul className="divide-y divide-hairline border-t border-hairline">
            {visible.map((stock) => (
              <StockRow key={stock.symbol} stock={stock} />
            ))}
          </ul>
        </div>
      ) : (
        <div role="status" className="flex flex-col items-center gap-3 border-t border-hairline px-4 py-12 text-center">
          <p className="text-muted-strong">No stocks match {query ? <>“{query}”</> : "this filter"}.</p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-elevated px-3 text-sm font-semibold pointer-coarse:h-11"
            >
              <X aria-hidden="true" className="size-4" />
              Clear search
            </button>
          )}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        Showing {visible.length} of {stocks.length} stocks
      </p>
    </section>
  );
}
