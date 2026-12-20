const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (n: number) => usd.format(n);

/** "+1.23%" / "-0.40%" */
export const formatPercent = (n: number) => `${n >= 0 ? "+" : "-"}${Math.abs(n).toFixed(2)}%`;

/** "+$2.34" / "-$0.50" */
export const formatSignedPrice = (n: number) => `${n >= 0 ? "+" : "-"}${usd.format(Math.abs(n))}`;

/** Market cap given in USD billions: "$48M" / "$256B" / "$2.95T". */
export const formatMarketCap = (billions: number) =>
  billions >= 1000
    ? `$${(billions / 1000).toFixed(2)}T`
    : billions >= 1
      ? `$${Math.round(billions)}B`
      : `$${+(billions * 1000).toPrecision(2)}M`;

/** Daily volume given in millions of shares: "58M" / "3.4M" / "1.84B". */
export const formatVolume = (millions: number) =>
  millions >= 1000 ? `${(millions / 1000).toFixed(2)}B` : `${millions >= 10 ? Math.round(millions) : millions}M`;
