import { useEffect } from "react";
import { useSettings } from "@/stores/settings";

/** The theme showing ("light" or "dark"). */
export const useResolvedTheme = () => useSettings((s) => s.theme);

/** Keeps the `dark` class on <html> in sync with the setting. Mount once. */
export const useApplyTheme = () => {
  const theme = useResolvedTheme();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#121811" : "#F2F7EC");
  }, [theme]);
};
