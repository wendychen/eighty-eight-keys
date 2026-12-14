import { nameToMidi, PIANO_MAX, PIANO_MIN } from "./theory";

export type Hand = "R" | "L";
export type Difficulty = "beginner" | "easy" | "intermediate" | "hard";
export type Genre = "classical" | "jazz" | "pop" | "rock" | "traditional" | "study";

export interface SongNote {
  midi: number;
  /** Onset in beats from the start of the song. */
  start: number;
  /** Length in beats. */
  duration: number;
  hand: Hand;
  finger?: number;
}

/** Where an imported score came from, shown on the song page. */
export interface ScoreSource {
  name: string;
  url: string;
  license: string;
  /** Edition and typesetter credit, if the licence asks for it. */
  credit?: string;
}

/** Exact note data converted from a published score: [midi, startTick, durationTicks]. */
export interface NoteData {
  ticksPerBeat: number;
  R: [number, number, number][];
  L: [number, number, number][];
}

export interface SongMeta {
  id: string;
  title: string;
  composer: string;
  difficulty: Difficulty;
  bpm: number;
  /** Beats per bar. */
  beatsPerBar: number;
  description: string;
  genre: Genre;
  source?: ScoreSource;
}

/**
 * An imported score's notes, downloaded separately when the song is opened, plus
 * the summary that song lists show without downloading them.
 */
export interface NoteLoader {
  load: () => Promise<NoteData>;
  summary: NoteSummary;
}

/** A song written by hand in the compact notation below, one string per hand. */
export type NotationSource = SongMeta & { right: string; left?: string; data?: never };
/** A song imported from a published score; its notes load on demand. */
export type DataSource = SongMeta & { data: NoteLoader; right?: never; left?: never };
export type SongSource = NotationSource | DataSource;

/** What a song list needs to know about a song's notes, without the notes themselves. */
export interface NoteSummary {
  hands: Hand[];
  /** Beat at which the last note ends. */
  length: number;
  low: number;
  high: number;
}

/** Everything about a song except its notes: enough for lists and headers. */
export interface SongInfo extends SongMeta, NoteSummary {
  bars: number;
}

export interface Song extends SongInfo {
  notes: SongNote[];
}

/**
 * Compact notation, one string per hand. Tokens are separated by whitespace:
 *
 *   C4          one note; lasts as long as the previous token (1 beat at first)
 *   C4/2        lasts 2 beats   (C4/0.5 = eighth, C4/1.5 = dotted quarter)
 *   C4/0.5t     triplet: the duration times 2/3 (three triplet eighths = 1 beat)
 *   C4/0.25~2   next note comes after 0.25 beats, but this one rings for 2
 *               (for held bass notes under arpeggios; the hold is not sticky)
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
    let hold: number | undefined;
    if (durText !== undefined) {
      const [stepText, holdText] = durText.split("~");
      duration = parseBeats(stepText, token);
      if (holdText !== undefined) hold = parseBeats(holdText, token);
    }

    if (body.toLowerCase() !== "r") {
      for (const part of body.split("+")) {
        const [name, fingerText] = part.split(":");
        const midi = nameToMidi(name);
        if (midi < PIANO_MIN || midi > PIANO_MAX) throw new Error(`Note out of piano range: "${name}"`);
        const finger = fingerText === undefined ? undefined : Number(fingerText);
        if (finger !== undefined && !(finger >= 1 && finger <= 5)) throw new Error(`Invalid finger in "${token}"`);
        notes.push({ midi, start: time, duration: hold ?? duration, hand, ...(finger !== undefined && { finger }) });
      }
    }
    time += duration;
  }
  return { notes, length: time };
};

/** "1", "0.5", "0.5t" (triplet = two thirds of the value). */
const parseBeats = (text: string, token: string) => {
  const triplet = text.endsWith("t");
  const value = Number(triplet ? text.slice(0, -1) : text) * (triplet ? 2 / 3 : 1);
  if (!(value > 0)) throw new Error(`Invalid duration in "${token}"`);
  return value;
};

const fromData = ({ ticksPerBeat, R, L }: NoteData): SongNote[] =>
  (["R", "L"] as const).flatMap((hand) =>
    (hand === "R" ? R : L).map(([midi, start, duration]) => ({
      midi,
      start: start / ticksPerBeat,
      duration: duration / ticksPerBeat,
      hand,
    })),
  );

/** Builds a song written in the compact notation (synchronous: the notes are in the source). */
export const buildSong = (src: NotationSource): Song => {
  const { right, left, ...meta } = src;
  let r: ReturnType<typeof parseHandWithLength>;
  let l: ReturnType<typeof parseHandWithLength> | undefined;
  try {
    r = parseHandWithLength(right, "R", src.beatsPerBar);
    l = left ? parseHandWithLength(left, "L", src.beatsPerBar) : undefined;
  } catch (e) {
    throw new Error(`Song "${src.id}": ${(e as Error).message}`);
  }
  if (l && Math.abs(l.length - r.length) > 1e-6) {
    throw new Error(`Song "${src.id}": right hand lasts ${r.length} beats but left hand lasts ${l.length}`);
  }
  const notes = [...r.notes, ...(l?.notes ?? [])].sort((a, b) => a.start - b.start || a.midi - b.midi);
  if (notes.length === 0) throw new Error(`Song "${src.id}" has no notes`);
  return finishSong(meta, notes, left ? ["R", "L"] : ["R"]);
};

/** Builds an imported song once its note data has loaded. */
export const songFromData = (meta: SongMeta, data: NoteData): Song => {
  const notes = fromData(data).sort((a, b) => a.start - b.start || a.midi - b.midi);
  if (notes.length === 0) throw new Error(`Song "${meta.id}" has no notes`);
  for (const n of notes) {
    if (n.midi < PIANO_MIN || n.midi > PIANO_MAX) throw new Error(`Song "${meta.id}": note ${n.midi} is off the piano`);
  }
  return finishSong(meta, notes, data.L.length ? ["R", "L"] : ["R"]);
};

/** Song details for lists, from the metadata plus a summary of the notes. */
export const songInfo = (meta: SongMeta, summary: NoteSummary): SongInfo => ({
  ...meta,
  ...summary,
  bars: Math.ceil(summary.length / meta.beatsPerBar - 1e-6),
});

export const summariseNotes = (notes: SongNote[], hands: Hand[]): NoteSummary => ({
  hands,
  length: Math.max(...notes.map((n) => n.start + n.duration)),
  low: Math.min(...notes.map((n) => n.midi)),
  high: Math.max(...notes.map((n) => n.midi)),
});

const finishSong = (meta: SongMeta, notes: SongNote[], hands: Hand[]): Song => ({
  ...songInfo(meta, summariseNotes(notes, hands)),
  notes,
});
