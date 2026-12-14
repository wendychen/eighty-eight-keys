import { useSyncExternalStore } from "react";
import { piano } from "./engine";

export const usePianoLoadState = () =>
  useSyncExternalStore(
    (cb) => {
      const unsubscribe = piano.onLoadStateChange(cb);
      return () => void unsubscribe();
    },
    () => piano.getLoadState(),
  );
