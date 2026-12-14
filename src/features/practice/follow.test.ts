import { describe, expect, it } from "vitest";
import { loadAllSongs } from "@/features/songs/catalog";
import { DEFAULT_MAPPING, fitTwoHand, reachableNotes } from "@/music/keymap";
import { midiToName } from "@/music/theory";
import { followSections } from "./follow";
import { PracticeSession, type TrackedNote } from "./session";

/**
 * Every song × hand choice × mode: with the two-hand laptop layout following the
 * music, every note has a laptop key at the moment it's due.
 */
const SONGS = await loadAllSongs();

describe("following the music", () => {
  type Mode = "wait" | "play";
  const cases = SONGS.flatMap((song) =>
    (song.hands.length === 2 ? [["R"], ["L"], ["R", "L"]] : [["R"]]).flatMap((hands) =>
      (["wait", "play"] as Mode[]).map((mode) => [`${song.id} · ${hands.join("+")} · ${mode}`, song, hands as ("R" | "L")[], mode] as const),
    ),
  );

  it.each(cases)("%s: every note has a laptop key when it's due", (_name, song, hands, mode) => {
    const s = new PracticeSession(song, { mode, hands, tempo: 1 });
    let starts = fitTwoHand(song.notes, hands);
    let reach = reachableNotes({ ...DEFAULT_MAPPING, ...starts });
    const missing: string[] = [];
    const checked = new Set<TrackedNote>();
    // Wait mode: the clock stops at every note anyway, so big steps lose nothing.
    // Play mode: steps well inside the 200 ms timing window, but never past the next
    // onset: the app re-places the sections every frame (60 a second), so a fast run's
    // notes each get their own frame.
    const step = mode === "wait" ? 0.5 : 0.1;
    const onsets = [...new Set(s.notes.filter((n) => n.user).map((n) => n.start))].sort((a, b) => a - b);
    let nextOnset = 0;
    for (let frame = 0; frame < 100_000 && !s.finished; frame++) {
      const next = followSections(s, starts);
      if (next.leftStart !== starts.leftStart || next.rightStart !== starts.rightStart) {
        starts = next;
        reach = reachableNotes({ ...DEFAULT_MAPPING, ...starts });
      }
      const due = mode === "wait" ? (s.isWaiting ? s.currentTargets : []) : s.pendingNow.filter((n) => n.start <= s.time);
      for (const n of due) {
        if (checked.has(n)) continue;
        checked.add(n);
        if (!reach.has(n.midi)) missing.push(`${midiToName(n.midi)} (${n.hand}) at beat ${n.start}`);
        s.press(n.midi);
      }
      while (nextOnset < onsets.length && onsets[nextOnset] <= s.time) nextOnset++;
      const untilOnset = nextOnset < onsets.length ? (onsets[nextOnset] - s.time) * s.secondsPerBeat + 1e-6 : step;
      s.advance(mode === "play" ? Math.min(step, Math.max(untilOnset, 1 / 60)) : step);
    }
    expect(s.finished).toBe(true);
    expect(missing).toEqual([]);
  });
});

