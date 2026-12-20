import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { startServer } from "@sarwa/api";
import { App } from "../app/App";
import { AppProviders } from "../app/providers";

export type TestServer = Awaited<ReturnType<typeof startServer>>;

/** Starts the real API (manual ticks, fixed seed) for one test file. */
export const startTestServer = (seed = 7) => startServer({ tickMs: 0, seed });

export function renderApp(server: TestServer, route = "/") {
  return render(
    <AppProviders apiBase={`${server.url}/api`} socketUrl={server.url}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </AppProviders>,
  );
}

/** A live subscription exists once the server has joined the socket to the symbol's room. */
export const subscribed = (server: TestServer, symbol: string) => server.subscriberCount(symbol) > 0;
