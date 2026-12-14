import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const KEY = "88keys-scroll";
const read = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
};

/**
 * Browser-like scrolling for the single-page app: a new page opens at the top,
 * and Back/Forward return to where you were on that page (e.g. halfway down the
 * song list). Positions are kept per history entry for the tab's lifetime.
 */
export const ScrollMemory = () => {
  const location = useLocation();
  const type = useNavigationType();
  const current = useRef(location.key);

  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  // Remember the position of the page being left.
  useLayoutEffect(() => {
    const save = () => {
      const all = read();
      all[current.current] = window.scrollY;
      try {
        sessionStorage.setItem(KEY, JSON.stringify(all));
      } catch {
        /* storage unavailable: scrolling still works, just isn't remembered */
      }
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  useLayoutEffect(() => {
    current.current = location.key;
    const saved = type === "POP" ? read()[location.key] : undefined;
    const target = saved ?? 0;
    window.scrollTo(0, target);
    // Long lists may still be laying out: try again on the next frames.
    if (target > 0) {
      let tries = 0;
      const again = () => {
        if (window.scrollY < target - 2 && tries++ < 10) {
          window.scrollTo(0, target);
          requestAnimationFrame(again);
        }
      };
      requestAnimationFrame(again);
    }
  }, [location.key, type]);

  return null;
};
