/** Note numbers follow MIDI: 21 = A0, 60 = middle C (C4), 108 = C8. */
export const PIANO_MIN = 21;
export const PIANO_MAX = 108;
export const MIDDLE_C = 60;

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const PITCH_CLASS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);

export const midiToFrequency = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export const pitchClass = (midi: number) => ((midi % 12) + 12) % 12;

export const octaveOf = (midi: number) => Math.floor(midi / 12) - 1;

export const isBlackKey = (midi: number) => BLACK_PITCH_CLASSES.has(pitchClass(midi));

/** "C4", "F#5" … */
export const midiToName = (midi: number) => `${SHARP_NAMES[pitchClass(midi)]}${octaveOf(midi)}`;

/** Letter name without octave, e.g. "F#". */
export const midiToPitchName = (midi: number) => SHARP_NAMES[pitchClass(midi)];

/** Parses "C4", "F#3", "Bb2", "c#5". Throws on invalid input. */
export const nameToMidi = (name: string): number => {
  const match = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name.trim());
  if (!match) throw new Error(`Invalid note name: "${name}"`);
  const [, letter, accidental, octave] = match;
  let pc = PITCH_CLASS[letter.toUpperCase()];
  if (accidental === "#") pc += 1;
  if (accidental === "b") pc -= 1;
  return (Number(octave) + 1) * 12 + pc;
};

/** Number of white keys strictly below `midi` within the 88-key range. */
export const whiteKeysBelow = (midi: number) => {
  let count = 0;
  for (let m = PIANO_MIN; m < midi; m++) if (!isBlackKey(m)) count++;
  return count;
};

export interface KeyInfo {
  midi: number;
  name: string;
  isBlack: boolean;
}

export const keysInRange = (low: number, high: number): KeyInfo[] => {
  const keys: KeyInfo[] = [];
  for (let midi = low; midi <= high; midi++) {
    keys.push({ midi, name: midiToName(midi), isBlack: isBlackKey(midi) });
  }
  return keys;
};

/** Widens [low, high] so both ends land on white keys and stay within the piano. */
export const snapRangeToWhiteKeys = (low: number, high: number): [number, number] => {
  let lo = Math.max(PIANO_MIN, low);
  let hi = Math.min(PIANO_MAX, high);
  while (lo > PIANO_MIN && isBlackKey(lo)) lo--;
  while (hi < PIANO_MAX && isBlackKey(hi)) hi++;
  return [lo, hi];
};

const CHORD_SHAPES: { intervals: number[]; suffix: string }[] = [
  { intervals: [0, 4, 7], suffix: "" },
  { intervals: [0, 3, 7], suffix: "m" },
  { intervals: [0, 3, 6], suffix: "dim" },
  { intervals: [0, 4, 8], suffix: "aug" },
  { intervals: [0, 2, 7], suffix: "sus2" },
  { intervals: [0, 5, 7], suffix: "sus4" },
  { intervals: [0, 4, 7, 10], suffix: "7" },
  { intervals: [0, 4, 7, 11], suffix: "maj7" },
  { intervals: [0, 3, 7, 10], suffix: "m7" },
  { intervals: [0, 3, 6, 10], suffix: "m7♭5" },
  { intervals: [0, 3, 6, 9], suffix: "dim7" },
];

/**
 * Names the chord formed by `notes`, e.g. "C", "Am7", "G7/B" (inversions show
 * the bass note). Returns undefined for fewer than three pitch classes or an
 * unrecognised shape.
 */
export const detectChord = (notes: Iterable<number>): string | undefined => {
  const sorted = [...notes].sort((a, b) => a - b);
  const classes = [...new Set(sorted.map(pitchClass))];
  if (classes.length < 3) return undefined;
  const bass = pitchClass(sorted[0]);
  // Prefer the bass note as root so root-position chords win over alternatives.
  const roots = [bass, ...classes.filter((c) => c !== bass)];
  for (const root of roots) {
    const intervals = classes.map((c) => (c - root + 12) % 12).sort((a, b) => a - b);
    const shape = CHORD_SHAPES.find(
      (s) => s.intervals.length === intervals.length && s.intervals.every((v, i) => v === intervals[i]),
    );
    if (shape) {
      const name = SHARP_NAMES[root] + shape.suffix;
      return root === bass ? name : `${name}/${SHARP_NAMES[bass]}`;
    }
  }
  return undefined;
};
