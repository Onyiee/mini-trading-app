/** One ordered set of starred symbols per anonymous client, held in memory. */
export function createWatchlists() {
  const lists = new Map<string, Set<string>>();
  const symbolsOf = (clientId: string) => [...(lists.get(clientId) ?? [])];

  return {
    get: symbolsOf,
    add(clientId: string, symbol: string) {
      const list = lists.get(clientId) ?? new Set<string>();
      list.add(symbol);
      lists.set(clientId, list);
      return symbolsOf(clientId);
    },
    remove(clientId: string, symbol: string) {
      lists.get(clientId)?.delete(symbol);
      return symbolsOf(clientId);
    },
  };
}
export type Watchlists = ReturnType<typeof createWatchlists>;
