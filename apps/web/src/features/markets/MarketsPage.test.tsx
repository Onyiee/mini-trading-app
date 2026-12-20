import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { dayChange } from "@sarwa/shared";
import { formatPrice } from "../../lib/format";
import { renderApp, startTestServer, subscribed, type TestServer } from "../../test/render";

let server: TestServer;
beforeAll(async () => {
  server = await startTestServer();
});
afterAll(() => server.close());

const row = (name: string) => screen.getByText(name).closest("li")!;
const priceOf = (symbol: string) => formatPrice(server.market.quote(symbol)!.price);

async function renderMarkets() {
  renderApp(server);
  await screen.findByText("Apple Inc.");
  await waitFor(() => expect(subscribed(server, "AAPL")).toBe(true));
}

describe("Markets screen", () => {
  it("flashes a price in the direction it moved, and again when it moves again", async () => {
    await renderMarkets();
    const seen: string[] = [];

    for (let i = 0; i < 6 && seen.length < 2; i++) {
      const before = server.market.quote("AAPL")!.price;
      server.tick();
      const after = server.market.quote("AAPL")!.price;
      if (after === before) continue;
      const flash = await waitFor(() => {
        const el = within(row("Apple Inc.")).getByText(formatPrice(after));
        expect(el).toHaveAttribute("data-tick");
        return el;
      });
      expect(flash.getAttribute("data-tick")).toBe(after > before ? "up" : "down");
      seen.push(flash.getAttribute("data-tick")!);
    }

    expect(seen.length).toBeGreaterThanOrEqual(2);
  });

  it("lists about twenty stocks with name, symbol and price", async () => {
    await renderMarkets();

    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(20);
    const apple = within(row("Apple Inc."));
    expect(apple.getByText("AAPL")).toBeInTheDocument();
    expect(apple.getByText(priceOf("AAPL"))).toBeInTheDocument();
  });

  it("updates a price on screen when a tick arrives", async () => {
    await renderMarkets();

    server.tick();

    await waitFor(() => expect(within(row("Apple Inc.")).getByText(priceOf("AAPL"))).toBeInTheDocument());
  });

  it("shows the day change as amount and percentage, with direction in text", async () => {
    await renderMarkets();
    const q = server.market.quote("AAPL")!;
    const { amount, percent } = dayChange(q.price, q.previousClose);

    const change = within(row("Apple Inc.")).getByText(/Up|Down/, { selector: ".sr-only" }).parentElement!;
    expect(change).toHaveTextContent(amount >= 0 ? "Up" : "Down");
    expect(change).toHaveTextContent(`${Math.abs(percent).toFixed(2)}%`);
  });

  it("narrows the list by name or symbol", async () => {
    const user = userEvent.setup();
    await renderMarkets();

    await user.type(screen.getByRole("searchbox", { name: "Search stocks" }), "tsl");

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Tesla, Inc.")).toBeInTheDocument();
  });

  it("says so when nothing matches, and recovers", async () => {
    const user = userEvent.setup();
    await renderMarkets();

    await user.type(screen.getByRole("searchbox", { name: "Search stocks" }), "zzzz");
    expect(screen.getByText(/no stocks match/i).closest("[role=status]")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(20);
  });

  it("filters to gainers and to losers", async () => {
    const user = userEvent.setup();
    await renderMarkets();
    const quotes = server.market.quotes();
    const gainers = quotes.filter((q) => q.price > q.previousClose).map((q) => q.name);
    const losers = quotes.filter((q) => q.price < q.previousClose).map((q) => q.name);

    await user.click(screen.getByRole("button", { name: "Gainers" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(gainers.length);
    gainers.forEach((n) => expect(screen.getByText(n)).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Losers" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(losers.length);
    losers.forEach((n) => expect(screen.getByText(n)).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(20);
  });

  it("keeps a row in place when its price crosses the previous close under a filter", async () => {
    const user = userEvent.setup();
    await renderMarkets();
    await user.click(screen.getByRole("button", { name: "Gainers" }));
    const shown = screen.getAllByRole("listitem").length;
    const flip = server.market.quotes().find((q) => q.price > q.previousClose)!;

    for (let i = 0; i < 3000 && server.market.quote(flip.symbol)!.price >= flip.previousClose; i++) server.tick();
    expect(server.market.quote(flip.symbol)!.price).toBeLessThan(flip.previousClose);
    await waitFor(() => expect(within(row(flip.name)).getByText(priceOf(flip.symbol))).toBeInTheDocument());

    expect(screen.getAllByRole("listitem")).toHaveLength(shown);
  });
});
