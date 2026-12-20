import type { History, Period } from "@sarwa/shared";
import { gaussian, hashString, mulberry32, round2 } from "./rng";

interface SeriesOptions {
  /** Seeds the noise, so the same stock and period always look the same. */
  key: string;
  start: number;
  end: number;
  points: number;
  /** Per-step noise as a fraction of price. */
  volatility?: number;
}

/** A noisy price path pinned to exactly `start` and `end`: a Brownian bridge in log space. */
export function generateSeries({ key, start, end, points, volatility = 0.004 }: SeriesOptions): number[] {
  const rand = mulberry32(hashString(key));
  const steps = points - 1;
  const walk = [0];
  for (let i = 1; i <= steps; i++) walk.push(walk[i - 1]! + gaussian(rand) * volatility);

  const logStart = Math.log(start);
  const logEnd = Math.log(end);
  const series = walk.map((w, i) => {
    const t = i / steps;
    return round2(Math.exp(logStart + (logEnd - logStart) * t + w - t * walk[steps]!));
  });
  series[0] = start;
  series[steps] = end;
  return series;
}

const DAY = 86_400_000;

interface PeriodConfig {
  span: number;
  points: number;
  volatility: number;
  /** Return over the period, as [min, max]; 1D has none because it starts at the previous close. */
  returnRange?: [number, number];
}

const PERIOD_CONFIG: Record<Period, PeriodConfig> = {
  "1D": { span: DAY, points: 96, volatility: 0.0007 },
  "1W": { span: 7 * DAY, points: 84, volatility: 0.002, returnRange: [-0.04, 0.05] },
  "1M": { span: 30 * DAY, points: 90, volatility: 0.0035, returnRange: [-0.08, 0.1] },
  "3M": { span: 90 * DAY, points: 90, volatility: 0.006, returnRange: [-0.14, 0.18] },
  "1Y": { span: 365 * DAY, points: 120, volatility: 0.011, returnRange: [-0.25, 0.45] },
  "5Y": { span: 5 * 365 * DAY, points: 120, volatility: 0.02, returnRange: [-0.4, 1.2] },
};

interface HistoryInput {
  symbol: string;
  period: Period;
  previousClose: number;
  price: number;
  now: number;
}

/** A deterministic path for the period that ends at the current price, at `now`. */
export function buildHistory({ symbol, period, previousClose, price, now }: HistoryInput): History {
  const { span, points, volatility, returnRange } = PERIOD_CONFIG[period];
  const key = `${symbol}:${period}`;
  let start = previousClose;
  if (returnRange) {
    const [min, max] = returnRange;
    start = round2(previousClose / (1 + min + (max - min) * mulberry32(hashString(`${key}:return`))()));
  }

  const prices = generateSeries({ key, start, end: price, points, volatility });
  return {
    symbol,
    period,
    points: prices.map((p, i) => ({ t: Math.round(now - span + (i * span) / (points - 1)), price: p })),
  };
}
