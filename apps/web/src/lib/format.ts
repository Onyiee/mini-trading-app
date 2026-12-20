const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (n: number) => usd.format(n);

/** "+1.23%" / "-0.40%" */
export const formatPercent = (n: number) => `${n >= 0 ? "+" : "-"}${Math.abs(n).toFixed(2)}%`;

/** "+$2.34" / "-$0.50" */
export const formatSignedPrice = (n: number) => `${n >= 0 ? "+" : "-"}${usd.format(Math.abs(n))}`;
