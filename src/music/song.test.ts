import { describe, expect, it } from "vitest";
import { getSong, loadAllSongs, SONGS } from "@/features/songs/catalog";
import { buildSong, parseHand } from "./song";

describe("song notation", () => {
  it("parses durations, fingers, chords and rests", () => {
    const notes = parseHand("C4:1/2 D4 r/1 C3:5+E3:3+G3:1/0.5", "R");
    expect(notes).toEqual([
      { midi: 60, start: 0, duration: 2, hand: "R", finger: 1 },
      { midi: 62, start: 2, duration: 2, hand: "R" },
      { midi: 48, start: 5, duration: 0.5, hand: "R", finger: 5 },
      { midi: 52, start: 5, duration: 0.5, hand: "R", finger: 3 },
      { midi: 55, start: 5, duration: 0.5, hand: "R", finger: 1 },
    ]);
  });

  it("supports held notes and triplets", () => {
    const notes = parseHand("C3/0.25~2 E3/0.25 G3/0.5t A3 B3", "L", 4);
    expect(notes.map((n) => [n.start, n.duration])).toEqual([
      [0, 2],
      [0.25, 0.25],
      [0.5, 1 / 3],
      [0.5 + 1 / 3, 1 / 3],
      [0.5 + 2 / 3, 1 / 3],
    ]);
    // Twelve triplet eighths fill a 4/4 bar exactly.
    expect(() => parseHand(`${"C4/0.5t ".repeat(12)}|`, "R", 4)).not.toThrow();
  });

  it("checks bar lengths", () => {
    expect(() => parseHand("C4/1 D4 E4 | F4", "R", 4)).not.toThrow(); // short pickup bar
    expect(() => parseHand("C4/4 | D4/1 E4 F4 |", "R", 4)).toThrow(/bar 2 has 3 beats/);
  });

  it("rejects bad input", () => {
    expect(() => parseHand("C4/0", "R")).toThrow();
    expect(() => parseHand("C4:6", "R")).toThrow();
    expect(() => parseHand("C9", "R")).toThrow();
  });

  it("computes song metadata", () => {
    const song = buildSong({
      id: "t", title: "t", composer: "t", difficulty: "beginner", genre: "study", bpm: 60, beatsPerBar: 4, description: "",
      right: "E4/4 | G4/2 r/2 |", left: "C3/4 | C3/2 r/2 |",
    });
    expect(song.length).toBe(6);
    expect(song.bars).toBe(2);
    expect(song.hands).toEqual(["R", "L"]);
    expect([song.low, song.high]).toEqual([48, 67]);
  });
});

describe("song library", () => {
  it("builds every song (bar lengths and hand lengths are validated on build)", () => {
    expect(SONGS.length).toBeGreaterThan(5);
    for (const song of SONGS) expect(song.length, song.id).toBeGreaterThan(0);
  });

  it("loads every imported score, and its list summary matches the notes (npm run songs:summaries)", async () => {
    const loaded = await loadAllSongs();
    for (const song of loaded) {
      expect(song.notes.length, song.id).toBeGreaterThan(0);
      const { hands, length, bars, low, high } = getSong(song.id)!;
      expect({ hands, length, bars, low, high }, song.id).toEqual({
        hands: song.hands, length: song.length, bars: song.bars, low: song.low, high: song.high,
      });
    }
  });


  it("rejects hands of different lengths", () => {
    const base = { id: "t", title: "t", composer: "t", difficulty: "beginner" as const, genre: "study" as const, bpm: 60, beatsPerBar: 4, description: "" };
    expect(() => buildSong({ ...base, right: "C4/4 |", left: "C3/2 |" })).toThrow(/left hand lasts 2/);
  });

  it("has unique ids", () => {
    expect(new Set(SONGS.map((s) => s.id)).size).toBe(SONGS.length);
  });
});
