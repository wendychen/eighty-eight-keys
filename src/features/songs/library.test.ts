import { describe, expect, it } from "vitest";
import { PracticeSession } from "@/features/practice/session";
import { midiToName, nameToMidi } from "@/music/theory";
import { loadAllSongs, SONGS } from "./catalog";
import { contraryScales, hanonExercise, majorScale, whiteStep } from "./library/generate";

const LOADED = await loadAllSongs();

describe("song library", () => {
  it("has at least ten intermediate and hard pieces", () => {
    expect(SONGS.filter((s) => s.difficulty === "intermediate" || s.difficulty === "hard").length).toBeGreaterThanOrEqual(10);
    expect(SONGS.some((s) => s.difficulty === "hard")).toBe(true);
  });

  it("never asks for the same key twice at the same moment", () => {
    for (const song of LOADED) {
      const seen = new Set<string>();
      for (const n of song.notes) {
        const key = `${n.start.toFixed(6)}:${n.midi}`;
        expect(seen.has(key), `${song.id}: ${midiToName(n.midi)} at beat ${n.start}`).toBe(false);
        seen.add(key);
      }
    }
  });

  it.each(LOADED.map((s) => [s.id, s] as const))("%s can be played through in wait mode", (_id, song) => {
    const s = new PracticeSession(song, { mode: "wait", hands: song.hands, tempo: 1 });
    // The clock stops at every note in wait mode, so large steps are exact.
    for (let frame = 0; frame < 100_000 && !s.finished; frame++) {
      if (s.isWaiting) for (const n of s.currentTargets) s.press(n.midi);
      s.advance(0.5);
    }
    expect(s.finished).toBe(true);
    expect(s.results()).toMatchObject({ hits: song.notes.length, wrong: 0, stars: 3 });
  });
});

describe("pattern generators", () => {
  it("builds major scales in both directions", () => {
    expect(majorScale(nameToMidi("G4"), 1).slice(0, 8).map(midiToName)).toEqual(["G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5"]);
    expect(majorScale(nameToMidi("D3"), -1).slice(0, 8).map(midiToName)).toEqual(["D3", "C#3", "B2", "A2", "G2", "F#2", "E2", "D2"]);
  });

  it("steps along white keys", () => {
    expect(midiToName(whiteStep(nameToMidi("E4"), 1))).toBe("F4");
    expect(midiToName(whiteStep(nameToMidi("C4"), -2))).toBe("A3");
  });

  it("writes Hanon's pattern with the hands an octave apart", () => {
    const { right, left } = hanonExercise("C4", 7);
    expect(right.split(/\s+/).slice(0, 8).join(" ")).toBe("C4:1/0.25 E4:2 F4:3 G4:4 A4:5 G4:4 F4:3 E4:2");
    expect(left.split(/\s+/).slice(0, 8).join(" ")).toBe("C3:5/0.25 E3:4 F3:3 G3:2 A3:1 G3:2 F3:3 E3:4");
  });

  it("moves the hands apart in contrary motion", () => {
    const { right, left } = contraryScales(["C"]);
    expect(right.split(/\s+/).slice(0, 3).join(" ")).toBe("C4:1/0.25 D4:2 E4:3");
    expect(left.split(/\s+/).slice(0, 3).join(" ")).toBe("C3:1/0.25 B2:2 A2:3");
  });
});
