import { isBlackKey, pitchClass } from "@/music/theory";

export interface KeyRect {
  midi: number;
  isBlack: boolean;
  /** Left edge, as a fraction (0–1) of the keyboard width. */
  x: number;
  /** Width, as a fraction of the keyboard width. */
  width: number;
}

export const BLACK_KEY_WIDTH_RATIO = 0.6;

/** Real pianos offset black keys slightly away from the centre of their group. */
const BLACK_KEY_SHIFT: Record<number, number> = { 1: -0.08, 3: 0.08, 6: -0.1, 8: 0, 10: 0.1 };

export const countWhiteKeys = (low: number, high: number) => {
  let n = 0;
  for (let m = low; m <= high; m++) if (!isBlackKey(m)) n++;
  return n;
};

/**
 * Positions for every key in [low, high]. Both ends must be white keys.
 * Used by the on-screen keyboard and the falling-notes view so they line up.
 */
export const layoutKeys = (low: number, high: number): KeyRect[] => {
  if (isBlackKey(low) || isBlackKey(high)) throw new Error("Keyboard range must start and end on white keys");
  const whiteWidth = 1 / countWhiteKeys(low, high);
  const blackWidth = whiteWidth * BLACK_KEY_WIDTH_RATIO;
  const rects: KeyRect[] = [];
  let whitesSoFar = 0;
  for (let midi = low; midi <= high; midi++) {
    if (isBlackKey(midi)) {
      const centre = (whitesSoFar + BLACK_KEY_SHIFT[pitchClass(midi)]) * whiteWidth;
      rects.push({ midi, isBlack: true, x: centre - blackWidth / 2, width: blackWidth });
    } else {
      rects.push({ midi, isBlack: false, x: whitesSoFar * whiteWidth, width: whiteWidth });
      whitesSoFar++;
    }
  }
  return rects;
};
