import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SessionResults } from "@/features/practice/session";

export interface SongProgress {
  bestStars: number;
  bestAccuracy: number;
  plays: number;
  lastPlayedAt: string;
}

interface ProgressState {
  songs: Record<string, SongProgress>;
  recordResult: (songId: string, results: SessionResults) => void;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      songs: {},
      recordResult: (songId, results) =>
        set((state) => {
          const prev = state.songs[songId];
          return {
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
    }),
    { name: "88keys-progress", version: 1 },
  ),
);
