import { expect, test } from "@playwright/test";
import { trackErrors, unlockAudio } from "./helpers";

/** Regression tests for issues found in code review. */

test("resizing during a song keeps the falling notes and throws nothing", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/songs/fur-elise");
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.setViewportSize({ width: 1300, height: 850 });
  await page.waitForTimeout(300);
  // The canvas was repainted after the resize: some pixels are drawn.
  const painted = await page.locator("canvas").evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) return true;
    return false;
  });
  expect(painted).toBe(true);
  expect(errors).toEqual([]);
});

test("Space presses a control reached with Tab, but is the sustain pedal after a mouse click", async ({ page }) => {
  await page.goto("/play");
  const pedal = page.getByRole("button", { name: /Sustain pedal/ });
  const names = page.getByRole("switch", { name: "Note names" });

  // Keyboard: focus the switch with Tab, Space toggles it.
  await names.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(names).toBeFocused();
  const before = await names.getAttribute("aria-checked");
  await page.keyboard.press("Space");
  await expect(names).not.toHaveAttribute("aria-checked", before!);
  await expect(pedal).toHaveAttribute("aria-pressed", "false");

  // Mouse: click another control (focus moves without the keyboard flag), then hold Space: that's the pedal.
  await page.getByRole("switch", { name: "Keyboard letters" }).click();
  await page.keyboard.down("Space");
  await expect(pedal).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.up("Space");
  await expect(pedal).toHaveAttribute("aria-pressed", "false");
});

test("your Free play octaves survive opening a song and a lesson", async ({ page }) => {
  await page.goto("/play");
  await page.getByRole("button", { name: "Right hand (Q row): octave up" }).click();
  await page.getByRole("button", { name: "Left hand (Z row): octave down" }).click();
  await expect(page.getByText("Right hand (Q row): C5")).toBeVisible();

  await page.getByRole("link", { name: "Songs" }).click();
  await page.locator('a[href="/songs/canon-in-d"]').click();
  await page.keyboard.press("Enter"); // start, so the sections follow the music
  await page.waitForTimeout(1500);
  await page.getByRole("link", { name: "Lessons" }).click();
  await page.locator('a[href="/lessons/middle-c"]').click();
  await page.getByRole("link", { name: "Free play" }).click();

  await expect(page.getByText("Right hand (Q row): C5")).toBeVisible();
  await expect(page.getByText("Left hand (Z row): C2")).toBeVisible();
});

test("a lesson find step accepts two notes that arrive at the same moment", async ({ page }) => {
  await page.goto("/lessons/note-names");
  await unlockAudio(page);
  await page.getByRole("button", { name: "Continue" }).click(); // to "Press a D, then an F, then an A"
  // Both key presses dispatched in one task, like a chord from a MIDI keyboard.
  await page.evaluate(() => {
    for (const code of ["KeyW", "KeyR"]) window.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
  });
  await expect(page.getByText("Yes, that's F!")).toBeVisible();
  await page.keyboard.press("y"); // A4
  await expect(page.getByRole("button", { name: "Continue" })).toBeEnabled();
});

test("octave buttons agree with the arrow keys at the top of the keyboard", async ({ page }) => {
  await page.goto("/play");
  const up = page.getByRole("button", { name: "Right hand (Q row): octave up" });
  for (let i = 0; i < 6 && (await up.isEnabled()); i++) await up.click();
  await expect(up).toBeDisabled();
  const label = await page.getByText(/^Right hand \(Q row\): /).innerText();
  await page.keyboard.press("ArrowUp"); // must not move by a non-octave step
  await expect(page.getByText(/^Right hand \(Q row\): /)).toHaveText(label);
});
