import { expect, test } from "@playwright/test";

test("Rock tab, open a song, Back: the Rock tab is still selected", async ({ page }) => {
  await page.goto("/songs");
  await page.getByRole("radio", { name: "Rock" }).click();
  await expect(page).toHaveURL(/\?style=rock$/);
  await page.locator('a[href="/songs/garage-riff"]').click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Garage Riff in E");

  await page.goBack();
  await expect(page.getByRole("radio", { name: "Rock" })).toHaveAttribute("aria-checked", "true");
  await expect(page.locator('a[href^="/songs/"]')).toHaveCount(5);
});

test("style and level filters survive a reload and can be shared as a link", async ({ page }) => {
  await page.goto("/songs?style=jazz&level=hard");
  await expect(page.getByRole("radio", { name: "Jazz & ragtime" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("radio", { name: "Hard" })).toHaveAttribute("aria-checked", "true");
  await page.reload();
  await expect(page.getByRole("radio", { name: "Hard" })).toHaveAttribute("aria-checked", "true");
  // Choosing tabs replaces the history entry instead of piling one up per click.
  await page.getByRole("radio", { name: "Everything" }).click();
  await page.getByRole("radio", { name: "Any level" }).click();
  await expect(page).toHaveURL(/\/songs$/);
});

test("Back returns to the same place in the song list; new pages open at the top", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/songs");
  const target = page.locator('a[href="/songs/minute-waltz"]');
  await target.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(500);

  await target.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Minute Waltz");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 5);
  await expect(target).toBeInViewport();
});

test("free play keyboard size is remembered", async ({ page }) => {
  await page.goto("/play");
  await page.getByRole("radio", { name: "2 octaves" }).click();
  await page.goto("/songs");
  await page.goto("/play");
  await expect(page.getByRole("radio", { name: "2 octaves" })).toHaveAttribute("aria-checked", "true");
});

test("a lesson returns to the same step after Back or reload", async ({ page }) => {
  await page.goto("/lessons/middle-c");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/step=2/);
  const onStep2 = async () => {
    await expect(page.getByText("Press middle C (C4).", { exact: true })).toBeVisible();
    // The lesson outline marks it as the current step.
    await expect(page.locator('[aria-current="step"]')).toContainText("Press middle C (C4).");
  };
  await page.reload();
  await onStep2();

  await page.getByRole("link", { name: "Songs" }).click();
  await page.goBack();
  await onStep2();
});

test("a song's fitted key placement never replaces yours, even if the tab closes mid-song", async ({ page }) => {
  await page.goto("/play");
  await page.getByRole("button", { name: "Right hand (Q row): octave up" }).click();
  await expect(page.getByText("Right hand (Q row): C5")).toBeVisible();

  // Canon moves the sections; leave by reloading another URL (no unmount clean-up runs).
  await page.goto("/songs/canon-in-d");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1500);
  await page.goto("/play");
  await expect(page.getByText("Right hand (Q row): C5")).toBeVisible();
  await expect(page.getByText("Left hand (Z row): C3")).toBeVisible();
});
