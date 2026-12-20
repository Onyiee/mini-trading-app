import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CLIENT_ID_HEADER, WatchlistSchema } from "@sarwa/shared";
import { formatPrice } from "../../lib/format";
import { renderApp, startTestServer, subscribed, type TestServer } from "../../test/render";

let server: TestServer;
beforeAll(async () => {
  server = await startTestServer();
});
afterAll(() => server.close());
afterEach(() => vi.restoreAllMocks());

const newId = () => crypto.randomUUID();
const saved = async (clientId: string) =>
  WatchlistSchema.parse(await (await fetch(`${server.url}/api/watchlist`, { headers: { [CLIENT_ID_HEADER]: clientId } })).json()).symbols;
const star = (name: string) => screen.findByRole("button", { name: `Watch ${name}` });

describe("starring from the Markets list", () => {
  it("takes effect on screen and is saved on the server", async () => {
    const user = userEvent.setup();
    const clientId = newId();
    renderApp(server, "/", { clientId });

    const button = await star("Apple Inc.");
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    await waitFor(async () => expect(await saved(clientId)).toEqual(["AAPL"]));
  });

  it("rolls back and explains when saving fails", async () => {
    const user = userEvent.setup();
    const real = globalThis.fetch;
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) =>
      init?.method === "PUT" ? Promise.resolve(new Response("{}", { status: 500 })) : real(input, init),
    );
    renderApp(server, "/");

    const button = await star("Apple Inc.");
    await user.click(button);

    expect(await screen.findByText(/couldn.t update your watchlist/i)).toBeInTheDocument();
    await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "false"));
  });
});

describe("Watchlist screen", () => {
  it("shows only starred stocks, with live prices", async () => {
    const user = userEvent.setup();
    const clientId = newId();
    renderApp(server, "/", { clientId });
    await user.click(await star("Apple Inc."));
    await user.click(await star("Tesla, Inc."));
    await user.click(screen.getByRole("link", { name: /^Watchlist/ }));

    expect(await screen.findByRole("heading", { name: "Watchlist" })).toBeInTheDocument();
    const list = within(await screen.findByRole("region", { name: "Watchlist" }));
    await waitFor(() => expect(list.getAllByRole("listitem")).toHaveLength(2));
    expect(list.getByText("Apple Inc.")).toBeInTheDocument();
    expect(list.getByText("Tesla, Inc.")).toBeInTheDocument();
    expect(list.queryByText("Microsoft Corporation")).not.toBeInTheDocument();

    await waitFor(() => expect(subscribed(server, "AAPL")).toBe(true));
    server.tick();
    await waitFor(() => expect(list.getByText(formatPrice(server.market.quote("AAPL")!.price))).toBeInTheDocument());
  });

  it("shows an empty state that leads back to the markets", async () => {
    const user = userEvent.setup();
    renderApp(server, "/watchlist");

    expect(await screen.findByText(/watchlist is empty/i)).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /browse markets/i }));

    expect(await screen.findByRole("heading", { name: "Markets" })).toBeInTheDocument();
  });

  it("counts the starred stocks in the navigation", async () => {
    const user = userEvent.setup();
    renderApp(server, "/");
    const nav = within(screen.getByRole("navigation", { name: "Primary" }));
    expect(nav.queryByText(/\(\d+ stocks?\)/)).not.toBeInTheDocument();

    await user.click(await star("Apple Inc."));
    await user.click(await star("Tesla, Inc."));

    expect(await nav.findByText("(2 stocks)")).toBeInTheDocument();
  });

  it("is still there after a reload", async () => {
    const user = userEvent.setup();
    const clientId = newId();
    const first = renderApp(server, "/", { clientId });
    await user.click(await star("Apple Inc."));
    await waitFor(async () => expect(await saved(clientId)).toEqual(["AAPL"]));
    first.unmount();

    renderApp(server, "/watchlist", { clientId });

    expect(await screen.findByText("Apple Inc.")).toBeInTheDocument();
  });

  it("is private to each client", async () => {
    const user = userEvent.setup();
    renderApp(server, "/");
    await user.click(await star("Apple Inc."));
    await waitFor(() => expect(screen.getByRole("button", { name: "Watch Apple Inc." })).toHaveAttribute("aria-pressed", "true"));

    renderApp(server, "/watchlist", { clientId: newId() });

    expect((await screen.findAllByText(/watchlist is empty/i)).length).toBeGreaterThan(0);
  });
});

describe("consistency across the app", () => {
  it("lets you undo a removal made on the Watchlist screen, where the row disappears", async () => {
    const user = userEvent.setup();
    const clientId = newId();
    renderApp(server, "/", { clientId });
    await user.click(await star("Apple Inc."));
    await user.click(screen.getByRole("link", { name: /^Watchlist/ }));
    const region = await screen.findByRole("region", { name: "Watchlist" });

    await user.click(await within(region).findByRole("button", { name: "Watch Apple Inc." }));
    expect(await screen.findByText(/watchlist is empty/i)).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Undo" }));

    expect(await within(await screen.findByRole("region", { name: "Watchlist" })).findByText("Apple Inc.")).toBeInTheDocument();
    await waitFor(async () => expect(await saved(clientId)).toEqual(["AAPL"]));
  });

  it("has a labelled Watch control on the detail page that agrees with the list and the Watchlist", async () => {
    const user = userEvent.setup();
    renderApp(server, "/stocks/AAPL");

    await user.click(await screen.findByRole("button", { name: "Watch" }));
    expect(await screen.findByRole("button", { name: "Watching" })).toBeInTheDocument();

    await user.click(within(screen.getByRole("main")).getByRole("link", { name: "Markets" }));
    expect(await star("Apple Inc.")).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("link", { name: /^Watchlist/ }));
    expect(await screen.findByText("Apple Inc.")).toBeInTheDocument();

    await user.click(await star("Apple Inc."));
    expect(await screen.findByText(/watchlist is empty/i)).toBeInTheDocument();
  });

  it("mirrors a change into another tab of the same client", async () => {
    const user = userEvent.setup();
    const clientId = newId();
    const tabOne = renderApp(server, "/", { clientId });
    const tabTwo = renderApp(server, "/watchlist", { clientId });
    expect(await within(tabTwo.container).findByText(/watchlist is empty/i)).toBeInTheDocument();

    await user.click(await within(tabOne.container).findByRole("button", { name: "Watch Apple Inc." }));

    expect(await within(tabTwo.container).findByText("Apple Inc.")).toBeInTheDocument();
  });

  it("confirms starring, and un-starring can be undone", async () => {
    const user = userEvent.setup();
    const clientId = newId();
    renderApp(server, "/", { clientId });

    const button = await star("Apple Inc.");
    await user.click(button);
    expect(await screen.findByText("Added Apple Inc. to your watchlist")).toBeInTheDocument();

    await user.click(button);
    expect(await screen.findByText("Removed Apple Inc. from your watchlist")).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "true"));
    await waitFor(async () => expect(await saved(clientId)).toEqual(["AAPL"]));
  });
});
