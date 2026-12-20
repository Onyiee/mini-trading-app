import { expect, test, type Page } from "@playwright/test";

// Blocking socket.io leaves the REST API working, so the feed reports "lost" while the page stays usable.
const loseFeed = (page: Page) => page.route(/socket\.io/, (route) => route.abort());

const box = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;
const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const width of [320, 375]) {
  test.describe(`prices-paused pill at ${width}px`, () => {
    test.use({ viewport: { width, height: 700 }, hasTouch: true, isMobile: true });

    test("sits at the bottom, covers no control, and leaves the back link usable", async ({ page }) => {
      await loseFeed(page);
      await page.goto("/stocks/TSLA");
      const pill = page.getByRole("status").filter({ hasText: "Prices paused" });
      await expect(pill).toBeVisible();

      const p = (await pill.boundingBox())!;
      expect(p.y + p.height).toBeGreaterThan(700 - 40); // bottom of the viewport
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + p.width).toBeLessThanOrEqual(width);
      expect(p.height).toBeLessThan(44); // one line

      for (const control of await page.locator("main a, main button, header a").all()) {
        const c = await control.boundingBox();
        if (c) expect(overlaps(p, c), `pill covers ${await control.innerText()}`).toBe(false);
      }

      await page.locator("main").getByRole("link", { name: "Markets" }).click(); // the real tap, so a covering pill would fail it
      await expect(page).toHaveURL("/");
    });

    test("toasts appear above the pill, not on it", async ({ page }) => {
      await loseFeed(page);
      await page.goto("/");
      await expect(page.getByRole("status").filter({ hasText: "Prices paused" })).toBeVisible();

      await page.getByRole("button", { name: "Star Apple Inc." }).click();
      const toast = page.locator("[data-sonner-toast]").first();
      await expect(toast).toBeVisible();
      await page.waitForTimeout(500); // let it finish sliding in
      const t = (await toast.boundingBox())!;
      const p = (await page.getByRole("status").filter({ hasText: "Prices paused" }).boundingBox())!;
      expect(overlaps(t, p)).toBe(false);
      expect(t.y + t.height).toBeLessThanOrEqual(p.y);
      await page.getByRole("button", { name: "Star Apple Inc." }).click(); // leave a clean slate for the shared server
    });
  });
}

test("on desktop the pill stays below the header, as before", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await loseFeed(page);
  await page.goto("/stocks/TSLA");
  const pill = page.getByRole("status").filter({ hasText: "Prices paused" });
  await expect(pill).toBeVisible();

  const p = (await pill.boundingBox())!;
  expect(p.y).toBe(80);
  expect(p.x + p.width / 2).toBeCloseTo(640, -1); // centred
  expect(overlaps(p, await box(page, "main a"))).toBe(false);
});

test.describe("content can scroll clear of the pill on a phone", () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });

  test("the end of the page and a keyboard-focused row both end up above it", async ({ page }) => {
    await loseFeed(page);
    await page.goto("/");
    const pill = page.getByRole("status").filter({ hasText: "Prices paused" });
    await expect(pill).toBeVisible();
    const pillTop = async () => (await pill.boundingBox())!.y;

    // Tabbing scrolls each control in just far enough, which would leave the ones at the bottom edge under the pill.
    await page.getByRole("button", { name: "Star Apple Inc." }).focus();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => {
        const r = document.activeElement!.getBoundingClientRect();
        return { bottom: r.bottom, label: document.activeElement!.getAttribute("aria-label") ?? "" };
      });
      expect(focused.bottom, `${focused.label} is under the pill`).toBeLessThanOrEqual(await pillTop());
    }

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // Bottom of the footer's text, not of its padding.
    const lastLine = await page.locator("footer").evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().bottom;
    });
    expect(lastLine).toBeLessThanOrEqual(await pillTop());
  });
});
