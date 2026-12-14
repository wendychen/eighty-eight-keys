import type { SongSource } from "@/music/song";

/**
 * Original pop pieces written for Eighty-Eight Keys, each built on a common
 * pop chord progression (progressions aren't anyone's property) with melodies
 * written for this app.
 */

const ORIGINAL = "Eighty-Eight Keys (original)";
const bars = (...b: string[]) => b.map((x) => `${x} |`).join("\n");

// ─── Four Chords in C: the I–V–vi–IV progression behind countless songs ─────

const FOUR_TUNE = [
  "G4:5/1 E4:3 E4:3/2",
  "G4:5/1 D4:2 D4:2/2",
  "E4:3/1 C4:1 E4:3 G4:5",
  "F4:4/3 r/1",
  "E4:3/1 F4:4 G4:5/2",
  "D4:2/1 E4:3 D4:2/2",
  "C4:1/1 D4:2 E4:3 C4:1",
];

export const fourChords: SongSource = {
  id: "four-chords",
  title: "Four Chords in C",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "easy",
  bpm: 96,
  beatsPerBar: 4,
  description: "C, G, A minor, F: the four chords under a thousand hit songs, with a sing-along tune that never leaves five fingers.",
  right: bars(...FOUR_TUNE, "D4:2/4", ...FOUR_TUNE, "C4:1/4"),
  left: bars(
    ...["C3/4", "G2/4", "A2/4", "F2/4", "C3/4", "G2/4", "A2/4", "F2/4"],
    ...["C3/4", "G2/4", "A2/4", "F2/4", "C3/4", "G2/4", "A2/4", "C3/4"],
  ),
};

// ─── Piano Ballad in F: rocking eighths under a long-breathed tune ──────────

const rock8 = (root: string, fifth: string, octave: string) =>
  `${root}/0.5 ${fifth} ${octave} ${fifth} ${root} ${fifth} ${octave} ${fifth}`;
const BALLAD_LH = {
  F: rock8("F2", "C3", "F3"),
  C: rock8("C2", "G2", "C3"),
  Dm: rock8("D2", "A2", "D3"),
  Bb: rock8("Bb1", "F2", "Bb2"),
};
const BALLAD = [
  ["F", "A4/1.5 G4/0.5 F4/1 C5/1"],
  ["C", "C5/1.5 Bb4/0.5 A4/1 G4/1"],
  ["Dm", "A4/1.5 G4/0.5 F4/1 D4/1"],
  ["Bb", "F4/3 r/1"],
  ["F", "A4/1.5 G4/0.5 F4/1 C5/1"],
  ["C", "E5/1.5 D5/0.5 C5/1 G4/1"],
  ["Bb", "Bb4/1 A4/1 G4/1 F4/1"],
  ["C", "G4/4"],
  ["Dm", "D5/2 C5/1 A4/1"],
  ["Bb", "F5/2 D5/1 Bb4/1"],
  ["F", "C5/2 A4/1 F4/1"],
  ["C", "G4/1 A4/1 Bb4/1 C5/1"],
  ["Dm", "D5/2 E5/1 F5/1"],
  ["Bb", "F5/2 E5/1 D5/1"],
  ["C", "E5/2 D5/1 C5/1"],
] as const;

export const pianoBallad: SongSource = {
  id: "piano-ballad",
  title: "Piano Ballad in F",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "intermediate",
  bpm: 76,
  beatsPerBar: 4,
  description: "The singer-songwriter sound: steady rocking eighths in the left hand, a verse that builds into a chorus in the right.",
  right: bars(...BALLAD.map(([, tune]) => tune), "F4+A4+C5+F5/4"),
  left: bars(...BALLAD.map(([c]) => BALLAD_LH[c]), "F1+F2/4"),
};

// ─── Summer Synth Riff: 3-3-2 syncopation over pulsing octaves ──────────────

const pulse = (oct: string) => `${oct}/0.5 ${oct} ${oct} ${oct} ${oct} ${oct} ${oct} ${oct}`;
const SYNTH = [
  ["A1+A2", "E5/0.75 C5/0.75 A4/0.5 E5/0.75 C5/0.75 D5/0.5"],
  ["F1+F2", "F5/0.75 C5/0.75 A4/0.5 F5/0.75 C5/0.75 E5/0.5"],
  ["C2+C3", "E5/0.75 C5/0.75 G4/0.5 E5/0.75 C5/0.75 D5/0.5"],
  ["G1+G2", "D5/0.75 B4/0.75 G4/0.5 D5/0.75 B4/0.75 C5/0.5"],
] as const;

export const summerSynth: SongSource = {
  id: "summer-synth",
  title: "Summer Synth Riff",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "intermediate",
  bpm: 112,
  beatsPerBar: 4,
  description: "The off-kilter 3-3-2 rhythm of modern pop: a bright right-hand riff over left-hand octaves pulsing every eighth note.",
  right: bars(...[1, 2, 3, 4].flatMap(() => SYNTH.map(([, riff]) => riff)), "A4+C5+E5/4"),
  left: bars(...[1, 2, 3, 4].flatMap(() => SYNTH.map(([oct]) => pulse(oct))), "A1+A2/4"),
};

// ─── Lo-fi Study Beat: lazy seventh chords with a ninth on top ──────────────

