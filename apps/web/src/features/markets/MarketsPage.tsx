import { useQuery } from "@tanstack/react-query";
import { useApi } from "../../api/ApiProvider";
import { StockTable } from "./StockTable";

export function MarketsPage() {
  const api = useApi();
  const { data, isPending, isError } = useQuery({ queryKey: ["stocks"], queryFn: api.stocks });

  return (
    <>
      <title>Markets · Sarwa</title>
      <h1 className="text-2xl font-semibold">Markets</h1>
      {isPending && <p className="mt-4 text-muted-strong">Loading stocks…</p>}
      {isError && <p className="mt-4 text-down">Could not load stocks.</p>}
      {data && <StockTable stocks={data} />}
    </>
  );
}
