import { nameToMidi, PIANO_MAX, PIANO_MIN } from "./theory";

export type Hand = "R" | "L";
export type Difficulty = "beginner" | "easy" | "intermediate";

export interface SongNote {
  midi: number;
  /** Onset in beats from the start of the song. */
  start: number;
  /** Length in beats. */
  duration: number;
  hand: Hand;
  finger?: number;
}

/** A song as written by hand, with each hand in the compact notation below. */
export interface SongSource {
  id: string;
  title: string;
  composer: string;
  difficulty: Difficulty;
  bpm: number;
  /** Beats per bar. */
  beatsPerBar: number;
  description: string;
  right: string;
  left?: string;
}

export interface Song extends Omit<SongSource, "right" | "left"> {
  notes: SongNote[];
  hands: Hand[];
  /** Beat at which the last note ends. */
  length: number;
  bars: number;
  low: number;
  high: number;
}

/**
 * Compact notation, one string per hand. Tokens are separated by whitespace:
 *
 *   C4          one note; lasts as long as the previous token (1 beat at first)
 *   C4/2        lasts 2 beats   (C4/0.5 = eighth, C4/1.5 = dotted quarter)
 *   C4:3        played with finger 3 (1 = thumb … 5 = little finger)
 *   C3+E3+G3/4  chord; fingers per note: C3:5+E3:3+G3:1/4
 *   r  r/2      rest
 *   |           bar line; checked against beatsPerBar to catch typos
 */
export const parseHand = (source: string, hand: Hand, beatsPerBar?: number): SongNote[] =>
  parseHandWithLength(source, hand, beatsPerBar).notes;

const parseHandWithLength = (source: string, hand: Hand, beatsPerBar?: number) => {
  const notes: SongNote[] = [];
  let time = 0;
  let duration = 1;
  let barStart = 0;
  let bar = 1;

  for (const token of source.trim().split(/\s+/).filter(Boolean)) {
    if (token === "|") {
      const barLength = time - barStart;
      // The first bar may be a pickup (anacrusis), so allow it to be short.
      if (beatsPerBar !== undefined && Math.abs(barLength - beatsPerBar) > 1e-6 && !(bar === 1 && barLength < beatsPerBar)) {
        throw new Error(`${hand} hand bar ${bar} has ${barLength} beats, expected ${beatsPerBar}`);
      }
      barStart = time;
      bar++;
      continue;
    }

    const [body, durText] = token.split("/");
    if (durText !== undefined) {
      duration = Number(durText);
      if (!(duration > 0)) throw new Error(`Invalid duration in "${token}"`);
    }

    if (body.toLowerCase() !== "r") {
      for (const part of body.split("+")) {
        const [name, fingerText] = part.split(":");
        const midi = nameToMidi(name);
        if (midi < PIANO_MIN || midi > PIANO_MAX) throw new Error(`Note out of piano range: "${name}"`);
        const finger = fingerText === undefined ? undefined : Number(fingerText);
        if (finger !== undefined && !(finger >= 1 && finger <= 5)) throw new Error(`Invalid finger in "${token}"`);
        notes.push({ midi, start: time, duration, hand, ...(finger !== undefined && { finger }) });
      }
    }
    time += duration;
  }
  return { notes, length: time };
};

export const buildSong = (src: SongSource): Song => {
  const { right, left, ...meta } = src;
  const r = parseHandWithLength(right, "R", src.beatsPerBar);
  const l = left ? parseHandWithLength(left, "L", src.beatsPerBar) : undefined;
  if (l && Math.abs(l.length - r.length) > 1e-6) {
    throw new Error(`Song "${src.id}": right hand lasts ${r.length} beats but left hand lasts ${l.length}`);
  }
  const notes = [...r.notes, ...(l?.notes ?? [])].sort((a, b) => a.start - b.start || a.midi - b.midi);
  if (notes.length === 0) throw new Error(`Song "${src.id}" has no notes`);
  const length = Math.max(...notes.map((n) => n.start + n.duration));
  return {
    ...meta,
    notes,
    hands: left ? ["R", "L"] : ["R"],
    length,
    bars: Math.ceil(length / src.beatsPerBar - 1e-6),
    low: Math.min(...notes.map((n) => n.midi)),
    high: Math.max(...notes.map((n) => n.midi)),
  };
};
