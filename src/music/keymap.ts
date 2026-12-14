import { isBlackKey, midiToName, PIANO_MAX, PIANO_MIN } from "./theory";

/** Laptop keys never map to notes the piano doesn't have. */
const onPiano = (midi: number) => midi >= PIANO_MIN && midi <= PIANO_MAX;

/**
 * Computer keyboard → piano mapping, by physical key (KeyboardEvent.code) so it
 * works the same on QWERTY, AZERTY, Dvorak, etc.
 *
 * Two layouts:
 *
 * "two-hand" (default): two independent sections so both hands can play at
 * once. Each section's letter row holds consecutive white keys starting from
 * any white key, and the row above holds the black key between each pair of
 * white keys, exactly where it sits on a piano. Starting on C:
 *
 *    1 2 3 4 5 6 7 8 9 0 - =          right hand, black keys (2 3 · 5 6 7 · 9 0 · =)
 *     Q W E R T Y U I O P [ ]         right hand, white keys  C D E F G A B C D E F G
 *
 *    A S D F G H J K L ;              left hand, black keys   (S D · G H J · L ;)
 *     Z X C V B N M , . /             left hand, white keys    C D E F G A B C D E
 *
 * Starting on another white key (say B) shifts which upper-row keys are black
 * notes, so a passage like B3–B4 fits under one hand without an octave jump.
 *
 * "one-row": a single piano-shaped row, as in many virtual pianos.
 *
 *     W E   T Y U   O P
 *    A S D F G H J K L ; '             C D E F G A B C D E F
 *    Z X C V B N M                     the octave below, white keys
 */

export type LayoutId = "two-hand" | "one-row";

export interface KeyMapping {
  layout: LayoutId;
  /** one-row: octave of the home-row C. */
  baseOctave: number;
  /** two-hand: white key (MIDI note) played by Z. */
  leftStart: number;
  /** two-hand: white key (MIDI note) played by Q. */
  rightStart: number;
}

/** one-row offsets from C of the base octave. */
export const KEY_OFFSETS: Record<string, number> = {
  KeyA: 0, KeyS: 2, KeyD: 4, KeyF: 5, KeyG: 7, KeyH: 9, KeyJ: 11, KeyK: 12, KeyL: 14, Semicolon: 16, Quote: 17,
  KeyW: 1, KeyE: 3, KeyT: 6, KeyY: 8, KeyU: 10, KeyO: 13, KeyP: 15,
  KeyZ: -12, KeyX: -10, KeyC: -8, KeyV: -7, KeyB: -5, KeyN: -3, KeyM: -1,
};

interface Section {
  /** Letter-row keys, one per consecutive white key. */
  whites: string[];
  /** Upper-row keys; blacks[i] sits between whites[i - 1] and whites[i] (blacks[0] is left of the first white). */
  blacks: string[];
}

export const RIGHT_SECTION: Section = {
  whites: ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight"],
  blacks: ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal"],
};

export const LEFT_SECTION: Section = {
  whites: ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"],
  blacks: ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon"],
};

const KEY_LABELS: Record<string, string> = {
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
  BracketLeft: "[",
  BracketRight: "]",
  Equal: "=",
  Minus: "-",
};

export const labelForCode = (code: string) => KEY_LABELS[code] ?? code.replace(/^(Key|Digit)/, "");

export const DEFAULT_BASE_OCTAVE = 4;
export const MIN_OCTAVE = 1;
export const MAX_OCTAVE = 6;

/** MIDI note of C in the given octave (C4 = 60). */
export const cOf = (octave: number) => (octave + 1) * 12;

export const DEFAULT_LEFT_START = cOf(3); // C3 on Z
export const DEFAULT_RIGHT_START = cOf(4); // C4 (middle C) on Q
export const DEFAULT_MAPPING: KeyMapping = {
  layout: "two-hand",
  baseOctave: DEFAULT_BASE_OCTAVE,
  leftStart: DEFAULT_LEFT_START,
  rightStart: DEFAULT_RIGHT_START,
};

