import { expect, type Page } from "@playwright/test";

/** Collects page errors and console errors so specs can assert there are none. */
export const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
};

/** Audio needs a user gesture before it can start. */
export const unlockAudio = (page: Page) => page.mouse.click(5, 200);

/** The laptop key (KeyboardEvent.key) shown on a piano key, or "" if it has none. */
export const shortcutFor = async (page: Page, note: string) =>
  ((await page.locator(`[data-note="${note}"]`).first().getAttribute("data-shortcut")) ?? "").toLowerCase();

export const status = (page: Page) => page.getByTestId("practice-status").innerText();

/**
 * Plays a song in wait mode the way a laptop user would: read the prompt
 * ("Play D4 + B2"), find each note's key letter on the on-screen piano and press
 * it. Fails if a prompted note has no laptop key. Stops after `until` returns
 * true or the song finishes.
 */
export const playFromLaptopKeys = async (
  page: Page,
  { maxPrompts = 400, until }: { maxPrompts?: number; until?: (prompt: string, notes: string[]) => boolean } = {},
) => {
  const prompts: string[] = [];
  for (let i = 0; i < maxPrompts; i++) {
    const prompt = await page
      .getByTestId("practice-status")
      .filter({ hasText: /^Play / })
      .innerText({ timeout: 20_000 })
      .catch(() => "");
    if (!prompt) break; // finished, or no longer waiting
    const notes = [...prompt.matchAll(/([A-G]#?-?\d)/g)].map((m) => m[1]);
    prompts.push(prompt);
    const keys: string[] = [];
    for (const note of notes) {
      const key = await shortcutFor(page, note);
      expect(key, `"${note}" in prompt "${prompt}" should have a laptop key`).not.toBe("");
      keys.push(key);
    }
    expect(prompt, "no note should need the any-octave fallback").not.toContain("(any ");
    const beat = await page.getByTestId("practice-status").getAttribute("data-beat");
    for (const k of keys) await page.keyboard.down(k);
    for (const k of keys) await page.keyboard.up(k);
    // Wait until the song has moved past this prompt (the waited-on beat changes).
    await expect(page.getByTestId("practice-status")).not.toHaveAttribute("data-beat", beat ?? "", { timeout: 15_000 });
    if (until?.(prompt, notes)) break;
  }
  return prompts;
};

export const setSpeed = async (page: Page, max = true) => {
  await page.getByRole("slider", { name: "Speed" }).focus();
  await page.keyboard.press(max ? "End" : "Home");
};
