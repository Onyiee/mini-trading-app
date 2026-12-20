import { expect, test, type Page } from "@playwright/test";

// Layout shift on a slow connection: the API is delayed so content arrives late, as it would on a bad network.
const API_DELAY_MS = 700;
const MAX_SHIFT = 0.01; // Google's "good" threshold is 0.1; this app has no reason to move at all.

async function measureShift(page: Page, path: string, ready: () => Promise<unknown>) {
  await page.addInitScript(() => {
    const w = window as unknown as { __shift: number; __culprits: string[] };
    w.__shift = 0;
    w.__culprits = [];
    type Entry = { value: number; hadRecentInput: boolean; sources: { node?: Element }[] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as Entry[]) {
        if (entry.hadRecentInput) continue;
        w.__shift += entry.value;
        const names = entry.sources.map((src) => (src.node ? src.node.nodeName + "." + String((src.node as HTMLElement).className).slice(0, 40) : "?"));
        w.__culprits.push(entry.value.toFixed(3) + " " + names.join(", "));
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.route("**/api/**", async (route) => {
    await new Promise((r) => setTimeout(r, API_DELAY_MS));
    await route.continue();
  });
  await page.goto(path);
  await ready();
  // Live ticks keep arriving; give them time to cause shifts if they are going to.
  await page.waitForTimeout(2500);
  return page.evaluate(() => {
    const w = window as unknown as { __shift: number; __culprits: string[] };
    return { shift: w.__shift, culprits: w.__culprits };
  });
}

for (const viewport of [
  { name: "phone", width: 390, height: 800 },
  { name: "desktop", width: 1280, height: 800 },
]) {
  test.describe(`layout shift at ${viewport.name} width`, () => {
    test.use({ viewport });

    test("Markets", async ({ page }) => {
      const result = await measureShift(page, "/", () => expect(page.getByText("Apple Inc.")).toBeVisible());
      expect(result.shift, result.culprits.join(" | ")).toBeLessThan(MAX_SHIFT);
    });

    test("Stock detail", async ({ page }) => {
      const result = await measureShift(page, "/stocks/TSLA", () => expect(page.getByRole("img", { name: /price chart/i })).toBeVisible());
      expect(result.shift, result.culprits.join(" | ")).toBeLessThan(MAX_SHIFT);
    });

    test("Watchlist", async ({ page }) => {
      const result = await measureShift(page, "/watchlist", () => expect(page.getByText(/watchlist is empty/i)).toBeVisible());
      expect(result.shift, result.culprits.join(" | ")).toBeLessThan(MAX_SHIFT);
    });
  });
}
