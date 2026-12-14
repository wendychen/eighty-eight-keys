import { midiToName, nameToMidi, pitchClass } from "@/music/theory";

const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "F#" → "F♯", "Bb4" → "B♭4". */
export const prettyNote = (name: string) => name.replace("#", "♯").replace(/^([A-G])b/, "$1♭");

export interface Target {
  label: string;
  matches: (midi: number) => boolean;
}

/** Parses "C4", "D", "F#", "C#|Db" into a matcher. */
export const parseTarget = (spec: string): Target => {
  const alternatives = spec.split("|").map((alt) => {
    if (/\d$/.test(alt)) {
      const midi = nameToMidi(alt);
      return (m: number) => m === midi;
    }
    const match = /^([A-G])([#b]?)$/.exec(alt);
    if (!match) throw new Error(`Invalid target "${alt}"`);
    const pc = (LETTER_PC[match[1]] + (match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0) + 12) % 12;
    return (m: number) => pitchClass(m) === pc;
  });
  return {
    label: spec.split("|").map(prettyNote).join(" or "),
    matches: (midi) => alternatives.some((test) => test(midi)),
  };
};

/** Name to tell the learner what they actually pressed. */
export const describeKey = (midi: number) => prettyNote(midiToName(midi).replace(/-?\d+$/, ""));
