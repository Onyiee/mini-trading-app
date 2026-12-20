import { Star } from "lucide-react";
import { useStar } from "./useWatchlist";

/** Icon-only toggle for dense lists. Its name stays constant; `aria-pressed` carries the state. */
export function StarButton({ symbol, name }: { symbol: string; name: string }) {
  const { starred, ready, toggle } = useStar(symbol, name);
  return (
    <button
      type="button"
      aria-label={`Watch ${name}`}
      aria-pressed={starred}
      disabled={!ready}
      onClick={toggle}
      className="relative z-10 grid size-9 place-items-center rounded-md text-muted-strong transition-transform duration-150 ease-out hover:text-body active:scale-90 disabled:opacity-40 pointer-coarse:size-11"
    >
      <Star aria-hidden="true" className={`size-5 transition-colors duration-200 ${starred ? "fill-body text-body" : "fill-transparent"}`} />
    </button>
  );
}

/** Labelled toggle for the detail page. Its visible text is its name, so the state is in the words. */
export function WatchButton({ symbol, name }: { symbol: string; name: string }) {
  const { starred, ready, toggle } = useStar(symbol, name);
  return (
    <button
      type="button"
      disabled={!ready}
      onClick={toggle}
      className={`inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold transition-transform duration-150 ease-out active:scale-95 disabled:opacity-40 pointer-coarse:h-11 ${
        starred ? "bg-elevated text-body" : "border border-hairline text-body hover:bg-elevated"
      }`}
    >
      <Star aria-hidden="true" className={`size-4 transition-colors duration-200 ${starred ? "fill-body" : "fill-transparent"}`} />
      {starred ? "Watching" : "Watch"}
    </button>
  );
}
