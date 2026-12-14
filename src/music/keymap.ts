/**
 * Computer keyboard → piano mapping, by physical key (KeyboardEvent.code) so it
 * works the same on QWERTY, AZERTY, Dvorak, etc.
 *
 * Two layouts:
 *
 * "two-hand" (default): two independent sections, each with its own octave,
 * so both hands can play at once.
 *
 *     2 3   5 6 7   9 0   =            right hand, black keys
 *    Q W E R T Y U I O P [ ]           right hand, white keys (C D E F G A B C D E F G)
 *
 *     S D   G H J   L ;                left hand, black keys
 *    Z X C V B N M , . /               left hand, white keys (C D E F G A B C D E)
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
  /** two-hand: octave of the C on Z. */
  leftOctave: number;
  /** two-hand: octave of the C on Q. */
  rightOctave: number;
}

/** one-row offsets from C of the base octave. */
export const KEY_OFFSETS: Record<string, number> = {
  KeyA: 0, KeyS: 2, KeyD: 4, KeyF: 5, KeyG: 7, KeyH: 9, KeyJ: 11, KeyK: 12, KeyL: 14, Semicolon: 16, Quote: 17,
  KeyW: 1, KeyE: 3, KeyT: 6, KeyY: 8, KeyU: 10, KeyO: 13, KeyP: 15,
  KeyZ: -12, KeyX: -10, KeyC: -8, KeyV: -7, KeyB: -5, KeyN: -3, KeyM: -1,
};

/** two-hand, left section: offsets from C on Z. */
export const LEFT_OFFSETS: Record<string, number> = {
  KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11,
  Comma: 12, KeyL: 13, Period: 14, Semicolon: 15, Slash: 16,
};

/** two-hand, right section: offsets from C on Q. */
export const RIGHT_OFFSETS: Record<string, number> = {
  KeyQ: 0, Digit2: 1, KeyW: 2, Digit3: 3, KeyE: 4, KeyR: 5, Digit5: 6, KeyT: 7, Digit6: 8, KeyY: 9, Digit7: 10,
  KeyU: 11, KeyI: 12, Digit9: 13, KeyO: 14, Digit0: 15, KeyP: 16, BracketLeft: 17, Equal: 18, BracketRight: 19,
};

export const LEFT_SPAN = 16;
export const RIGHT_SPAN = 19;

const KEY_LABELS: Record<string, string> = {
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
  BracketLeft: "[",
  BracketRight: "]",
  Equal: "=",
};

export const labelForCode = (code: string) => KEY_LABELS[code] ?? code.replace(/^(Key|Digit)/, "");

export const DEFAULT_BASE_OCTAVE = 4;
export const MIN_OCTAVE = 1;
export const MAX_OCTAVE = 6;
/** @deprecated kept for older imports */
export const MIN_BASE_OCTAVE = MIN_OCTAVE;
/** @deprecated kept for older imports */
export const MAX_BASE_OCTAVE = MAX_OCTAVE;

export const DEFAULT_MAPPING: KeyMapping = { layout: "two-hand", baseOctave: 4, leftOctave: 3, rightOctave: 4 };

/** MIDI note of C in the given octave (C4 = 60). */
export const cOf = (octave: number) => (octave + 1) * 12;

/** one-row lookup. */
export const midiForCode = (code: string, baseOctave: number): number | undefined => {
  const offset = KEY_OFFSETS[code];
  return offset === undefined ? undefined : cOf(baseOctave) + offset;
};

export const noteForCode = (code: string, m: KeyMapping): number | undefined => {
  if (m.layout === "one-row") return midiForCode(code, m.baseOctave);
  if (code in RIGHT_OFFSETS) return cOf(m.rightOctave) + RIGHT_OFFSETS[code];
  if (code in LEFT_OFFSETS) return cOf(m.leftOctave) + LEFT_OFFSETS[code];
  return undefined;
};

/** midi → key label. Where the two sections overlap, the right-hand key is shown. */
export const shortcutLabels = (m: KeyMapping): Map<number, string> => {
  const labels = new Map<number, string>();
  if (m.layout === "one-row") {
    for (const [code, offset] of Object.entries(KEY_OFFSETS)) labels.set(cOf(m.baseOctave) + offset, labelForCode(code));
    return labels;
  }
  for (const [code, offset] of Object.entries(LEFT_OFFSETS)) labels.set(cOf(m.leftOctave) + offset, labelForCode(code));
  for (const [code, offset] of Object.entries(RIGHT_OFFSETS)) labels.set(cOf(m.rightOctave) + offset, labelForCode(code));
  return labels;
};

/** one-row labels (kept for tests and older callers). */
export const labelsForOctave = (baseOctave: number) => shortcutLabels({ ...DEFAULT_MAPPING, layout: "one-row", baseOctave });

export const reachableNotes = (m: KeyMapping) => new Set(shortcutLabels(m).keys());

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

const clampOctave = (o: number) => Math.min(MAX_OCTAVE, Math.max(MIN_OCTAVE, o));

/** Octave whose section of `span` semitones covers the most of `notes` (ties: best centred). */
const bestOctave = (notes: number[], span: number, fallback: number) => {
  if (notes.length === 0) return fallback;
  const sorted = [...notes].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  let best = fallback;
  let bestScore = -1;
  let bestDistance = Infinity;
  for (let o = MIN_OCTAVE; o <= MAX_OCTAVE; o++) {
    const low = cOf(o);
    const score = notes.filter((n) => n >= low && n <= low + span).length;
    const distance = Math.abs(low + span / 2 - median);
    if (score > bestScore || (score === bestScore && distance < bestDistance)) {
      best = o;
      bestScore = score;
      bestDistance = distance;
    }
  }
  return best;
};

/**
 * Places the two-hand sections for a song: each hand's section goes where that
 * hand's notes are. For one-hand pieces the other section covers whatever the
 * playing hand can't reach, or sits next to it.
 */
export const fitTwoHand = (notes: { midi: number; hand: "R" | "L" }[], hands: ("R" | "L")[]) => {
  const right = notes.filter((n) => n.hand === "R" && hands.includes("R")).map((n) => n.midi);
  const left = notes.filter((n) => n.hand === "L" && hands.includes("L")).map((n) => n.midi);

  if (right.length && left.length) {
    return { leftOctave: bestOctave(left, LEFT_SPAN, 3), rightOctave: bestOctave(right, RIGHT_SPAN, 4) };
  }
  if (right.length) {
    const rightOctave = bestOctave(right, RIGHT_SPAN, 4);
    const missed = right.filter((n) => n < cOf(rightOctave) || n > cOf(rightOctave) + RIGHT_SPAN);
    return { rightOctave, leftOctave: missed.length ? bestOctave(missed, LEFT_SPAN, rightOctave - 1) : clampOctave(rightOctave - 1) };
  }
  if (left.length) {
    const leftOctave = bestOctave(left, LEFT_SPAN, 3);
    const missed = left.filter((n) => n < cOf(leftOctave) || n > cOf(leftOctave) + LEFT_SPAN);
    return { leftOctave, rightOctave: missed.length ? bestOctave(missed, RIGHT_SPAN, leftOctave + 1) : clampOctave(leftOctave + 1) };
  }
  return { leftOctave: 3, rightOctave: 4 };
};
