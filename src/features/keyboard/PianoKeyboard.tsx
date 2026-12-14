import { memo, useMemo, useRef, type PointerEvent } from "react";
import { noteBus } from "@/input/noteBus";
import { midiToName, pitchClass } from "@/music/theory";
import { cn } from "@/lib/utils";
import { countWhiteKeys, layoutKeys, type KeyRect } from "./geometry";

export type MarkTone = "right" | "left" | "auto" | "wrong";

export interface KeyMark {
  tone: MarkTone;
  finger?: number;
}

export type NoteNameMode = "all" | "c-only" | "none";

interface PianoKeyboardProps {
  low: number;
  high: number;
  active: ReadonlySet<number>;
  marks?: ReadonlyMap<number, KeyMark>;
  shortcuts?: ReadonlyMap<number, string>;
  noteNames?: NoteNameMode;
  /** Minimum white-key width in px; the keyboard scrolls horizontally below this. */
  minWhiteKeyWidth?: number;
  className?: string;
}

const POINTER_VELOCITY = 0.75;

const midiAt = (x: number, y: number): number | undefined => {
  const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-midi]");
  return el ? Number(el.dataset.midi) : undefined;
};

/**
 * On-screen piano. Mouse and touch input goes through the note bus, so the
 * keys sound and score exactly like the computer or MIDI keyboard. Pointers are
 * tracked individually: several fingers can hold a chord, and dragging glides
 * from key to key.
 */
export const PianoKeyboard = ({
  low,
  high,
  active,
  marks,
  shortcuts,
  noteNames = "c-only",
  minWhiteKeyWidth = 22,
  className,
}: PianoKeyboardProps) => {
  const rects = useMemo(() => layoutKeys(low, high), [low, high]);
  const whiteCount = useMemo(() => countWhiteKeys(low, high), [low, high]);
  const pointers = useRef(new Map<number, number>());

  const press = (pointerId: number, midi: number | undefined) => {
    const current = pointers.current.get(pointerId);
    if (current === midi) return;
    if (current !== undefined) noteBus.noteOff(current, "pointer");
    if (midi === undefined) pointers.current.delete(pointerId);
    else {
      pointers.current.set(pointerId, midi);
      noteBus.noteOn(midi, POINTER_VELOCITY, "pointer");
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    press(e.pointerId, midiAt(e.clientX, e.clientY));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointers.current.has(e.pointerId)) press(e.pointerId, midiAt(e.clientX, e.clientY));
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => press(e.pointerId, undefined);

  return (
    <div
      role="img"
      aria-label="Piano keyboard. Play it with your computer keyboard, a MIDI keyboard, or by touch."
      className={cn("relative select-none touch-none", className)}
      style={{ minWidth: whiteCount * minWhiteKeyWidth }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onContextMenu={(e) => e.preventDefault()}
    >
      {rects.map((rect) => (
        <Key
          key={rect.midi}
          rect={rect}
          pressed={active.has(rect.midi)}
          mark={marks?.get(rect.midi)}
          shortcut={shortcuts?.get(rect.midi)}
          showName={noteNames === "all" || (noteNames === "c-only" && pitchClass(rect.midi) === 0)}
        />
      ))}
    </div>
  );
};

const MARK_CLASSES: Record<MarkTone, string> = {
  right: "bg-hand-right",
  left: "bg-hand-left",
  auto: "bg-hand-auto",
  wrong: "bg-destructive",
};

interface KeyProps {
  rect: KeyRect;
  pressed: boolean;
  mark?: KeyMark;
  shortcut?: string;
  showName: boolean;
}

const Key = memo(({ rect, pressed, mark, shortcut, showName }: KeyProps) => {
  const name = midiToName(rect.midi);
  return (
    <div
      data-midi={rect.midi}
      data-note={name}
      data-pressed={pressed || undefined}
      data-shortcut={shortcut}
      data-mark={mark?.tone}
      className={cn(
        "absolute top-0 flex flex-col items-center justify-end overflow-hidden transition-[transform,background-color] duration-75",
        rect.isBlack
          ? "z-10 h-[62%] rounded-b-md border-x border-b border-black/60 bg-key-black shadow-[inset_0_-6px_0_rgba(255,255,255,0.08)] pb-1.5"
          : "h-full rounded-b-lg border border-black/20 bg-key-white pb-2 shadow-[inset_0_-8px_0_rgba(0,0,0,0.06)]",
        pressed && (rect.isBlack ? "bg-key-black-pressed translate-y-0.5" : "bg-key-white-pressed translate-y-0.5"),
      )}
      style={{ left: `${rect.x * 100}%`, width: `${rect.width * 100}%` }}
    >
      {mark && (
        <div
          className={cn(
            "absolute inset-x-0.5 bottom-0.5 top-[35%] rounded-b-md opacity-85 transition-opacity",
            MARK_CLASSES[mark.tone],
            pressed && "opacity-100 brightness-125",
          )}
        />
      )}
      {mark?.finger !== undefined && (
        <span className="relative mb-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/25 text-[11px] font-bold text-white">
          {mark.finger}
        </span>
      )}
      {shortcut && (
        <span
          className={cn(
            "relative text-[10px] font-semibold uppercase",
            rect.isBlack ? "text-white/75" : mark ? "text-black/90" : "text-black/60",
          )}
        >
          {shortcut}
        </span>
      )}
      {showName && !rect.isBlack && (
        <span className={cn("relative text-[9px] font-medium", mark ? "text-black/90" : "text-black/65")}>{name}</span>
      )}
    </div>
  );
});
Key.displayName = "Key";
