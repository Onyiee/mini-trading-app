import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "../../test/render";

describe("Markets screen", () => {
  it("lists stocks fetched from the API", async () => {
    renderApp("/");

    expect(await screen.findByText("Apple Inc.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Markets" })).toBeInTheDocument();
  });
});
