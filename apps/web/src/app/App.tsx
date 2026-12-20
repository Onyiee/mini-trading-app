import { Link, Route, Routes } from "react-router";
import { MarketsPage } from "../features/markets/MarketsPage";
import { NotFoundPage } from "../features/stock/NotFoundPage";
import { StockPage } from "../features/stock/StockPage";

export function App() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-hairline">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
          <Link to="/" className="text-lg font-semibold tracking-tight text-primary">
            Sarwa
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<MarketsPage />} />
          <Route path="/stocks/:symbol" element={<StockPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-muted-strong">
        Prices are simulated for demonstration. This is not real market data and not investment advice.
      </footer>
    </div>
  );
}
