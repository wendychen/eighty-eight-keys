import type { SongSource } from "@/music/song";

/** Left hand simplified to one bass note per bar. */
export const minuetInG: SongSource = {
  id: "minuet-in-g",
  title: "Minuet in G",
  composer: "Christian Petzold (attr. J. S. Bach)",
  difficulty: "intermediate",
  bpm: 104,
  beatsPerBar: 3,
  description: "A dance in three. Keep the eighth notes even and light.",
  right: `
    D5:5/1 G4:1/0.5 A4:2 B4:3 C5:4 | D5:5/1 G4:1 G4:1 | E5:5/1 C5:1/0.5 D5:2 E5:3 F#5:4 | G5:5/1 G4:1 G4:1 |
    C5:4/1 D5:5/0.5 C5:4 B4:3 A4:2 | B4:3/1 C5:4/0.5 B4:3 A4:2 G4:1 | F#4:2/1 G4:1/0.5 A4:2 B4:3 G4:1 | A4:2/3 |
    D5:5/1 G4:1/0.5 A4:2 B4:3 C5:4 | D5:5/1 G4:1 G4:1 | E5:5/1 C5:1/0.5 D5:2 E5:3 F#5:4 | G5:5/1 G4:1 G4:1 |
    C5:4/1 D5:5/0.5 C5:4 B4:3 A4:2 | B4:3/1 C5:4/0.5 B4:3 A4:2 G4:1 | A4:4/1 B4:5/0.5 A4:4 G4:3 F#4:2 | G4:1/3 |
  `,
  left: `
    G3:1/3 | B3:1/3 | C4:1/3 | B3:1/3 | A3:1/3 | G3:1/3 | D3:5/3 | D3:5/3 |
    G3:1/3 | B3:1/3 | C4:1/3 | B3:1/3 | A3:1/3 | G3:1/3 | D3:5/3 | G2:5/3 |
  `,
};

/** One beat = one eighth note; sixteenths are /0.5. Opens with a rest for the pickup. */
export const furElise: SongSource = {
  id: "fur-elise",
  title: "Für Elise (opening)",
  composer: "Ludwig van Beethoven",
  difficulty: "intermediate",
  bpm: 120,
  beatsPerBar: 3,
  description: "The famous opening theme, passed between the hands.",
  right: `
    r/2 E5:5/0.5 D#5:4 |
    E5:5/0.5 D#5:4 E5:5 B4:2 D5:4 C5:3 | A4:1/1 r/0.5 C4:1/0.5 E4:2 A4:4 | B4:5/1 r/0.5 E4:1/0.5 G#4:3 B4:4 |
    C5:5/1 r/0.5 E4:1/0.5 E5:5 D#5:4 | E5:5/0.5 D#5:4 E5:5 B4:2 D5:4 C5:3 | A4:1/1 r/0.5 C4:1/0.5 E4:2 A4:4 |
    B4:5/1 r/0.5 E4:1/0.5 C5:4 B4:3 | A4:2/3 |
  `,
  left: `
    r/3 |
    r/3 | A2:5/0.5 E3:2 A3:1 r/1.5 | E2:5/0.5 E3:2 G#3:1 r/1.5 |
    A2:5/0.5 E3:2 A3:1 r/1.5 | r/3 | A2:5/0.5 E3:2 A3:1 r/1.5 |
    E2:5/0.5 E3:2 G#3:1 r/1.5 | A2:5/0.5 E3:2 A3:1 r/1.5 |
  `,
};
