import type { SongSource } from "@/music/song";

/**
 * Original rock pieces written for Eighty-Eight Keys. Each teaches one real
 * rock-keyboard technique. Patterns that repeat are built by the small helpers
 * below so every bar has exactly the right length.
 */

const ORIGINAL = "Eighty-Eight Keys (original)";
const bars = (...b: string[]) => b.map((x) => `${x} |`).join("\n");
const times = (n: number, bar: string) => Array.from({ length: n }, () => bar);

// ─── Punk Eighths in A: steady, driving eighth notes ─────────────────────────

const PUNK = {
  A: "A4:1/0.5 A4:1 C5:3 A4:1 E5:5 A4:1 C5:3 A4:1",
  F: "F4:1/0.5 F4:1 A4:3 F4:1 C5:5 F4:1 A4:3 F4:1",
  G: "G4:1/0.5 G4:1 B4:3 G4:1 D5:5 G4:1 B4:3 G4:1",
  E: "E4:1/0.5 E4:1 G#4:3 E4:1 B4:5 E4:1 G#4:3 E4:1",
};
const PUNK_LH = { A: "A2:5+E3:1/2 A2:5+E3:1/2", F: "F2:5+C3:1/2 F2:5+C3:1/2", G: "G2:5+D3:1/2 G2:5+D3:1/2", E: "E2:5+B2:1/2 E2:5+B2:1/2" };
const PUNK_FORM = ["A", "A", "F", "G", "A", "A", "F", "G", "F", "F", "G", "G", "A", "A", "F", "E"] as const;

export const punkEighths: SongSource = {
  id: "punk-eighths",
  title: "Punk Eighths in A",
  composer: ORIGINAL,
  difficulty: "easy",
  genre: "rock",
  bpm: 144,
  beatsPerBar: 4,
  description: "Eight notes to a bar, every bar, no letting up. Keep the thumb anchored and let fingers 3 and 5 do the jumping.",
  right: bars(...PUNK_FORM.map((c) => PUNK[c]), "A4:1+C5:3+E5:5/4"),
  left: bars(...PUNK_FORM.map((c) => PUNK_LH[c]), "A2:5+E3:1/4"),
};

// ─── Garage Riff in E: a low riff in the left hand, power chords on top ──────

const RIFF_1 = "E2:5/0.5 E2:5 G2:3 E2:5 A2:2/1 G2:3/0.5 E2:5";
const RIFF_2 = "E2:5/0.5 E2:5 G2:3 E2:5 B2:1/0.5 A2:2 G2:3 E2:5";
const GARAGE_CHORDS_1 = "E4:1+B4:4/2 E4:1+B4:4/2";
const GARAGE_CHORDS_2 = "G4:1+D5:4/2 A4:1+E5:4/2";

export const garageRiff: SongSource = {
  id: "garage-riff",
  title: "Garage Riff in E",
  composer: ORIGINAL,
  difficulty: "intermediate",
  genre: "rock",
  bpm: 120,
  beatsPerBar: 4,
  description: "The left hand drives a growling riff low on the keyboard while the right hand slams power chords. Short and punchy.",
  right: bars(
    ...times(4, "r/4"),
    GARAGE_CHORDS_1, GARAGE_CHORDS_2, GARAGE_CHORDS_1, GARAGE_CHORDS_2,
    "G4:1/1 A4:2 B4:3 G4:1", "A4:1/2 D5:4/2", "G4:1/1 A4:2 B4:3 E5:5", "D5:4/2 B4:2/2",
    GARAGE_CHORDS_1, GARAGE_CHORDS_2, GARAGE_CHORDS_1,
    "E4:1+B4:3+E5:5/4",
  ),
  left: bars(
    RIFF_1, RIFF_2, RIFF_1, RIFF_2,
    RIFF_1, RIFF_2, RIFF_1, RIFF_2,
    "C3:1/1 C3:1 C3:1 C3:1", "D3:1/1 D3:1 D3:1 D3:1", "C3:1/1 C3:1 C3:1 C3:1", "B2:1/1 B2:1 B2:1 B2:1",
    RIFF_1, RIFF_2, RIFF_1,
    "E2:5+E3:1/4",
  ),
};

// ─── Twelve-Bar Boogie in C: boogie-woogie bass under blues licks ────────────

/** The classic walking boogie figure: root, 3rd, 5th, 6th, ♭7th, 6th, 5th, 3rd. */
const boogie = (root: string, third: string, fifth: string, sixth: string, flat7: string) =>
  `${root}/0.5 ${third} ${fifth} ${sixth} ${flat7} ${sixth} ${fifth} ${third}`;
const BOOGIE = {
  C: boogie("C3", "E3", "G3", "A3", "Bb3"),
  F: boogie("F2", "A2", "C3", "D3", "Eb3"),
  G: boogie("G2", "B2", "D3", "E3", "F3"),
};
const BOOGIE_FORM = ["C", "C", "C", "C", "F", "F", "C", "C", "G", "F", "C", "G"] as const;
const LICKS = [
  "C5/0.5 Eb5 E5 G5/1.5 r/1",
  "G5/0.5 A5 G5 Eb5 E5/1 C5/1",
  "C5/0.5 Eb5 E5 G5/1.5 r/1",
  "Bb4/1 C5/0.5 Eb5 E5/2",
  "A4+C5+Eb5/1.5 A4+C5+Eb5/0.5 r/1 A4+C5+Eb5/1",
  "F5/0.5 Eb5 C5 A4 C5/2",
  "C5/0.5 Eb5 E5 G5/1.5 r/1",
  "E5/1 C5/1 G4/1 r/1",
  "B4+D5+F5/1.5 B4+D5+F5/0.5 r/2",
  "A4+C5+Eb5/1.5 A4+C5+Eb5/0.5 r/2",
  "C5/0.5 Eb5 E5 G5 E5 C5 Bb4 G4",
  "G4+B4+D5+F5/2 r/2",
];

