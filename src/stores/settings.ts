import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_BASE_OCTAVE, MAX_BASE_OCTAVE, MIN_BASE_OCTAVE } from "@/music/keymap";

export type ThemePreference = "light" | "dark" | "system";

interface SettingsState {
  theme: ThemePreference;
  volume: number;
  baseOctave: number;
  showNoteNames: boolean;
  showShortcuts: boolean;
  midiEnabled: boolean;
  sustain: boolean;
  setTheme: (theme: ThemePreference) => void;
  setVolume: (volume: number) => void;
  shiftOctave: (delta: number) => void;
  setShowNoteNames: (show: boolean) => void;
  setShowShortcuts: (show: boolean) => void;
  setMidiEnabled: (enabled: boolean) => void;
  setSustain: (down: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "light",
      volume: 0.8,
      baseOctave: DEFAULT_BASE_OCTAVE,
      showNoteNames: true,
      showShortcuts: true,
      midiEnabled: false,
      sustain: false,
      setTheme: (theme) => set({ theme }),
      setVolume: (volume) => set({ volume }),
      shiftOctave: (delta) =>
        set((s) => ({
          baseOctave: Math.min(MAX_BASE_OCTAVE, Math.max(MIN_BASE_OCTAVE, s.baseOctave + delta)),
        })),
      setShowNoteNames: (showNoteNames) => set({ showNoteNames }),
      setShowShortcuts: (showShortcuts) => set({ showShortcuts }),
      setMidiEnabled: (midiEnabled) => set({ midiEnabled }),
      setSustain: (sustain) => set({ sustain }),
    }),
    {
      name: "88keys-settings",
      // The pedal state is momentary; never restore it.
      partialize: ({ sustain, ...rest }) => rest,
    },
  ),
);
