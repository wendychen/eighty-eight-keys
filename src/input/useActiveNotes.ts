import { useEffect, useState } from "react";
import { noteBus } from "./noteBus";

/** Notes currently held down by any input source. */
export const useActiveNotes = () => {
  const [active, setActive] = useState<ReadonlySet<number>>(() => new Set());
  useEffect(
    () =>
      noteBus.subscribe((e) => {
        if (e.type === "off" && noteBus.isHeld(e.midi)) return;
        setActive((prev) => {
          const next = new Set(prev);
          if (e.type === "on") next.add(e.midi);
          else next.delete(e.midi);
          return next;
        });
      }),
    [],
  );
  return active;
};
