import { expect, test } from "@playwright/test";
import { unlockAudio } from "./helpers";

const pressed = (page: import("@playwright/test").Page) =>
  page.locator("[data-pressed]").evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.note));

test.describe("free play", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/play");
    await unlockAudio(page);
  });

  test("two-hand layout: Z plays the left hand, Q the right; arrows shift each hand", async ({ page }) => {
    await page.keyboard.down("z");
    await page.keyboard.down("q");
    expect(await pressed(page)).toEqual(["C3", "C4"]);
    await page.keyboard.up("z");
    await page.keyboard.up("q");

    await page.keyboard.press("ArrowUp");
    await page.keyboard.down("q");
    expect(await pressed(page)).toEqual(["C5"]);
    await page.keyboard.up("q");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.down("z");
    expect(await pressed(page)).toEqual(["C2"]);
    await page.keyboard.up("z");
  });

  test("holding a triad names the chord", async ({ page }) => {
    for (const k of ["q", "e", "t"]) await page.keyboard.down(k); // C4 E4 G4
    await expect(page.getByText("C", { exact: true }).first()).toBeVisible();
    for (const k of ["q", "e", "t"]) await page.keyboard.up(k);
  });

  test("one-row layout maps the home row from C4", async ({ page }) => {
    await page.getByRole("radio", { name: "One-row layout" }).click();
    await page.keyboard.down("a");
    await page.keyboard.down("k");
    expect(await pressed(page)).toEqual(["C4", "C5"]);
    await page.keyboard.up("a");
    await page.keyboard.up("k");
  });

  test("mouse glides from key to key", async ({ page }) => {
    const c4 = await page.locator('[data-note="C4"]').boundingBox();
    await page.mouse.move(c4!.x + c4!.width / 2, c4!.y + c4!.height - 15);
    await page.mouse.down();
    expect(await pressed(page)).toEqual(["C4"]);
    await page.mouse.move(c4!.x + c4!.width * 1.5, c4!.y + c4!.height - 15, { steps: 4 });
    expect(await pressed(page)).toEqual(["D4"]);
    await page.mouse.up();
    expect(await pressed(page)).toEqual([]);
  });

  test("piano samples load", async ({ page }) => {
    await expect(page.getByText("Loading piano…")).toBeHidden({ timeout: 20_000 });
    await expect(page.getByText("Using basic sound")).toBeHidden();
  });
});
