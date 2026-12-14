import type { SongSource } from "@/music/song";
import { brokenChordBars } from "./generate";

/** Melody in 3/4 with a one-beat pickup; left hand plays root and fifth. */
export const greensleeves: SongSource = {
  id: "greensleeves",
  title: "Greensleeves",
  composer: "Traditional (English)",
  difficulty: "intermediate",
  bpm: 96,
  beatsPerBar: 3,
  description: "A lilting Tudor melody in A minor. Feel the long–short swing of each bar.",
  right: `
    r/2 A4/1 |
    C5/2 D5/1 | E5/1.5 F5/0.5 E5/1 | D5/2 B4/1 | G4/1.5 A4/0.5 B4/1 |
    C5/2 A4/1 | A4/1.5 G#4/0.5 A4/1 | B4/2 G#4/1 | E4/2 A4/1 |
    C5/2 D5/1 | E5/1.5 F5/0.5 E5/1 | D5/2 B4/1 | G4/1.5 A4/0.5 B4/1 |
    C5/1.5 B4/0.5 A4/1 | G#4/1.5 F#4/0.5 G#4/1 | A4/3 |
    G5/3 | G5/1.5 F#5/0.5 E5/1 | D5/2 B4/1 | G4/1.5 A4/0.5 B4/1 |
    C5/2 A4/1 | A4/1.5 G#4/0.5 A4/1 | B4/2 G#4/1 | E4/3 |
    G5/3 | G5/1.5 F#5/0.5 E5/1 | D5/2 B4/1 | G4/1.5 A4/0.5 B4/1 |
    C5/1.5 B4/0.5 A4/1 | G#4/1.5 F#4/0.5 G#4/1 | A4/3 |
  `,
  left: `
    r/3 |
    A2+E3/3 | C3+G3 | G2+D3 | E2+B2 |
    A2+E3 | E2+B2 | E2+B2 | E2+B2 |
    A2+E3 | C3+G3 | G2+D3 | E2+B2 |
    A2+E3 | E2+B2 | A2+E3 |
    C3+G3 | G2+D3 | G2+D3 | E2+B2 |
    A2+E3 | E2+B2 | E2+B2 | E2+B2 |
    C3+G3 | G2+D3 | G2+D3 | E2+B2 |
    A2+E3 | E2+B2 | A2+E3 |
  `,
};

/** The ground bass repeats every four bars while the melody grows over it. */
export const canonInD: SongSource = {
  id: "canon-in-d",
  title: "Canon in D",
  composer: "Johann Pachelbel",
  difficulty: "intermediate",
  bpm: 72,
  beatsPerBar: 4,
  description: "The famous repeating bass under three rising variations. Listen for how each one fits the same chords.",
  right: `
    F#5/2 E5 | D5 C#5 | B4 A4 | B4 C#5 |
    D5/2 C#5 | B4 A4 | G4 F#4 | G4 E4 |
    D4/1 F#4 A4 G4 | F#4 D4 F#4 E4 | D4 B3 D4 A4 | G4 B4 A4 G4 |
    F#4+A4+D5/4 |
  `,
  left: `
    D3/2 A2 | B2 F#2 | G2 D2 | G2 A2 |
    D3/2 A2 | B2 F#2 | G2 D2 | G2 A2 |
    D3/2 A2 | B2 F#2 | G2 D2 | G2 A2 |
    D2+D3/4 |
  `,
};

/** Left hand: a held bass note, then the chord. The bass rings under the chord. */
export const gymnopedie: SongSource = {
  id: "gymnopedie-1",
  title: "Gymnopédie No. 1 (opening)",
  composer: "Erik Satie",
  difficulty: "intermediate",
  bpm: 72,
  beatsPerBar: 3,
  description: "Slow, calm and floating. Four bars of rocking chords, then the melody drifts in.",
  right: `
    r/3 | r/3 | r/3 | r/3 |
    r/1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4/3 |
    F#4/3~6 | r/3 |
  `,
  left: `
    G2/1~3 B3+D4+F#4/2 | D2/1~3 A3+C#4+F#4/2 |
    G2/1~3 B3+D4+F#4/2 | D2/1~3 A3+C#4+F#4/2 |
    G2/1~3 B3+D4+F#4/2 | D2/1~3 A3+C#4+F#4/2 |
    G2/1~3 B3+D4+F#4/2 | D2/1~3 A3+C#4+F#4/2 |
    G2/1~3 B3+D4+F#4/2 | D2/1~3 A3+C#4+F#4/2 |
  `,
};

/** Triplet broken chords over octaves in the bass. (B♯ is written C, F𝄪 is written G.) */
export const moonlight: SongSource = {
  id: "moonlight-sonata",
  title: "Moonlight Sonata (opening)",
  composer: "Ludwig van Beethoven",
  difficulty: "intermediate",
  bpm: 54,
  beatsPerBar: 4,
  description: "The hushed triplets of the first movement. Keep them smooth and even, like ripples.",
  right: `
    G#3/0.5t C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 |
    G#3/0.5t C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 |
    A3/0.5t C#4 E4 A3 C#4 E4 A3 D4 F#4 A3 D4 F#4 |
    G#3/0.5t C4 F#4 G#3 C#4 E4 G#3 C#4 D#4 G3 C4 D#4 |
    G#3+C#4+E4/4 |
  `,
  left: `
    C#2+C#3/4 | B1+B2/4 | A1+A2/2 F#1+F#2/2 | G#1+G#2/4 | C#2+C#3/4 |
  `,
};

