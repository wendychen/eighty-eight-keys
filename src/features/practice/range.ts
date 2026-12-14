import type { Song } from "@/music/song";
import { MIDDLE_C, snapRangeToWhiteKeys } from "@/music/theory";

const MIN_SPAN = 24;
const MARGIN = 2;

/**
 * Keyboard range for practising a song: every note in the song plus a little
 * room either side, at least two octaves wide, ending on white keys.
 */
export const practiceRange = (song: Pick<Song, "low" | "high">): [number, number] => {
  let low = song.low - MARGIN;
  let high = song.high + MARGIN;
  if (high - low < MIN_SPAN) {
    const extra = MIN_SPAN - (high - low);
    low -= Math.floor(extra / 2);
    high += Math.ceil(extra / 2);
  }
  // Show middle C when it's close, as a landmark for beginners.
  if (MIDDLE_C < low && low - MIDDLE_C <= 5) low = MIDDLE_C;
  if (MIDDLE_C > high && MIDDLE_C - high <= 5) high = MIDDLE_C;
  return snapRangeToWhiteKeys(low, high);
};
