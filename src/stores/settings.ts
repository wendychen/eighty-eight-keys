import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { canShiftOctave, clampStart, cOf, DEFAULT_MAPPING, MAX_OCTAVE, MIN_OCTAVE, type KeyMapping, type LayoutId } from "@/music/keymap";

export type ThemePreference = "light" | "dark";
export type OctaveSection = "base" | "left" | "right";
export type FreePlayRange = "full" | "four" | "two";


interface SettingsState extends KeyMapping {
  /**
   * The learner's own two-hand placement (octave buttons / arrow keys). Songs move
   * the live leftStart/rightStart to follow the music; only these are saved, so a
   * song can never leave its placement behind (even if the tab is closed mid-song).
   */
  homeLeftStart: number;
  homeRightStart: number;
  /** Free play keyboard size; undefined until chosen (then it depends on the screen). */
  freePlayRange?: FreePlayRange;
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
  /** Moves the live placement (songs, lessons). Not saved. */
  setTwoHandStarts: (starts: { leftStart: number; rightStart: number }) => void;
  /** Puts the live placement back to the learner's own. */
  restoreHomeStarts: () => void;
  setFreePlayRange: (range: FreePlayRange) => void;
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
      homeLeftStart: DEFAULT_MAPPING.leftStart,
      homeRightStart: DEFAULT_MAPPING.rightStart,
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
              // The learner chose this placement, so it becomes their own.
              section === "left"
              ? canShiftOctave(s.leftStart, delta)
                ? { leftStart: s.leftStart + 12 * delta, homeLeftStart: s.leftStart + 12 * delta, homeRightStart: s.rightStart }
                : {}
              : canShiftOctave(s.rightStart, delta)
                ? { rightStart: s.rightStart + 12 * delta, homeRightStart: s.rightStart + 12 * delta, homeLeftStart: s.leftStart }
                : {},
        ),
      setTwoHandStarts: ({ leftStart, rightStart }) =>
        set({ leftStart: clampStart(leftStart), rightStart: clampStart(rightStart) }),
      restoreHomeStarts: () => set((s) => ({ leftStart: s.homeLeftStart, rightStart: s.homeRightStart })),
      setFreePlayRange: (freePlayRange) => set({ freePlayRange }),
      setShowNoteNames: (showNoteNames) => set({ showNoteNames }),
      setShowShortcuts: (showShortcuts) => set({ showShortcuts }),
      setMidiEnabled: (midiEnabled) => set({ midiEnabled }),
      setSustain: (sustain) => set({ sustain }),
    }),
    {
      name: "88keys-settings",
      version: 5,
      // v1: one-row only. v2: two-hand sections by octave (leftOctave/rightOctave). v3: sections start on any
      // white key. v4: the "match system" theme was removed; it becomes the default, light. v5: only the
      // learner's own placement is saved (homeLeftStart/homeRightStart).
      migrate: (persisted) => {
        const old = (persisted ?? {}) as Partial<SettingsState> & { leftOctave?: number; rightOctave?: number };
        const { leftOctave, rightOctave, ...rest } = old;
        const theme = (rest as { theme?: string }).theme === "dark" ? "dark" : "light";
        const leftStart = leftOctave !== undefined ? cOf(leftOctave) : (rest.homeLeftStart ?? rest.leftStart ?? DEFAULT_MAPPING.leftStart);
        const rightStart = rightOctave !== undefined ? cOf(rightOctave) : (rest.homeRightStart ?? rest.rightStart ?? DEFAULT_MAPPING.rightStart);
        return { ...DEFAULT_MAPPING, ...rest, theme, homeLeftStart: leftStart, homeRightStart: rightStart } as SettingsState;
      },
      // Saved: preferences and the learner's own placement. Not saved: the momentary pedal and
      // the live placement that songs move around.
      partialize: ({ sustain, leftStart, rightStart, ...rest }) => rest,
      // On load the live placement starts from the learner's own.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<SettingsState>;
        const homeLeftStart = p.homeLeftStart ?? current.homeLeftStart;
        const homeRightStart = p.homeRightStart ?? current.homeRightStart;
        return { ...current, ...p, homeLeftStart, homeRightStart, leftStart: homeLeftStart, rightStart: homeRightStart };
      },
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
