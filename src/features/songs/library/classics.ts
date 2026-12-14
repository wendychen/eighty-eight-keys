import type { NoteData, ScoreSource, SongSource } from "@/music/song";
import brahmsData from "../data/brahms-lullaby.json";
import canonData from "../data/canon-in-d.json";
import furEliseData from "../data/fur-elise.json";
import greensleevesData from "../data/greensleeves.json";
import gymnopedieData from "../data/gymnopedie-1.json";
import mountainKingData from "../data/hall-of-the-mountain-king.json";
import minuetData from "../data/minuet-in-g.json";
import moonlightData from "../data/moonlight-sonata.json";
import preludeData from "../data/prelude-in-c.json";

/**
 * Complete pieces converted note-for-note from Mutopia Project editions
 * (https://www.mutopiaproject.org). Repeats are written out. Conversion:
 * scripts/import-mutopia. Licences are listed per piece and in CREDITS.md.
 */

const mutopia = (id: number, license: string, credit?: string): ScoreSource => ({
  name: "Mutopia Project",
  url: `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${id}`,
  license,
  ...(credit && { credit }),
});

const data = (d: unknown) => d as NoteData;

export const minuetInG: SongSource = {
  id: "minuet-in-g",
  title: "Minuet in G",
  composer: "Christian Petzold (attr. J. S. Bach)",
  difficulty: "intermediate",
  bpm: 116,
  beatsPerBar: 3,
  description: "The complete minuet from the Notebook for Anna Magdalena Bach, both halves with their repeats.",
  source: mutopia(75, "Public domain", "Bach-Gesellschaft edition"),
  data: data(minuetData),
};

export const furElise: SongSource = {
  id: "fur-elise",
  title: "Für Elise",
  composer: "Ludwig van Beethoven",
  difficulty: "intermediate",
  // One beat = one eighth note.
  bpm: 132,
  beatsPerBar: 3,
  description: "The whole piece: the famous theme, the sunny F major episode and the stormy A minor middle section.",
  source: mutopia(931, "Public domain", "Breitkopf & Härtel edition"),
  data: data(furEliseData),
};

export const greensleeves: SongSource = {
  id: "greensleeves",
  title: "Greensleeves",
  composer: "Traditional (English)",
  difficulty: "intermediate",
  bpm: 108,
  beatsPerBar: 3,
  description: "The Tudor melody over a lilting bass-and-chord accompaniment.",
  source: mutopia(1265, "Public domain", "Mutopia Project accordion setting"),
  data: data(greensleevesData),
};

export const canonInD: SongSource = {
  id: "canon-in-d",
  title: "Canon in D",
  composer: "Johann Pachelbel",
  difficulty: "hard",
  bpm: 60,
  beatsPerBar: 4,
  description:
    "The complete canon: the first violin's melody in the right hand over the eight-note ground bass, from the gentle opening to the fast runs.",
  source: mutopia(2047, "CC BY 4.0", "Canon per 3 Violini e Basso, typeset by Michael Fischer v. Mollard"),
  data: data(canonData),
};

export const gymnopedie: SongSource = {
  id: "gymnopedie-1",
  title: "Gymnopédie No. 1",
  composer: "Erik Satie",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 3,
  description: "Slow, calm and floating, all 78 bars. The left hand swings from a low bass note up to a soft chord.",
  source: mutopia(37, "Public domain", "Dover edition"),
  data: data(gymnopedieData),
};

export const moonlight: SongSource = {
  id: "moonlight-sonata",
  title: "Moonlight Sonata (1st movement)",
  composer: "Ludwig van Beethoven",
  difficulty: "intermediate",
  bpm: 96,
  beatsPerBar: 4,
  description: "The complete first movement. Keep the triplets smooth and quiet so the melody can sing above them.",
  source: mutopia(276, "CC BY-SA 2.5", "Berners edition, 1908 (ed. A. Winterberger), typeset by Stewart Holmes"),
  data: data(moonlightData),
};

export const brahmsLullaby: SongSource = {
  id: "brahms-lullaby",
  title: "Lullaby (Wiegenlied)",
  composer: "Johannes Brahms",
  difficulty: "intermediate",
  bpm: 72,
  beatsPerBar: 3,
  description: "Brahms' song for piano: his introduction, then the sung melody in the right hand over his bass line.",
  source: mutopia(1037, "Public domain", "Arranged from the voice-and-piano original"),
  data: data(brahmsData),
};

export const mountainKing: SongSource = {
  id: "hall-of-the-mountain-king",
  title: "In the Hall of the Mountain King",
  composer: "Edvard Grieg",
  difficulty: "hard",
  bpm: 138,
  beatsPerBar: 4,
  description:
    "Grieg's own piano version, start to finish: the theme creeps up from the depths and grows into a thundering finale.",
  source: mutopia(1888, "Public domain"),
  data: data(mountainKingData),
};

export const preludeInC: SongSource = {
  id: "prelude-in-c",
  title: "Prelude in C",
  composer: "Johann Sebastian Bach",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 4,
  description: "The complete prelude from the Well-Tempered Clavier, Book I. One pattern, 35 bars of changing chords.",
  source: mutopia(5, "Public domain"),
  data: data(preludeData),
};
