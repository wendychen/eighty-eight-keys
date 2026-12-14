import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { canShiftOctave, clampStart, cOf, DEFAULT_MAPPING, MAX_OCTAVE, MIN_OCTAVE, type KeyMapping, type LayoutId } from "@/music/keymap";

export type ThemePreference = "light" | "dark";
export type OctaveSection = "base" | "left" | "right";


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
  setTwoHandStarts: (starts: { leftStart: number; rightStart: number }) => void;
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
        set((s) =>
          section === "base"
            ? { baseOctave: clamp(s.baseOctave + delta) }
            : // Sections move by exact octaves only; at the ends of the piano, nothing happens.
              section === "left"
              ? canShiftOctave(s.leftStart, delta)
                ? { leftStart: s.leftStart + 12 * delta }
                : {}
              : canShiftOctave(s.rightStart, delta)
                ? { rightStart: s.rightStart + 12 * delta }
                : {},
        ),
      setTwoHandStarts: ({ leftStart, rightStart }) =>
        set({ leftStart: clampStart(leftStart), rightStart: clampStart(rightStart) }),
      setShowNoteNames: (showNoteNames) => set({ showNoteNames }),
      setShowShortcuts: (showShortcuts) => set({ showShortcuts }),
      setMidiEnabled: (midiEnabled) => set({ midiEnabled }),
      setSustain: (sustain) => set({ sustain }),
    }),
    {
      name: "88keys-settings",
      version: 4,
      // v1: one-row only. v2: two-hand sections by octave (leftOctave/rightOctave). v3: sections start on any
      // white key. v4: the "match system" theme was removed; it becomes the default, light.
      migrate: (persisted) => {
        const old = (persisted ?? {}) as Partial<SettingsState> & { leftOctave?: number; rightOctave?: number };
        const { leftOctave, rightOctave, ...rest } = old;
        const theme = (rest as { theme?: string }).theme === "dark" ? "dark" : "light";
        return {
          ...DEFAULT_MAPPING,
          ...rest,
          theme,
          ...(leftOctave !== undefined && { leftStart: cOf(leftOctave) }),
          ...(rightOctave !== undefined && { rightStart: cOf(rightOctave) }),
        } as SettingsState;
      },
      // The pedal state is momentary; never restore it.
      partialize: ({ sustain, ...rest }) => rest,
    },
  ),
);

/** The current key mapping, for code outside React. */
export const currentMapping = (): KeyMapping => {
  const { layout, baseOctave, leftStart, rightStart } = useSettings.getState();
  return { layout, baseOctave, leftStart, rightStart };
};

/** The current key mapping as a React value. */
export const useKeyMapping = (): KeyMapping => {
  const layout = useSettings((s) => s.layout);
  const baseOctave = useSettings((s) => s.baseOctave);
  const leftStart = useSettings((s) => s.leftStart);
  const rightStart = useSettings((s) => s.rightStart);
  return useMemo(() => ({ layout, baseOctave, leftStart, rightStart }), [layout, baseOctave, leftStart, rightStart]);
};
