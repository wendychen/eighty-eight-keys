import { bestStart, followStart, sectionReach } from "@/music/keymap";
import type { Hand } from "@/music/song";
import type { PracticeSession, TrackedNote } from "./session";

/**
 * How far ahead a note counts as "coming": the same 3 seconds the falling-notes
 * view shows, so a note's key has its letter from the moment the note appears.
 */
const SOON_SECONDS = 3;
/** How much of the music ahead a section tries to keep under the hand. */
const COMING_UP_BEATS = 8;

type Starts = { leftStart: number; rightStart: number };

/** Notes with from <= start <= to, from a list sorted by start (binary search). */
const notesBetween = (notes: TrackedNote[], from: number, to: number) => {
  let lo = 0;
  let hi = notes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (notes[mid].start < from) lo = mid + 1;
    else hi = mid;
  }
  const out: TrackedNote[] = [];
  for (let i = lo; i < notes.length && notes[i].start <= to; i++) out.push(notes[i]);
  return out;
};
const KEY = { R: "rightStart", L: "leftStart" } as const;
const OTHER: Record<Hand, Hand> = { R: "L", L: "R" };

/**
 * Two-hand laptop layout: keeps each hand's section over that hand's music so
 * every note the learner must play has a key when it's due.
 *
 * - Nothing moves while the next notes are already under the hands.
 * - When a note due within SOON_SECONDS isn't, that hand's
 *   section slides so its very next notes fit and as much of the next few bars
 *   as possible fits too, moving as little as possible.
 * - If a hand's next chord is wider than its section, the left section keeps
 *   the lowest notes, the right section the highest, and the other section
 *   slides over to pick up the rest when it can do so without losing its own.
 */
export const followSections = (s: PracticeSession, starts: Starts): Starts => {
  const next = { ...starts };
  const soon = s.time + SOON_SECONDS / s.secondsPerBeat;
  const horizon = Math.max(soon, s.time + COMING_UP_BEATS);
  const hands = s.options.hands as Hand[];

  // Notes are sorted by start, so only look at the window that matters: from a beat
  // back (play mode's hit window) up to the horizon.
  const window = notesBetween(s.notes, s.time - 1, horizon);
  const pendingOf = (hand: Hand) => window.filter((n) => n.user && n.hand === hand && n.status === "pending");
  const onsetOf = (pending: TrackedNote[]) => (pending.length ? Math.min(...pending.map((n) => n.start)) : Infinity);
  const pending = { R: pendingOf("R"), L: pendingOf("L") };
  const onset = { R: onsetOf(pending.R), L: onsetOf(pending.L) };
  /** Each hand's very next notes (one onset). */
  const immediate = {
    R: pending.R.filter((n) => n.start === onset.R).map((n) => n.midi),
    L: pending.L.filter((n) => n.start === onset.L).map((n) => n.midi),
  };

  for (const hand of hands) {
    if (pending[hand].length === 0) continue;
    const key = KEY[hand];
    const reach = sectionReach(hand, next[key]);
    const dueSoon = pending[hand].filter((n) => n.start <= soon);
    if (dueSoon.every((n) => reach.has(n.midi))) continue;

    // Notes due soon count double so the section favours what's about to happen.
    const wanted = [...dueSoon.map((n) => n.midi), ...pending[hand].map((n) => n.midi)];
    const fitsWhole = bestStart(hand, [], { required: immediate[hand], fallback: next[key] });
    if (immediate[hand].every((n) => sectionReach(hand, fitsWhole).has(n))) {
      next[key] = followStart(hand, next[key], immediate[hand], wanted);
    } else {
      // Too wide for one section: anchor on the outer note this hand is responsible for.
      const outer = hand === "L" ? Math.min(...immediate[hand]) : Math.max(...immediate[hand]);
      next[key] = bestStart(hand, immediate[hand], { required: [outer], prefer: next[key], fallback: next[key] });
    }
  }

  // Hand over whatever one section can't reach to the other section, if it can take it.
  // Only for the notes due first: helping with later notes would pull a section away
  // from notes its own hand has to play sooner.
  const firstOnset = Math.min(onset.R, onset.L);
  for (const hand of hands) {
    if (Math.abs(onset[hand] - firstOnset) > 1e-9) continue;
    const missed = immediate[hand].filter((n) => !sectionReach(hand, next[KEY[hand]]).has(n));
    if (missed.length === 0) continue;
    const other = OTHER[hand];
    const otherKey = KEY[other];
    // Only the other hand's notes played at the same moment must stay under it; if it's
    // free right now it can help, and it slides back in time for its own next notes.
    const keep = hands.includes(other) && Math.abs(onset[other] - onset[hand]) < 1e-9 ? immediate[other] : [];
    const required = [...keep, ...missed];
    const candidate = bestStart(other, pending[other].map((n) => n.midi), { required, prefer: next[otherKey], fallback: next[otherKey] });
    if (required.every((n) => sectionReach(other, candidate).has(n))) next[otherKey] = candidate;
  }
  return next;
};
