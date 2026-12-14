import type { SongSource } from "@/music/song";

export const jingleBells: SongSource = {
  id: "jingle-bells",
  title: "Jingle Bells",
  composer: "James Lord Pierpont",
  genre: "traditional",
  difficulty: "easy",
  bpm: 112,
  beatsPerBar: 4,
  description: "Five-finger C position in the right hand, simple bass notes in the left.",
  right: `
    E4:3/1 E4:3 E4:3/2 | E4:3/1 E4:3 E4:3/2 | E4:3/1 G4:5 C4:1/1.5 D4:2/0.5 | E4:3/4 |
    F4:4/1 F4:4 F4:4/1.5 F4:4/0.5 | F4:4/1 E4:3 E4:3 E4:3/0.5 E4:3 | E4:3/1 D4:2 D4:2 E4:3 | D4:2/2 G4:5/2 |
    E4:3/1 E4:3 E4:3/2 | E4:3/1 E4:3 E4:3/2 | E4:3/1 G4:5 C4:1/1.5 D4:2/0.5 | E4:3/4 |
    F4:4/1 F4:4 F4:4 F4:4 | F4:4 E4:3 E4:3 E4:3/0.5 E4:3 | G4:5/1 G4:5 F4:4 D4:2 | C4:1/4 |
  `,
  left: `
    C3:5/4 | C3:5/4 | C3:5/4 | C3:5/4 |
    F3:2/4 | C3:5/4 | G3:1/4 | G3:1/4 |
    C3:5/4 | C3:5/4 | C3:5/4 | C3:5/4 |
    F3:2/4 | C3:5/4 | G3:1/4 | C3:5/4 |
  `,
};
