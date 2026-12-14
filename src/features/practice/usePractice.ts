import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { piano } from "@/audio/engine";
import type { KeyMark } from "@/features/keyboard/PianoKeyboard";
import { noteBus } from "@/input/noteBus";
import type { Hand, Song } from "@/music/song";
import { fitTwoHand, reachableNotes, shortcutLabels } from "@/music/keymap";
import { midiToName } from "@/music/theory";
import { currentMapping, useKeyMapping, useSettings } from "@/stores/settings";
import type { FallingNotesHandle } from "./FallingNotes";
import { followSections } from "./follow";
import { resolveKeyboardPress } from "./reach";
import { PracticeSession, type PracticeMode, type SessionResults } from "./session";

export type PracticeStatus = "ready" | "playing" | "paused" | "finished";

export interface PracticeSettings {
  mode: PracticeMode;
  hands: Hand[];
  tempo: number;
  metronome: boolean;
  loop?: { startBar: number; endBar: number };
}

const WRONG_FLASH_MS = 300;
const ACCOMPANIMENT_VELOCITY = 0.55;

/**
 * Runs a practice session for the song page and lesson exercises: the clock,
 * input scoring, accompaniment, metronome, keyboard marks and status text.
 * Changing mode, hands or loop starts over; tempo and metronome apply live.
 */
