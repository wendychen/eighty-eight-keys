import { pitchClass } from "@/music/theory";

/**
 * A laptop keyboard covers about two and a half octaves, so some notes in a
 * song can't be reached from it. If a computer-key press isn't itself a note
 * the learner needs right now, but a needed note out of reach has the same
 * name, count the press as that note.
 */
export const resolveKeyboardPress = (
  needed: readonly { midi: number }[],
  pressed: number,
  reachable: ReadonlySet<number>,
): number => {
  if (needed.some((n) => n.midi === pressed)) return pressed;
  const standIn = needed.find((n) => !reachable.has(n.midi) && pitchClass(n.midi) === pitchClass(pressed));
  return standIn ? standIn.midi : pressed;
};
