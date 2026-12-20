import { ArrowDown, ArrowUp } from "lucide-react";
import { Link } from "react-router";
import { dayChange, type Stock } from "@sarwa/shared";
import { formatPercent, formatPrice, formatSignedPrice } from "../../lib/format";
import { useLivePrice } from "../live/FeedProvider";
import { TickFlash } from "../live/TickFlash";
import { StarButton } from "../watchlist/StarButton";
import { Sparkline } from "./Sparkline";

/** Shared by the header and the rows so the columns line up. */
export const COLUMNS = "grid-cols-[minmax(0,1fr)_auto_auto] sm:grid-cols-[minmax(0,1.6fr)_1fr_1.2fr_96px_44px]";

export function StockRow({ stock }: { stock: Stock }) {
  const price = useLivePrice(stock.symbol, stock.price);
  const { amount, percent } = dayChange(price, stock.previousClose);
  const up = amount >= 0;
  const Arrow = up ? ArrowUp : ArrowDown;

  return (
    <li className={`relative grid ${COLUMNS} items-center gap-x-4 pl-4 pr-2 py-3 sm:px-6`}>
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-elevated text-xs font-semibold">
          {stock.symbol.slice(0, 2)}
        </span>
        <div className="min-w-0">
          <Link
            to={`/stocks/${stock.symbol}`}
            title={stock.name}
            // Names identify the row, so on narrow screens they wrap onto a second line before they are cut.
            className="line-clamp-2 text-sm font-medium [overflow-wrap:anywhere] after:absolute after:inset-0 sm:line-clamp-1"
          >
            {stock.name}
          </Link>
          <p className="font-num text-xs text-muted-strong">{stock.symbol}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-0.5 sm:contents">
        <span className="font-num text-base font-medium tabular-nums sm:text-right">
          <TickFlash value={price}>{formatPrice(price)}</TickFlash>
        </span>
        <span className={`flex items-center gap-1 font-num sm:justify-end text-sm font-medium tabular-nums ${up ? "text-up" : "text-down-text"}`}>
          <Arrow aria-hidden="true" className="size-3.5" />
          <span className="sr-only">{up ? "Up" : "Down"} </span>
          <span className="hidden sm:inline">{formatSignedPrice(amount)} </span>
          {formatPercent(percent)}
        </span>
      </div>
      <div className="hidden justify-self-end sm:block">
        <Sparkline values={[...stock.trend.slice(0, -1), price]} up={up} />
      </div>
      <div className="justify-self-end">
        <StarButton symbol={stock.symbol} name={stock.name} />
      </div>
    </li>
  );
}