/** Waltz accompaniment: bass note, then two chords. */
export const brahmsLullaby: SongSource = {
  id: "brahms-lullaby",
  title: "Lullaby (Wiegenlied)",
  composer: "Johannes Brahms",
  difficulty: "intermediate",
  bpm: 76,
  beatsPerBar: 3,
  description: "A gentle waltz. The left hand rocks bass–chord–chord while the right hand sings.",
  right: `
    r/2 E4/0.5 E4/0.5 |
    G4/2 E4/0.5 E4/0.5 | G4/2 E4/0.5 G4/0.5 | C5/1 B4/1.5 A4/0.5 | A4/1 G4/1 D4/0.5 E4/0.5 |
    F4/1 D4/1 D4/0.5 E4/0.5 | F4/2 D4/0.5 F4/0.5 | B4/0.5 A4/0.5 G4/1 B4/1 | C5/2 C4/0.5 C4/0.5 |
    C5/2 A4/0.5 F4/0.5 | G4/2 E4/0.5 C4/0.5 | F4/1 G4/1 A4/1 | G4/2 C4/0.5 C4/0.5 |
    C5/2 A4/0.5 F4/0.5 | G4/2 E4/0.5 C4/0.5 | F4/1 E4/1 D4/1 | C4/3 |
  `,
  left: `
    r/3 |
    C3/1 E3+G3 E3+G3 | C3 E3+G3 E3+G3 | C3 E3+G3 E3+G3 | G2 B2+F3 B2+F3 |
    G2 B2+F3 B2+F3 | G2 B2+F3 B2+F3 | G2 B2+F3 B2+F3 | C3 E3+G3 E3+G3 |
    F2 A2+C3 A2+C3 | C3 E3+G3 E3+G3 | F2 A2+C3 A2+C3 | C3 E3+G3 E3+G3 |
    F2 A2+C3 A2+C3 | C3 E3+G3 E3+G3 | G2 B2+F3 B2+F3 | C3+E3+G3/3 |
  `,
};

const KING_THEME = `
  B3/0.5 C#4 D4 E4 F#4 D4 F#4/1 | F4/0.5 C#4 F4/1 E4/0.5 C4 E4/1 |
  B3/0.5 C#4 D4 E4 F#4 D4 F#4 B4 | A4/0.5 F#4 D4 F#4 A4/2 |
`;
const KING_THEME_HIGH = `
  B4/0.5 C#5 D5 E5 F#5 D5 F#5/1 | F5/0.5 C#5 F5/1 E5/0.5 C5 E5/1 |
  B4/0.5 C#5 D5 E5 F#5 D5 F#5 B5 | A5/0.5 F#5 D5 F#5 A5/2 |
`;
const KING_BASS = "B2/1 F#2 B2 F#2 | B2 F#2 B2 F#2 | B2 F#2 B2 F#2 | B2 F#2 B2 F#2 |";

/** The theme twice low, twice high, over a B–F♯ drone. */
export const mountainKing: SongSource = {
  id: "hall-of-the-mountain-king",
  title: "In the Hall of the Mountain King",
  composer: "Edvard Grieg",
  difficulty: "intermediate",
  bpm: 120,
  beatsPerBar: 4,
  description: "Sneaky staccato steps that climb into the trolls' hall. Try it slowly first, then speed up.",
  right: `${KING_THEME} ${KING_THEME} ${KING_THEME_HIGH} ${KING_THEME_HIGH} B3+D4+F#4+B4/4 |`,
  left: `${KING_BASS} ${KING_BASS} ${KING_BASS} ${KING_BASS} B1+B2/4 |`,
};

/** Bars 1–19 of the C major Prelude from Book I of the Well-Tempered Clavier. */
const PRELUDE_BARS = [
  ["C4", "E4", "G4", "C5", "E5"],
  ["C4", "D4", "A4", "D5", "F5"],
  ["B3", "D4", "G4", "D5", "F5"],
  ["C4", "E4", "G4", "C5", "E5"],
  ["C4", "E4", "A4", "E5", "A5"],
  ["C4", "D4", "F#4", "A4", "D5"],
  ["B3", "D4", "G4", "D5", "G5"],
  ["B3", "C4", "E4", "G4", "C5"],
  ["A3", "C4", "E4", "G4", "C5"],
  ["D3", "A3", "D4", "F#4", "C5"],
  ["G3", "B3", "D4", "G4", "B4"],
  ["G3", "A#3", "E4", "G4", "C#5"],
  ["F3", "A3", "D4", "A4", "D5"],
  ["F3", "G#3", "D4", "F4", "B4"],
  ["E3", "G3", "C4", "G4", "C5"],
  ["E3", "F3", "A3", "C4", "F4"],
  ["D3", "F3", "A3", "C4", "F4"],
  ["G2", "D3", "G3", "B3", "F4"],
  ["C3", "E3", "G3", "C4", "E4"],
];
const prelude = brokenChordBars(PRELUDE_BARS);

export const preludeInC: SongSource = {
  id: "prelude-in-c",
  title: "Prelude in C (bars 1–19)",
  composer: "Johann Sebastian Bach",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 4,
  description: "One pattern, many chords. Each bar is a broken chord shared between the hands.",
  right: `${prelude.right}\nG3+C4+E4/4 |`,
  left: `${prelude.left}\nC2+C3/4 |`,
};
