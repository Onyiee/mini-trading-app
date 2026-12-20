import type { Period, Point } from "@sarwa/shared";

/**
 * What the chart draws. Whatever the period, it ends at the live price. On 1D it also grows with
 * the ticks seen since the history was read (`trail`); longer periods only move their last point.
 */
export function buildSeries(history: Point[], livePrice: number, period: Period, trail: Point[]): Point[] {
  const last = history.at(-1)!;
  const series = period === "1D" ? [...history, ...trail.filter((p) => p.t > last.t)] : [...history];

  const end = series.length - 1;
  series[end] = { t: series[end]!.t, price: livePrice };
  return series;
}
