import { useEffect, useSyncExternalStore } from "react";
import { useSettings, type ThemePreference } from "@/stores/settings";

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

const useSystemPrefersDark = () =>
  useSyncExternalStore(
    (cb) => {
      const q = darkQuery();
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => darkQuery().matches,
  );

export const resolveTheme = (pref: ThemePreference, systemDark: boolean) =>
  pref === "system" ? (systemDark ? "dark" : "light") : pref;

/** The theme actually showing ("light" or "dark"). */
export const useResolvedTheme = () => resolveTheme(useSettings((s) => s.theme), useSystemPrefersDark());

/** Keeps the `dark` class on <html> in sync with the setting. Mount once. */
export const useApplyTheme = () => {
  const theme = useResolvedTheme();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1F1C19" : "#F7F3EC");
  }, [theme]);
};