/** Moves `steps` white keys from a white key. */
export const whiteStep = (midi: number, steps: number) => {
  let m = midi;
  const dir = Math.sign(steps);
  for (let n = Math.abs(steps); n > 0; ) {
    m += dir;
    if (!isBlackKey(m)) n--;
  }
  return m;
};

/** Lowest and highest allowed section starts, so sections stay on the 88 keys. */
const MIN_START = 21; // A0, the lowest key
const MAX_START = 89; // F6: the right section's 12 white keys then end on C8

/** code → midi for one section starting on white key `start`. */
export const sectionNotes = (section: Section, start: number): Map<string, number> => {
  const notes = new Map<string, number>();
  let white = start;
  section.whites.forEach((code, i) => {
    if (i > 0) white = whiteStep(white, 1);
    if (onPiano(white)) notes.set(code, white);
    // The black key just below this white key, if the piano has one there.
    if (isBlackKey(white - 1) && onPiano(white - 1)) notes.set(section.blacks[i], white - 1);
  });
  return notes;
};

const mappedNotes = (m: KeyMapping): Map<string, number> => {
  if (m.layout === "one-row") {
    return new Map(
      Object.entries(KEY_OFFSETS)
        .map(([code, offset]) => [code, cOf(m.baseOctave) + offset] as const)
        .filter(([, midi]) => onPiano(midi)),
    );
  }
  // Right section last, so where the sections overlap the label shows the right-hand key.
  return new Map([...sectionNotes(LEFT_SECTION, m.leftStart), ...sectionNotes(RIGHT_SECTION, m.rightStart)]);
};

/** one-row lookup. */
export const midiForCode = (code: string, baseOctave: number): number | undefined => {
  const offset = KEY_OFFSETS[code];
  if (offset === undefined) return undefined;
  const midi = cOf(baseOctave) + offset;
  return onPiano(midi) ? midi : undefined;
};

export const noteForCode = (code: string, m: KeyMapping): number | undefined => {
  if (m.layout === "one-row") return midiForCode(code, m.baseOctave);
  return sectionNotes(RIGHT_SECTION, m.rightStart).get(code) ?? sectionNotes(LEFT_SECTION, m.leftStart).get(code);
};

/** midi → key label. Where the two sections overlap, the right-hand key is shown. */
export const shortcutLabels = (m: KeyMapping): Map<number, string> => {
  const labels = new Map<number, string>();
  for (const [code, midi] of mappedNotes(m)) labels.set(midi, labelForCode(code));
  return labels;
};

/** one-row labels (kept for tests and older callers). */
export const labelsForOctave = (baseOctave: number) => shortcutLabels({ ...DEFAULT_MAPPING, layout: "one-row", baseOctave });

export const reachableNotes = (m: KeyMapping) => new Set(mappedNotes(m).values());

const reachCache = new Map<string, Set<number>>();

/** Notes a section starting at `start` can play. */
export const sectionReach = (hand: "L" | "R", start: number): ReadonlySet<number> => {
  const key = `${hand}${start}`;
  let reach = reachCache.get(key);
  if (!reach) {
    reach = new Set(sectionNotes(hand === "R" ? RIGHT_SECTION : LEFT_SECTION, start).values());
    reachCache.set(key, reach);
  }
  return reach;
};

/** Control keys handled by the input layer rather than mapped to notes. */
export const CONTROL_KEYS = {
  sustain: "Space",
  /** one-row */
  octaveDown: "Minus",
  octaveUp: "Equal",
  /** two-hand */
  leftDown: "ArrowLeft",
  leftUp: "ArrowRight",
  rightDown: "ArrowDown",
  rightUp: "ArrowUp",
} as const;

/** Whether a section starting at `start` can move a whole octave in `direction` (±1). */
export const canShiftOctave = (start: number, direction: number) => {
  const next = start + 12 * direction;
  return next >= MIN_START && next <= MAX_START;
};

export const clampStart = (start: number) => {
  let s = Math.min(MAX_START, Math.max(MIN_START, start));
  while (isBlackKey(s)) s--;
  return s;
};

