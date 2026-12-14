import { expect, test } from "@playwright/test";
import { playFromLaptopKeys, setSpeed, unlockAudio } from "./helpers";

/**
 * Regression tests for notes with no laptop key: Canon in D's "D B D A G"
 * (B3) and Prelude in C. Every prompted note must have a key on the on-screen
 * piano, and pressing those keys must carry the song forward.
 */

test("Canon in D: both hands play from the laptop, including B3 in D–B–D–A–G", async ({ page }) => {
  await page.goto("/songs/canon-in-d");
  await unlockAudio(page);
  await setSpeed(page);
  await page.keyboard.press("Enter");

  const prompts = await playFromLaptopKeys(page, { until: (_p, notes) => notes.includes("B3") });
  expect(prompts.some((p) => p.includes("B3")), "reached the phrase with B3").toBe(true);
  // Both hands were asked for at once at some point.
  expect(prompts.some((p) => p.includes(" + "))).toBe(true);
  await expect(page.locator('[data-note="B3"]')).toHaveAttribute("data-shortcut", /.+/);
});

test("Prelude in C: the first bars play from the laptop with both hands", async ({ page }) => {
  await page.goto("/songs/prelude-in-c");
  await unlockAudio(page);
  await setSpeed(page);
  await page.keyboard.press("Enter");

  const prompts = await playFromLaptopKeys(page, { maxPrompts: 60 });
  expect(prompts.length).toBe(60);
});

test("one-hand practice of a two-hand piece still has keys for every note", async ({ page }) => {
  await page.goto("/songs/moonlight-sonata");
  await unlockAudio(page);
  await page.getByRole("radio", { name: "Left" }).click();
  await setSpeed(page);
  await page.keyboard.press("Enter");
  const prompts = await playFromLaptopKeys(page, { maxPrompts: 20 });
  expect(prompts.length).toBe(20);
});
