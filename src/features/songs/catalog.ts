import { buildSong, type Difficulty, type Song } from "@/music/song";
import { auClairDeLaLune, mary, odeToJoy, twinkle } from "./library/beginner";
import { jingleBells } from "./library/easy";
import { arpeggioEtude, hanonNo1, scaleEtude, stormEtude } from "./library/hard";
import { garageRiff, powerBallad, punkEighths, stadiumAnthem, twelveBarBoogie } from "./library/rock";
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
  // Hard
  canonInD,
  mountainKing,
  rondoAllaTurca,
  mapleLeafRag,
  minuteWaltz,
  arabesque,
  clairDeLune,
  twelveBarBoogie,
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
