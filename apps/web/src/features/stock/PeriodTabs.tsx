import { PERIODS, type Period } from "@sarwa/shared";

export function PeriodTabs({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div role="group" aria-label="Chart period" className="flex gap-1">
      {PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={value === p}
          onClick={() => onChange(p)}
          className={`h-9 min-w-10 rounded-md px-2 text-sm sm:min-w-11 sm:px-3 font-semibold pointer-coarse:h-11 ${
            value === p ? "bg-elevated text-body" : "text-muted-strong hover:text-body"
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
