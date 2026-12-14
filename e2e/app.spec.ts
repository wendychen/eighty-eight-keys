import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

const PAGES: [string, string | RegExp][] = [
  ["/", /Learn piano by playing real songs|Welcome back/],
  ["/lessons", "Lessons"],
  ["/lessons/middle-c", "Middle C and finger numbers"],
  ["/songs", "Songs"],
  ["/songs/gymnopedie-1", "Gymnopédie No. 1"],
  ["/play", "Free play"],
  ["/progress", "Your progress"],
  ["/credits", "Credits"],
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

test("the song library filters by style and level", async ({ page }) => {
  await page.goto("/songs");
  const rows = page.locator('a[href^="/songs/"]');
  await page.getByRole("radio", { name: "Hard" }).click();
  expect(await rows.count()).toBeGreaterThan(3);
  await expect(rows.filter({ hasText: /Beginner · / })).toHaveCount(0);
  await expect(rows.filter({ hasText: /Hard · / }).first()).toBeVisible();

  await page.getByRole("radio", { name: "Any level" }).click();
  await page.getByRole("radio", { name: "Rock" }).click();
  await expect(rows).toHaveCount(5);
  await expect(rows.first()).toContainText("Original");

  await page.getByRole("radio", { name: "Jazz & ragtime" }).click();
  await expect(rows).toHaveCount(14);
  await expect(rows.filter({ hasText: "Solace" })).toHaveCount(1);
  await page.getByRole("radio", { name: "Pop" }).click();
  await expect(rows).toHaveCount(11);
  await expect(rows.filter({ hasText: "Hard Times Come Again No More" })).toHaveCount(1);
});

test("composer portraits load, with credits", async ({ page }) => {
  await page.goto("/credits");
  const portraits = page.getByRole("img", { name: /^Portrait of / });
  await expect(portraits).toHaveCount(20);
  for (const img of await portraits.all()) {
    await img.scrollIntoViewIfNeeded();
    expect(await img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.getByRole("link", { name: "Elias Gottlob Haussmann, 1748" })).toHaveAttribute("href", /commons\.wikimedia\.org/);
});

test("light theme by default; the choice survives a reload without a flash", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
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

  // Only two states: the next click goes straight back to light.
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("works offline after the first visit", async ({ page, context }) => {
  await page.goto("/");
  await page.mouse.click(5, 200); // loads the piano samples
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now controlled by the service worker
  await page.mouse.click(5, 200);
  await expect(page.getByText("Loading piano…")).toBeHidden({ timeout: 20_000 });

  // Visit a page with portraits so they're cached too.
  await page.goto("/songs");
  await expect(page.getByRole("img", { name: /Portrait of Ludwig van Beethoven/ }).first()).toBeVisible();

  await context.setOffline(true);
  await page.goto("/songs/prelude-in-c");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Prelude in C");
  const portrait = page.getByRole("img", { name: /Portrait of Johann Sebastian Bach/ });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.mouse.click(5, 200);
  await expect(page.getByText("Using basic sound")).toBeHidden();
  await context.setOffline(false);
});

test("the home page explains itself to a first-time visitor", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Learn piano by playing real songs.");
  // The live preview: notes are drawn on the canvas and keys light up as they're "played".
  await expect.poll(async () => page.locator("main [data-pressed]").count(), { timeout: 10_000 }).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  // Clear next steps.
  await page.getByRole("link", { name: "Start the first lesson" }).click();
  await expect(page).toHaveURL(/\/lessons\/meet-the-keyboard/);
});

test("home shows only real composer portraits, and continues from the last song", async ({ page }) => {
  // Last played: an original rock piece, which has no portrait.
  await page.goto("/songs/garage-riff");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back.");
  await expect(page.getByRole("link", { name: /Continue: Garage Riff in E/ })).toBeVisible();
  // Every song card in the repertoire strip has a real portrait.
  const cards = page.locator("main ul li a[href^='/songs/']");
  expect(await cards.count()).toBeGreaterThanOrEqual(5);
  for (const card of await cards.all()) await expect(card.getByRole("img", { name: /^Portrait of / })).toHaveCount(1);
  // Style links reach the filtered library.
  await page.getByRole("link", { name: /^Rock 5$/ }).click();
  await expect(page).toHaveURL(/\/songs\?style=rock$/);
});


test("a saved 'match system' theme from before becomes light", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("88keys-settings", JSON.stringify({ state: { theme: "system" }, version: 3 }));
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
});

test("an imported song downloads its notes on open, and can retry after a failed download", async ({ page }) => {
  // Fail the first download of Für Elise's notes, as if offline before it was saved.
  let blocked = true;
  await page.route(/\/assets\/fur-elise-[\w-]+\.js$/, (route) => (blocked ? route.abort() : route.continue()));
  await page.goto("/songs/fur-elise");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Für Elise");
  await expect(page.getByText("Couldn't load this song's notes")).toBeVisible();

  blocked = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Restart" })).toBeVisible();
  await expect(page.getByText("Couldn't load this song's notes")).toBeHidden();
});
