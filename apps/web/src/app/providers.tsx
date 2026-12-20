import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiProvider } from "../api/ApiProvider";
import { NotFoundError } from "../api/client";
import { FeedProvider } from "../features/live/FeedProvider";
import { getClientId } from "../features/watchlist/clientId";
import { WatchlistSync } from "../features/watchlist/WatchlistSync";

interface Props {
  apiBase: string;
  /** Socket.IO server origin; omit to use the page's own origin (proxied in dev). */
  socketUrl?: string;
  /** Anonymous identity that owns the watchlist; defaults to this browser's stored id. */
  clientId?: string;
  children: ReactNode;
}

export function AppProviders({ apiBase, socketUrl, clientId, children }: Props) {
  const [id] = useState(() => clientId ?? getClientId());
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // A missing stock will not appear on retry.
          queries: { retry: (count, error) => !(error instanceof NotFoundError) && count < 1 },
        },
      }),
  );
  return (
    <ApiProvider baseUrl={apiBase} clientId={id}>
      <QueryClientProvider client={queryClient}>
        <FeedProvider socketUrl={socketUrl} clientId={id}>
          <WatchlistSync />
          {children}
        </FeedProvider>
      </QueryClientProvider>
    </ApiProvider>
  );
}
