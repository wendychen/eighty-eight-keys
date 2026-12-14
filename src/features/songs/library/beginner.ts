import type { SongSource } from "@/music/song";

/** Right hand only, thumb on middle C. Fingers: C1 D2 E3 F4 G5. */

export const mary: SongSource = {
  id: "mary-had-a-little-lamb",
  title: "Mary Had a Little Lamb",
  composer: "Traditional",
  genre: "traditional",
  difficulty: "beginner",
  bpm: 96,
  beatsPerBar: 4,
  description: "Three notes, one hand. The perfect first song.",
  right: `
    E4:3/1 D4:2 C4:1 D4:2 | E4:3 E4:3 E4:3/2 | D4:2/1 D4:2 D4:2/2 | E4:3/1 G4:5 G4:5/2 |
    E4:3/1 D4:2 C4:1 D4:2 | E4:3 E4:3 E4:3 E4:3 | D4:2 D4:2 E4:3 D4:2 | C4:1/4 |
  `,
};

export const twinkle: SongSource = {
  id: "twinkle-twinkle",
  title: "Twinkle, Twinkle, Little Star",
  composer: "Traditional",
  genre: "traditional",
  difficulty: "beginner",
  bpm: 92,
  beatsPerBar: 4,
  description: "Stretch from C up to A, then walk back down.",
  right: `
    C4:1/1 C4:1 G4:4 G4:4 | A4:5 A4:5 G4:4/2 | F4:4/1 F4:4 E4:3 E4:3 | D4:2 D4:2 C4:1/2 |
    G4:5/1 G4:5 F4:4 F4:4 | E4:3 E4:3 D4:2/2 | G4:5/1 G4:5 F4:4 F4:4 | E4:3 E4:3 D4:2/2 |
    C4:1/1 C4:1 G4:4 G4:4 | A4:5 A4:5 G4:4/2 | F4:4/1 F4:4 E4:3 E4:3 | D4:2 D4:2 C4:1/2 |
  `,
};

export const auClairDeLaLune: SongSource = {
  id: "au-clair-de-la-lune",
  title: "Au Clair de la Lune",
  composer: "Traditional (French)",
  genre: "traditional",
  difficulty: "beginner",
  bpm: 96,
  beatsPerBar: 4,
  description: "A gentle French folk song that dips below middle C in the middle.",
  right: `
    C4:1/1 C4:1 C4:1 D4:2 | E4:3/2 D4:2/2 | C4:1/1 E4:3 D4:2 D4:2 | C4:1/4 |
    C4:1/1 C4:1 C4:1 D4:2 | E4:3/2 D4:2/2 | C4:1/1 E4:3 D4:2 D4:2 | C4:1/4 |
    D4:5/1 D4:5 D4:5 D4:5 | A3:2/2 A3:2/2 | D4:5/1 C4:4 B3:3 A3:2 | G3:1/4 |
    C4:1/1 C4:1 C4:1 D4:2 | E4:3/2 D4:2/2 | C4:1/1 E4:3 D4:2 D4:2 | C4:1/4 |
  `,
};

/** Both hands; the left hand holds one note per bar. */
export const odeToJoy: SongSource = {
  id: "ode-to-joy",
  title: "Ode to Joy",
  composer: "Ludwig van Beethoven",
  genre: "classical",
  difficulty: "beginner",
  bpm: 100,
  beatsPerBar: 4,
  description: "Beethoven's famous theme, all within five fingers. Add the left hand when you're ready.",
  right: `
    E4:3/1 E4:3 F4:4 G4:5 | G4:5 F4:4 E4:3 D4:2 | C4:1 C4:1 D4:2 E4:3 | E4:3/1.5 D4:2/0.5 D4:2/2 |
    E4:3/1 E4:3 F4:4 G4:5 | G4:5 F4:4 E4:3 D4:2 | C4:1 C4:1 D4:2 E4:3 | D4:2/1.5 C4:1/0.5 C4:1/2 |
  `,
  left: `
    C3:5/4 | G3:1/4 | C3:5/4 | G3:1/4 |
    C3:5/4 | G3:1/4 | C3:5/4 | G3:1/2 C3:5/2 |
  `,
};
