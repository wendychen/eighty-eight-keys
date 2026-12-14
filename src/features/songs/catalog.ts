import { buildSong, songFromData, songInfo, type Difficulty, type Song, type SongInfo, type SongSource } from "@/music/song";
import { auClairDeLaLune, mary, odeToJoy, twinkle } from "./library/beginner";
import { jingleBells } from "./library/easy";
import { arpeggioEtude, hanonNo1, scaleEtude, stormEtude } from "./library/hard";
import { garageRiff, powerBallad, punkEighths, stadiumAnthem, twelveBarBoogie } from "./library/rock";
import { blueMonday, bossaForBeginners, strideEtude, twoFiveOneEtude, walkingBass } from "./library/jazz";
import { campfireSong, dancePop, filmTheme, fourChords, lofiStudy, pianoBallad, summerSynth } from "./library/pop";
import {
  bethena,
  breezeFromAlabama,
  chopinPreludeBMinor,
  chopinPreludeCMinor,
  easyWinners,
  eliteSyncopations,
  hardTimes,
  homeSweetHome,
  loreley,
  oldOakenBucket,
  pineappleRag,
  raindropPrelude,
  searchLightRag,
  solace,
  sugarCane,
  sunFlowerSlowDrag,
} from "./library/more-classics";
import {
  adieu,
  brindisi,
  burgmullerBallade,
  courantLimpide,
  czerny10,
  czerny4,
  czerny7,
  czerny8,
  czerny9,
  gladiator,
  gracieuse,
  gypsyChorus,
  handelAllegro,
  handelConcerto,
  handelEntree,
  handelGavotte,
  handelImpertinence,
  handelSonatina,
  handelToccata,
  haydnEbAllegro,
  haydnEbPresto,
  haydnGAllegro,
  haydnGPresto,
  hungarianMelody,
  invincibleEagle,
  kingCotton,
  kuhlauAllegro,
  kuhlauAndante,
  kuhlauRondo,
  laChasse,
  lesSauvages,
  libertyBell,
  mendelssohnPresto,
  mendelssohnScherzo,
  momentMusical,
  pastorale,
  petiteReunion,
  pleyelRondo,
  progres,
  rameauTambourin,
  romanianFolkDance,
  scarlattiSonataC,
  schubertImpromptu,
  scriabinPrelude,
  seasonsAugust,
  seasonsFebruary,
  starsAndStripes,
  tendreFleur,
  transitOfVenus,
  volkslied,
  wanhalRondo,
  woodenSoldiers,
} from "./library/concert-favourites";
import {
  amazingGrace,
  arabesque,
  chopinPreludeAMajor,
  chopinPreludeEMinor,
  clairDeLune,
  entertainer,
  mapleLeafRag,
  minuteWaltz,
  oComeAllYeFaithful,
  rondoAllaTurca,
  brahmsLullaby,
  canonInD,
  furElise,
  greensleeves,
  gymnopedie,
  minuetInG,
  moonlight,
  mountainKing,
  preludeInC,
} from "./library/classics";