export const usePractice = (
  song: Song,
  settings: PracticeSettings,
  onFinish?: (results: SessionResults | null) => void,
  {
    /** Put the learner's laptop-key placement back on unmount (lessons do this themselves). */
    restoreKeys = true,
  }: { restoreKeys?: boolean } = {},
) => {
  // The learner's own laptop-key placement, read during the first render, before any
  // effect (fitting, following) can move it.
  const ownStarts = useRef<{ leftStart: number; rightStart: number } | null>(null);
  if (ownStarts.current === null) {
    const { leftStart, rightStart } = useSettings.getState();
    ownStarts.current = { leftStart, rightStart };
  }
  const { mode, tempo, metronome, loop } = settings;
  const handsKey = settings.hands.join();
  const hands = useMemo(() => handsKey.split(",") as Hand[], [handsKey]);

  const [status, setStatus] = useState<PracticeStatus>("ready");
  const [results, setResults] = useState<SessionResults | null>(null);
  const [marks, setMarks] = useState<ReadonlyMap<number, KeyMark>>(new Map());
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState("");
  /** Beat the song is waiting at ("" when not waiting); lets tests tell repeated prompts apart. */
  const [waitBeat, setWaitBeat] = useState("");

  const sessionRef = useRef<PracticeSession | null>(null);
  const canvasRef = useRef<FallingNotesHandle>(null);
  const statusRef = useRef(status);
  statusRef.current = status;
  const metronomeRef = useRef(metronome);
  metronomeRef.current = metronome;
  const tempoRef = useRef(tempo);
  tempoRef.current = tempo;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  /** midi → time the red "wrong note" flash ends */
  const wrongFlashes = useRef(new Map<number, number>());
  const viewKey = useRef("");

  /** Slides the laptop-key sections so the notes coming up have keys. */
  const followKeys = (s: PracticeSession) => {
    const m = currentMapping();
    if (m.layout !== "two-hand") return;
    const next = followSections(s, m);
    if (next.leftStart !== m.leftStart || next.rightStart !== m.rightStart) useSettings.getState().setTwoHandStarts(next);
  };

  /** Pushes session state into React only when it visibly changes. */
  const syncView = useCallback((s: PracticeSession) => {
    const now = performance.now();
    const next = new Map<number, KeyMark>();
    for (const n of s.soundingAuto) next.set(n.midi, { tone: "auto" });
    for (const n of s.currentTargets) next.set(n.midi, { tone: n.hand === "R" ? "right" : "left", finger: n.finger });
    for (const [midi, until] of wrongFlashes.current) {
      if (until < now) wrongFlashes.current.delete(midi);
      else next.set(midi, { tone: "wrong" });
    }
    const pct = Math.round(s.progress * 200) / 2;
    const reach = reachableNotes(currentMapping());
    const waitingFor = s.isWaiting
      ? s.currentTargets
          .map((n) => {
            const name = midiToName(n.midi);
            const anyOctave = reach.has(n.midi) ? "" : ` (any ${name.replace(/-?\d+$/, "")})`;
            return name + (n.finger ? ` (finger ${n.finger})` : "") + anyOctave;
          })
          .join(" + ")
      : "";
    const bar = Math.min(s.song.bars, Math.max(1, Math.floor(s.time / s.song.beatsPerBar) + 1));
    const text = waitingFor ? `Play ${waitingFor}` : s.time < s.startBeat ? "Get ready…" : `Bar ${bar} of ${s.song.bars}`;
    const beat = s.isWaiting ? String(s.barrier) : "";
    const key = [...next].map(([m, k]) => `${m}${k.tone}${k.finger ?? ""}`).join() + `|${pct}|${text}|${beat}`;
    if (key === viewKey.current) return;
    viewKey.current = key;
    setMarks(next);
    setProgress(pct);
    setHint(text);
    setWaitBeat(beat);
  }, []);

  const newSession = useCallback(() => {
    piano.stopAll();
    wrongFlashes.current.clear();
    const s = new PracticeSession(
      song,
      { mode, hands, tempo: tempoRef.current, loop },
      {
        onAutoNote: (note, delay, duration) =>
          piano.scheduleNote(note.midi, piano.now() + delay, duration, ACCOMPANIMENT_VELOCITY),
        onBeat: (_beat, delay, isCountIn, isDownbeat) => {
          if (isCountIn || metronomeRef.current) piano.click(piano.now() + delay, isDownbeat);
        },
      },
    );
    sessionRef.current = s;
    followKeys(s);
    setResults(null);
    canvasRef.current?.draw(s);
    syncView(s);
    return s;
  }, [song, mode, hands, loop, syncView]);

  useEffect(() => {
    newSession();
    setStatus("ready");
  }, [newSession]);

  useEffect(() => sessionRef.current?.setTempo(tempo), [tempo]);

  // Laptop-keyboard sections: restore the learner's own placement on leave; fit them
  // to the song; then follow the music.
  useEffect(() => {
    if (!restoreKeys) return;
    return () => useSettings.getState().setTwoHandStarts(ownStarts.current!);
  }, [restoreKeys]);
  const setTwoHandStarts = useSettings((st) => st.setTwoHandStarts);
  useEffect(() => {
    setTwoHandStarts(fitTwoHand(song.notes, hands));
    if (sessionRef.current) followKeys(sessionRef.current);
  }, [song, hands, setTwoHandStarts]);
  const mapping = useKeyMapping();
  const showShortcuts = useSettings((st) => st.showShortcuts);
  const shortcuts = useMemo(() => (showShortcuts ? shortcutLabels(mapping) : undefined), [showShortcuts, mapping]);

  // Stop sound when unmounting.
  useEffect(() => () => piano.stopAll(), []);

  const start = useCallback(() => {
    if (statusRef.current === "finished") newSession();
    setStatus("playing");
  }, [newSession]);

  const pause = useCallback(() => {
    if (statusRef.current !== "playing") return;
    piano.stopAll();
    // stopAll also cancelled accompaniment already queued ahead; queue it again on resume.
    sessionRef.current?.rewindScheduling();
    setStatus("paused");
  }, []);

  const togglePlay = useCallback(() => {
    if (statusRef.current === "playing") pause();
    else start();
  }, [start, pause]);

  const restart = useCallback(() => {
    newSession();
    setStatus("playing");
  }, [newSession]);

  // The practice clock.
  useEffect(() => {
    if (status !== "playing") return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      const s = sessionRef.current!;
      // Clamp so a stalled tab doesn't jump the song forward.
      s.advance(Math.min(0.1, (now - last) / 1000));
      last = now;
      followKeys(s);
      canvasRef.current?.draw(s);
      syncView(s);
      if (s.finished) {
        setStatus("finished");
        const r = s.options.mode === "listen" ? null : s.results();
        setResults(r);
        onFinishRef.current?.(r);
        return;
      }
      raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [status, syncView]);

  // Score key presses from every input.
  useEffect(
    () =>
      noteBus.subscribe((e) => {
        const s = sessionRef.current;
        if (e.type !== "on" || !s || statusRef.current !== "playing") return;
        // Laptop keys can't reach every note; a key with the same note name stands in.
        const midi = e.source === "keyboard" ? resolveKeyboardPress(s.pendingNow, e.midi, reachableNotes(currentMapping())) : e.midi;
        if (s.press(midi) === "wrong") wrongFlashes.current.set(e.midi, performance.now() + WRONG_FLASH_MS);
      }),
    [],
  );

  // Enter plays/pauses; pause when the tab is hidden.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Enter" || e.repeat) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      // Let Enter work normally in form fields and on ordinary buttons (Start, Restart, switches).
      if (target?.closest("input, [role=combobox], [role=option], [role=listbox]")) return;
      if (target?.closest("button, a") && !target.closest("[role=radio]")) return;
      e.preventDefault();
      togglePlay();
    };
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [togglePlay, pause]);

  return { status, results, marks, progress, hint, waitBeat, canvasRef, shortcuts, start, togglePlay, restart };
};
