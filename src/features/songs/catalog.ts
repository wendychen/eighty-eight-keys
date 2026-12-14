import { buildSong, type Difficulty, type Song } from "@/music/song";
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
export const SONGS: Song[] = [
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
  strideEtude,
  dancePop,
  hanonNo1,
  arpeggioEtude,
  scaleEtude,
  stormEtude,
].map(buildSong);

export const getSong = (id: string) => SONGS.find((s) => s.id === id);

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  easy: "Easy",
  intermediate: "Intermediate",
  hard: "Hard",
};
