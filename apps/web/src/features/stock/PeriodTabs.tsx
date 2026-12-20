import { PERIODS, type Period } from "@sarwa/shared";
import { tabButton } from "../../components/ui";

/**
 * Six tabs share the row on a phone, bleeding 8px into the card's padding so each is still 44px wide
 * at 320px (DESIGN.md touch target); from `sm` they sit at their natural width.
 */
export function PeriodTabs({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div role="group" aria-label="Chart period" className="-mx-2 flex sm:mx-0 sm:gap-1">
      {PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={value === p}
          onClick={() => onChange(p)}
          className={`${tabButton(value === p)} min-w-11 flex-1 px-1 sm:flex-none sm:px-3`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
