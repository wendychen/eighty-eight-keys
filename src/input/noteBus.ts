export type NoteSource = "keyboard" | "pointer" | "midi";

export interface NoteEvent {
  type: "on" | "off";
  midi: number;
  velocity: number;
  source: NoteSource;
}

type Listener = (event: NoteEvent) => void;

/**
 * Every way of playing a note (computer keyboard, mouse/touch, MIDI keyboard)
 * publishes here. Sound, key highlighting and practice scoring all subscribe,
 * so each input method behaves identically everywhere in the app.
 */
const listeners = new Set<Listener>();

/** Per-source held notes, so a note stays down until every source lets go. */
const held = new Map<number, Set<NoteSource>>();

export const noteBus = {
  noteOn(midi: number, velocity: number, source: NoteSource) {
    const sources = held.get(midi) ?? new Set<NoteSource>();
    if (sources.has(source)) return;
    sources.add(source);
    held.set(midi, sources);
    listeners.forEach((l) => l({ type: "on", midi, velocity, source }));
  },

  noteOff(midi: number, source: NoteSource) {
    const sources = held.get(midi);
    if (!sources?.delete(source)) return;
    if (sources.size === 0) held.delete(midi);
    listeners.forEach((l) => l({ type: "off", midi, velocity: 0, source }));
  },

  /** Releases every note from one source (e.g. window lost focus). */
  releaseAll(source: NoteSource) {
    for (const [midi, sources] of [...held]) {
      if (sources.has(source)) this.noteOff(midi, source);
    }
  },

  isHeld(midi: number) {
    return held.has(midi);
  },

  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
