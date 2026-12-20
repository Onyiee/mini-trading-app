import type { Stock } from "@sarwa/shared";
import { COLUMNS, StockRow } from "./StockRow";

/** Column headers plus one row per stock. Shared by the Markets and Watchlist screens. */
export function StockList({ stocks }: { stocks: Stock[] }) {
  return (
    <div className="border-t border-hairline">
      <div aria-hidden="true" className={`hidden ${COLUMNS} gap-x-4 px-6 py-2 text-xs font-medium text-muted-strong sm:grid`}>
        <span>Name</span>
        <span className="text-right">Price</span>
        <span className="text-right">Day change</span>
        <span className="text-right">Today</span>
        <span className="text-right">Watch</span>
      </div>
      <ul className="divide-y divide-hairline border-t border-hairline">
        {stocks.map((stock) => (
          <StockRow key={stock.symbol} stock={stock} />
        ))}
      </ul>
    </div>
  );
}
