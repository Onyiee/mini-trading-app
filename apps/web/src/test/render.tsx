import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { inject } from "vitest";
import { App } from "../app/App";
import { AppProviders } from "../app/providers";

export function renderApp(route = "/") {
  return render(
    <AppProviders apiBase={`${inject("apiUrl")}/api`}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </AppProviders>,
  );
}
