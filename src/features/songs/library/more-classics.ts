import type { ScoreSource, SongSource } from "@/music/song";
import { noteData } from "../noteData";

/**
 * More complete public-domain pieces from Mutopia Project editions: Chopin
 * preludes, Joplin ragtime (the roots of jazz piano) and the popular songs of
 * the 1800s, arranged with the sung melody in the right hand.
 */

const mutopia = (id: number, license: string, credit?: string): ScoreSource => ({
  name: "Mutopia Project",
  url: `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${id}`,
  license,
  ...(credit && { credit }),
});

export const chopinPreludeBMinor: SongSource = {
  id: "chopin-prelude-b-minor",
  title: "Prelude in B minor, Op. 28 No. 6",
  composer: "Frédéric Chopin",
  genre: "classical",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 3,
  description: "The melody sings in the left hand, like a cello, while the right hand answers with soft repeated chords.",
  source: mutopia(469, "Public domain", "Edition Peters"),
  data: noteData("chopin-prelude-b-minor"),
};
export const raindropPrelude: SongSource = {
  id: "raindrop-prelude",
  title: "Raindrop Prelude, Op. 28 No. 15",
  composer: "Frédéric Chopin",
  genre: "classical",
  difficulty: "intermediate",
  bpm: 60,
  beatsPerBar: 4,
  description: "A repeated A♭ falls like rain on the roof through a gentle song, a stormy middle section and back.",
  source: mutopia(471, "Public domain", "Edition Peters"),
  data: noteData("raindrop-prelude"),
};
export const chopinPreludeCMinor: SongSource = {
  id: "chopin-prelude-c-minor",
  title: "Prelude in C minor, Op. 28 No. 20",
  composer: "Frédéric Chopin",
  genre: "classical",
  difficulty: "intermediate",
  bpm: 50,
  beatsPerBar: 4,
  description: "Thirteen bars of slow, solemn chords, from fortissimo to a whisper. Big hands welcome.",
  source: mutopia(472, "Public domain", "Edition Peters"),
  data: noteData("chopin-prelude-c-minor"),
};
export const bethena: SongSource = {
  id: "bethena",
  title: "Bethena (A Concert Waltz)",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 112,
  beatsPerBar: 3,
  description: "Joplin's most tender piece: a ragtime waltz, syncopation swaying in three.",
  source: mutopia(463, "Public domain", "Original manuscript"),
  data: noteData("bethena"),
};
export const breezeFromAlabama: SongSource = {
  id: "a-breeze-from-alabama",
  title: "A Breeze From Alabama",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 2,
  description: "A breezy march-time rag, every strain with its repeats.",
  source: mutopia(485, "Public domain", "Original 1902 edition"),
  data: noteData("a-breeze-from-alabama"),
};
export const easyWinners: SongSource = {
  id: "the-easy-winners",
  title: "The Easy Winners",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 2,
  description: "A ragtime two-step with a bounce in every bar. Despite the name, not easy.",
  source: mutopia(352, "Public domain", "Original edition"),
  data: noteData("the-easy-winners"),
};
export const eliteSyncopations: SongSource = {
  id: "elite-syncopations",
  title: "Elite Syncopations",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 2,
  description: "Sparkling, dance-hall syncopation from 1902.",
  source: mutopia(1540, "Public domain", "John Stark & Son 1902"),
  data: noteData("elite-syncopations"),
};
export const pineappleRag: SongSource = {
  id: "pineapple-rag",
  title: "Pineapple Rag",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 2,
  description: "One of Joplin's brightest rags, with a singing trio section.",
  source: mutopia(1899, "Public domain", "Seminary Music Co. 1908"),
  data: noteData("pineapple-rag"),
};
export const searchLightRag: SongSource = {
  id: "search-light-rag",
  title: "Search-Light Rag",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 2,
  description: "Driving bass, bright right hand: a rag that sweeps like a lighthouse beam.",
  source: mutopia(275, "Public domain", "Original 1907 edition"),
  data: noteData("search-light-rag"),
};
export const sunFlowerSlowDrag: SongSource = {
  id: "sun-flower-slow-drag",
  title: "Sun Flower Slow Drag",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "intermediate",
  bpm: 66,
  beatsPerBar: 2,
  description: "A slow drag, the lazy, swaying dance of 1901. Take it easy.",
  source: mutopia(465, "Public domain", "Original 1901 edition"),
  data: noteData("sun-flower-slow-drag"),
};
export const solace: SongSource = {
  id: "solace",
  title: "Solace (A Mexican Serenade)",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "intermediate",
  bpm: 60,
  beatsPerBar: 2,
  description: "Joplin's gentle habanera: a slow Latin rhythm in the left hand under a wistful melody.",
  source: mutopia(482, "Public domain", "Original manuscript 1909"),
  data: noteData("solace"),
};
export const sugarCane: SongSource = {
  id: "sugar-cane",
  title: "Sugar Cane",
  composer: "Scott Joplin",
  genre: "jazz",
  difficulty: "hard",
  bpm: 76,
  beatsPerBar: 2,
  description: "A sweet, rolling rag from 1908, complete with repeats.",
  source: mutopia(467, "Public domain", "Original 1908 edition"),
  data: noteData("sugar-cane"),
};
export const hardTimes: SongSource = {
  id: "hard-times",
  title: "Hard Times Come Again No More",
  composer: "Stephen Foster",
  genre: "pop",
  difficulty: "intermediate",
  bpm: 72,
  beatsPerBar: 4,
  description: "A hit of 1854 and still sung today: Foster's melody in the right hand, his own piano introduction and ending, over his bass line.",
  source: mutopia(371, "Public domain", "Foster's melodies"),
  data: noteData("hard-times"),
};
export const homeSweetHome: SongSource = {
  id: "home-sweet-home",
  title: "Home, Sweet Home",
  composer: "Henry Bishop",
  genre: "pop",
  difficulty: "intermediate",
  bpm: 80,
  beatsPerBar: 4,
  description: "One of the best-loved songs of the 1800s: the melody over the original piano bass.",
  source: mutopia(435, "Public domain", "19th-century edition"),
  data: noteData("home-sweet-home"),
};
export const loreley: SongSource = {
  id: "the-loreley",
  title: "The Loreley",
  composer: "Friedrich Silcher",
  genre: "pop",
  difficulty: "easy",
  bpm: 120,
  beatsPerBar: 6,
  description: "The German folk-song hit about the siren on the Rhine, in a gentle six-eight sway. (One beat = one eighth note.)",
  source: mutopia(438, "Public domain", "19th-century edition"),
  data: noteData("the-loreley"),
};
export const oldOakenBucket: SongSource = {
  id: "old-oaken-bucket",
  title: "The Old Oaken Bucket",
  composer: "George Kiallmark",
  genre: "pop",
  difficulty: "easy",
  bpm: 132,
  beatsPerBar: 6,
  description: "A nostalgic parlour song from 1826, rocking in six-eight. (One beat = one eighth note.)",
  source: mutopia(436, "Public domain", "19th-century edition"),
  data: noteData("old-oaken-bucket"),
};
