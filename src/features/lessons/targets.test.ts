import { describe, expect, it } from "vitest";
import { buildSong } from "@/music/song";
import { nameToMidi } from "@/music/theory";
import { LESSONS } from "./curriculum";
import { parseTarget, prettyNote } from "./targets";

describe("lesson targets", () => {
  it("matches exact notes, letter names in any octave, and alternatives", () => {
    expect(parseTarget("C4").matches(nameToMidi("C4"))).toBe(true);
    expect(parseTarget("C4").matches(nameToMidi("C5"))).toBe(false);
    expect(parseTarget("D").matches(nameToMidi("D2"))).toBe(true);
    expect(parseTarget("Bb").matches(nameToMidi("A#3"))).toBe(true);
    const blackPair = parseTarget("C#|D#");
    expect([nameToMidi("C#5"), nameToMidi("D#1"), nameToMidi("F#4")].map(blackPair.matches)).toEqual([true, true, false]);
    expect(blackPair.label).toBe("C♯ or D♯");
    expect(prettyNote("Bb4")).toBe("B♭4");
  });
});

describe("curriculum", () => {
  it("has valid, unique lessons whose targets and exercises all parse", () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const lesson of LESSONS) {
      lesson.steps.forEach((step, i) => {
        const where = `${lesson.id} step ${i + 1}`;
        if (step.kind === "find") step.targets.forEach((t) => expect(() => parseTarget(t), where).not.toThrow());
        if (step.kind === "chord") step.notes.forEach((n) => expect(() => nameToMidi(n), where).not.toThrow());
        if (step.kind === "read") step.highlight?.forEach((n) => expect(() => nameToMidi(n), where).not.toThrow());
        if (step.kind === "play") {
          expect(
            () =>
              buildSong({
                id: where, title: "", composer: "", difficulty: "beginner", genre: "study", description: "",
                bpm: step.bpm, beatsPerBar: step.beatsPerBar, right: step.right, left: step.left,
              }),
            where,
          ).not.toThrow();
        }
      });
    }
  });
});
