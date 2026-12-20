import { Link, NavLink, Route, Routes, useLocation } from "react-router";
import { Toaster } from "sonner";
import { useStore } from "zustand";
import { tabButton } from "../components/ui";
import { useFeed } from "../features/live/FeedProvider";
import { MarketsPage } from "../features/markets/MarketsPage";
import { NotFoundPage } from "../features/stock/NotFoundPage";
import { StockPage } from "../features/stock/StockPage";
import { useWatchlist } from "../features/watchlist/useWatchlist";
import { WatchlistPage } from "../features/watchlist/WatchlistPage";

const navLink = ({ isActive }: { isActive: boolean }) => `${tabButton(isActive)} px-3`;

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
            <span aria-hidden="true" className="rounded-sm bg-card px-2 font-num text-xs tabular-nums">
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

// Sonner switches to its phone layout at 600px, so the pill and the toasts must change places at the same width.
const PILL_POSITION = "bottom-[max(1rem,env(safe-area-inset-bottom))] min-[601px]:top-20 min-[601px]:bottom-auto";
/** Where phone toasts sit while the pill is up: above it (16px gap + 36px pill + 12px), clear of the home indicator. */
const TOAST_ABOVE_PILL = "calc(4rem + env(safe-area-inset-bottom))";

/**
 * Without this, a dead connection looks like a market that has simply stopped moving. It floats over the page, so it
 * lets taps through: on a phone it sits at the bottom, away from the back link and headings, and never takes a tap.
 */
function ConnectionNotice({ lost }: { lost: boolean }) {
  return (
    <div
      role="status"
      className={lost ? `pointer-events-none fixed inset-x-0 z-50 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full border border-hairline bg-elevated px-4 py-2 text-center text-sm text-body ${PILL_POSITION}` : "sr-only"}
    >
      {lost && "Prices paused. Reconnecting…"}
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
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-4">
          <Link to="/" className="inline-flex h-10 items-center text-xl font-semibold text-primary pointer-coarse:h-11">
            Sarwa
          </Link>
          <Nav />
        </div>
      </header>
      <main key={pathname} className="route-in mx-auto min-h-[calc(100dvh-4rem)] max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<MarketsPage />} />
          <Route path="/stocks/:symbol" element={<StockPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {/* On phones the end of the page leaves room for the pill, so it never sits on the last line. */}
      <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-muted-strong max-[600px]:pb-24">
        Prices are simulated for demonstration. This is not real market data and not investment advice.
      </footer>
      <Toaster
        theme="dark"
        position="bottom-center"
        mobileOffset={{ bottom: status === "lost" ? TOAST_ABOVE_PILL : 16 }}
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
