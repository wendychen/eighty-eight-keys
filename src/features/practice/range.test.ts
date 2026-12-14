import { describe, expect, it } from "vitest";
import { SONGS } from "@/features/songs/catalog";
import { isBlackKey, nameToMidi } from "@/music/theory";
import { practiceRange } from "./range";

describe("practiceRange", () => {
  it("is at least two octaves and ends on white keys", () => {
    const [low, high] = practiceRange({ low: nameToMidi("C4"), high: nameToMidi("G4") });
    expect(high - low).toBeGreaterThanOrEqual(24);
    expect(isBlackKey(low) || isBlackKey(high)).toBe(false);
  });

  it("covers every note of every song", () => {
    for (const song of SONGS) {
      const [low, high] = practiceRange(song);
      expect(low, song.id).toBeLessThanOrEqual(song.low);
      expect(high, song.id).toBeGreaterThanOrEqual(song.high);
    }
  });
});
