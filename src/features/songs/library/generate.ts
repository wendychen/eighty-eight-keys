import { isBlackKey, midiToName, nameToMidi } from "@/music/theory";

/**
 * Helpers that write regular patterns (arpeggios, scales, études) in song
 * notation, so pattern-based pieces can't contain hand-typed slips.
 */

const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];

/** Two octaves plus one of a major scale starting at `tonic` (15 notes), going up or down. */
export const majorScale = (tonic: number, direction: 1 | -1): number[] => {
  const notes: number[] = [];
  for (let i = 0; i < 15; i++) {
    // Going down from the tonic, walk the same scale degrees in reverse.
    const degree = direction === 1 ? i : -i;
    const octave = Math.floor(degree / 7);
    const step = ((degree % 7) + 7) % 7;
    notes.push(tonic + octave * 12 + MAJOR_STEPS[step]);
  }
  return notes;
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

const note = (midi: number, finger?: number) => midiToName(midi) + (finger ? `:${finger}` : "");

/** One note per 16th (0.25 beats). */
const sixteenths = (notes: string[]) => notes.map((n, i) => (i === 0 ? `${n}/0.25` : n)).join(" ");

/**
 * Bach-style broken chords, as in the Prelude in C: per half bar the left
 * hand plays two held notes and the right hand repeats the upper three twice.
 */
export const brokenChordBars = (bars: string[][]) => {
  const right: string[] = [];
  const left: string[] = [];
  for (const [n1, n2, n3, n4, n5] of bars) {
    const rh = `r/0.5 ${n3}/0.25 ${n4} ${n5} ${n3} ${n4} ${n5}`;
    const lh = `${n1}/0.25~2 ${n2}/0.25~1.75 r/1.5`;
    right.push(`${rh} ${rh} |`);
    left.push(`${lh} ${lh} |`);
  }
  return { right: right.join("\n"), left: left.join("\n") };
};

/**
 * Hanon-style five-finger pattern climbing one white key per group, then the
 * mirror image coming down. Hands play in parallel octaves.
 */
export const hanonExercise = (rhStart: string, groups: number) => {
  const up = [0, 2, 3, 4, 5, 4, 3, 2];
  const down = up.map((s) => -s);
  const rhUpFingers = [1, 2, 3, 4, 5, 4, 3, 2];
  const lhUpFingers = [5, 4, 3, 2, 1, 2, 3, 4];
  const start = nameToMidi(rhStart);

  const right: string[] = [];
  const left: string[] = [];
  const addGroup = (base: number, pattern: number[], rhF: number[], lhF: number[]) => {
    right.push(sixteenths(pattern.map((s, i) => note(whiteStep(base, s), rhF[i]))));
    left.push(sixteenths(pattern.map((s, i) => note(whiteStep(base - 12, s), lhF[i]))));
  };

  for (let g = 0; g < groups; g++) addGroup(whiteStep(start, g), up, rhUpFingers, lhUpFingers);
  const top = whiteStep(start, groups - 1 + 5);
  for (let g = 0; g < groups; g++) addGroup(whiteStep(top, -g), down, lhUpFingers, rhUpFingers);

  // Each group is two beats; bar lines every two groups.
  const withBars = (groupsText: string[]) =>
    groupsText.map((g, i) => (i % 2 === 1 ? `${g} |` : g)).join("\n");
  return {
    right: `${withBars(right)}\n${note(start, 1)}/4 |`,
    left: `${withBars(left)}\n${note(start - 12, 5)}/4 |`,
  };
};

/**
 * Major scales in contrary motion: right hand up two octaves from the tonic,
 * left hand down two octaves from the tonic below, then back. Two bars per key.
 */
export const contraryScales = (tonics: string[]) => {
  const fingers = [1, 2, 3, 1, 2, 3, 4, 1, 2, 3, 1, 2, 3, 4, 5];
  const right: string[] = [];
  const left: string[] = [];
  for (const t of tonics) {
    const tonic = nameToMidi(`${t}4`);
    const rh = majorScale(tonic, 1);
    const lh = majorScale(tonic - 12, -1);
    // Out (15 notes) and back (13 notes, skipping the top and the final tonic) = 7 beats.
    const order = [...Array(15).keys(), ...[13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]];
    // 16 sixteenths fill the first bar; 12 more plus the landing quarter fill the second.
    const twoBars = (notes: number[]) => {
      const tokens = order.map((i) => note(notes[i], fingers[i]));
      return `${sixteenths(tokens.slice(0, 16))} | ${sixteenths(tokens.slice(16))} ${note(notes[0], 1)}/1 |`;
    };
    right.push(twoBars(rh));
    left.push(twoBars(lh));
  }
  return { right: right.join("\n"), left: left.join("\n") };
};

/**
 * Two-octave arpeggios, hands an octave apart: up through root–3rd–5th to the
 * top root, back down, and land on the root. One bar per chord.
 */
export const arpeggios = (chords: [root: string, third: number, fifth: number][]) => {
  const rhFingers = [1, 2, 3, 1, 2, 3, 5];
  const lhFingers = [5, 4, 2, 1, 4, 2, 1];
  const right: string[] = [];
  const left: string[] = [];
  for (const [root, third, fifth] of chords) {
    const r = nameToMidi(`${root}4`);
    const tones = [0, third, fifth, 12, 12 + third, 12 + fifth, 24].map((i) => r + i);
    const order = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
    right.push(`${sixteenths(order.map((i) => note(tones[i], rhFingers[i])))} ${note(tones[0], 1)}/1 |`);
    left.push(`${sixteenths(order.map((i) => note(tones[i] - 12, lhFingers[i])))} ${note(tones[0] - 12, 5)}/1 |`);
  }
  return { right: right.join("\n"), left: left.join("\n") };
};

/**
 * Hands alternate every 16th: left hand rocks between bass notes, right hand
 * sweeps up and down a four-note chord shape.
 */
export const alternatingHands = (chords: { low: [string, string, string]; high: [string, string, string, string] }[]) => {
  const right: string[] = [];
  const left: string[] = [];
  for (const { low, high } of chords) {
    const [r2, f2, r3] = low;
    const [t1, t2, t3, t4] = high;
    const lhSeq = [r2, f2, r3, f2, r2, f2, r3, f2];
    const rhSeq = [t1, t2, t3, t4, t3, t2, t1, t2];
    const lhTokens: string[] = [];
    const rhTokens: string[] = [];
    for (let i = 0; i < 8; i++) {
      lhTokens.push(lhSeq[i], "r");
      rhTokens.push("r", rhSeq[i]);
    }
    left.push(`${sixteenths(lhTokens)} |`);
    right.push(`${sixteenths(rhTokens)} |`);
  }
  return { right: right.join("\n"), left: left.join("\n") };
};
