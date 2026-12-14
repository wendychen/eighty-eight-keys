import { PIANO_MAX, PIANO_MIN, midiToFrequency, pitchClass, octaveOf } from "@/music/theory";

/**
 * Piano sound engine.
 *
 * - One shared AudioContext, created lazily and resumed on the first user
 *   gesture (browsers keep contexts created earlier suspended).
 * - Salamander Grand Piano samples every three semitones, pitch-shifted to the
 *   notes in between. Until they load (or if they fail) a small additive synth
 *   is used so the piano is never silent.
 * - Short release envelopes instead of hard stops, so key-up never clicks.
 * - Sustain pedal: released notes keep ringing until the pedal lifts.
 */

export type LoadState = "idle" | "loading" | "ready" | "failed";

interface Voice {
  midi: number;
  gain: GainNode;
  sources: AudioScheduledSourceNode[];
  ended: boolean;
}

const SAMPLE_BASE_URL = `${import.meta.env.BASE_URL}samples/piano/`;
const SAMPLE_STEP = 3;
const RELEASE_TIME_CONSTANT = 0.08;
const SYNTH_RELEASE_TIME_CONSTANT = 0.05;

/** Samples exist for A0, C1, D#1, F#1, A1 … C8. */
export const SAMPLE_NOTES: number[] = (() => {
  const notes: number[] = [];
  for (let m = PIANO_MIN; m <= PIANO_MAX; m += SAMPLE_STEP) notes.push(m);
  return notes;
})();

const SAMPLE_FILE_NAMES: Record<number, string> = { 0: "C", 3: "Ds", 6: "Fs", 9: "A" };
export const sampleFileName = (midi: number) => `${SAMPLE_FILE_NAMES[pitchClass(midi)]}${octaveOf(midi)}.mp3`;

/** Nearest sampled note, used as the source for `midi`. */
export const nearestSample = (midi: number) => {
  const clamped = Math.min(PIANO_MAX, Math.max(PIANO_MIN, midi));
  const steps = Math.round((clamped - PIANO_MIN) / SAMPLE_STEP);
  return PIANO_MIN + steps * SAMPLE_STEP;
};

/** Perceptual mapping from 0–1 velocity to gain. */
const velocityToGain = (velocity: number) => 0.15 + 0.85 * Math.pow(Math.min(1, Math.max(0, velocity)), 1.6);

class PianoEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffers = new Map<number, AudioBuffer>();
  private loadPromise: Promise<void> | null = null;
  private loadState: LoadState = "idle";
  private loadListeners = new Set<(state: LoadState) => void>();

  /** Voices started by noteOn, keyed by note, until noteOff. */
  private held = new Map<number, Voice>();
  /** Voices whose key was released while the pedal was down. */
  private sustained = new Set<Voice>();
  /** Voices started by scheduleNote, so stopAll() can silence them. */
  private scheduled = new Set<Voice>();
  private pedal = false;
  private volume = 0.8;

  /** Returns the context, creating it if needed. Call from a user gesture to unlock audio. */
  context(): AudioContext {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor({ latencyHint: "interactive" });
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.ratio.value = 4;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** Current audio clock in seconds. */
  now() {
    return this.context().currentTime;
  }

  getLoadState() {
    return this.loadState;
  }

  onLoadStateChange(listener: (state: LoadState) => void) {
    this.loadListeners.add(listener);
    return () => this.loadListeners.delete(listener);
  }

  private setLoadState(state: LoadState) {
    this.loadState = state;
    this.loadListeners.forEach((l) => l(state));
  }

  /** Starts downloading samples. Safe to call repeatedly. */
  load(): Promise<void> {
    if (this.loadPromise) return this.loadPromise;
    const ctx = this.context();
    this.setLoadState("loading");
    this.loadPromise = Promise.allSettled(
      SAMPLE_NOTES.map(async (midi) => {
        const res = await fetch(SAMPLE_BASE_URL + sampleFileName(midi));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await ctx.decodeAudioData(await res.arrayBuffer());
        this.buffers.set(midi, buffer);
      }),
    ).then((results) => {
      const failed = results.filter((r) => r.status === "rejected").length;
      // Pitch-shifting covers small gaps; only give up if most samples are missing.
      this.setLoadState(failed > SAMPLE_NOTES.length / 2 ? "failed" : "ready");
    });
    return this.loadPromise;
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.02);
  }

  /** Starts a note now and holds it until noteOff. */
  noteOn(midi: number, velocity = 0.8) {
    const existing = this.held.get(midi);
    if (existing) this.release(existing, this.now());
    this.held.set(midi, this.startVoice(midi, velocity, this.now()));
  }

  noteOff(midi: number) {
    const voice = this.held.get(midi);
    if (!voice) return;
    this.held.delete(midi);
    if (this.pedal) this.sustained.add(voice);
    else this.release(voice, this.now());
  }

  setSustain(down: boolean) {
    this.pedal = down;
    if (!down) {
      const t = this.now();
      this.sustained.forEach((v) => this.release(v, t));
      this.sustained.clear();
    }
  }

  /** Plays a note at an exact audio-clock time, for song playback. */
  scheduleNote(midi: number, startTime: number, duration: number, velocity = 0.7) {
    const voice = this.startVoice(midi, velocity, startTime);
    this.scheduled.add(voice);
    this.release(voice, startTime + duration);
    voice.sources[0].addEventListener("ended", () => this.scheduled.delete(voice));
  }

  /** Metronome tick. */
  click(time: number, accent = false) {
    const ctx = this.context();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = accent ? 1760 : 1320;
    gain.gain.setValueAtTime(accent ? 0.35 : 0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(gain).connect(this.master!);
    osc.start(time);
    osc.stop(time + 0.06);
  }

  /** Silences everything immediately (e.g. when leaving a song). */
  stopAll() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const v of [...this.held.values(), ...this.sustained, ...this.scheduled]) {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setTargetAtTime(0, t, 0.02);
      v.sources.forEach((s) => {
        try {
          s.stop(t + 0.1);
        } catch {
          /* source scheduled in the future and never started */
        }
      });
    }
    this.held.clear();
    this.sustained.clear();
    this.scheduled.clear();
  }

  private startVoice(midi: number, velocity: number, time: number): Voice {
    const ctx = this.context();
    const gain = ctx.createGain();
    gain.connect(this.master!);
    const peak = velocityToGain(velocity);

    const sampleMidi = nearestSample(midi);
    const buffer = this.buffers.get(sampleMidi);
    let sources: AudioScheduledSourceNode[];

    if (buffer) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = Math.pow(2, (midi - sampleMidi) / 12);
      gain.gain.setValueAtTime(peak, time);
      src.connect(gain);
      src.start(time);
      sources = [src];
    } else {
      sources = this.synthVoice(ctx, gain, midi, peak, time);
    }

    const voice: Voice = { midi, gain, sources, ended: false };
    sources[0].addEventListener("ended", () => {
      voice.ended = true;
      gain.disconnect();
    });
    return voice;
  }

  /** Fallback: a few decaying partials, brighter and shorter in the treble. */
  private synthVoice(ctx: AudioContext, out: GainNode, midi: number, peak: number, time: number) {
    const freq = midiToFrequency(midi);
    const decay = Math.max(0.6, 4 - (midi - PIANO_MIN) / 30);
    const partials = [
      { ratio: 1, level: 1, type: "triangle" as OscillatorType },
      { ratio: 2, level: 0.35, type: "sine" as OscillatorType },
      { ratio: 3, level: 0.12, type: "sine" as OscillatorType },
    ];
    out.gain.setValueAtTime(0, time);
    out.gain.linearRampToValueAtTime(peak * 0.5, time + 0.005);
    out.gain.exponentialRampToValueAtTime(0.001, time + decay);
    return partials.map(({ ratio, level, type }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq * ratio;
      g.gain.value = level;
      osc.connect(g).connect(out);
      osc.start(time);
      osc.stop(time + decay);
      return osc;
    });
  }

  private release(voice: Voice, time: number) {
    if (voice.ended) return;
    const isSample = voice.sources[0] instanceof AudioBufferSourceNode;
    const tc = isSample ? RELEASE_TIME_CONSTANT : SYNTH_RELEASE_TIME_CONSTANT;
    const param = voice.gain.gain;
    // Hold the current level (mid-decay for the synth) rather than jumping back to the peak.
    if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(time);
    else param.cancelScheduledValues(time);
    param.setTargetAtTime(0, time, tc);
    voice.sources.forEach((s) => {
      try {
        s.stop(time + tc * 8);
      } catch {
        /* already stopped */
      }
    });
  }
}

export const piano = new PianoEngine();
