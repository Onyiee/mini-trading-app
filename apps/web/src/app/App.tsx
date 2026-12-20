import { Link, NavLink, Route, Routes, useLocation } from "react-router";
import { Toaster } from "sonner";
import { useStore } from "zustand";
import { useFeed } from "../features/live/FeedProvider";
import { MarketsPage } from "../features/markets/MarketsPage";
import { NotFoundPage } from "../features/stock/NotFoundPage";
import { StockPage } from "../features/stock/StockPage";
import { useWatchlist } from "../features/watchlist/useWatchlist";
import { WatchlistPage } from "../features/watchlist/WatchlistPage";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-semibold pointer-coarse:h-11 ${
    isActive ? "bg-elevated text-body" : "text-muted-strong hover:text-body"
  }`;

function Nav() {
  const count = useWatchlist().data?.symbols.length ?? 0;
  return (
    <nav aria-label="Primary" className="flex gap-1">
      <NavLink to="/" end className={navLink}>
        Markets
      </NavLink>
      <NavLink to="/watchlist" className={navLink}>
        Watchlist
        {count > 0 && (
          <>
            <span aria-hidden="true" className="rounded-sm bg-card px-1.5 font-num text-xs tabular-nums">
              {count}
            </span>
            <span className="sr-only">
              ({count} {count === 1 ? "stock" : "stocks"})
            </span>
          </>
        )}
      </NavLink>
    </nav>
  );
}

/** Without this, a dead connection looks like a market that has simply stopped moving. */
function ConnectionNotice({ lost }: { lost: boolean }) {
  return (
    <div role="status" className={lost ? "fixed inset-x-0 top-16 z-50 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full border border-hairline bg-elevated px-4 py-1.5 text-center text-sm text-body" : "sr-only"}>
      {lost && "Prices are paused. Trying to reconnect…"}
    </div>
  );
}

export function App() {
  const feed = useFeed();
  const status = useStore(feed.store, (s) => s.status);
  const { pathname } = useLocation();
  return (
    <div data-testid="app" data-feed={status} className="min-h-dvh">
      <ConnectionNotice lost={status === "lost"} />
      <header className="border-b border-hairline">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
          <Link to="/" className="text-lg font-semibold tracking-tight text-primary">
            Sarwa
          </Link>
          <Nav />
        </div>
      </header>
      <main key={pathname} className="route-in mx-auto min-h-[calc(100dvh-3.5rem)] max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<MarketsPage />} />
          <Route path="/stocks/:symbol" element={<StockPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-muted-strong">
        Prices are simulated for demonstration. This is not real market data and not investment advice.
      </footer>
      <Toaster
        theme="dark"
        position="bottom-center"
        style={
          {
            "--normal-bg": "var(--color-elevated)",
            "--normal-text": "var(--color-body)",
            "--normal-border": "var(--color-hairline)",
          } as React.CSSProperties
        }
      />
    </div>
  );
}
