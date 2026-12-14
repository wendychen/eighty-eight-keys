/**
 * Computer keyboard → piano mapping, by physical key (KeyboardEvent.code) so it
 * works the same on QWERTY, AZERTY, Dvorak, etc.
 *
 * Home row plays from C of the base octave upward; the row above it holds the
 * black keys in the positions they sit on a piano. The bottom row plays the
 * octave below as white keys.
 *
 *    W E   T Y U   O P
 *   A S D F G H J K L ; '
 *   C D E F G A B C D E F      (base octave, e.g. C4…F5)
 *
 *   Z X C V B N M
 *   C D E F G A B              (base octave − 1)
 */
export const KEY_OFFSETS: Record<string, number> = {
  // Home row: white keys
  KeyA: 0, // C
  KeyS: 2, // D
  KeyD: 4, // E
  KeyF: 5, // F
  KeyG: 7, // G
  KeyH: 9, // A
  KeyJ: 11, // B
  KeyK: 12, // C
  KeyL: 14, // D
  Semicolon: 16, // E
  Quote: 17, // F
  // Upper row: black keys
  KeyW: 1, // C#
  KeyE: 3, // D#
  KeyT: 6, // F#
  KeyY: 8, // G#
  KeyU: 10, // A#
  KeyO: 13, // C#
  KeyP: 15, // D#
  // Bottom row: white keys, one octave down
  KeyZ: -12, // C
  KeyX: -10, // D
  KeyC: -8, // E
  KeyV: -7, // F
  KeyB: -5, // G
  KeyN: -3, // A
  KeyM: -1, // B
};

export const KEY_LABELS: Record<string, string> = {
  Semicolon: ";",
  Quote: "'",
};

export const labelForCode = (code: string) => KEY_LABELS[code] ?? code.replace(/^Key/, "");

export const DEFAULT_BASE_OCTAVE = 4;
export const MIN_BASE_OCTAVE = 1;
export const MAX_BASE_OCTAVE = 6;

/** MIDI note of C in the given octave (C4 = 60). */
const cOf = (octave: number) => (octave + 1) * 12;

export const midiForCode = (code: string, baseOctave: number): number | undefined => {
  const offset = KEY_OFFSETS[code];
  return offset === undefined ? undefined : cOf(baseOctave) + offset;
};

/** Reverse lookup: midi → shortcut label for the current base octave. */
export const labelsForOctave = (baseOctave: number): Map<number, string> => {
  const labels = new Map<number, string>();
  for (const [code, offset] of Object.entries(KEY_OFFSETS)) {
    labels.set(cOf(baseOctave) + offset, labelForCode(code));
  }
  return labels;
};

/** Control keys handled by the input layer rather than mapped to notes. */
export const CONTROL_KEYS = {
  sustain: "Space",
  octaveDown: "Minus",
  octaveUp: "Equal",
} as const;
