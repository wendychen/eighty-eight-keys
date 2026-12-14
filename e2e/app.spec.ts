import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

const PAGES: [string, string | RegExp][] = [
  ["/", /Pick a song|Welcome back/],
  ["/lessons", "Lessons"],
  ["/lessons/middle-c", "Middle C and finger numbers"],
  ["/songs", "Songs"],
  ["/songs/gymnopedie-1", "Gymnopédie No. 1"],
  ["/play", "Free play"],
  ["/progress", "Your progress"],
  ["/no-such-page", "404"],
];

for (const [path, heading] of PAGES) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    expect(errors).toEqual([]);
  });
}

test("the song library filters by level", async ({ page }) => {
  await page.goto("/songs");
  await page.getByRole("radio", { name: "Hard" }).click();
  const cards = page.locator('a[href^="/songs/"]');
  expect(await cards.count()).toBeGreaterThan(3);
  await expect(cards.getByText("Beginner", { exact: true })).toHaveCount(0);
  await expect(cards.getByText("Hard", { exact: true }).first()).toBeVisible();
});

test("light theme by default; the choice survives a reload without a flash", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: /^Light theme/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  // The class must already be there before React runs.
  let classBeforeApp = "";
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      (window as unknown as { __cls: string }).__cls = document.documentElement.className;
    });
  });
  await page.reload();
  classBeforeApp = await page.evaluate(() => (window as unknown as { __cls: string }).__cls);
  expect(classBeforeApp).toContain("dark");
});

test("works offline after the first visit", async ({ page, context }) => {
  await page.goto("/");
  await page.mouse.click(5, 200); // loads the piano samples
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now controlled by the service worker
  await page.mouse.click(5, 200);
  await expect(page.getByText("Loading piano…")).toBeHidden({ timeout: 20_000 });

  await context.setOffline(true);
  await page.goto("/songs/prelude-in-c");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Prelude in C");
  await page.mouse.click(5, 200);
  await expect(page.getByText("Using basic sound")).toBeHidden();
  await context.setOffline(false);
});
