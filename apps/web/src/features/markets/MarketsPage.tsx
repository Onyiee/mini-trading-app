import { useQuery } from "@tanstack/react-query";
import { useApi } from "../../api/ApiProvider";

export function MarketsPage() {
  const api = useApi();
  const { data, isPending, isError } = useQuery({ queryKey: ["stocks"], queryFn: api.stocks });

  return (
    <>
      <h1 className="text-2xl font-semibold">Markets</h1>
      {isPending && <p className="mt-4 text-muted-strong">Loading stocks…</p>}
      {isError && <p className="mt-4 text-down">Could not load stocks.</p>}
      {data && (
        <ul className="mt-4 divide-y divide-hairline rounded-lg bg-card">
          {data.map((stock) => (
            <li key={stock.symbol} className="flex items-center justify-between px-4 py-3">
              <span>{stock.name}</span>
              <span className="font-num text-muted-strong">{stock.symbol}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
