import { expect, test } from "@playwright/test";

test("star a stock, see it on the watchlist, keep it across a reload, undo a removal", async ({ page }) => {
  await page.goto("/");
  const watch = page.getByRole("button", { name: "Watch Apple Inc." });
  await expect(watch).toHaveAttribute("aria-pressed", "false");

  await watch.click();
  await expect(watch).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Added Apple Inc. to your watchlist")).toBeVisible();

  await page.getByRole("link", { name: /^Watchlist/ }).click();
  const region = page.getByRole("region", { name: "Watchlist" });
  await expect(region.getByText("Apple Inc.")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("region", { name: "Watchlist" }).getByText("Apple Inc.")).toBeVisible();

  await page.getByRole("button", { name: "Watch Apple Inc." }).click();
  await expect(page.getByText(/watchlist is empty/i)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("region", { name: "Watchlist" }).getByText("Apple Inc.")).toBeVisible();
});

test("the same watchlist appears in a second tab, live", async ({ context }) => {
  const one = await context.newPage();
  const two = await context.newPage();
  await one.goto("/");
  await two.goto("/watchlist");
  await expect(two.getByText(/watchlist is empty/i)).toBeVisible();

  await one.getByRole("button", { name: "Watch Tesla, Inc." }).click();

  await expect(two.getByRole("region", { name: "Watchlist" }).getByText("Tesla, Inc.")).toBeVisible();
  await one.getByRole("button", { name: "Watch Tesla, Inc." }).click(); // leave a clean slate for the shared server
  await expect(two.getByText(/watchlist is empty/i)).toBeVisible();
});

test("the detail page has a labelled Watch control", async ({ page }) => {
  await page.goto("/stocks/MSFT");

  await page.getByRole("button", { name: "Watch", exact: true }).click();
  await expect(page.getByRole("button", { name: "Watching" })).toBeVisible();

  await page.getByRole("button", { name: "Watching" }).click();
  await expect(page.getByRole("button", { name: "Watch", exact: true })).toBeVisible();
});
