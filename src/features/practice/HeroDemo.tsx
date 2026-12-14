import { useEffect, useMemo, useRef, useState } from "react";
import { PianoKeyboard, type KeyMark } from "@/features/keyboard/PianoKeyboard";
import { builtSong } from "@/features/songs/catalog";
import { FallingNotes, type FallingNotesHandle } from "./FallingNotes";
import { practiceRange } from "./range";
import { PracticeSession } from "./session";

/** Written in the song notation, so it is built straight away (no download). */
const DEMO_SONG = "ode-to-joy";

/**
 * A silent, looping preview of practising for the home page: Ode to Joy's
 * notes fall onto a real keyboard and an imaginary player presses each one as
 * it lands, with hand colours and finger numbers. It pauses when off screen
 * and shows a still frame for people who prefer reduced motion.
 */
export const HeroDemo = ({ className }: { className?: string }) => {
  const song = useMemo(() => builtSong(DEMO_SONG)!, []);
  const [low, high] = useMemo(() => practiceRange(song), [song]);
  const canvasRef = useRef<FallingNotesHandle>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<ReadonlyMap<number, KeyMark>>(new Map());
  const [active, setActive] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const newSession = () => {
      const s = new PracticeSession(song, { mode: "wait", hands: ["R", "L"], tempo: 1 });
      s.advance(1.2); // skip most of the count-in so notes are already falling
      return s;
    };
    let session = newSession();
    let lastKey = "";

    const sync = () => {
      // Keys being held right now: notes already "played" and still sounding.
      const sounding = session.notes.filter(
        (n) => n.status === "hit" && n.start <= session.time && session.time < n.start + n.duration,
      );
      const key = sounding.map((n) => `${n.midi}${n.hand}${n.finger ?? ""}`).join();
      if (key === lastKey) return;
      lastKey = key;
      setActive(new Set(sounding.map((n) => n.midi)));
      setMarks(new Map(sounding.map((n) => [n.midi, { tone: n.hand === "R" ? "right" : "left", finger: n.finger }])));
    };

    const step = (dt: number) => {
      // The imaginary player presses each note the moment it reaches the keys.
      if (session.isWaiting) for (const n of session.currentTargets) session.press(n.midi);
      session.advance(dt);
      if (session.finished) session = newSession();
      canvasRef.current?.draw(session);
      sync();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // A still frame partway in, so the picture still explains itself.
      for (let i = 0; i < 160; i++) step(1 / 30);
      return;
    }

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    if (frameRef.current) observer.observe(frameRef.current);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden) step(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [song]);

  return (
    <div ref={frameRef} className={className}>
      <div className="overflow-hidden rounded-2xl bg-piano-body p-3 shadow-lifted">
        <div className="relative h-52 sm:h-60">
          <FallingNotes ref={canvasRef} low={low} high={high} className="absolute inset-0 block h-full w-full" />
        </div>
        <div className="h-px bg-primary/60" />
        <PianoKeyboard low={low} high={high} active={active} marks={marks} noteNames="c-only" minWhiteKeyWidth={14} className="h-28 sm:h-32" />
      </div>
    </div>
  );
};
