import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SessionResults } from "@/features/practice/session";
import { dayKey } from "@/features/progress/streak";

export interface SongProgress {
  bestStars: number;
  bestAccuracy: number;
  plays: number;
  lastPlayedAt: string;
}

export interface LastActivity {
  kind: "song" | "lesson";
  id: string;
  at: string;
}

interface ProgressState {
  songs: Record<string, SongProgress>;
  /** Lesson id → completion time. */
  lessons: Record<string, string>;
  /** Days (YYYY-MM-DD, local) on which something was finished. */
  practiceDays: string[];
  last?: LastActivity;
  recordResult: (songId: string, results: SessionResults) => void;
  completeLesson: (lessonId: string) => void;
  /** Remembers what was opened most recently, for "continue where you left off". */
  touch: (kind: LastActivity["kind"], id: string) => void;
}

const withToday = (days: string[]) => {
  const today = dayKey();
  return days.includes(today) ? days : [...days, today].sort();
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      songs: {},
      lessons: {},
      practiceDays: [],
      recordResult: (songId, results) =>
        set((state) => {
          const prev = state.songs[songId];
          return {
            practiceDays: withToday(state.practiceDays),
            songs: {
              ...state.songs,
              [songId]: {
                bestStars: Math.max(prev?.bestStars ?? 0, results.stars),
                bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, results.accuracy),
                plays: (prev?.plays ?? 0) + 1,
                lastPlayedAt: new Date().toISOString(),
              },
            },
          };
        }),
      completeLesson: (lessonId) =>
        set((state) => ({
          practiceDays: withToday(state.practiceDays),
          lessons: { ...state.lessons, [lessonId]: state.lessons[lessonId] ?? new Date().toISOString() },
        })),
      touch: (kind, id) => set({ last: { kind, id, at: new Date().toISOString() } }),
    }),
    {
      name: "88keys-progress",
      version: 2,
      // v1 only had per-song results; keep them and start the new fields empty.
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Partial<ProgressState>;
        if (version < 2) {
          const days = Object.values(old.songs ?? {}).map((s) => dayKey(new Date(s.lastPlayedAt)));
          return { songs: old.songs ?? {}, lessons: {}, practiceDays: [...new Set(days)].sort() } as ProgressState;
        }
        return old as ProgressState;
      },
    },
  ),
);
