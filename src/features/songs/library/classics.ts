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
import adesteData from "../data/o-come-all-ye-faithful.json";
import amazingGraceData from "../data/amazing-grace.json";
import arabesqueData from "../data/arabesque-1.json";
import chopinAMajorData from "../data/chopin-prelude-a-major.json";
import chopinEMinorData from "../data/chopin-prelude-e-minor.json";
import clairDeLuneData from "../data/clair-de-lune.json";
import entertainerData from "../data/the-entertainer.json";
import mapleLeafData from "../data/maple-leaf-rag.json";
import minuteWaltzData from "../data/minute-waltz.json";
import turcaData from "../data/rondo-alla-turca.json";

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
  genre: "classical",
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
  genre: "classical",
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
  genre: "traditional",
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
  genre: "classical",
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
  genre: "classical",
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
  genre: "classical",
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
  genre: "classical",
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
  genre: "classical",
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
  genre: "classical",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 4,
  description: "The complete prelude from the Well-Tempered Clavier, Book I. One pattern, 35 bars of changing chords.",
  source: mutopia(5, "Public domain"),
  data: data(preludeData),
};

export const entertainer: SongSource = {
  id: "the-entertainer",
  title: "The Entertainer",
  composer: "Scott Joplin",
  genre: "classical",
  difficulty: "intermediate",
  bpm: 76,
  beatsPerBar: 2,
  description: "Joplin's famous rag, every strain with its repeats. Steady oom-pah left hand, syncopated melody on top: \u201cnot fast\u201d, as Joplin wrote.",
  source: mutopia(263, "Public domain", "Reproduction of the original 1902 edition"),
  data: data(entertainerData),
};

export const mapleLeafRag: SongSource = {
  id: "maple-leaf-rag",
  title: "Maple Leaf Rag",
  composer: "Scott Joplin",
  genre: "classical",
  difficulty: "hard",
  bpm: 80,
  beatsPerBar: 2,
  description: "The rag that started a craze: four strains of leaping left hand and snapping syncopation, complete with repeats.",
  source: mutopia(23, "Public domain", "Reproduction of the original 1899 edition"),
  data: data(mapleLeafData),
};

export const rondoAllaTurca: SongSource = {
  id: "rondo-alla-turca",
  title: "Rondo alla Turca (Turkish March)",
  composer: "Wolfgang Amadeus Mozart",
  genre: "classical",
  difficulty: "hard",
  bpm: 108,
  beatsPerBar: 2,
  description: "Mozart imitating a Janissary band: racing sixteenths and crashing broken chords. Every section once, without the repeats.",
  source: mutopia(108, "Public domain", "Sonata K. 331, third movement"),
  data: data(turcaData),
};

export const minuteWaltz: SongSource = {
  id: "minute-waltz",
  title: "Minute Waltz",
  composer: "Frédéric Chopin",
  genre: "classical",
  difficulty: "hard",
  bpm: 120,
  beatsPerBar: 3,
  description: "A little dog chasing its tail: a whirling right hand over a light waltz bass. Nobody plays it in a minute; take your time.",
  source: mutopia(483, "Public domain", "Waltz Op. 64 No. 1, Edition Peters"),
  data: data(minuteWaltzData),
};

export const clairDeLune: SongSource = {
  id: "clair-de-lune",
  title: "Clair de Lune",
  composer: "Claude Debussy",
  genre: "classical",
  difficulty: "hard",
  // One beat = one eighth note (9/8).
  bpm: 120,
  beatsPerBar: 9,
  description: "Moonlight in sound: soft chords drifting over each other, then the rippling middle section. The whole piece.",
  source: mutopia(1778, "Public domain", "Suite bergamasque, E. Fromont 1905"),
  data: data(clairDeLuneData),
};

export const arabesque: SongSource = {
  id: "arabesque-1",
  title: "Arabesque No. 1",
  composer: "Claude Debussy",
  genre: "classical",
  difficulty: "hard",
  bpm: 72,
  beatsPerBar: 4,
  description: "Flowing triplets passed between the hands like a ribbon. Young Debussy at his most graceful.",
  source: mutopia(1777, "Public domain", "Durand et Fils 1904"),
  data: data(arabesqueData),
};

export const chopinPreludeEMinor: SongSource = {
  id: "chopin-prelude-e-minor",
  title: "Prelude in E minor, Op. 28 No. 4",
  composer: "Frédéric Chopin",
  genre: "classical",
  difficulty: "intermediate",
  bpm: 60,
  beatsPerBar: 4,
  description: "A slow, aching melody over left-hand chords that slip down one note at a time. Played at Chopin's own funeral.",
  source: mutopia(468, "Public domain", "Peters 1879"),
  data: data(chopinEMinorData),
};

export const chopinPreludeAMajor: SongSource = {
  id: "chopin-prelude-a-major",
  title: "Prelude in A major, Op. 28 No. 7",
  composer: "Frédéric Chopin",
  genre: "classical",
  difficulty: "easy",
  bpm: 72,
  beatsPerBar: 3,
  description: "Sixteen bars, one gentle mazurka rhythm. The perfect first Chopin.",
  source: mutopia(470, "Public domain", "Edition Peters"),
  data: data(chopinAMajorData),
};

export const amazingGrace: SongSource = {
  id: "amazing-grace",
  title: "Amazing Grace",
  composer: "Traditional (tune: New Britain, 1831)",
  genre: "traditional",
  difficulty: "easy",
  bpm: 80,
  beatsPerBar: 3,
  description: "The hymn in four-part harmony: melody and alto in the right hand, tenor and bass in the left.",
  source: mutopia(1283, "Public domain", "Hymn harmonisation via cyberhymnal.org"),
  data: data(amazingGraceData),
};

export const oComeAllYeFaithful: SongSource = {
  id: "o-come-all-ye-faithful",
  title: "O Come, All Ye Faithful",
  composer: "John Francis Wade",
  genre: "traditional",
  difficulty: "easy",
  bpm: 92,
  beatsPerBar: 4,
  description: "Adeste Fideles in four-part harmony, with that big climbing last line.",
  source: mutopia(1220, "Public domain", "Hymn harmonisation via cyberhymnal.org"),
  data: data(adesteData),
};
