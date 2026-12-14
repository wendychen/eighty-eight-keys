import { expect, test, type Page } from "@playwright/test";

const LAPTOPS = [
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

/** Left and right edges of the visible content box (inside padding). */
const contentEdges = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) };
  });

for (const size of LAPTOPS) {
  test(`practice fits a ${size.width}×${size.height} screen without scrolling`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/songs/canon-in-d");
    const legend = page.getByTestId("practice-legend");
    await expect(legend).toBeVisible();
    const box = (await legend.boundingBox())!;
    expect(box.y + box.height, "legend bottom within the window").toBeLessThanOrEqual(size.height);
    // The whole keyboard is on screen too.
    const key = (await page.locator('[data-note="C4"]').boundingBox())!;
    expect(key.y + key.height).toBeLessThanOrEqual(size.height);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test(`header lines up with the piano at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const path of ["/songs/canon-in-d", "/play"]) {
      await page.goto(path);
      const header = await contentEdges(page, '[data-testid="header-bar"]');
      const piano = await page.locator('[role="img"][aria-label^="Piano keyboard"]').first().evaluate((el) => {
        // The instrument's frame: the nearest rounded piano-body container.
        const frame = el.closest(".bg-piano-body")!.getBoundingClientRect();
        return { left: frame.left, right: frame.right };
      });
      expect(Math.abs(header.left - piano.left), `${path} left edges`).toBeLessThanOrEqual(1);
      expect(Math.abs(header.right - piano.right), `${path} right edges`).toBeLessThanOrEqual(1);
    }
  });
}

test("reading pages start at the same left edge as the header", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/", "/songs", "/lessons", "/progress", "/credits"]) {
    await page.goto(path);
    const header = await contentEdges(page, '[data-testid="header-bar"]');
    const h1 = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    expect(Math.abs(h1.x - header.left), path).toBeLessThanOrEqual(4);
  }
});

test("reading pages use the full width: content reaches the header's right edge", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/songs", "/lessons", "/lessons/first-chords", "/progress", "/credits"]) {
    await page.goto(path);
    const header = await contentEdges(page, '[data-testid="header-bar"]');
    // The rightmost visible content inside <main> (e.g. the sidebar), ignoring the page column itself.
    const right = await page.locator("main").evaluate((main) => {
      let max = 0;
      for (const el of main.querySelectorAll("aside *, table, ul, ol, section")) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) max = Math.max(max, r.right);
      }
      return max;
    });
    expect(right, `${path} has no empty band on the right`).toBeGreaterThan(header.right - 8);
  }
});
