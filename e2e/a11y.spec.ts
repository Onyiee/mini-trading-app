import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const scan = async (page: Page) => {
  // Reticle's dev overlay is not part of the app.
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
};

test.describe("accessibility scan (WCAG 2.2 AA)", () => {
  test("Markets", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Apple Inc.")).toBeVisible();
    await scan(page);
  });

  test("Markets while searching with no results", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("searchbox", { name: "Search stocks" }).fill("zzzz");
    await expect(page.getByText(/no stocks match/i)).toBeVisible();
    await scan(page);
  });

  test("Stock detail", async ({ page }) => {
    await page.goto("/stocks/TSLA");
    await expect(page.getByRole("img", { name: /price chart/i })).toBeVisible();
    await scan(page);
  });

  test("Watchlist, empty and with a stock", async ({ page }) => {
    await page.goto("/watchlist");
    await expect(page.getByText(/watchlist is empty/i)).toBeVisible();
    await scan(page);

    await page.goto("/");
    await page.getByRole("button", { name: "Star Apple Inc." }).click();
    await page.getByRole("link", { name: /^Watchlist/ }).click();
    await expect(page.getByRole("region", { name: "Watchlist" }).getByText("Apple Inc.")).toBeVisible();
    await scan(page);
  });
});

test("everything on Markets can be reached and used with the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Apple Inc.")).toBeVisible();

  await page.getByRole("link", { name: "Sarwa" }).focus();
  const order: string[] = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim() ?? ""));
  }
  expect(order.slice(0, 4)).toEqual(["Markets", "Watchlist", "All", "Gainers"]);

  const star = page.getByRole("button", { name: "Star Apple Inc." });
  await star.focus();
  await expect(star).toBeFocused();
  const outline = await star.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe("none"); // a visible focus ring
  await page.keyboard.press("Enter");
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(star).toHaveAttribute("aria-pressed", "false");
});

test("reduced motion switches animation off", async ({ page }) => {
  const durations = () =>
    page.evaluate(() => {
      const main = document.querySelector("main")!;
      const star = main.querySelector('button[aria-label^="Star"]')!;
      return [getComputedStyle(main).animationDuration, getComputedStyle(star).transitionDuration].map(parseFloat);
    });

  await page.goto("/");
  await expect(page.getByText("Apple Inc.")).toBeVisible();
  const normal = await durations();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await durations();

  for (const d of normal) expect(d).toBeGreaterThan(0.1);
  for (const d of reduced) expect(d).toBeLessThan(0.001);
});

test("the focus ring is DESIGN.md's 50%-alpha ring with a solid line inside it", async ({ page }) => {
  await page.goto("/");
  const star = page.getByRole("button", { name: "Star Apple Inc." });
  await star.focus();
  const { outlineWidth, boxShadow } = await star.evaluate((el) => getComputedStyle(el));
  expect(outlineWidth).toBe("1px");
  expect(boxShadow).toContain("3px"); // the halo, 2px beyond the line
  expect(boxShadow).toMatch(/0\.5/); // at 50% alpha
});

test.describe("touch targets on a 320px phone", () => {
  test.use({ viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true });

  for (const [path, ready] of [
    ["/", "Apple Inc."],
    ["/stocks/TSLA", "Tesla"],
    ["/watchlist", "Your watchlist is empty"],
  ]) {
    test(`every control on ${path} is at least 44 x 44`, async ({ page }) => {
      await page.goto(path!);
      await expect(page.getByText(ready!).first()).toBeVisible();
      expect(await tooSmall(page)).toEqual([]);
    });
  }
});

// A row's name link stretches over the whole row (after:inset-0), so the row is its real target.
const tooSmall = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("button, a[href], input")]
      .filter((el) => !el.closest("[aria-hidden=true]") && !el.classList.contains("sr-only"))
      .map((el) => ({ name: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim(), box: (el.closest("li") && el.matches("a") ? el.closest("li")! : el).getBoundingClientRect() }))
      .filter(({ box }) => box.width < 43.5 || box.height < 43.5)
      .map(({ name, box }) => `${name}: ${Math.round(box.width)}x${Math.round(box.height)}`),
  );

