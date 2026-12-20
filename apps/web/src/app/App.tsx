import { Route, Routes } from "react-router";
import { MarketsPage } from "../features/markets/MarketsPage";

export function App() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-hairline">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
          <span className="text-lg font-semibold tracking-tight text-primary">Sarwa</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<MarketsPage />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-muted-strong">
        Prices are simulated for demonstration. This is not real market data and not investment advice.
      </footer>
    </div>
  );
}
