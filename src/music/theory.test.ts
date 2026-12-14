import { describe, expect, it } from "vitest";
import { PIANO_MAX, PIANO_MIN, detectChord, isBlackKey, keysInRange, midiToFrequency, midiToName, nameToMidi, snapRangeToWhiteKeys, whiteKeysBelow } from "./theory";

describe("theory", () => {
  it("names the ends of the piano and middle C", () => {
    expect(midiToName(PIANO_MIN)).toBe("A0");
    expect(midiToName(60)).toBe("C4");
    expect(midiToName(PIANO_MAX)).toBe("C8");
  });

  it("has 88 keys, 52 white and 36 black", () => {
    const keys = keysInRange(PIANO_MIN, PIANO_MAX);
    expect(keys).toHaveLength(88);
    expect(keys.filter((k) => !k.isBlack)).toHaveLength(52);
    expect(whiteKeysBelow(PIANO_MAX)).toBe(51);
  });

  it("tunes A4 to 440 Hz and the octaves around it", () => {
    expect(midiToFrequency(69)).toBe(440);
    expect(midiToFrequency(21)).toBeCloseTo(27.5);
    expect(midiToFrequency(108)).toBeCloseTo(4186.01, 1);
  });

  it("parses note names with accidentals", () => {
    expect(nameToMidi("C4")).toBe(60);
    expect(nameToMidi("F#5")).toBe(78);
    expect(nameToMidi("Bb2")).toBe(46);
    expect(nameToMidi("c#5")).toBe(73);
    expect(() => nameToMidi("H2")).toThrow();
  });

  it("round-trips every key", () => {
    for (let m = PIANO_MIN; m <= PIANO_MAX; m++) expect(nameToMidi(midiToName(m))).toBe(m);
  });

  it("identifies black keys", () => {
    expect(["C4", "C#4", "E4", "F#4", "B4"].map((n) => isBlackKey(nameToMidi(n)))).toEqual([false, true, false, true, false]);
  });

  it("snaps ranges outward to white keys", () => {
    expect(snapRangeToWhiteKeys(nameToMidi("C#4"), nameToMidi("F#4"))).toEqual([nameToMidi("C4"), nameToMidi("G4")]);
    expect(snapRangeToWhiteKeys(0, 200)).toEqual([PIANO_MIN, PIANO_MAX]);
  });
});

describe("detectChord", () => {
  const chord = (...names: string[]) => detectChord(names.map(nameToMidi));
  it("names common chords and inversions", () => {
    expect(chord("C4", "E4", "G4")).toBe("C");
    expect(chord("A3", "C4", "E4")).toBe("Am");
    expect(chord("G3", "B3", "D4", "F4")).toBe("G7");
    expect(chord("E3", "G3", "C4")).toBe("C/E");
    expect(chord("C3", "C4", "E4", "G4")).toBe("C");
  });
  it("returns nothing for intervals or unknown shapes", () => {
    expect(chord("C4", "E4")).toBeUndefined();
    expect(chord("C4", "C#4", "D4")).toBeUndefined();
  });
});
