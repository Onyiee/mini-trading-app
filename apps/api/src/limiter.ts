export interface Limit {
  max: number;
  windowMs: number;
}

/**
 * Fixed-window counter per key. Returns 0 when the call is allowed, else the seconds until it will be.
 * shortcut: in-memory and per process, a multi-instance deployment needs a shared store.
 */
export function createLimiter({ max, windowMs }: Limit) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return (key: string, now = Date.now()): number => {
    // Expired windows are only worth dropping once there are many of them.
    if (windows.size > 10_000) for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);

    let window = windows.get(key);
    if (!window || window.resetAt <= now) {
      window = { count: 0, resetAt: now + windowMs };
      windows.set(key, window);
    }
    return ++window.count <= max ? 0 : Math.ceil((window.resetAt - now) / 1000);
  };
}

export interface RateLimits {
  /** All requests, per caller address. */
  http: Limit;
  /** Watchlist changes, per client. */
  writes: Limit;
  /** Inbound live events, per connection. */
  events: Limit;
}

export const DEFAULT_LIMITS: RateLimits = {
  http: { max: 600, windowMs: 60_000 },
  writes: { max: 60, windowMs: 60_000 },
  events: { max: 60, windowMs: 10_000 },
};
