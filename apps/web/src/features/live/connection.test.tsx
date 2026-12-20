import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Suspense } from "react";
import { render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CLIENT_ID_HEADER } from "@sarwa/shared";
import { formatPrice } from "../../lib/format";
import { ChartBoundary } from "../stock/ChartBoundary";
import { renderApp, startTestServer, subscribed, type TestServer } from "../../test/render";

let server: TestServer;
beforeAll(async () => {
  server = await startTestServer();
});
afterAll(() => server.close());
afterEach(() => vi.restoreAllMocks());

const RECONNECT = { timeout: 10_000 };

describe("live connection", () => {
  it("says prices are paused when the connection drops, and resumes by itself", async () => {
    renderApp(server, "/");
    await screen.findByText("Apple Inc.");
    await waitFor(() => expect(subscribed(server, "AAPL")).toBe(true));
    expect(screen.queryByText(/prices are paused/i)).not.toBeInTheDocument();

    server.dropConnections();

    const notice = await screen.findByText(/prices are paused/i);
    expect(notice.closest("[role=status]")).not.toBeNull();
    expect(screen.getByTestId("app")).toHaveAttribute("data-feed", "lost");

    await waitFor(() => expect(screen.queryByText(/prices are paused/i)).not.toBeInTheDocument(), RECONNECT);
    expect(screen.getByTestId("app")).toHaveAttribute("data-feed", "live");
    await waitFor(() => expect(subscribed(server, "AAPL")).toBe(true));
    server.tick();
    await waitFor(() =>
      expect(within(screen.getByText("Apple Inc.").closest("li")!).getByText(formatPrice(server.market.quote("AAPL")!.price))).toBeInTheDocument(),
    );
  }, 20_000);

  it("catches up on a watchlist change it missed while offline", async () => {
    const clientId = crypto.randomUUID();
    renderApp(server, "/", { clientId });
    await screen.findByText("Apple Inc.");
    await waitFor(() => expect(subscribed(server, "AAPL")).toBe(true));

    server.dropConnections();
    await screen.findByText(/prices are paused/i);
    await fetch(`${server.url}/api/watchlist/AAPL`, { method: "PUT", headers: { [CLIENT_ID_HEADER]: clientId } });

    const nav = within(screen.getByRole("navigation", { name: "Primary" }));
    expect(await nav.findByText("(1 stock)", {}, RECONNECT)).toBeInTheDocument();
  }, 20_000);
});

describe("failed requests", () => {
  /** Fails every matching request until the returned function is called. */
  const failUntilHealed = (match: RegExp) => {
    const real = globalThis.fetch;
    let failing = true;
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) =>
      failing && match.test(String(input)) ? Promise.resolve(new Response("{}", { status: 500 })) : real(input, init),
    );
    return () => void (failing = false);
  };
  const SLOW = { timeout: 5000 }; // the query retries once before giving up

  it("offers a retry on the Markets screen", async () => {
    const user = userEvent.setup();
    const heal = failUntilHealed(/\/api\/stocks$/);
    renderApp(server, "/");

    expect(await screen.findByRole("alert", {}, SLOW)).toHaveTextContent(/could not load stocks/i);
    heal();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Apple Inc.")).toBeInTheDocument();
  });

  it("offers a retry on the detail screen", async () => {
    const user = userEvent.setup();
    const heal = failUntilHealed(/\/api\/stocks\/AAPL$/);
    renderApp(server, "/stocks/AAPL");

    expect(await screen.findByRole("alert", {}, SLOW)).toHaveTextContent(/could not load this stock/i);
    heal();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("heading", { level: 1, name: /Apple Inc\./ })).toBeInTheDocument();
  });

  it("offers a retry on the Watchlist screen", async () => {
    const user = userEvent.setup();
    const heal = failUntilHealed(/\/api\/watchlist$/);
    renderApp(server, "/watchlist");

    expect(await screen.findByRole("alert", {}, SLOW)).toHaveTextContent(/could not load your watchlist/i);
    heal();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText(/watchlist is empty/i)).toBeInTheDocument();
  });

  it("keeps the page usable when the chart fails to load", () => {
    const Broken = () => {
      throw new Error("chunk failed");
    };
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ChartBoundary>
        <Suspense fallback={null}>
          <Broken />
        </Suspense>
      </ChartBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(/chart couldn.t load/i);
  });
});
