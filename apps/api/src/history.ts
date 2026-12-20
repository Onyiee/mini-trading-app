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
