import { z } from "zod";
import { SymbolSchema } from "./stock";

/** Anonymous browser identity. It is the only thing that scopes a watchlist, so treat it as a secret. */
export const ClientIdSchema = z.uuid();
export const CLIENT_ID_HEADER = "x-client-id";

export const WatchlistSchema = z.object({ symbols: z.array(SymbolSchema) });
export type Watchlist = z.infer<typeof WatchlistSchema>;
