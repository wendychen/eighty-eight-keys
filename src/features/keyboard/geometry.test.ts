import { describe, expect, it } from "vitest";
import { PIANO_MAX, PIANO_MIN, nameToMidi } from "@/music/theory";
import { layoutKeys } from "./geometry";

describe("keyboard geometry", () => {
  it("tiles white keys across the full width without gaps", () => {
    const whites = layoutKeys(PIANO_MIN, PIANO_MAX).filter((k) => !k.isBlack);
    expect(whites).toHaveLength(52);
    whites.forEach((k, i) => expect(k.x).toBeCloseTo(i / 52));
    const last = whites[whites.length - 1];
    expect(last.x + last.width).toBeCloseTo(1);
  });

  it("centres black keys near the boundary between their neighbours", () => {
    const keys = layoutKeys(nameToMidi("C4"), nameToMidi("B4"));
    const cSharp = keys.find((k) => k.midi === nameToMidi("C#4"))!;
    const centre = cSharp.x + cSharp.width / 2;
    expect(centre).toBeGreaterThan(0.1);
    expect(centre).toBeLessThan(1 / 7);
  });

  it("rejects ranges that end on a black key", () => {
    expect(() => layoutKeys(nameToMidi("C#4"), nameToMidi("C5"))).toThrow();
  });
});
