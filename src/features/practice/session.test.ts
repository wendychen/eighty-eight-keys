import { describe, expect, it, vi } from "vitest";
import { buildSong } from "@/music/song";
import { HIT_WINDOW_SECONDS, PracticeSession, starsFor } from "./session";

// 60 bpm → one beat per second, which keeps the arithmetic readable.
const song = buildSong({
  id: "test",
  title: "Test",
  composer: "",
  difficulty: "beginner", genre: "study",
  bpm: 60,
  beatsPerBar: 2,
  description: "",
  right: "C4/1 D4 | E4/2 |",
  left: "C3/2 | G3/2 |",
});

const C4 = 60, D4 = 62, E4 = 64, C3 = 48;

/** Advances in 10 ms steps, like animation frames. */
const run = (s: PracticeSession, seconds: number) => {
  for (let t = 0; t < seconds - 1e-9; t += 0.01) s.advance(0.01);
};

describe("PracticeSession", () => {
  it("starts with a one-bar count-in", () => {
    const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 });
    expect(s.time).toBe(-2);
    const beats: [number, boolean][] = [];
    const s2 = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 }, {
      onBeat: (beat, _d, isCountIn) => beats.push([beat, isCountIn]),
    });
    run(s2, 2.5);
    expect(beats.slice(0, 3)).toEqual([[-2, true], [-1, true], [0, false]]);
  });

  describe("wait mode", () => {
    it("holds the clock at each note until it is played", () => {
      const s = new PracticeSession(song, { mode: "wait", hands: ["R"], tempo: 1 });
      run(s, 5);
      expect(s.time).toBe(0);
      expect(s.isWaiting).toBe(true);
      expect(s.currentTargets.map((n) => n.midi)).toEqual([C4]);

      expect(s.press(C4)).toBe("hit");
      run(s, 5);
      expect(s.time).toBe(1);
      expect(s.press(E4)).toBe("wrong");
      expect(s.press(D4)).toBe("hit");
      run(s, 1);
      expect(s.press(E4)).toBe("hit");
      run(s, 5);
      expect(s.finished).toBe(true);
      expect(s.results()).toMatchObject({ total: 3, hits: 3, wrong: 1, accuracy: 0.75, stars: 1 });
    });

    it("waits to play accompaniment that lands on the note being waited for", () => {
      const onAutoNote = vi.fn();
      const s = new PracticeSession(song, { mode: "wait", hands: ["R"], tempo: 1 }, { onAutoNote });
      run(s, 5);
      expect(onAutoNote).not.toHaveBeenCalled();
      s.press(C4);
      s.advance(0.01);
      expect(onAutoNote).toHaveBeenCalledWith(expect.objectContaining({ midi: C3 }), 0, 2);
    });

    it("does not count count-in presses as mistakes", () => {
      const s = new PracticeSession(song, { mode: "wait", hands: ["R"], tempo: 1 });
      expect(s.press(E4)).toBe("ignored");
      expect(s.wrong).toBe(0);
    });
  });

  describe("play mode", () => {
    it("scores presses inside the timing window and records the offset", () => {
      const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 });
      run(s, 2.05); // 50 ms late for C4
      expect(s.press(C4)).toBe("hit");
      expect(s.notes.find((n) => n.midi === C4)!.offsetMs).toBe(50);
    });

    it("marks notes missed once the window passes", () => {
      const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 });
      run(s, 2 + HIT_WINDOW_SECONDS + 0.05);
      expect(s.press(C4)).toBe("wrong");
      expect(s.notes.find((n) => n.midi === C4)!.status).toBe("missed");
    });

    it("keeps time and finishes without input", () => {
      const s = new PracticeSession(song, { mode: "play", hands: ["R", "L"], tempo: 1 });
      run(s, 7.5);
      expect(s.finished).toBe(true);
      expect(s.results()).toMatchObject({ total: 5, hits: 0, missed: 5, stars: 0 });
    });

    it("scales time with tempo", () => {
      const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 0.5 });
      run(s, 2);
      expect(s.time).toBeCloseTo(-1);
    });
  });

  it("changes tempo mid-song", () => {
    const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 });
    run(s, 1);
    s.setTempo(2);
    run(s, 1);
    expect(s.time).toBeCloseTo(1);
  });

  it("re-queues accompaniment that was scheduled ahead but silenced by a pause", () => {
    const queued: number[] = [];
    const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 }, {
      onAutoNote: (n) => queued.push(n.midi),
    });
    run(s, 1.9); // C3 at beat 0 is now queued 0.1 s ahead
    expect(queued).toEqual([C3]);
    s.rewindScheduling(); // pause
    run(s, 0.02);
    expect(queued).toEqual([C3, C3]);
    // Notes that had already started are not replayed.
    run(s, 0.5);
    s.rewindScheduling();
    run(s, 0.02);
    expect(queued).toEqual([C3, C3]);
  });

  it("plays everything automatically in listen mode", () => {
    const onAutoNote = vi.fn();
    const s = new PracticeSession(song, { mode: "listen", hands: ["R"], tempo: 1 }, { onAutoNote });
    run(s, 7.5);
    expect(onAutoNote).toHaveBeenCalledTimes(5);
    expect(s.press(C4)).toBe("ignored");
    expect(s.finished).toBe(true);
  });

  it("schedules accompaniment slightly ahead with the right delay", () => {
    const delays: number[] = [];
    const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1 }, {
      onAutoNote: (_n, delay) => delays.push(delay),
    });
    run(s, 1.9);
    expect(delays).toHaveLength(1);
    expect(delays[0]).toBeGreaterThan(0);
    expect(delays[0]).toBeLessThanOrEqual(0.15);
  });

  it("repeats a looped range and resets its notes", () => {
    const s = new PracticeSession(song, { mode: "play", hands: ["R"], tempo: 1, loop: { startBar: 2, endBar: 2 } });
    expect(s.notes.map((n) => n.midi)).toEqual([55, E4]); // bar 2 only: G3 (left) and E4 (right)
    run(s, 2);
    expect(s.press(E4)).toBe("hit");
    run(s, 2.1);
    expect(s.loops).toBe(1);
    expect(s.finished).toBe(false);
    expect(s.notes.every((n) => n.status === "pending")).toBe(true);
  });

  it("awards stars by accuracy", () => {
    expect([1, 0.95, 0.9, 0.8, 0.7, 0.6, 0.3].map(starsFor)).toEqual([3, 3, 2, 2, 1, 1, 0]);
  });
});
