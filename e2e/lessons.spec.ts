import { expect, test } from "@playwright/test";
import { unlockAudio } from "./helpers";

test("complete the first lesson using laptop keys", async ({ page }) => {
  await page.goto("/lessons/meet-the-keyboard");
  await unlockAudio(page);
  // The text names the real key for middle C in the current layout.
  await expect(page.getByText(/it's the “Q” key/)).toHaveCount(0); // that's on step 4
  await page.getByRole("button", { name: "Continue" }).click();

  await page.keyboard.press("2"); // C#4: a black key in a group of two
  await expect(page.getByText("Yes, that's C♯!")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.keyboard.press("3"); // D#4: wrong group
  await expect(page.getByText("That's D♯. Look for F♯ or G♯ or A♯.")).toBeVisible();
  await page.keyboard.press("6"); // G#4
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/it's the “Q” key/)).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.keyboard.press("q"); // C4
  await page.keyboard.press("q"); // same C again: must be a different one
  await expect(page.getByText("You've found that one. Try a different one.")).toBeVisible();
  await page.keyboard.press("i"); // C5
  await page.keyboard.press("z"); // C3
  await page.getByRole("button", { name: "Finish lesson" }).click();
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();

  await page.goto("/lessons");
  await expect(page.getByLabel("Completed")).toHaveCount(1);
});

test("hold a chord", async ({ page }) => {
  await page.goto("/lessons/first-chords");
  await unlockAudio(page);
  await page.getByRole("button", { name: "Continue" }).click();
  for (const k of ["q", "e", "t"]) await page.keyboard.down(k);
  await expect(page.getByText("Lovely, that's the chord!")).toBeVisible();
  for (const k of ["q", "e", "t"]) await page.keyboard.up(k);
});
