import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { layoutKeys, type KeyRect } from "@/features/keyboard/geometry";
import { pitchClass } from "@/music/theory";
import type { PracticeSession, TrackedNote } from "./session";

/** Seconds of music visible above the keys. */
const VISIBLE_SECONDS = 3;

export interface FallingNotesHandle {
  draw: (session: PracticeSession) => void;
}

interface Palette {
  right: string;
  left: string;
  auto: string;
  missed: string;
  grid: string;
  bar: string;
  line: string;
}

const readPalette = (el: Element): Palette => {
  const css = getComputedStyle(el);
  const v = (name: string) => `hsl(${css.getPropertyValue(name).trim()})`;
  return {
    right: v("--hand-right"),
    left: v("--hand-left"),
    auto: v("--hand-auto"),
    missed: v("--destructive"),
    grid: "rgba(255,255,255,0.04)",
    bar: "rgba(255,255,255,0.09)",
    line: v("--primary"),
  };
};

const noteColour = (n: TrackedNote, p: Palette) =>
  !n.user ? p.auto : n.status === "missed" ? p.missed : n.hand === "R" ? p.right : p.left;

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
};

/**
 * Notes fall toward the keyboard and reach the bottom edge exactly when they
 * should be played. Drawing is driven by the practice loop via `draw()`, so the
 * picture always matches the session clock.
 */
export const FallingNotes = forwardRef<FallingNotesHandle, { low: number; high: number; className?: string }>(
  ({ low, high, className }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rects = useMemo(() => new Map<number, KeyRect>(layoutKeys(low, high).map((r) => [r.midi, r])), [low, high]);
    const paletteRef = useRef<Palette | null>(null);
    const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
    const lastSession = useRef<PracticeSession | null>(null);
    const drawRef = useRef<(s: PracticeSession) => void>(() => {});

    useEffect(() => {
      const canvas = canvasRef.current!;
      paletteRef.current = readPalette(canvas);
      const observer = new ResizeObserver(([entry]) => {
        const dpr = window.devicePixelRatio || 1;
        const { width, height } = entry.contentRect;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        sizeRef.current = { width, height, dpr };
        // Resizing clears the canvas; repaint so a paused song stays visible.
        if (lastSession.current) drawRef.current(lastSession.current);
      });
      observer.observe(canvas);
      return () => observer.disconnect();
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        draw(session) {
          lastSession.current = session;
          drawRef.current = this.draw;
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          const palette = paletteRef.current;
          const { width: W, height: H, dpr } = sizeRef.current;
          if (!canvas || !ctx || !palette || W === 0) return;

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, W, H);

          const pxPerBeat = H / (VISIBLE_SECONDS / session.secondsPerBeat);
          const yOf = (beat: number) => H - (beat - session.time) * pxPerBeat;

          // Octave guides at every C.
          ctx.fillStyle = palette.grid;
          for (const r of rects.values()) {
            if (!r.isBlack && pitchClass(r.midi) === 0) ctx.fillRect(Math.round(r.x * W), 0, 1, H);
          }

          // Bar lines scroll with the music.
          const bpb = session.song.beatsPerBar;
          const visibleBeats = H / pxPerBeat;
          ctx.fillStyle = palette.bar;
          for (let b = Math.ceil(session.time / bpb) * bpb; b <= session.time + visibleBeats; b += bpb) {
            ctx.fillRect(0, Math.round(yOf(b)), W, 1);
          }

          // Notes: white-key notes first so black-key notes draw on top.
          ctx.font = "600 11px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          const visible = session.notes.filter(
            (n) => n.start < session.time + visibleBeats && n.start + n.duration > session.time - 0.5,
          );
          visible.sort((a, b) => Number(rects.get(a.midi)?.isBlack) - Number(rects.get(b.midi)?.isBlack));

          for (const n of visible) {
            const rect = rects.get(n.midi);
            if (!rect) continue;
            const pad = rect.isBlack ? 1 : 2;
            const x = rect.x * W + pad;
            const w = rect.width * W - pad * 2;
            const bottom = yOf(n.start);
            const h = Math.max(6, n.duration * pxPerBeat - 3);
            const top = bottom - h;

            ctx.globalAlpha = n.user ? (n.status === "hit" ? 0.35 : 1) : 0.45;
            ctx.fillStyle = noteColour(n, palette);
            roundRect(ctx, x, top, w, h, 5);
            ctx.fill();

            if (n.user && n.status === "hit") {
              ctx.globalAlpha = 0.9;
              ctx.strokeStyle = "white";
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }

            if (n.user && n.finger !== undefined && h >= 18 && w >= 12) {
              ctx.globalAlpha = n.status === "hit" ? 0.5 : 0.95;
              ctx.fillStyle = "rgba(0,0,0,0.7)";
              ctx.fillText(String(n.finger), x + w / 2, bottom - 6);
            }
          }
          ctx.globalAlpha = 1;

          // The "play now" line where notes meet the keys.
          const glow = ctx.createLinearGradient(0, H - 14, 0, H);
          glow.addColorStop(0, "rgba(0,0,0,0)");
          glow.addColorStop(1, palette.line);
          ctx.globalAlpha = session.isWaiting ? 0.55 : 0.3;
          ctx.fillStyle = glow;
          ctx.fillRect(0, H - 14, W, 14);
          ctx.globalAlpha = 1;
        },
      }),
      [rects],
    );

    return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
  },
);
FallingNotes.displayName = "FallingNotes";
