import { describe, expect, it } from "vitest";
import { SONGS } from "@/features/songs/catalog";
import { resolveKeyboardPress } from "@/features/practice/reach";
import {
  DEFAULT_MAPPING,
  KEY_OFFSETS,
  LEFT_OFFSETS,
  RIGHT_OFFSETS,
  fitTwoHand,
  labelsForOctave,
  midiForCode,
  noteForCode,
  reachableNotes,
  shortcutLabels,
} from "./keymap";
import { isBlackKey, midiToName } from "./theory";

const noteFor = (code: string, octave = 4) => midiToName(midiForCode(code, octave)!);

describe("one-row layout", () => {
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

describe("two-hand layout", () => {
  const m = { ...DEFAULT_MAPPING, layout: "two-hand" as const, leftOctave: 3, rightOctave: 4 };
  const name = (code: string) => midiToName(noteForCode(code, m)!);

  it("plays the left hand from Z and the right hand from Q, each with its black keys above", () => {
    expect(["KeyZ", "KeyS", "KeyX", "KeyM", "Comma", "Slash"].map(name)).toEqual(["C3", "C#3", "D3", "B3", "C4", "E4"]);
    expect(["KeyQ", "Digit2", "KeyW", "KeyU", "KeyI", "BracketRight"].map(name)).toEqual(["C4", "C#4", "D4", "B4", "C5", "G5"]);
  });

  it("keeps each section piano-shaped: digit/home-row keys are black, letter rows white", () => {
    for (const [code, offset] of [...Object.entries(LEFT_OFFSETS), ...Object.entries(RIGHT_OFFSETS)]) {
      const black = /^Digit|^Key[SDGHJL]$|^Semicolon$|^Equal$/.test(code);
      expect(isBlackKey(60 + offset), code).toBe(black);
    }
  });

  it("moves each section independently", () => {
    expect(midiToName(noteForCode("KeyZ", { ...m, leftOctave: 2 })!)).toBe("C2");
    expect(midiToName(noteForCode("KeyQ", { ...m, rightOctave: 5 })!)).toBe("C5");
  });

  it("labels overlapping notes with the right-hand key", () => {
    expect(shortcutLabels(m).get(60)).toBe("Q");
    expect(shortcutLabels(m).get(48)).toBe("Z");
  });
});

describe("fitting the layout to a song", () => {
  it("puts each hand's section over that hand's notes (Canon in D)", () => {
    const canon = SONGS.find((s) => s.id === "canon-in-d")!;
    const fit = fitTwoHand(canon.notes, ["R", "L"]);
    const reach = reachableNotes({ ...DEFAULT_MAPPING, ...fit });
    const share = (hand: string) => {
      const notes = canon.notes.filter((n) => n.hand === hand);
      return notes.filter((n) => reach.has(n.midi)).length / notes.length;
    };
    expect(share("L")).toBe(1); // the ground bass fits entirely
    expect(share("R")).toBeGreaterThan(0.8); // the violin line spans three octaves; most of it fits
  });

  it("lets every note of every song be played from a laptop keyboard (directly or by note name)", () => {
    for (const song of SONGS) {
      const fit = fitTwoHand(song.notes, song.hands);
      const reach = reachableNotes({ ...DEFAULT_MAPPING, ...fit });
      const classes = new Set([...reach].map((m) => m % 12));
      const unplayable = song.notes.filter((n) => !reach.has(n.midi) && !classes.has(n.midi % 12));
      expect(unplayable, song.id).toHaveLength(0);
    }
  });

  it("uses the spare section to extend a one-hand piece", () => {
    const fit = fitTwoHand([{ midi: 40, hand: "R" }, { midi: 72, hand: "R" }, { midi: 74, hand: "R" }], ["R"]);
    const reach = reachableNotes({ ...DEFAULT_MAPPING, ...fit });
    expect([40, 72, 74].every((n) => reach.has(n))).toBe(true);
  });
});

describe("out-of-reach stand-ins", () => {
  it("counts the same note name when the needed note can't be reached", () => {
    const reach = new Set([60, 71, 72]);
    expect(resolveKeyboardPress([{ midi: 59 }], 71, reach)).toBe(59); // B3 needed, B4 pressed
    expect(resolveKeyboardPress([{ midi: 59 }], 72, reach)).toBe(72); // different note: stays wrong
    expect(resolveKeyboardPress([{ midi: 60 }], 72, reach)).toBe(72); // C4 is reachable: no stand-in
    expect(resolveKeyboardPress([{ midi: 72 }], 72, reach)).toBe(72);
  });
});
