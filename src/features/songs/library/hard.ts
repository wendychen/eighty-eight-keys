import type { SongSource } from "@/music/song";
import { alternatingHands, arpeggios, contraryScales, hanonExercise } from "./generate";

const hanon = hanonExercise("C4", 7);

export const hanonNo1: SongSource = {
  id: "hanon-1",
  title: "The Virtuoso Pianist No. 1",
  composer: "Charles-Louis Hanon",
  genre: "study",
  difficulty: "hard",
  bpm: 92,
  beatsPerBar: 4,
  description: "The classic finger exercise: hands together in sixteenths, up the keyboard and back. Aim for perfectly even notes.",
  ...hanon,
};

const scales = contraryScales(["C", "G", "D", "A", "E"]);

export const scaleEtude: SongSource = {
  id: "contrary-motion-scales",
  title: "Étude: Scales in Contrary Motion",
  composer: "Eighty-Eight Keys (original étude)",
  genre: "study",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 4,
  description: "Five major scales with the hands moving apart and back together. Both thumbs tuck under at the same moment.",
  right: `${scales.right}\nC4+E4+G4+C5/4 |`,
  left: `${scales.left}\nC2+C3/4 |`,
};

const arps = arpeggios([
  ["C", 4, 7],
  ["A", 3, 7],
  ["F", 4, 7],
  ["G", 4, 7],
  ["C", 4, 7],
  ["A", 3, 7],
  ["F", 4, 7],
  ["G", 4, 7],
]);

export const arpeggioEtude: SongSource = {
  id: "arpeggio-etude",
  title: "Étude: Arpeggios",
  composer: "Eighty-Eight Keys (original étude)",
  genre: "study",
  difficulty: "hard",
  bpm: 72,
  beatsPerBar: 4,
  description: "Two-octave arpeggios through C, A minor, F and G, hands together. Keep the wrist loose as the thumb passes under.",
  right: `${arps.right}\nC4+E4+G4+C5/4 |`,
  left: `${arps.left}\nC3/4 |`,
};

const DM = { low: ["D2", "A2", "D3"], high: ["F4", "A4", "D5", "F5"] } as const;
const GM = { low: ["G2", "D3", "G3"], high: ["G4", "Bb4", "D5", "G5"] } as const;
const A7 = { low: ["A2", "E3", "A3"], high: ["G4", "A4", "C#5", "E5"] } as const;
const BB = { low: ["Bb1", "F2", "Bb2"], high: ["F4", "Bb4", "D5", "F5"] } as const;
const storm = alternatingHands(
  [DM, GM, A7, DM, BB, GM, A7, DM].map((c) => ({
    low: [...c.low] as [string, string, string],
    high: [...c.high] as [string, string, string, string],
  })),
);

export const stormEtude: SongSource = {
  id: "storm-etude",
  title: "Étude: Storm in D Minor",
  composer: "Eighty-Eight Keys (original étude)",
  genre: "study",
  difficulty: "hard",
  bpm: 104,
  beatsPerBar: 4,
  description: "Hands take turns every sixteenth note, like rain against a window. Start slowly with Wait for me.",
  right: `${storm.right}\nD4+F4+A4+D5/4 |`,
  left: `${storm.left}\nD2+D3/4 |`,
};
