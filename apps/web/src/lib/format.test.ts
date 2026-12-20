import { describe, expect, it } from "vitest";
import { formatMarketCap, formatVolume } from "./format";

describe("formatMarketCap (input in USD billions)", () => {
  it.each([
    [2950, "$2.95T"],
    [28000, "$28.00T"],
    [134, "$134B"],
    [1, "$1B"],
    [0.048, "$48M"], // a micro-cap must not read "$0B"
    [0.0004, "$0.4M"],
  ])("%s -> %s", (billions, text) => expect(formatMarketCap(billions)).toBe(text));
});

describe("formatVolume (input in millions of shares)", () => {
  it.each([
    [310, "310M"],
    [3.4, "3.4M"],
    [0.2, "0.2M"],
    [1840, "1.84B"],
  ])("%s -> %s", (millions, text) => expect(formatVolume(millions)).toBe(text));
});
