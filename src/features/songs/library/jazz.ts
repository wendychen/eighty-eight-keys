import type { SongSource } from "@/music/song";
import { midiToName, nameToMidi } from "@/music/theory";

/**
 * Original jazz pieces written for Eighty-Eight Keys. Swing is written as it
 * sounds: each pair of eighths becomes a long–short triplet (/1t then /0.5t).
 */

const ORIGINAL = "Eighty-Eight Keys (original)";
const bars = (...b: string[]) => b.map((x) => `${x} |`).join("\n");

// ─── Blue Monday: a swung twelve-bar blues in F ─────────────────────────────

const BLUES_LH = { F7: "F2+Eb3/2 F2+Eb3/2", Bb7: "Bb1+Ab2/2 Bb1+Ab2/2", C7: "C2+Bb2/2 C2+Bb2/2" };
const BLUES_FORM = ["F7", "F7", "F7", "F7", "Bb7", "Bb7", "F7", "F7", "C7", "Bb7", "F7", "C7"] as const;
const BLUES_RH = [
  "F4/1t A4/0.5t C5/1t Eb5/0.5t D5/2",
  "C5/1t Ab4/0.5t A4/1 F4/2",
  "F4/1t A4/0.5t C5/1t Eb5/0.5t D5/2",
  "Eb5/1 C5/1 A4/1 r/1",
  "Ab4/1t Bb4/0.5t D5/1t F5/0.5t Ab5/2",
  "F5/1t D5/0.5t Bb4/1 Ab4/2",
  "F4/1t A4/0.5t C5/1t Eb5/0.5t D5/2",
  "C5/1t Ab4/0.5t A4/1 F4/2",
  "G4/1t Bb4/0.5t C5/1t E5/0.5t G5/2",
  "F5/1t D5/0.5t Bb4/1t Ab4/0.5t F4/2",
  "A4/1t C5/0.5t Eb5/1 C5/1t A4/0.5t F4/1",
  "E4/1t G4/0.5t Bb4/1t C5/0.5t r/2",
];

export const blueMonday: SongSource = {
  id: "blue-monday-blues",
  title: "Blue Monday (Twelve-Bar Blues in F)",
  composer: ORIGINAL,
  genre: "jazz",
  difficulty: "intermediate",
  bpm: 96,
  beatsPerBar: 4,
  description: "Swing feel, blue notes, call and response: twice round the twelve-bar blues over left-hand root-and-seventh shells.",
  right: bars(...BLUES_RH, ...BLUES_RH, "F4+A4+C5+Eb5/4"),
  left: bars(...BLUES_FORM.map((c) => BLUES_LH[c]), ...BLUES_FORM.map((c) => BLUES_LH[c]), "F2+C3/4"),
};

// ─── Walking Bass Study in C ─────────────────────────────────────────────────

const WALK = [
  "C3/1 E3 G3 Bb3", // Cmaj7, Bb leads down to A
  "A2/1 C#3 E3 C#3", // A7, C# leads up to D
  "D3/1 F3 A3 Ab3", // Dm7, Ab leads down to G
  "G2/1 B2 D3 D#3", // G7, D# leads up to E
  "E3/1 G3 B3 Bb3", // Em7
  "A2/1 C#3 E3 C#3", // A7
  "D3/1 F3 G2 B2", // Dm7 – G7
  "C3/1 E3 G3 B2", // C6, B leads back to C
];
const COMP = ["E4+G4+B4", "C#4+E4+G4", "F4+A4+C5", "F4+B4+D5", "G4+B4+D5", "C#4+E4+G4", "F4+A4+C5", "E4+G4+A4"];
// Chords on beats 2 and 4, like a drummer's hi-hat.
const comp = (chord: string) => `r/1 ${chord}/1 r/1 ${chord}/1`;

export const walkingBass: SongSource = {
  id: "walking-bass-study",
  title: "Walking Bass Study in C",
  composer: ORIGINAL,
  genre: "jazz",
  difficulty: "intermediate",
  bpm: 112,
  beatsPerBar: 4,
  description: "The left hand walks a note on every beat, stepping toward each new chord; the right hand answers on beats two and four.",
  right: bars(...COMP.map(comp), ...COMP.map(comp), "E4+G4+A4+D5/4"),
  left: bars(...WALK, ...WALK, "C2+C3/4"),
};

// ─── Bossa for Beginners in A minor ──────────────────────────────────────────

const BOSSA = [
  { lh: "A2/1.5 E3/0.5 E3/1.5 A2/0.5", chord: "G4+C5+E5", tune: "E5/1.5 D5/0.5 C5/2" },
  { lh: "D3/1.5 A2/0.5 A2/1.5 D3/0.5", chord: "F4+A4+C5", tune: "D5/1.5 C5/0.5 A4/2" },
  { lh: "E2/1.5 B2/0.5 B2/1.5 E2/0.5", chord: "G#4+B4+D5", tune: "B4/1.5 G#4/0.5 E4/2" },
  { lh: "A2/1.5 E3/0.5 E3/1.5 A2/0.5", chord: "G4+C5+E5", tune: "A4/4" },
  { lh: "D3/1.5 A2/0.5 A2/1.5 D3/0.5", chord: "F4+A4+C5", tune: "F5/1.5 E5/0.5 D5/2" },
  { lh: "G2/1.5 D3/0.5 D3/1.5 G2/0.5", chord: "F4+B4+D5", tune: "D5/1.5 C5/0.5 B4/2" },
  { lh: "C3/1.5 G2/0.5 G2/1.5 C3/0.5", chord: "E4+G4+B4", tune: "C5/1 E5/1 G5/2" },
  { lh: "E2/1.5 B2/0.5 B2/1.5 E2/0.5", chord: "G#4+B4+D5", tune: "G#4/4" },
];
// The bossa nova comping rhythm: on 1, 2, the "and" of 2, 3½… pushing across the bar.
const bossaComp = (c: string) => `${c}/1 ${c}/0.5 ${c}/1 ${c}/0.5 ${c}/1`;

