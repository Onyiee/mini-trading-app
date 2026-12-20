import { useState, type ReactNode } from "react";

/**
 * Briefly tints a changing number green or red, so a glance at the list shows what just moved.
 * A new change restarts the flash from full colour; it never queues or blocks anything.
 */
export function TickFlash({ value, children }: { value: number; children: ReactNode }) {
  const [last, setLast] = useState(value);
  const [tick, setTick] = useState<{ direction: "up" | "down"; count: number }>();
  if (value !== last) {
    setLast(value);
    setTick({ direction: value > last ? "up" : "down", count: (tick?.count ?? 0) + 1 });
  }
  // A new key remounts the span, which restarts its CSS animation.
  return (
    <span key={tick?.count} data-tick={tick?.direction}>
      {children}
    </span>
  );
}
