import { describe, expect, it } from "vitest";
import { KEY_OFFSETS, labelsForOctave, midiForCode } from "./keymap";
import { isBlackKey, midiToName } from "./theory";

const noteFor = (code: string, octave = 4) => midiToName(midiForCode(code, octave)!);

describe("computer keyboard mapping", () => {
  it("plays a white-key scale along the home row", () => {
    const row = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"];
    expect(row.map((c) => noteFor(c))).toEqual(["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5"]);
  });

  it("puts black keys on the row above, between the right white keys", () => {
    const row = ["KeyW", "KeyE", "KeyT", "KeyY", "KeyU", "KeyO", "KeyP"];
    expect(row.map((c) => noteFor(c))).toEqual(["C#4", "D#4", "F#4", "G#4", "A#4", "C#5", "D#5"]);
  });

  it("plays the octave below on the bottom row", () => {
    const row = ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM"];
    expect(row.map((c) => noteFor(c))).toEqual(["C3", "D3", "E3", "F3", "G3", "A3", "B3"]);
  });

  it("keeps rows consistent: upper row black, other rows white", () => {
    for (const [code, offset] of Object.entries(KEY_OFFSETS)) {
      const upper = ["KeyW", "KeyE", "KeyT", "KeyY", "KeyU", "KeyO", "KeyP"].includes(code);
      expect(isBlackKey(60 + offset), code).toBe(upper);
    }
  });

  it("follows the octave shift", () => {
    expect(noteFor("KeyA", 2)).toBe("C2");
    expect(labelsForOctave(5).get(72)).toBe("A");
  });

  it("ignores unmapped keys", () => {
    expect(midiForCode("KeyQ", 4)).toBeUndefined();
  });
});
