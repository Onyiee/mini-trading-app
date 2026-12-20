/** One ordered set of starred symbols per anonymous client, held in memory. */
export function createWatchlists({ maxClients = 10_000 } = {}) {
  const lists = new Map<string, Set<string>>();
  const symbolsOf = (clientId: string) => [...(lists.get(clientId) ?? [])];

  return {
    get: symbolsOf,
    /** Returns the new list, or `undefined` when a new client would exceed the cap. */
    add(clientId: string, symbol: string) {
      let list = lists.get(clientId);
      if (!list) {
        if (lists.size >= maxClients) return undefined;
        lists.set(clientId, (list = new Set()));
      }
      list.add(symbol);
      return symbolsOf(clientId);
    },
    remove(clientId: string, symbol: string) {
      const list = lists.get(clientId);
      list?.delete(symbol);
      if (list?.size === 0) lists.delete(clientId); // an empty list is the same as none
      return symbolsOf(clientId);
    },
  };
}
export type Watchlists = ReturnType<typeof createWatchlists>;
