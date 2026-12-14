import { describe, expect, it } from "vitest";
import { SONGS } from "@/features/songs/catalog";
import { followSections } from "@/features/practice/follow";
import { resolveKeyboardPress } from "@/features/practice/reach";
import { PracticeSession, type TrackedNote } from "@/features/practice/session";
import {
  DEFAULT_MAPPING,
  KEY_OFFSETS,
  LEFT_SECTION,
  RIGHT_SECTION,
  canShiftOctave,
  fitTwoHand,
  followStart,
  sectionNotes,
  sectionReach,
  labelsForOctave,
  midiForCode,
  noteForCode,
  reachableNotes,
  shortcutLabels,
} from "./keymap";
import { isBlackKey, midiToName, nameToMidi } from "./theory";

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
  const m = { ...DEFAULT_MAPPING, layout: "two-hand" as const, leftStart: nameToMidi("C3"), rightStart: nameToMidi("C4") };
  const name = (code: string, mapping = m) => midiToName(noteForCode(code, mapping)!);

  it("plays the left hand from Z and the right hand from Q, black keys on the row above", () => {
    expect(["KeyZ", "KeyS", "KeyX", "KeyD", "KeyC", "KeyV", "KeyM", "Comma", "Slash"].map((c) => name(c))).toEqual(
      ["C3", "C#3", "D3", "D#3", "E3", "F3", "B3", "C4", "E4"],
    );
    expect(["KeyQ", "Digit2", "KeyW", "KeyU", "KeyI", "Equal", "BracketRight"].map((c) => name(c))).toEqual(
      ["C4", "C#4", "D4", "B4", "C5", "F#5", "G5"],
    );
    // No black key between E and F, or B and C: those upper-row keys do nothing.
    expect(noteForCode("Digit4", m)).toBeUndefined();
    expect(noteForCode("KeyF", m)).toBeUndefined();
  });

  it("can start a section on any white key, keeping black keys in piano position", () => {
    const fromB = { ...m, rightStart: nameToMidi("B3") };
    const codes = ["KeyQ", "KeyW", "Digit3", "KeyE", "Digit4", "KeyR", "KeyT", "Digit6", "KeyY"];
    expect(codes.map((c) => name(c, fromB))).toEqual(["B3", "C4", "C#4", "D4", "D#4", "E4", "F4", "F#4", "G4"]);
    // Digit2 now sits between B and C, where there is no black key.
    expect(noteForCode("Digit2", fromB)).toBeUndefined();
    expect(name("Digit3", fromB)).toBe("C#4");
  });

  it("keeps every section piano-shaped wherever it starts", () => {
    for (let start = 21; start <= 89; start++) {
      if (isBlackKey(start)) continue;
      for (const section of [LEFT_SECTION, RIGHT_SECTION]) {
        const notes = sectionNotes(section, start);
        for (const code of section.whites) expect(isBlackKey(notes.get(code)!)).toBe(false);
        for (const code of section.blacks) if (notes.has(code)) expect(isBlackKey(notes.get(code)!)).toBe(true);
      }
    }
  });

  it("shifts a section by an octave and labels overlaps with the right-hand key", () => {
    expect(name("KeyZ", { ...m, leftStart: nameToMidi("C2") })).toBe("C2");
    expect(shortcutLabels(m).get(nameToMidi("C4"))).toBe("Q");
    expect(shortcutLabels(m).get(nameToMidi("C3"))).toBe("Z");
  });
});

