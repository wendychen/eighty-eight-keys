import type { Hand, Song, SongNote } from "@/music/song";

/**
 * - wait:   the song pauses at each note until you play it (best for learning)
 * - play:   the song keeps time; notes must be played within the hit window
 * - listen: everything plays automatically
 */
export type PracticeMode = "wait" | "play" | "listen";

export type NoteStatus = "pending" | "hit" | "missed";

export interface TrackedNote extends SongNote {
  /** True if the learner plays this note; false if it is accompaniment. */
  user: boolean;
  status: NoteStatus;
  /** Accompaniment note already handed to the audio engine. */
  scheduled: boolean;
  /** Play mode: how early (−) or late (+) the note was hit, in ms. */
  offsetMs?: number;
}

export interface SessionOptions {
  mode: PracticeMode;
  /** Hands the learner plays; the others are played automatically. */
  hands: Hand[];
  /** Speed multiplier, e.g. 0.5 = half speed. */
  tempo: number;
  /** Optional bar range (1-based, inclusive) to repeat. */
  loop?: { startBar: number; endBar: number };
}

export interface SessionCallbacks {
  /** An accompaniment note should sound `delay` seconds from now. */
  onAutoNote?: (note: SongNote, delay: number, duration: number) => void;
  /** A beat falls `delay` seconds from now. Beats before the first bar are the count-in. */
  onBeat?: (beat: number, delay: number, isCountIn: boolean, isDownbeat: boolean) => void;
}

export interface SessionResults {
  total: number;
  hits: number;
  missed: number;
  wrong: number;
  /** 0–1: hits ÷ (notes + wrong notes). */
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  /** Play mode only: mean absolute timing error of hits, in ms. */
  meanTimingMs?: number;
}

/** Play mode: a press this close (in seconds) to a note's start counts as hitting it. */
export const HIT_WINDOW_SECONDS = 0.2;
/** How far ahead accompaniment and clicks are scheduled, so frame jitter is inaudible. */
const LOOKAHEAD_SECONDS = 0.15;
const EPS = 1e-9;

export const starsFor = (accuracy: number): SessionResults["stars"] =>
  accuracy >= 0.95 ? 3 : accuracy >= 0.8 ? 2 : accuracy >= 0.6 ? 1 : 0;

export class PracticeSession {
  readonly notes: TrackedNote[];
  readonly startBeat: number;
  readonly endBeat: number;
  secondsPerBeat: number;
  /** Current song position in beats; negative during the count-in. */
  time: number;
  wrong = 0;
  finished = false;
  /** Completed passes when looping. */
  loops = 0;

  private nextBeat: number;

  constructor(
    readonly song: Song,
    readonly options: SessionOptions,
    private readonly callbacks: SessionCallbacks = {},
  ) {
    const { loop } = options;
    this.startBeat = loop ? (loop.startBar - 1) * song.beatsPerBar : 0;
    this.endBeat = loop ? loop.endBar * song.beatsPerBar : song.length;
    this.secondsPerBeat = 60 / (song.bpm * options.tempo);

    this.notes = song.notes
      .filter((n) => n.start >= this.startBeat - EPS && n.start < this.endBeat - EPS)
      .map((n) => ({
        ...n,
        user: options.mode !== "listen" && options.hands.includes(n.hand),
        status: "pending" as NoteStatus,
        scheduled: false,
      }));

    this.time = this.countInStart();
    this.nextBeat = Math.ceil(this.time - EPS);
  }

  /**
   * Forget accompaniment notes and clicks that were handed to the audio engine
   * ahead of time but haven't started yet (e.g. pausing silenced them), so they
   * are scheduled again when the clock moves on.
   */
  rewindScheduling() {
    for (const n of this.notes) {
      if (!n.user && n.scheduled && n.start > this.time + EPS) n.scheduled = false;
    }
    this.nextBeat = Math.ceil(this.time - EPS);
  }

  /** Changes speed mid-song (e.g. from the tempo slider) without restarting. */
  setTempo(tempo: number) {
    this.secondsPerBeat = 60 / (this.song.bpm * tempo);
  }

  get userNotes() {
    return this.notes.filter((n) => n.user);
  }

  /** Wait mode: beat the song is waiting at, if any. */
  get barrier(): number | undefined {
    if (this.options.mode !== "wait") return undefined;
    let earliest: number | undefined;
    for (const n of this.notes) {
      if (n.user && n.status === "pending" && (earliest === undefined || n.start < earliest)) earliest = n.start;
    }
    return earliest;
  }

  /** True while the song is held waiting for the learner. */
  get isWaiting() {
    const b = this.barrier;
    return b !== undefined && this.time >= b - EPS;
  }

  /** Notes the learner should be playing right now, for highlighting keys. */
  get currentTargets(): TrackedNote[] {
    const barrier = this.barrier;
    if (barrier !== undefined) {
      return this.notes.filter((n) => n.user && n.status === "pending" && Math.abs(n.start - barrier) < EPS);
    }
    return this.notes.filter(
      (n) => n.user && n.status !== "missed" && n.start <= this.time + 0.05 && this.time < n.start + n.duration,
    );
  }

