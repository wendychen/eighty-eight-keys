import { buildSong, type Difficulty, type Song } from "@/music/song";
import { auClairDeLaLune, mary, odeToJoy, twinkle } from "./library/beginner";
import { jingleBells } from "./library/easy";
import { furElise, minuetInG } from "./library/intermediate";

/** All songs ship in the public domain. Order is the suggested learning path. */
export const SONGS: Song[] = [mary, twinkle, odeToJoy, auClairDeLaLune, jingleBells, minuetInG, furElise].map(
  buildSong,
);

export const getSong = (id: string) => SONGS.find((s) => s.id === id);

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  easy: "Easy",
  intermediate: "Intermediate",
};