/** Every white key a section may start on. */
const CANDIDATE_STARTS = (() => {
  const starts: number[] = [];
  for (let m = MIN_START; m <= MAX_START; m++) if (!isBlackKey(m)) starts.push(m);
  return starts;
})();

/**
 * Best start for a section given the notes it should cover. Notes in `required`
 * must all fit if any start allows it; then as many of `wanted` as possible;
 * ties go to the start closest to `prefer` (so the section moves as little as
 * possible) or, failing that, the most central placement.
 */
export const bestStart = (
  hand: "L" | "R",
  wanted: number[],
  { required = [], prefer, fallback }: { required?: number[]; prefer?: number; fallback: number },
) => {
  if (wanted.length === 0 && required.length === 0) return fallback;
  const all = [...required, ...wanted].sort((a, b) => a - b);
  const median = all[Math.floor(all.length / 2)];
  let best = fallback;
  let bestKey: number[] | null = null;
  for (const start of CANDIDATE_STARTS) {
    const reach = sectionReach(hand, start);
    const requiredHits = required.filter((n) => reach.has(n)).length;
    const wantedHits = wanted.filter((n) => reach.has(n)).length;
    const centre = (start + Math.max(...reach)) / 2;
    const distance = prefer !== undefined ? Math.abs(start - prefer) : Math.abs(centre - median);
    // Compare lexicographically: required first, then wanted, then least distance.
    const key = [requiredHits, wantedHits, -distance];
    if (!bestKey || key[0] > bestKey[0] || (key[0] === bestKey[0] && (key[1] > bestKey[1] || (key[1] === bestKey[1] && key[2] > bestKey[2])))) {
      best = start;
      bestKey = key;
    }
  }
  return best;
};

type HandNote = { midi: number; hand: "R" | "L" };

/**
 * Places the two-hand sections for a whole song: each hand's section goes where
 * most of that hand's notes are. For one-hand pieces the other section covers
 * whatever the playing hand can't reach, or sits just below it.
 */
export const fitTwoHand = (notes: HandNote[], hands: ("R" | "L")[]) => {
  const right = notes.filter((n) => n.hand === "R" && hands.includes("R")).map((n) => n.midi);
  const left = notes.filter((n) => n.hand === "L" && hands.includes("L")).map((n) => n.midi);

  if (right.length && left.length) {
    return {
      leftStart: bestStart("L", left, { fallback: DEFAULT_LEFT_START }),
      rightStart: bestStart("R", right, { fallback: DEFAULT_RIGHT_START }),
    };
  }
  if (right.length) {
    const rightStart = bestStart("R", right, { fallback: DEFAULT_RIGHT_START });
    const reach = sectionReach("R", rightStart);
    const missed = right.filter((n) => !reach.has(n));
    const below = clampStart(whiteStep(rightStart, -10));
    return { rightStart, leftStart: missed.length ? bestStart("L", missed, { fallback: below }) : below };
  }
  if (left.length) {
    const leftStart = bestStart("L", left, { fallback: DEFAULT_LEFT_START });
    const reach = sectionReach("L", leftStart);
    const missed = left.filter((n) => !reach.has(n));
    const above = clampStart(whiteStep(leftStart, 10));
    return { leftStart, rightStart: missed.length ? bestStart("R", missed, { fallback: above }) : above };
  }
  return { leftStart: DEFAULT_LEFT_START, rightStart: DEFAULT_RIGHT_START };
};

/**
 * Keeps a hand's section over the music as it moves: if a note the learner must
 * play now isn't under the section, slide it so the notes due now fit and as
 * many of the coming notes as possible fit too, moving as little as possible.
 * Returns the current start when nothing needs to change.
 */
export const followStart = (hand: "L" | "R", start: number, dueNow: number[], comingUp: number[]) => {
  const reach = sectionReach(hand, start);
  if (dueNow.every((n) => reach.has(n))) return start;
  return bestStart(hand, comingUp, { required: dueNow, prefer: start, fallback: start });
};

/** "C4", "B3" … for showing where a section starts. */
export const startName = (start: number) => midiToName(start);
