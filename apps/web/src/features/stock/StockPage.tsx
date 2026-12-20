import NumberFlow from "@number-flow/react";
import { lazy, Suspense, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp } from "lucide-react";
import { Link, useParams } from "react-router";
import { priceChange, type Period, type StockDetail as Detail } from "@sarwa/shared";
import { NotFoundError } from "../../api/client";
import { useApi } from "../../api/ApiProvider";
import { formatMarketCap, formatPercent, formatPrice, formatSignedPrice, formatVolume } from "../../lib/format";
import { useLivePrice, useLiveSymbols } from "../live/FeedProvider";
import { WatchButton } from "../watchlist/StarButton";
import { ErrorNotice } from "../../components/ErrorNotice";
import { ChartBoundary } from "./ChartBoundary";
import { NotFoundPage } from "./NotFoundPage";
import { PeriodTabs } from "./PeriodTabs";
import { buildSeries } from "./series";
import { useLiveTrail } from "./useLiveTrail";

const PriceChart = lazy(() => import("./PriceChart"));

const PERIOD_LABEL: Record<Period, string> = {
  "1D": "Today",
  "1W": "Past week",
  "1M": "Past month",
  "3M": "Past 3 months",
  "1Y": "Past year",
  "5Y": "Past 5 years",
};

export function StockPage() {
  const { symbol = "" } = useParams();
  const api = useApi();
  const stock = useQuery({ queryKey: ["stock", symbol], queryFn: () => api.stock(symbol) });

  if (stock.error instanceof NotFoundError) {
    return <NotFoundPage title="We couldn’t find that stock" message="Check the symbol, or browse the markets." />;
  }

  return (
    <>
      <Link to="/" className="inline-flex h-10 items-center gap-1.5 text-sm font-medium text-muted-strong hover:text-body pointer-coarse:h-11">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Markets
      </Link>
      {stock.isPending && <p className="mt-4 text-muted-strong">Loading…</p>}
      {stock.isError && <ErrorNotice message="Could not load this stock." onRetry={() => void stock.refetch()} />}
      {stock.data && <StockDetail key={symbol} symbol={symbol} stock={stock.data} />}
    </>
  );
}

function StockDetail({ symbol, stock }: { symbol: string; stock: Detail }) {
  const api = useApi();
  const [period, setPeriod] = useState<Period>("1D");
  useLiveSymbols([symbol]);
  const price = useLivePrice(symbol, stock.price);
  const trail = useLiveTrail(symbol);
  const history = useQuery({
    queryKey: ["history", symbol, period],
    queryFn: () => api.history(symbol, period),
    placeholderData: keepPreviousData,
  });

  // The headline always describes the series on screen, even while a new period is loading.
  const shown = history.data;
  const series = shown ? buildSeries(shown.points, price, shown.period, trail) : undefined;
  const base = series ? series[0]!.price : stock.previousClose;
  const { amount, percent } = priceChange(price, base);
  const up = amount >= 0;
  const Arrow = up ? ArrowUp : ArrowDown;
  const summary = series
    ? `${shown!.period} price chart. From ${formatPrice(base)} to ${formatPrice(price)}, ${up ? "up" : "down"} ${Math.abs(percent).toFixed(2)}%.`
    : "Price chart loading";

  return (
    <article className="mt-2">
      <title>{`${stock.name} (${stock.symbol}) · Sarwa`}</title>
      <header className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-sm font-semibold">
          {stock.symbol.slice(0, 2)}
        </span>
        <h1 className="min-w-0 text-xl font-semibold [overflow-wrap:anywhere]">
          {stock.name} <span className="font-num text-base font-medium text-muted-strong">{stock.symbol}</span>
        </h1>
        <div className="ml-auto shrink-0">
          <WatchButton symbol={stock.symbol} name={stock.name} />
        </div>
      </header>

      <p data-testid="price" className="mt-4 font-num text-4xl font-bold tracking-tight tabular-nums">
        {/* The rolling digits are not exposed to assistive technology, so the value is also given as plain text. */}
        <span className="sr-only">{formatPrice(price)}</span>
        <span aria-hidden="true">
          <NumberFlow value={price} locales="en-US" format={{ style: "currency", currency: "USD" }} />
        </span>
      </p>
      <p data-testid="period-change" className={`mt-1 flex items-center gap-1.5 font-num text-base font-medium tabular-nums ${up ? "text-up" : "text-down-text"}`}>
        <Arrow aria-hidden="true" className="size-4" />
        <span className="sr-only">{up ? "Up" : "Down"} </span>
        {formatSignedPrice(amount)} ({formatPercent(percent)})
        <span className="font-sans font-normal text-muted-strong">{PERIOD_LABEL[shown?.period ?? "1D"]}</span>
      </p>

      <section aria-label="Price history" className="mt-6 rounded-xl bg-card p-4 sm:p-6">
        <PeriodTabs value={period} onChange={setPeriod} />
        <div role="img" aria-label={summary} className={`mt-4 h-56 sm:h-80 transition-opacity duration-200 ${history.isPlaceholderData ? "opacity-50" : ""}`}>
          {series && (
            <ChartBoundary>
              <Suspense fallback={null}>
                <PriceChart points={series} period={shown!.period} up={up} />
              </Suspense>
            </ChartBoundary>
          )}
        </div>
        {history.isError && <ErrorNotice message="Could not load the chart." onRetry={() => void history.refetch()} className="mt-2 text-sm" />}
      </section>

      <section aria-label="Key figures" className="mt-6 rounded-xl bg-card p-4 sm:p-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <Figure label="Previous close" value={formatPrice(stock.previousClose)} />
          <Figure label="Day range" value={`${formatPrice(Math.min(stock.dayLow, price))} – ${formatPrice(Math.max(stock.dayHigh, price))}`} />
          <Figure label="Market cap" value={formatMarketCap(stock.marketCap)} />
          <Figure label="Avg. volume" value={formatVolume(stock.volume)} />
          <Figure label="P/E ratio" value={stock.pe.toFixed(1)} />
          <Figure label="Sector" value={stock.sector} />
        </dl>
      </section>

      <section aria-label="About" className="mt-6 rounded-xl bg-card p-4 sm:p-6">
        <h2 className="text-base font-semibold">About {stock.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-strong">{stock.description}</p>
      </section>
    </article>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-strong">{label}</dt>
      <dd className="mt-1 font-num text-sm font-medium tabular-nums">{value}</dd>
    </div>
  );
}
