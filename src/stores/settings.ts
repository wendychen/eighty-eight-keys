import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_MAPPING, MAX_OCTAVE, MIN_OCTAVE, type KeyMapping, type LayoutId } from "@/music/keymap";

export type ThemePreference = "light" | "dark" | "system";
export type OctaveSection = "base" | "left" | "right";

const OCTAVE_FIELD = { base: "baseOctave", left: "leftOctave", right: "rightOctave" } as const;

interface SettingsState extends KeyMapping {
  theme: ThemePreference;
  volume: number;
  showNoteNames: boolean;
  showShortcuts: boolean;
  midiEnabled: boolean;
  sustain: boolean;
  setTheme: (theme: ThemePreference) => void;
  setVolume: (volume: number) => void;
  setLayout: (layout: LayoutId) => void;
  shiftOctave: (section: OctaveSection, delta: number) => void;
  setTwoHandOctaves: (octaves: { leftOctave: number; rightOctave: number }) => void;
  setShowNoteNames: (show: boolean) => void;
  setShowShortcuts: (show: boolean) => void;
  setMidiEnabled: (enabled: boolean) => void;
  setSustain: (down: boolean) => void;
}

const clamp = (o: number) => Math.min(MAX_OCTAVE, Math.max(MIN_OCTAVE, o));

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_MAPPING,
      theme: "light",
      volume: 0.8,
      showNoteNames: true,
      showShortcuts: true,
      midiEnabled: false,
      sustain: false,
      setTheme: (theme) => set({ theme }),
      setVolume: (volume) => set({ volume }),
      setLayout: (layout) => set({ layout }),
      shiftOctave: (section, delta) =>
        set((s) => {
          const field = OCTAVE_FIELD[section];
          return { [field]: clamp(s[field] + delta) } as Partial<SettingsState>;
        }),
      setTwoHandOctaves: ({ leftOctave, rightOctave }) =>
        set({ leftOctave: clamp(leftOctave), rightOctave: clamp(rightOctave) }),
      setShowNoteNames: (showNoteNames) => set({ showNoteNames }),
      setShowShortcuts: (showShortcuts) => set({ showShortcuts }),
      setMidiEnabled: (midiEnabled) => set({ midiEnabled }),
      setSustain: (sustain) => set({ sustain }),
    }),
    {
      name: "88keys-settings",
      version: 2,
      // v1 had only the one-row layout; keep the user's other choices.
      migrate: (persisted) => ({ ...DEFAULT_MAPPING, ...(persisted as object) }) as SettingsState,
      // The pedal state is momentary; never restore it.
      partialize: ({ sustain, ...rest }) => rest,
    },
  ),
);

/** The current key mapping, for code outside React. */
export const currentMapping = (): KeyMapping => {
  const { layout, baseOctave, leftOctave, rightOctave } = useSettings.getState();
  return { layout, baseOctave, leftOctave, rightOctave };
};

/** The current key mapping as a React value. */
export const useKeyMapping = (): KeyMapping => {
  const layout = useSettings((s) => s.layout);
  const baseOctave = useSettings((s) => s.baseOctave);
  const leftOctave = useSettings((s) => s.leftOctave);
  const rightOctave = useSettings((s) => s.rightOctave);
  return { layout, baseOctave, leftOctave, rightOctave };
};
