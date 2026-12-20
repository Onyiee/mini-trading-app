import { StocksResponseSchema, type Stock } from "@sarwa/shared";

export function createApi(baseUrl: string) {
  return {
    async stocks(): Promise<Stock[]> {
      const res = await fetch(`${baseUrl}/stocks`);
      if (!res.ok) throw new Error(`Stocks request failed (${res.status})`);
      return StocksResponseSchema.parse(await res.json()).stocks;
    },
  };
}
export type Api = ReturnType<typeof createApi>;
