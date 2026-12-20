import { catalogue, type StockProfile } from "../catalogue";

/** Development only: realistic worst-case data for hunting layout breaks. Loaded on demand by `main.ts`, never by the server itself. */
export type BreakMode = "worst" | "one" | "many" | "empty";

const profile = (symbol: string, name: string, previousClose: number, extra: Partial<StockProfile> = {}): StockProfile => ({
  symbol,
  name,
  previousClose,
  sector: "Communication Services",
  marketCap: 120,
  pe: 22.4,
  volume: 12,
  description: "A short description.",
  ...extra,
});

const longDescription =
  "Operates a diversified portfolio of regulated utilities, midstream pipelines, renewable generation assets and a growing infrastructure investment arm across North America, Europe and Asia-Pacific. " +
  "Results are reported in five segments, and the company has paid a dividend every quarter since its 1987 listing, though payout ratios vary widely between segments and years. ".repeat(2);

// Names are limited to 80 characters by the shared schema, so the longest here is exactly that.
const worst = (): StockProfile[] => [
  profile("AAPL", "Berkshire Hathaway Inc. Class B Common Stock Depositary Shares (Unsponsored ADR)", 189.84, { description: longDescription, sector: "Financial Services (Conglomerates and Diversified Holdings)" }),
  profile("MSFT", "X", 0.03, { marketCap: 0.048, volume: 0.2, pe: 0.4 }),
  profile("GOOGL", "株式会社トヨタ自動車ホールディングス", 612345.67, { marketCap: 28000, volume: 1840, pe: 1234.5 }),
  profile("AMZN", "🚀 Moonshot Growth ETF 2x", 1234567.89),
  profile("NVDA", "Taiwan.Semiconductor.Manufacturing.Company.Limited.Unsponsored.ADR.Series.A", 121.4),
  profile("F", "Ford", 12.15),
  profile("ABCDE", "Al", 99.99),
  ...catalogue.slice(6),
];

const many = (): StockProfile[] => {
  const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const generated = letters.flatMap((a) =>
    letters.map((b, i) => profile(`Q${a}${b}`, `Quarry ${a}${b} Holdings`, 20 + ((i * 37) % 400) + (a.charCodeAt(0) % 7))),
  );
  return [...catalogue, ...generated.slice(0, 380)];
};

export const breakProfiles = (mode: BreakMode): StockProfile[] =>
  ({ worst, one: () => [catalogue[0]!], many, empty: () => [] })[mode]();