describe("fitting the layout to a song", () => {
  it("covers the phrase D–B–D–A–G–B–A–G in Canon in D without leaving B3 blank", () => {
    const phrase = ["D4", "B3", "D4", "A4", "G4", "B4", "A4", "G4"].map(nameToMidi);
    const start = followStart("R", nameToMidi("C4"), [nameToMidi("B3")], phrase);
    const reach = sectionReach("R", start);
    expect(phrase.every((n) => reach.has(n))).toBe(true);
  });

  it("puts the Canon's ground bass entirely under the left hand", () => {
    const canon = SONGS.find((s) => s.id === "canon-in-d")!;
    const fit = fitTwoHand(canon.notes, ["R", "L"]);
    const reach = sectionReach("L", fit.leftStart);
    expect(canon.notes.filter((n) => n.hand === "L").every((n) => reach.has(n.midi))).toBe(true);
  });

  it("uses the spare section to extend a one-hand piece", () => {
    const fit = fitTwoHand([{ midi: 40, hand: "R" }, { midi: 72, hand: "R" }, { midi: 74, hand: "R" }], ["R"]);
    const reach = reachableNotes({ ...DEFAULT_MAPPING, ...fit });
    expect([40, 72, 74].every((n) => reach.has(n))).toBe(true);
  });

  it("doesn't move a section while the coming notes are already under the hand", () => {
    const c4 = nameToMidi("C4");
    expect(followStart("R", c4, [nameToMidi("E4")], [nameToMidi("G4")])).toBe(c4);
  });
});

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
    const missing: string[] = [];
    const checked = new Set<TrackedNote>();
    for (let frame = 0; frame < 200_000 && !s.finished; frame++) {
      starts = followSections(s, starts);
      const reach = reachableNotes({ ...DEFAULT_MAPPING, ...starts });
      // Wait mode: the notes being waited for. Play mode: notes reaching the keys right now.
      const due = mode === "wait" ? (s.isWaiting ? s.currentTargets : []) : s.pendingNow.filter((n) => n.start <= s.time);
      for (const n of due) {
        if (checked.has(n)) continue;
        checked.add(n);
        if (!reach.has(n.midi)) missing.push(`${midiToName(n.midi)} (${n.hand}) at beat ${n.start}`);
        s.press(n.midi);
      }
      s.advance(0.04);
    }
    expect(s.finished).toBe(true);
    expect(missing).toEqual([]);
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

describe("laptop keys stay on the piano", () => {
  const codes = [...new Set([...Object.keys(KEY_OFFSETS), ...LEFT_SECTION.whites, ...LEFT_SECTION.blacks, ...RIGHT_SECTION.whites, ...RIGHT_SECTION.blacks])];

  it("one-row layout at every octave", () => {
    for (let o = 1; o <= 6; o++) {
      const m = { ...DEFAULT_MAPPING, layout: "one-row" as const, baseOctave: o };
      for (const code of codes) {
        const midi = noteForCode(code, m);
        if (midi !== undefined) expect(midi, `${code} @ octave ${o}`).toBeGreaterThanOrEqual(21);
        if (midi !== undefined) expect(midi, `${code} @ octave ${o}`).toBeLessThanOrEqual(108);
      }
      for (const midi of shortcutLabels(m).keys()) expect(midi >= 21 && midi <= 108).toBe(true);
    }
  });

  it("two-hand sections at every allowed start, including A0", () => {
    for (let start = 21; start <= 89; start++) {
      if (isBlackKey(start)) continue;
      const m = { ...DEFAULT_MAPPING, leftStart: start, rightStart: start };
      for (const code of codes) {
        const midi = noteForCode(code, m);
        if (midi !== undefined) expect(midi >= 21 && midi <= 108, `${code} from ${midiToName(start)}`).toBe(true);
      }
    }
    // A0's black key below would be MIDI 20: no key plays it.
    expect(noteForCode("KeyA", { ...DEFAULT_MAPPING, leftStart: 21 })).toBeUndefined();
  });

  it("shifts sections by exact octaves only", () => {
    expect(canShiftOctave(nameToMidi("G5"), 1)).toBe(false); // G6 would be past the last start (F6)
    expect(canShiftOctave(nameToMidi("C5"), 1)).toBe(true);
    expect(canShiftOctave(nameToMidi("A1"), -1)).toBe(true); // A0 is allowed
    expect(canShiftOctave(nameToMidi("G1"), -1)).toBe(false);
  });
});
