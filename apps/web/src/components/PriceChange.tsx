import { ArrowDown, ArrowUp } from "lucide-react";
import { formatPercent, formatSignedPrice } from "../lib/format";

/**
 * A change in price, by direction: arrow and words as well as colour, so it never relies on colour alone.
 * `amountFromSm` hides the money amount on phones, where the row only has room for the percentage.
 */
export function PriceChange({ amount, percent, amountFromSm = false, className = "" }: { amount: number; percent: number; amountFromSm?: boolean; className?: string }) {
  const up = amount >= 0;
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span className={`flex items-center gap-1 font-num font-medium tabular-nums ${up ? "text-up" : "text-down-text"} ${className}`}>
      <Arrow aria-hidden="true" className="size-4" />
      <span className="sr-only">{up ? "Up" : "Down"} </span>
      <span className={amountFromSm ? "hidden sm:inline" : undefined}>{formatSignedPrice(amount)} </span>
      {formatPercent(percent)}
    </span>
  );
}
