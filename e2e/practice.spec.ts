import { expect, test } from "@playwright/test";
import { playFromLaptopKeys, trackErrors, unlockAudio } from "./helpers";

test("play Mary Had a Little Lamb start to finish in wait mode", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/songs/mary-had-a-little-lamb");
  await expect(page.getByText("Ready?")).toBeVisible();
  await unlockAudio(page);
  await page.keyboard.press("Enter");

  await playFromLaptopKeys(page);
  await expect(page.getByRole("button", { name: "Play again" })).toBeVisible();
  await expect(page.getByText("26/26")).toBeVisible();
  await expect(page.getByLabel("3 of 3 stars").first()).toBeVisible();

  // Saved to progress.
  await page.goto("/progress");
  await expect(page.getByRole("link", { name: "Mary Had a Little Lamb" })).toBeVisible();
  await expect(page.getByText("1 day").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("a wrong key is counted and flashed", async ({ page }) => {
  await page.goto("/songs/mary-had-a-little-lamb");
  await unlockAudio(page);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("practice-status")).toHaveText(/^Play E4/, { timeout: 15_000 });
  const wrongKey = (await page.locator('[data-note="G4"]').getAttribute("data-shortcut"))!.toLowerCase();
  await page.keyboard.press(wrongKey);
  await expect(page.locator('[data-mark="wrong"]')).toHaveCount(1);
});

test("play-along mode keeps time and reports missed notes", async ({ page }) => {
  await page.goto("/songs/twinkle-twinkle");
  await page.getByRole("radio", { name: "Play along" }).click();
  await page.getByRole("slider", { name: "Speed" }).focus();
  await page.keyboard.press("End");
  await page.getByRole("button", { name: "Start" }).first().click();
  await expect(page.getByRole("button", { name: "Play again" })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/^0\/\d+$/)).toBeVisible();
  await expect(page.getByText("Good start! Try Wait mode or a slower speed, then go again.")).toBeVisible();
});

test("Enter starts and pauses; restart returns to the count-in", async ({ page }) => {
  await page.goto("/songs/ode-to-joy");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Paused")).toBeVisible();
  await page.getByRole("button", { name: "Restart" }).click();
  await expect(page.getByTestId("practice-status")).toHaveText("Get ready…");
});

test("complete pieces show their length and score source", async ({ page }) => {
  await page.goto("/songs/fur-elise");
  await expect(page.getByText(/126 bars/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Score: Mutopia Project/ })).toHaveAttribute("href", /mutopiaproject\.org/);
});
