import { describe, expect, it } from "vitest";
import type { Point } from "@sarwa/shared";
import { buildSeries } from "./series";

const history: Point[] = [
  { t: 100, price: 10 },
  { t: 200, price: 11 },
];

describe("buildSeries", () => {
  it("extends a 1D chart with live ticks that arrived after the history was read", () => {
    const trail = [
      { t: 150, price: 99 }, // older than the history: ignored
      { t: 250, price: 11.5 },
      { t: 300, price: 12 },
    ];

    expect(buildSeries(history, 12, "1D", trail)).toEqual([...history, trail[1], trail[2]]);
  });

  it("pins a 1D chart to the live price before any tick has been seen", () => {
    expect(buildSeries(history, 11.25, "1D", [])).toEqual([history[0], { t: 200, price: 11.25 }]);
  });

  it("leaves a 1D chart alone when it already ends at the live price", () => {
    expect(buildSeries(history, 11, "1D", [])).toEqual(history);
  });

  it.each(["1W", "1M", "3M", "1Y", "5Y"] as const)("pins the end of a %s chart to the live price", (period) => {
    const series = buildSeries(history, 12.5, period, [{ t: 300, price: 12.5 }]);

    expect(series).toEqual([history[0], { t: 200, price: 12.5 }]);
  });

  it("does not mutate its input", () => {
    const copy = structuredClone(history);

    buildSeries(history, 50, "1W", []);

    expect(history).toEqual(copy);
  });
});
