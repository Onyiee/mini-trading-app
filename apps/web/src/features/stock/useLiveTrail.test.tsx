import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Point } from "@sarwa/shared";
import { FeedProvider, useFeed } from "../live/FeedProvider";
import { buildSeries } from "./series";
import { useLiveTrail } from "./useLiveTrail";

afterEach(() => vi.restoreAllMocks());

const serverHistory: Point[] = [
  { t: 4_000_000, price: 100 },
  { t: 4_060_000, price: 101 },
];

function setup() {
  const view = renderHook(() => ({ feed: useFeed(), trail: useLiveTrail("AAPL") }), { wrapper: FeedProvider });
  const tick = (price: number, at: number) => act(() => view.result.current.feed.store.getState().setPrice("AAPL", price, at));
  return { view, tick };
}

describe("the 1D chart when this device's clock is wrong", () => {
  it.each([
    ["an hour behind the server", 4_060_000 - 3_600_000],
    ["a day ahead of the server", 4_060_000 + 86_400_000],
  ])("still grows with live ticks when the clock is %s", (_name, deviceNow) => {
    vi.spyOn(Date, "now").mockReturnValue(deviceNow);
    const { view, tick } = setup();

    tick(102, 4_120_000);
    tick(103, 4_180_000);

    // The ticks keep the server's timestamps, so they land after the server's history on the chart.
    expect(view.result.current.trail).toEqual([
      { t: 4_120_000, price: 102 },
      { t: 4_180_000, price: 103 },
    ]);
    expect(buildSeries(serverHistory, 103, "1D", view.result.current.trail)).toEqual([...serverHistory, ...view.result.current.trail]);
  });
});
