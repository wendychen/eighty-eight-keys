import { expect, test } from "@playwright/test";

for (const path of ["/", "/lessons", "/songs", "/songs/minuet-in-g", "/play", "/progress", "/credits"]) {
  test(`${path} fits a phone screen`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("practice options fold away on phones", async ({ page }) => {
  await page.goto("/songs/minuet-in-g");
  const toggle = page.getByRole("button", { name: /Practice options/ });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("slider", { name: "Speed" })).toBeHidden();
  await toggle.click();
  await expect(page.getByRole("slider", { name: "Speed" })).toBeVisible();
});

test("touching a key plays it", async ({ page }) => {
  await page.goto("/play");
  const key = page.locator('[data-note="C4"]');
  await key.scrollIntoViewIfNeeded();
  const box = await key.boundingBox();
  await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height - 10);
  await expect(page.locator("[aria-live=polite]").filter({ hasText: "C4" }).first()).toBeVisible();
});
