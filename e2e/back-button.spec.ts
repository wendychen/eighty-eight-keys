import { expect, test } from "@playwright/test";

const backArrow = (page: import("@playwright/test").Page) => page.getByRole("link", { name: "Back", exact: true });

test("Rock tab → Stadium Anthem in D → back arrow: the Rock tab, at the same scroll position", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/songs");
  await page.getByRole("radio", { name: "Rock" }).click();
  const song = page.locator('a[href="/songs/stadium-anthem"]');
  await song.scrollIntoViewIfNeeded();
  const scrolled = await page.evaluate(() => window.scrollY);
  await song.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Stadium Anthem in D");

  await backArrow(page).click();
  await expect(page).toHaveURL(/\/songs\?style=rock$/);
  await expect(page.getByRole("radio", { name: "Rock" })).toHaveAttribute("aria-checked", "true");
  await expect(page.locator('a[href^="/songs/"]')).toHaveCount(5);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrolled - 5);
});

test("a song opened from Home goes back to Home", async ({ page }) => {
  await page.goto("/");
  await page.locator('main a[href^="/songs/"]').first().click();
  await expect(page).toHaveURL(/\/songs\/.+/);
  await backArrow(page).click();
  await expect(page).toHaveURL(/\/$/);
});

test("a song opened directly (new tab, shared link) goes back to the song list", async ({ page }) => {
  await page.goto("/songs/stadium-anthem");
  await backArrow(page).click();
  await expect(page).toHaveURL(/\/songs$/);
});

test("'Next song' replaces the song, so Back still returns to the filtered list", async ({ page }) => {
  await page.goto("/songs?level=beginner");
  await page.locator('a[href="/songs/mary-had-a-little-lamb"]').click();
  // Play along at top speed without playing: the song finishes and the results offer the next song.
  await page.getByRole("radio", { name: "Play along" }).click();
  await page.getByRole("slider", { name: "Speed" }).focus();
  await page.keyboard.press("End");
  await page.getByRole("button", { name: "Start" }).first().click();
  await page.getByRole("button", { name: /^Next: Twinkle/ }).click({ timeout: 60_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twinkle, Twinkle, Little Star");

  await backArrow(page).click();
  await expect(page).toHaveURL(/\/songs\?level=beginner$/);
  await expect(page.getByRole("radio", { name: "Beginner" })).toHaveAttribute("aria-checked", "true");
});

test("a lesson goes back to the lesson list even after moving through its steps", async ({ page }) => {
  await page.goto("/lessons");
  await page.locator('a[href="/lessons/middle-c"]').click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/step=2/);
  await backArrow(page).click();
  await expect(page).toHaveURL(/\/lessons$/);
});

test("a lesson opened directly goes back to the lesson list, not out of the app", async ({ page }) => {
  await page.goto("/lessons/middle-c");
  await page.getByRole("button", { name: "Continue" }).click(); // replaces the history entry
  await backArrow(page).click();
  await expect(page).toHaveURL(/\/lessons$/);
});
