import { createContext, use, useMemo, type ReactNode } from "react";
import { createApi, type Api } from "./client";

const ApiContext = createContext<Api | null>(null);

export function ApiProvider({ baseUrl, clientId, children }: { baseUrl: string; clientId: string; children: ReactNode }) {
  const api = useMemo(() => createApi(baseUrl, clientId), [baseUrl, clientId]);
  return <ApiContext value={api}>{children}</ApiContext>;
}

export function useApi() {
  const api = use(ApiContext);
  if (!api) throw new Error("useApi must be used inside <ApiProvider>");
  return api;
}
