import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiProvider } from "../api/ApiProvider";
import { FeedProvider } from "../features/live/FeedProvider";

interface Props {
  apiBase: string;
  /** Socket.IO server origin; omit to use the page's own origin (proxied in dev). */
  socketUrl?: string;
  children: ReactNode;
}

export function AppProviders({ apiBase, socketUrl, children }: Props) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }));
  return (
    <ApiProvider baseUrl={apiBase}>
      <QueryClientProvider client={queryClient}>
        <FeedProvider socketUrl={socketUrl}>{children}</FeedProvider>
      </QueryClientProvider>
    </ApiProvider>
  );
}
