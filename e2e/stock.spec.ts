import { expect, test } from "@playwright/test";

test("open a stock, switch periods and read a point on the chart", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Apple Inc." }).click();

  await expect(page).toHaveURL(/\/stocks\/AAPL$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Apple Inc.");
  await expect(page.getByTestId("period-change")).toContainText("Today");

  await page.getByRole("button", { name: "1Y" }).click();
  await expect(page.getByTestId("period-change")).toContainText("Past year");
  await expect(page.getByRole("img", { name: /^1Y price chart/ })).toBeVisible();

  const chart = page.locator(".recharts-surface");
  await expect(chart).toBeVisible();
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator(".recharts-tooltip-wrapper")).toContainText("$");
});

test("an unknown stock explains itself and links back", async ({ page }) => {
  await page.goto("/stocks/ZZZZ");

  await expect(page.getByRole("heading", { name: /couldn.t find that stock/i })).toBeVisible();
  await page.getByRole("link", { name: "Back to markets" }).click();
  await expect(page.getByRole("heading", { name: "Markets" })).toBeVisible();
});
