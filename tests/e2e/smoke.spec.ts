import { test, expect } from "@playwright/test";

test("home renders and articles flow opens a post", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Jordan Garcia/);
  await expect(page.locator("h1")).toHaveText(
    "Jordan Garcia — Senior Software Engineer",
  );

  await page.goto("/articles");
  await expect(page.locator("h1")).toHaveText("Articles by Jordan Garcia");
  const firstArticle = page.locator('a[href^="/articles/"]').first();
  await expect(firstArticle).toBeVisible();
  await firstArticle.click();
  await expect(page).toHaveURL(/\/articles\/[^/]+$/);
  await expect(page.locator("main h1")).toBeVisible();
});

test("home is prerendered, and ?ui=opencode still opens that skin", async ({
  page,
  request,
}) => {
  const home = await request.get("/");
  expect(home.headers()["cache-control"]).toContain("s-maxage");

  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?ui=opencode");
  await expect(page.locator('[data-variant="opencode"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test("home and articles have no horizontal overflow on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/articles"]) {
    await page.goto(path);
    const dims = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(dims.scrollWidth).toBe(dims.clientWidth);
  }
});