export const twelveBarBoogie: SongSource = {
  id: "twelve-bar-boogie",
  title: "Twelve-Bar Boogie in C",
  composer: ORIGINAL,
  difficulty: "hard",
  genre: "rock",
  bpm: 108,
  beatsPerBar: 4,
  description:
    "Rock and roll's piano engine: a rolling boogie-woogie left hand that never stops, blues licks and stabs on top, twice through the twelve-bar blues.",
  right: bars(...LICKS, ...LICKS, "C5+E5+G5+Bb5/4"),
  left: bars(...BOOGIE_FORM.map((c) => BOOGIE[c]), ...BOOGIE_FORM.map((c) => BOOGIE[c]), "C2+C3/4"),
};

// ─── Power Ballad in G: rolling arpeggios under a soaring melody ─────────────

/** Eighth-note arpeggio: root, 5th, octave, 10th, octave+5th and back down. */
const arp = (root: string, fifth: string, octave: string, tenth: string, top: string) =>
  `${root}/0.5 ${fifth} ${octave} ${tenth} ${top} ${tenth} ${octave} ${fifth}`;
const ARP = {
  G: arp("G2:5", "D3:3", "G3:2", "B3:1", "D4:1"),
  D: arp("D2:5", "A2:3", "D3:2", "F#3:1", "A3:1"),
  Em: arp("E2:5", "B2:3", "E3:2", "G3:1", "B3:1"),
  C: arp("C2:5", "G2:3", "C3:2", "E3:1", "G3:1"),
};
const BALLAD_FORM = ["G", "D", "Em", "C", "G", "D", "C", "D", "C", "D", "G", "Em", "C", "D", "G"] as const;

export const powerBallad: SongSource = {
  id: "power-ballad",
  title: "Power Ballad in G",
  composer: ORIGINAL,
  difficulty: "intermediate",
  genre: "rock",
  bpm: 72,
  beatsPerBar: 4,
  description: "Slow and huge. The left hand rolls arpeggios up and down while the right hand sings a big lighters-in-the-air melody.",
  right: bars(
    "D5/1 B4/1 B4/1.5 A4/0.5", "A4/1 F#4/1 F#4/2", "G4/1 B4/1 E5/1.5 D5/0.5", "C5/2 B4/1 A4/1",
    "B4/1 D5/1 G5/1.5 F#5/0.5", "F#5/1 E5/1 D5/2", "E5/1.5 D5/0.5 C5/1 B4/1", "A4/4",
    "G5/2 E5/1 G5/1", "F#5/1.5 E5/0.5 D5/2", "D5/1 B4/1 D5/1 G5/1", "G5/1.5 F#5/0.5 E5/2",
    "E5/1 G5/1 C6/1.5 B5/0.5", "A5/2 F#5/2", "G5/4",
    "G4+B4+D5+G5/4",
  ),
  left: bars(...BALLAD_FORM.map((c) => ARP[c]), "G1+G2/4"),
};

// ─── Stadium Anthem in D: pounding octaves and a sing-along chorus ───────────

const ANTHEM = {
  D: "F#4+A4+D5/1.5 F#4+A4+D5/0.5 A4+D5+F#5/1 F#4+A4+D5/1",
  A: "E4+A4+C#5/1.5 E4+A4+C#5/0.5 A4+C#5+E5/1 E4+A4+C#5/1",
  Bm: "F#4+B4+D5/1.5 F#4+B4+D5/0.5 B4+D5+F#5/1 F#4+B4+D5/1",
  G: "G4+B4+D5/1.5 G4+B4+D5/0.5 B4+D5+G5/1 G4+B4+D5/1",
};
const OCTAVES = { D: "D2+D3", A: "A1+A2", Bm: "B1+B2", G: "G1+G2" };
const pound = (c: keyof typeof OCTAVES) => `${OCTAVES[c]}/1 ${OCTAVES[c]} ${OCTAVES[c]} ${OCTAVES[c]}`;
const VERSE = ["D", "A", "Bm", "G", "D", "A", "Bm", "G"] as const;
const CHORUS = ["G", "A", "D", "Bm", "G", "A", "D"] as const;

export const stadiumAnthem: SongSource = {
  id: "stadium-anthem",
  title: "Stadium Anthem in D",
  composer: ORIGINAL,
  difficulty: "intermediate",
  genre: "rock",
  bpm: 116,
  beatsPerBar: 4,
  description: "Big three-note chords with a push on the 'and' of beat two, octaves hammering underneath, then a chorus made for shouting along.",
  right: bars(
    ...VERSE.map((c) => ANTHEM[c]),
    "B4/1 D5/1 G5/1.5 F#5/0.5", "E5/1 C#5/1 A4/2", "F#5/1 E5/1 D5/1.5 C#5/0.5", "D5/2 B4/2",
    "B4/1 D5/1 G5/1.5 F#5/0.5", "E5/1 G5/1 F#5/1 E5/1", "D5/4",
    "A4+D5+F#5+A5/4",
  ),
  left: bars(...VERSE.map(pound), ...CHORUS.map(pound), "D1+D2/4"),
};
