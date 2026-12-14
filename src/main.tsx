import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { prefetchSongData } from "./features/songs/catalog";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Offline support (production builds only, so development always sees fresh code).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("Offline support unavailable:", err));

    // Once the service worker is in charge, quietly download every song's notes so the
    // whole library plays offline. Waits until the page is idle, and skips it when the
    // browser asks to save data.
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    const prefetch = () => {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 2000));
      idle(() => void prefetchSongData());
    };
    if (navigator.serviceWorker.controller) prefetch();
    else navigator.serviceWorker.addEventListener("controllerchange", prefetch, { once: true });
  });
}