export const bossaForBeginners: SongSource = {
  id: "bossa-for-beginners",
  title: "Bossa for Beginners",
  composer: ORIGINAL,
  genre: "jazz",
  difficulty: "intermediate",
  bpm: 100,
  beatsPerBar: 4,
  description: "Brazilian cool: the left hand rocks root–fifth in the bossa rhythm. First the right hand comps the chords, then it sings the tune.",
  right: bars(...BOSSA.map((b) => bossaComp(b.chord)), ...BOSSA.map((b) => b.tune), "A4+C5+E5/4"),
  left: bars(...BOSSA.map((b) => b.lh), ...BOSSA.map((b) => b.lh), "A1+A2/4"),
};

// ─── ii–V–I Étude through four keys ──────────────────────────────────────────

const n = (midi: number) => midiToName(midi);
const eighths = (notes: number[]) => notes.map((m, i) => (i === 0 ? `${n(m)}/0.5` : n(m))).join(" ");
const twoFiveOne = (tonic: string) => {
  const c = nameToMidi(tonic); // the I chord's root, around middle C
  const line1 = eighths([2, 5, 9, 12, 11, 9, 7, 5].map((x) => c + x)); // ii arpeggio, then V scale down
  const line2 = `${eighths([4, 7, 11, 14].map((x) => c + x))} ${n(c + 12)}/2`; // I arpeggio, land on the root
  const lh1 = `${n(c - 10)}+${n(c)}/2 ${n(c - 17)}+${n(c - 7)}/2`; // ii root + 7th, V root + 7th
  const lh2 = `${n(c - 12)}+${n(c - 1)}/4`; // I root + major 7th
  return { right: [line1, line2], left: [lh1, lh2] };
};
const KEYS = ["C4", "F4", "Bb3", "Eb4"].map(twoFiveOne);

export const twoFiveOneEtude: SongSource = {
  id: "ii-v-i-etude",
  title: "ii–V–I Étude",
  composer: ORIGINAL,
  genre: "jazz",
  difficulty: "intermediate",
  bpm: 92,
  beatsPerBar: 4,
  description: "Jazz's most important chord progression, in C, F, B♭ and E♭: arpeggio up the ii chord, scale down the V, resolve to I.",
  right: bars(...KEYS.flatMap((k) => k.right), "C4+E4+G4+B4/4"),
  left: bars(...KEYS.flatMap((k) => k.left), "C2+C3/4"),
};

// ─── Stride Étude in C ───────────────────────────────────────────────────────

const STRIDE_LH = {
  C: "C2/1 E3+G3+C4/1 G2/1 E3+G3+C4/1",
  A7: "A1/1 G3+C#4+E4/1 E2/1 G3+C#4+E4/1",
  D7: "D2/1 F#3+A3+C4/1 A1/1 F#3+A3+C4/1",
  G7: "G1/1 F3+B3+D4/1 D2/1 F3+B3+D4/1",
  C7: "C2/1 E3+G3+Bb3/1 G2/1 E3+G3+Bb3/1",
  FFm: "F1/1 F3+A3+C4/1 F1/1 F3+Ab3+C4/1",
  CG7: "C2/1 E3+G3+C4/1 G1/1 F3+B3+D4/1",
};
const STRIDE_FORM = ["C", "A7", "D7", "G7", "C", "C7", "FFm", "CG7"] as const;
const STRIDE_RH = [
  "E5/0.5 G5 E5 C5 D5/1 E5/1",
  "C#5/0.5 E5 G5 A5 G5/1 E5/1",
  "F#5/0.5 A5 C6 A5 F#5/1 D5/1",
  "B4/0.5 D5 F5 G5 F5/1 D5/1",
  "E5/0.5 G5 C6 G5 E5/1 C5/1",
  "Bb4/0.5 C5 E5 G5 Bb5/2",
  "A5/1 F5/1 Ab5/1 F5/1",
  "E5/1 D5/1 C5/2",
];

export const strideEtude: SongSource = {
  id: "stride-etude",
  title: "Stride Étude in C",
  composer: ORIGINAL,
  genre: "jazz",
  difficulty: "hard",
  bpm: 104,
  beatsPerBar: 4,
  description: "Harlem stride: the left hand leaps from a low bass note to a mid-range chord on every beat while the right hand plays a bouncy tune.",
  right: bars(...STRIDE_RH, ...STRIDE_RH, "C5+E5+G5+C6/4"),
  left: bars(...STRIDE_FORM.map((c) => STRIDE_LH[c]), ...STRIDE_FORM.map((c) => STRIDE_LH[c]), "C2+C3/4"),
};