  /** Notes a key press right now could count for (wait: the group waited on; play: inside the hit window). */
  get pendingNow(): TrackedNote[] {
    if (this.options.mode === "wait") return this.currentTargets;
    const windowBeats = HIT_WINDOW_SECONDS / this.secondsPerBeat;
    return this.notes.filter((n) => n.user && n.status === "pending" && Math.abs(n.start - this.time) <= windowBeats);
  }

  /** Accompaniment notes sounding right now. */
  get soundingAuto(): TrackedNote[] {
    return this.notes.filter((n) => !n.user && n.start <= this.time && this.time < n.start + n.duration);
  }

  /** 0–1 progress through the practised range. */
  get progress() {
    return Math.min(1, Math.max(0, (this.time - this.startBeat) / (this.endBeat - this.startBeat)));
  }

  advance(dtSeconds: number) {
    if (this.finished) return;
    let target = this.time + dtSeconds / this.secondsPerBeat;
    const barrier = this.barrier;
    if (barrier !== undefined) target = Math.min(target, barrier);

    // `advance` runs after dt has elapsed, so the new time is "now" for scheduling.
    this.time = Math.max(this.time, target);
    this.schedule(this.time + LOOKAHEAD_SECONDS / this.secondsPerBeat, barrier);

    if (this.options.mode === "play") {
      const windowBeats = HIT_WINDOW_SECONDS / this.secondsPerBeat;
      for (const n of this.notes) {
        if (n.user && n.status === "pending" && this.time - n.start > windowBeats) n.status = "missed";
      }
    }

    // Let the last notes ring for a beat before ending or looping.
    if (this.time >= this.endBeat + (this.options.loop ? 0 : 1) && this.barrier === undefined) {
      if (this.options.loop) this.restartLoop();
      else this.finished = true;
    }
  }

  /** The learner pressed a key. Returns whether it matched a note. */
  press(midi: number): "hit" | "wrong" | "ignored" {
    if (this.finished || this.options.mode === "listen") return "ignored";

    if (this.options.mode === "wait") {
      const target = this.currentTargets.find((n) => n.midi === midi);
      if (target) {
        target.status = "hit";
        return "hit";
      }
    } else {
      const windowBeats = HIT_WINDOW_SECONDS / this.secondsPerBeat;
      let best: TrackedNote | undefined;
      for (const n of this.notes) {
        if (!n.user || n.status !== "pending" || n.midi !== midi) continue;
        if (Math.abs(n.start - this.time) > windowBeats) continue;
        if (!best || Math.abs(n.start - this.time) < Math.abs(best.start - this.time)) best = n;
      }
      if (best) {
        best.status = "hit";
        best.offsetMs = Math.round((this.time - best.start) * this.secondsPerBeat * 1000);
        return "hit";
      }
    }

    // Keys pressed during the count-in are warm-up, not mistakes.
    if (this.time < this.startBeat) return "ignored";
    this.wrong++;
    return "wrong";
  }

  results(): SessionResults {
    const user = this.userNotes;
    const hits = user.filter((n) => n.status === "hit");
    const total = user.length;
    const accuracy = total === 0 ? 1 : hits.length / (total + this.wrong);
    const offsets = hits.flatMap((n) => (n.offsetMs === undefined ? [] : [Math.abs(n.offsetMs)]));
    return {
      total,
      hits: hits.length,
      missed: total - hits.length,
      wrong: this.wrong,
      accuracy,
      stars: starsFor(accuracy),
      ...(offsets.length > 0 && { meanTimingMs: Math.round(offsets.reduce((a, b) => a + b, 0) / offsets.length) }),
    };
  }

  private countInStart() {
    return this.startBeat - this.song.beatsPerBar;
  }

  /** Hands accompaniment and metronome beats before `horizon` to the callbacks. */
  private schedule(horizon: number, barrier: number | undefined) {
    // In wait mode the clock stops at the barrier, so nothing at or after it can be timed yet.
    const limit = barrier === undefined ? horizon : Math.min(horizon, barrier - EPS);
    const delayOf = (beat: number) => Math.max(0, (beat - this.time) * this.secondsPerBeat);

    for (const n of this.notes) {
      if (n.user || n.scheduled || n.start >= limit) continue;
      n.scheduled = true;
      this.callbacks.onAutoNote?.(n, delayOf(n.start), n.duration * this.secondsPerBeat);
    }

    while (this.nextBeat < limit && this.nextBeat < this.endBeat) {
      const beat = this.nextBeat++;
      const isDownbeat = (((beat % this.song.beatsPerBar) + this.song.beatsPerBar) % this.song.beatsPerBar) === 0;
      this.callbacks.onBeat?.(beat, delayOf(beat), beat < this.startBeat, isDownbeat);
    }
  }

  private restartLoop() {
    this.loops++;
    for (const n of this.notes) {
      n.status = "pending";
      n.scheduled = false;
      n.offsetMs = undefined;
    }
    this.wrong = 0;
    this.time = this.countInStart();
    this.nextBeat = Math.ceil(this.time - EPS);
  }
}
