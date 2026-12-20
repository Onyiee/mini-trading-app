import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { dayChange, HistorySchema } from "@sarwa/shared";
import { formatPercent, formatPrice } from "../../lib/format";
import { renderApp, startTestServer, subscribed, type TestServer } from "../../test/render";

let server: TestServer;
beforeAll(async () => {
  server = await startTestServer();
});
afterAll(() => server.close());

const aapl = () => server.market.quote("AAPL")!;

async function openStock(route = "/stocks/AAPL") {
  renderApp(server, route);
  await screen.findByRole("heading", { level: 1, name: /Apple Inc\./ });
  await waitFor(() => expect(subscribed(server, "AAPL")).toBe(true));
}

describe("Stock detail screen", () => {
  it("opens from the Markets list", async () => {
    const user = userEvent.setup();
    renderApp(server, "/");

    await user.click(await screen.findByText("Apple Inc."));

    expect(await screen.findByRole("heading", { level: 1, name: /Apple Inc\./ })).toBeInTheDocument();
  });

  it("shows the live price, key figures and description", async () => {
    await openStock();

    expect(screen.getByTestId("price")).toHaveTextContent(formatPrice(aapl().price));
    const figures = within(screen.getByRole("region", { name: "Key figures" }));
    expect(figures.getByText("Previous close")).toBeInTheDocument();
    expect(figures.getByText(formatPrice(aapl().previousClose))).toBeInTheDocument();
    expect(figures.getByText("Market cap")).toBeInTheDocument();
    expect(figures.getByText("$2.95T")).toBeInTheDocument();
    expect(figures.getByText("Technology")).toBeInTheDocument();
    expect(screen.getByText(/Designs consumer devices/)).toBeInTheDocument();
  });

  it("follows the live price, and listens only to this stock", async () => {
    await openStock();

    server.tick();

    await waitFor(() => expect(screen.getByTestId("price")).toHaveTextContent(formatPrice(aapl().price)));
    expect(server.subscriberCount("MSFT")).toBe(0);
  });

  it("charts the selected period, ending at the live price, with a matching headline change", async () => {
    const user = userEvent.setup();
    await openStock();

    await user.click(screen.getByRole("button", { name: "1W" }));

    const history = HistorySchema.parse(await (await fetch(`${server.url}/api/stocks/AAPL/history?period=1W`)).json());
    const start = history.points[0]!.price;
    const end = aapl().price;
    const percent = ((end - start) / start) * 100;
    const chart = await screen.findByRole("img", { name: /^1W price chart/ });
    expect(chart).toHaveAccessibleName(`1W price chart. From ${formatPrice(start)} to ${formatPrice(end)}, ${end >= start ? "up" : "down"} ${Math.abs(percent).toFixed(2)}%.`);
    expect(screen.getByRole("button", { name: "1W" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("period-change")).toHaveTextContent(formatPercent(percent));
  });

  it("starts on 1D, where the headline change is the day change", async () => {
    await openStock();
    const { percent } = dayChange(aapl().price, aapl().previousClose);

    expect(await screen.findByRole("img", { name: /^1D price chart/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1D" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("period-change")).toHaveTextContent(formatPercent(percent));
  });

  it("keeps the chart's last point equal to the live price as ticks arrive", async () => {
    await openStock();
    await screen.findByRole("img", { name: /^1D price chart/ });

    server.tick();

    await waitFor(() =>
      expect(screen.getByRole("img", { name: /^1D price chart/ })).toHaveAccessibleName(
        new RegExp(`to ${formatPrice(aapl().price).replace("$", "\\$")},`),
      ),
    );
  });

  it("explains an unknown symbol and offers a way back", async () => {
    const user = userEvent.setup();
    renderApp(server, "/stocks/ZZZZ");

    expect(await screen.findByRole("heading", { name: /couldn.t find that stock/i })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /back to markets/i }));

    expect(await screen.findByRole("heading", { name: "Markets" })).toBeInTheDocument();
  });

  it("explains an unknown page", async () => {
    renderApp(server, "/nowhere");

    expect(await screen.findByRole("heading", { name: /page not found/i })).toBeInTheDocument();
  });

  it("always offers a way back to the list", async () => {
    const user = userEvent.setup();
    await openStock();

    await user.click(within(screen.getByRole("main")).getByRole("link", { name: /markets/i }));

    expect(await screen.findByRole("heading", { name: "Markets" })).toBeInTheDocument();
  });
});