const LOFI = [
  { lh: "F2/1.5 C3/0.5 E3/2", chord: "A4+C5+E5", top: "G5" },
  { lh: "E2/1.5 B2/0.5 D3/2", chord: "G4+B4+D5", top: "F#5" },
  { lh: "D2/1.5 A2/0.5 C3/2", chord: "F4+A4+C5", top: "E5" },
  { lh: "C2/1.5 G2/0.5 B2/2", chord: "E4+G4+B4", top: "D5" },
];
const lofiBar = ({ chord, top }: (typeof LOFI)[number]) => `${chord}/1.5 ${chord}/0.5 r/1 ${top}/1`;

export const lofiStudy: SongSource = {
  id: "lofi-study",
  title: "Lo-fi Study Beat",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "intermediate",
  bpm: 76,
  beatsPerBar: 4,
  description: "Mellow major-seventh and minor-seventh chords, each answered by a single ninth on top. Play it lazy, just behind the beat.",
  right: bars(...[1, 2, 3, 4].flatMap(() => LOFI.map(lofiBar)), "E4+G4+B4+D5/4"),
  left: bars(...[1, 2, 3, 4].flatMap(() => LOFI.map((b) => b.lh)), "C2+G2/4"),
};

// ─── Film Theme in A minor: big octaves under a soaring tune ────────────────

const FILM = [
  ["A1+A2", "A4/2 C5/1 E5/1"],
  ["F1+F2", "F5/3 E5/1"],
  ["C2+C3", "E5/2 G5/1 E5/1"],
  ["G1+G2", "D5/4"],
  ["A1+A2", "A4/2 C5/1 E5/1"],
  ["F1+F2", "F5/2 A5/2"],
  ["E1+E2", "G#5/2 B5/2"],
  ["E1+E2", "E5/4"],
  ["A1+A2", "C6/2 B5/1 A5/1"],
  ["F1+F2", "A5/2 F5/2"],
  ["C2+C3", "G5/2 E5/1 C5/1"],
  ["G1+G2", "D5/2 B4/2"],
  ["F1+F2", "C5/2 A4/1 F5/1"],
  ["E1+E2", "E5/2 G#4/2"],
  ["A1+A2", "A4/4"],
] as const;

export const filmTheme: SongSource = {
  id: "film-theme",
  title: "Film Theme in A minor",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 4,
  description: "Cinematic and heroic: left-hand octaves like low strings, a right-hand theme that climbs, turns dark on E major, and comes home.",
  right: bars(...FILM.map(([, tune]) => tune), "A4+C5+E5+A5/4"),
  left: bars(...FILM.map(([oct]) => `${oct}/2 ${oct}/2`), "A1+A2/4"),
};

// ─── Dance Pop Octaves: right-hand octave hooks over a bouncing bass ────────

const bounce = (low: string, high: string) => `${low}/0.5 ${high} ${low} ${high} ${low} ${high} ${low} ${high}`;
const DANCE = [
  [bounce("D2", "D3"), "D5+D6/0.5 r/0.5 D5+D6/0.5 F5+F6/0.5 A5+A6/1 G5+G6/1"],
  [bounce("Bb1", "Bb2"), "D5+D6/0.5 r/0.5 D5+D6/0.5 F5+F6/0.5 Bb5+Bb6/1 A5+A6/1"],
  [bounce("F1", "F2"), "C5+C6/0.5 r/0.5 C5+C6/0.5 F5+F6/0.5 A5+A6/1 G5+G6/1"],
  [bounce("C2", "C3"), "C5+C6/0.5 r/0.5 E5+E6/0.5 G5+G6/0.5 E5+E6/1 C5+C6/1"],
] as const;

export const dancePop: SongSource = {
  id: "dance-pop-octaves",
  title: "Dance Pop Octaves",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "hard",
  bpm: 120,
  beatsPerBar: 4,
  description: "A club-ready hook in right-hand octaves over a left hand bouncing between low and high roots. Keep the wrist loose.",
  right: bars(...[1, 2, 3, 4].flatMap(() => DANCE.map(([, rh]) => rh)), "D5+F5+A5+D6/4"),
  left: bars(...[1, 2, 3, 4].flatMap(() => DANCE.map(([lh]) => lh)), "D1+D2/4"),
};

// ─── Campfire Song in G: strum-along chords and a five-finger tune ──────────

const CAMPFIRE = [
  ["G2/4", "B4:3/1 B4:3 A4:2 G4:1"],
  ["E2/4", "B4:3/2 G4:1/2"],
  ["C3/4", "C5:4/1 C5:4 B4:3 A4:2"],
  ["D3/4", "A4:2/3 r/1"],
  ["G2/4", "B4:3/1 D5:5 D5:5 B4:3"],
  ["E2/4", "A4:2/1 G4:1 A4:2 B4:3"],
  ["C3/4", "C5:4/1 B4:3 A4:2 B4:3"],
  ["D3/4", "A4:2/4"],
] as const;

export const campfireSong: SongSource = {
  id: "campfire-song",
  title: "Campfire Song in G",
  composer: ORIGINAL,
  genre: "pop",
  difficulty: "easy",
  bpm: 92,
  beatsPerBar: 4,
  description: "G, E minor, C, D: the acoustic-guitar chords of every singalong, with a friendly tune in the G position.",
  right: bars(...CAMPFIRE.map(([, t]) => t), ...CAMPFIRE.slice(0, 7).map(([, t]) => t), "G4:1/4"),
  left: bars(...CAMPFIRE.map(([lh]) => lh), ...CAMPFIRE.slice(0, 7).map(([lh]) => lh), "G2/4"),
};