/** All songs ship in the public domain. Order is the suggested learning path. */
const SOURCES: SongSource[] = [
  // Beginner
  mary,
  twinkle,
  odeToJoy,
  auClairDeLaLune,
  // Easy
  jingleBells,
  amazingGrace,
  oComeAllYeFaithful,
  chopinPreludeAMajor,
  punkEighths,
  fourChords,
  campfireSong,
  loreley,
  oldOakenBucket,
  progres,
  petiteReunion,
  pastorale,
  tendreFleur,
  woodenSoldiers,
  handelSonatina,
  wanhalRondo,
  pleyelRondo,
  romanianFolkDance,
  kuhlauAndante,
  // Intermediate
  brahmsLullaby,
  greensleeves,
  minuetInG,
  gymnopedie,
  preludeInC,
  chopinPreludeEMinor,
  furElise,
  moonlight,
  entertainer,
  garageRiff,
  powerBallad,
  stadiumAnthem,
  hardTimes,
  homeSweetHome,
  chopinPreludeBMinor,
  raindropPrelude,
  chopinPreludeCMinor,
  sunFlowerSlowDrag,
  solace,
  blueMonday,
  walkingBass,
  bossaForBeginners,
  twoFiveOneEtude,
  pianoBallad,
  summerSynth,
  lofiStudy,
  filmTheme,
  kuhlauAllegro,
  kuhlauRondo,
  gracieuse,
  courantLimpide,
  adieu,
  laChasse,
  burgmullerBallade,
  czerny4,
  czerny7,
  czerny8,
  czerny9,
  czerny10,
  handelGavotte,
  handelEntree,
  handelImpertinence,
  lesSauvages,
  rameauTambourin,
  haydnGPresto,
  haydnEbPresto,
  momentMusical,
  hungarianMelody,
  // Hard
  canonInD,
  mountainKing,
  rondoAllaTurca,
  mapleLeafRag,
  minuteWaltz,
  arabesque,
  clairDeLune,
  twelveBarBoogie,
  eliteSyncopations,
  easyWinners,
  pineappleRag,
  searchLightRag,
  sugarCane,
  breezeFromAlabama,
  bethena,
  haydnGAllegro,
  haydnEbAllegro,
  handelToccata,
  handelAllegro,
  handelConcerto,
  scarlattiSonataC,
  starsAndStripes,
  libertyBell,
  gladiator,
  invincibleEagle,
  transitOfVenus,
  kingCotton,
  seasonsFebruary,
  seasonsAugust,
  mendelssohnPresto,
  mendelssohnScherzo,
  volkslied,
  brindisi,
  gypsyChorus,
  schubertImpromptu,
  scriabinPrelude,
  strideEtude,
  dancePop,
  hanonNo1,
  arpeggioEtude,
  scaleEtude,
  stormEtude,
];

/**
 * Songs written in the notation are tiny and built straight away. Imported scores
 * only carry a summary here; their notes download when the song is opened.
 */
const BUILT = new Map<string, Song>();
const LOADING = new Map<string, Promise<Song>>();
const BY_ID = new Map<string, SongSource>();

const describe = (src: SongSource): SongInfo => {
  BY_ID.set(src.id, src);
  if (!src.data) {
    const song = buildSong(src);
    BUILT.set(src.id, song);
    return song;
  }
  const { data, ...meta } = src;
  return songInfo(meta, data.summary);
};

/** Every song's details, without the notes of imported scores (see loadSong). */
export const SONGS: SongInfo[] = SOURCES.map(describe);

export const getSong = (id: string) => SONGS.find((s) => s.id === id);

/** A song with its notes; imported scores download them the first time. */
export const loadSong = (id: string): Promise<Song> => {
  const built = BUILT.get(id);
  if (built) return Promise.resolve(built);
  let loading = LOADING.get(id);
  if (!loading) {
    const src = BY_ID.get(id);
    if (!src?.data) return Promise.reject(new Error(`Unknown song "${id}"`));
    const { data, ...meta } = src;
    loading = data.load().then(
      (notes) => {
        const song = songFromData(meta, notes);
        BUILT.set(id, song);
        return song;
      },
      (err) => {
        LOADING.delete(id); // let a later visit (e.g. back online) try again
        throw err;
      },
    );
    LOADING.set(id, loading);
  }
  return loading;
};

/** Every song with its notes (for tests). */
export const loadAllSongs = () => Promise.all(SONGS.map((s) => loadSong(s.id)));

/** A song that is already built (notation songs, or imported ones loaded earlier). */
export const builtSong = (id: string) => BUILT.get(id);

/**
 * Fetches every imported score's notes in the background so the whole library
 * works offline after a visit. The files are only downloaded, not built.
 */
export const prefetchSongData = () =>
  Promise.allSettled(SOURCES.flatMap((s) => (s.data ? [s.data.load()] : [])));

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  easy: "Easy",
  intermediate: "Intermediate",
  hard: "Hard",
};
