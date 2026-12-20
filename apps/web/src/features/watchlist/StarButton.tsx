import { Star } from "lucide-react";
import { secondaryButton, tabButton } from "../../components/ui";
import { useStar } from "./useWatchlist";

/** Icon-only toggle for dense lists. Its name stays constant; `aria-pressed` carries the state. */
export function StarButton({ symbol, name }: { symbol: string; name: string }) {
  const { starred, ready, toggle } = useStar(symbol, name);
  return (
    <button
      type="button"
      aria-label={`Star ${name}`}
      aria-pressed={starred}
      disabled={!ready}
      onClick={toggle}
      className="relative z-10 grid size-10 place-items-center rounded-md text-muted-strong transition-transform duration-150 ease-out hover:text-body active:scale-90 disabled:opacity-40 pointer-coarse:size-11"
    >
      <Star aria-hidden="true" className={`size-5 transition-colors duration-200 ${starred ? "fill-body text-body" : "fill-transparent"}`} />
    </button>
  );
}

/** Labelled toggle for the detail page. Its visible text is its name, so the state is in the words. */
export function StarToggle({ symbol, name }: { symbol: string; name: string }) {
  const { starred, ready, toggle } = useStar(symbol, name);
  return (
    <button
      type="button"
      disabled={!ready}
      onClick={toggle}
      className={`${starred ? tabButton(true) : secondaryButton} px-4 transition-transform duration-150 ease-out active:scale-95 disabled:opacity-40`}
    >
      <Star aria-hidden="true" className={`size-4 transition-colors duration-200 ${starred ? "fill-body" : "fill-transparent"}`} />
      {starred ? "Starred" : "Star"}
    </button>
  );
}
