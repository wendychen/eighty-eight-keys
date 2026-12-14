import { useMemo } from "react";
import { LESSONS } from "@/features/lessons/curriculum";
import { SONGS } from "@/features/songs/catalog";
import { useProgress } from "@/stores/progress";
import { bestStreak, currentStreak, dayKey } from "./streak";

export const useProgressSummary = () => {
  const { songs, lessons, practiceDays } = useProgress();
  return useMemo(() => {
    const stars = SONGS.reduce((sum, s) => sum + (songs[s.id]?.bestStars ?? 0), 0);
    return {
      streak: currentStreak(practiceDays),
      best: bestStreak(practiceDays),
      stars,
      maxStars: SONGS.length * 3,
      lessonsDone: LESSONS.filter((l) => lessons[l.id]).length,
      lessonsTotal: LESSONS.length,
      practisedToday: practiceDays.includes(dayKey()),
    };
  }, [songs, lessons, practiceDays]);
};

