import { useEffect } from "react";
import { piano } from "@/audio/engine";
import { CONTROL_KEYS, noteForCode } from "@/music/keymap";
import { currentMapping, useSettings, type OctaveSection } from "@/stores/settings";
import { noteBus } from "./noteBus";
import { useMidiInput } from "./useMidiInput";

const KEYBOARD_VELOCITY = 0.75;

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
    // Arrow keys belong to focused sliders, menus and option lists.
    Boolean(target.closest('[role="slider"], [role="listbox"], [role="menu"], [role="combobox"]')));

const octaveShiftFor = (code: string, layout: string): { section: OctaveSection; delta: number } | undefined => {
  if (layout === "one-row") {
    if (code === CONTROL_KEYS.octaveDown) return { section: "base", delta: -1 };
    if (code === CONTROL_KEYS.octaveUp) return { section: "base", delta: 1 };
    return undefined;
  }
  if (code === CONTROL_KEYS.leftDown) return { section: "left", delta: -1 };
  if (code === CONTROL_KEYS.leftUp) return { section: "left", delta: 1 };
  if (code === CONTROL_KEYS.rightDown) return { section: "right", delta: -1 };
  if (code === CONTROL_KEYS.rightUp) return { section: "right", delta: 1 };
  return undefined;
};

/**
 * App-wide input wiring, mounted once:
 * - unlocks audio and starts loading samples on the first gesture
 * - computer keyboard → note bus (plus sustain and octave shift)
 * - MIDI keyboard → note bus (when enabled)
 * - note bus → piano sound
 */
export const InputProvider = () => {
  const volume = useSettings((s) => s.volume);
  const sustain = useSettings((s) => s.sustain);

  useEffect(() => piano.setVolume(volume), [volume]);
  useEffect(() => piano.setSustain(sustain), [sustain]);

  // Unlock audio on first interaction (autoplay policy) and fetch samples.
  useEffect(() => {
    const unlock = () => {
      piano.context();
      void piano.load();
    };
    window.addEventListener("pointerdown", unlock, { capture: true });
    window.addEventListener("keydown", unlock, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, []);

  // Sound for every input source.
  useEffect(
    () =>
      noteBus.subscribe((e) => {
        if (e.type === "on") piano.noteOn(e.midi, e.velocity);
        else if (!noteBus.isHeld(e.midi)) piano.noteOff(e.midi);
      }),
    [],
  );

  // Computer keyboard.
  useEffect(() => {
    /** code → note it started, so key-up releases the right note even after an octave shift. */
    const down = new Map<string, number>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      const settings = useSettings.getState();

      if (e.code === CONTROL_KEYS.sustain) {
        e.preventDefault();
        if (!e.repeat) settings.setSustain(true);
        return;
      }
      const shift = octaveShiftFor(e.code, settings.layout);
      if (shift) {
        e.preventDefault();
        if (!e.repeat) settings.shiftOctave(shift.section, shift.delta);
        return;
      }

      const midi = noteForCode(e.code, currentMapping());
      if (midi === undefined) return;
      e.preventDefault();
      if (e.repeat || down.has(e.code)) return;
      down.set(e.code, midi);
      noteBus.noteOn(midi, KEYBOARD_VELOCITY, "keyboard");
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === CONTROL_KEYS.sustain) {
        useSettings.getState().setSustain(false);
        return;
      }
      const midi = down.get(e.code);
      if (midi === undefined) return;
      down.delete(e.code);
      // Another physical key may still hold the same note after an octave shift.
      if (![...down.values()].includes(midi)) noteBus.noteOff(midi, "keyboard");
    };

    const onBlur = () => {
      down.clear();
      noteBus.releaseAll("keyboard");
      useSettings.getState().setSustain(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useMidiInput();

  return null;
};
