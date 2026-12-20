import { expect, test } from "@playwright/test";

test("markets screen shows stocks from the API", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Markets" })).toBeVisible();
  await expect(page.getByText("Apple Inc.")).toBeVisible();
});
