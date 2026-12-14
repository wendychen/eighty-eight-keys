import type { ReactNode, RefObject } from "react";
import { PianoKeyboard, type KeyMark } from "@/features/keyboard/PianoKeyboard";
import { useActiveNotes } from "@/input/useActiveNotes";
import { cn } from "@/lib/utils";
import { FallingNotes, type FallingNotesHandle } from "./FallingNotes";

/** Falling notes above a keyboard, with an optional overlay (start / results card). */
export const PracticeStage = ({
  low,
  high,
  marks,
  shortcuts,
  canvasRef,
  overlay,
  className,
}: {
  low: number;
  high: number;
  marks: ReadonlyMap<number, KeyMark>;
  shortcuts?: ReadonlyMap<number, string>;
  canvasRef: RefObject<FallingNotesHandle>;
  overlay?: ReactNode;
  className?: string;
}) => {
  const active = useActiveNotes();
  return (
    <div className={cn("relative flex flex-col overflow-hidden rounded-2xl bg-piano-body shadow-lifted", className)}>
      <div className="flex flex-1 flex-col overflow-x-auto">
        <div className="flex min-w-fit flex-1 flex-col px-3 pb-3">
          {/* The canvas is absolutely positioned so setting its pixel size can't feed back into layout. */}
          <div className="relative min-h-[140px] flex-1">
            <FallingNotes ref={canvasRef} low={low} high={high} className="absolute inset-0 block h-full w-full" />
          </div>
          <div className="h-1 bg-gradient-to-r from-primary/0 via-primary/70 to-primary/0" />
          <PianoKeyboard
            low={low}
            high={high}
            active={active}
            marks={marks}
            shortcuts={shortcuts}
            noteNames="c-only"
            minWhiteKeyWidth={30}
            className="h-40 sm:h-48"
          />
        </div>
      </div>
      {overlay}
    </div>
  );
};
