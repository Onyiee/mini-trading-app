import { expect, test } from "@playwright/test";

test("markets screen lists stocks whose prices move live", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Markets" })).toBeVisible();
  const rows = page.getByRole("region", { name: "Stocks" }).getByRole("listitem");
  await expect(rows).toHaveCount(20);

  const apple = rows.filter({ hasText: "Apple Inc." });
  const first = await apple.textContent();
  await expect.poll(() => apple.textContent(), { timeout: 10_000 }).not.toBe(first);
});

test("search narrows the list", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("searchbox", { name: "Search stocks" }).fill("nvda");

  await expect(page.getByRole("region", { name: "Stocks" }).getByRole("listitem")).toHaveCount(1);
});
