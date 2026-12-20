import { ClientIdSchema } from "@sarwa/shared";

const KEY = "sarwa.clientId";
let fallback: string | undefined;

/** The anonymous identity that owns this browser's watchlist, created on first use. */
export function getClientId(): string {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored && ClientIdSchema.safeParse(stored).success) return stored;
    const id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    // Storage can be blocked (private modes); fall back to an id that lasts for this page load.
    return (fallback ??= crypto.randomUUID());
  }
}
