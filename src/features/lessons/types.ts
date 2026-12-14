import type { Hand } from "@/music/song";

/** Explanation with optional highlighted keys. */
export interface ReadStep {
  kind: "read";
  title: string;
  body: string[];
  highlight?: string[];
  range?: [string, string];
}

/**
 * Press keys one after another. Each target is a note ("C4") or a letter name
 * in any octave ("D", "F#"); "C#|Db" accepts either.
 */
export interface FindStep {
  kind: "find";
  prompt: string;
  targets: string[];
  /** Each press must be a different key (e.g. "find three different Cs"). */
  distinct?: boolean;
  range?: [string, string];
}

/** Hold all these notes at the same time. */
export interface ChordStep {
  kind: "chord";
  prompt: string;
  notes: string[];
  range?: [string, string];
}

/** A short exercise played with falling notes. */
export interface PlayStep {
  kind: "play";
  prompt: string;
  right: string;
  left?: string;
  bpm: number;
  beatsPerBar: number;
  hands?: Hand[];
  /** Defaults to wait mode; "play" keeps time with the metronome on. */
  mode?: "wait" | "play";
}

export type LessonStep = ReadStep | FindStep | ChordStep | PlayStep;

export interface Lesson {
  id: string;
  unit: string;
  title: string;
  summary: string;
  minutes: number;
  steps: LessonStep[];
}
