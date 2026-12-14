import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { piano } from "@/audio/engine";
import { PianoKeyboard, type KeyMark } from "@/features/keyboard/PianoKeyboard";
import { FallingNotes, type FallingNotesHandle } from "@/features/practice/FallingNotes";
import { practiceRange } from "@/features/practice/range";
import { PracticeSession, type PracticeMode, type SessionResults } from "@/features/practice/session";
import { DIFFICULTY_LABEL, getSong, SONGS } from "@/features/songs/catalog";
import { noteBus } from "@/input/noteBus";
import { useActiveNotes } from "@/input/useActiveNotes";
import type { Hand, Song } from "@/music/song";
import { midiToName } from "@/music/theory";
import { useProgress } from "@/stores/progress";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import NotFound from "./NotFound";

type Status = "ready" | "playing" | "paused" | "finished";
type HandChoice = "R" | "L" | "both";

const HAND_LIST: Record<HandChoice, Hand[]> = { R: ["R"], L: ["L"], both: ["R", "L"] };
const MODE_HELP: Record<PracticeMode, string> = {
  wait: "The song waits for you to play each note.",
  play: "The song keeps time. Play each note as it reaches the keys.",
  listen: "Sit back and hear how the song goes.",
};
const PHRASE_BARS = 4;
const WRONG_FLASH_MS = 300;
const ACCOMPANIMENT_VELOCITY = 0.55;

const Practice = () => {
  const { songId } = useParams();
  const song = songId ? getSong(songId) : undefined;
  if (!song) return <NotFound />;
  return <PracticeView key={song.id} song={song} />;
};

const PracticeView = ({ song }: { song: Song }) => {
  const twoHands = song.hands.length === 2;
  const [mode, setMode] = useState<PracticeMode>("wait");
  const [hands, setHands] = useState<HandChoice>(twoHands && song.difficulty !== "beginner" ? "both" : "R");
  const [tempo, setTempo] = useState(1);
  const [metronome, setMetronome] = useState(false);
  const [loopPhrase, setLoopPhrase] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("ready");
  const [results, setResults] = useState<SessionResults | null>(null);
  const [marks, setMarks] = useState<ReadonlyMap<number, KeyMark>>(new Map());
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState("");

  const active = useActiveNotes();
  const recordResult = useProgress((s) => s.recordResult);
  const [low, high] = useMemo(() => practiceRange(song), [song]);
  const phrases = Math.ceil(song.bars / PHRASE_BARS);
  const loop = useMemo(
    () =>
      loopPhrase === null
        ? undefined
        : { startBar: loopPhrase * PHRASE_BARS + 1, endBar: Math.min(song.bars, (loopPhrase + 1) * PHRASE_BARS) },
    [loopPhrase, song.bars],
  );

  const sessionRef = useRef<PracticeSession | null>(null);
  const canvasRef = useRef<FallingNotesHandle>(null);
  const statusRef = useRef(status);
  statusRef.current = status;
  const metronomeRef = useRef(metronome);
  metronomeRef.current = metronome;
  const tempoRef = useRef(tempo);
  tempoRef.current = tempo;
  /** midi → time the red "wrong note" flash ends */
  const wrongFlashes = useRef(new Map<number, number>());
  const viewKey = useRef("");

  /** Pushes session state into React only when it visibly changes. */
  const syncView = useCallback((s: PracticeSession) => {
    const now = performance.now();
    const next = new Map<number, KeyMark>();
    for (const n of s.soundingAuto) next.set(n.midi, { tone: "auto" });
    for (const n of s.currentTargets) next.set(n.midi, { tone: n.hand === "R" ? "right" : "left", finger: n.finger });
    for (const [midi, until] of wrongFlashes.current) {
      if (until < now) wrongFlashes.current.delete(midi);
      else next.set(midi, { tone: "wrong" });
    }
    const pct = Math.round(s.progress * 200) / 2;
    const waitingFor = s.isWaiting
      ? s.currentTargets.map((n) => midiToName(n.midi) + (n.finger ? ` (finger ${n.finger})` : "")).join(" + ")
      : "";
    const bar = Math.min(s.song.bars, Math.max(1, Math.floor(s.time / s.song.beatsPerBar) + 1));
    const status = waitingFor ? `Play ${waitingFor}` : s.time < s.startBeat ? "Get ready…" : `Bar ${bar} of ${s.song.bars}`;
    const key = [...next].map(([m, k]) => `${m}${k.tone}${k.finger ?? ""}`).join() + `|${pct}|${status}`;
    if (key === viewKey.current) return;
    viewKey.current = key;
    setMarks(next);
    setProgress(pct);
    setHint(status);
  }, []);

  const newSession = useCallback(() => {
    piano.stopAll();
    wrongFlashes.current.clear();
    const s = new PracticeSession(
      song,
      { mode, hands: HAND_LIST[hands], tempo: tempoRef.current, loop },
      {
        onAutoNote: (note, delay, duration) =>
          piano.scheduleNote(note.midi, piano.now() + delay, duration, ACCOMPANIMENT_VELOCITY),
        onBeat: (_beat, delay, isCountIn, isDownbeat) => {
          if (isCountIn || metronomeRef.current) piano.click(piano.now() + delay, isDownbeat);
        },
      },
    );
    sessionRef.current = s;
    setResults(null);
    canvasRef.current?.draw(s);
    syncView(s);
    return s;
  }, [song, mode, hands, loop, syncView]);

  // Any change of mode, hands or loop starts over.
  useEffect(() => {
    newSession();
    setStatus("ready");
  }, [newSession]);

  useEffect(() => sessionRef.current?.setTempo(tempo), [tempo]);

  // Stop sound when leaving the page.
  useEffect(() => () => piano.stopAll(), []);

  const start = useCallback(() => {
    if (statusRef.current === "finished") newSession();
    setStatus("playing");
  }, [newSession]);

  const togglePlay = useCallback(() => {
    if (statusRef.current === "playing") {
      piano.stopAll();
      setStatus("paused");
    } else start();
  }, [start]);

  const restart = useCallback(() => {
    newSession();
    setStatus("playing");
  }, [newSession]);

  // The practice clock.
  useEffect(() => {
    if (status !== "playing") return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      const s = sessionRef.current!;
      // Clamp so a stalled tab doesn't jump the song forward.
      s.advance(Math.min(0.1, (now - last) / 1000));
      last = now;
      canvasRef.current?.draw(s);
      syncView(s);
      if (s.finished) {
        setStatus("finished");
        if (mode !== "listen") {
          const r = s.results();
          setResults(r);
          if (!loop) recordResult(song.id, r);
        }
        return;
      }
      raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [status, syncView, mode, loop, song.id, recordResult]);

  // Score key presses from every input.
  useEffect(
    () =>
      noteBus.subscribe((e) => {
        const s = sessionRef.current;
        if (e.type !== "on" || !s || statusRef.current !== "playing") return;
        if (s.press(e.midi) === "wrong") wrongFlashes.current.set(e.midi, performance.now() + WRONG_FLASH_MS);
      }),
    [],
  );

  // Enter plays/pauses; pause when the tab is hidden.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Enter" || e.repeat) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      // Let Enter work normally in form fields and on ordinary buttons (Start, Restart, switches).
      if (target?.closest("input, [role=combobox], [role=option], [role=listbox]")) return;
      if (target?.closest("button, a") && !target.closest("[role=radio]")) return;
      e.preventDefault();
      togglePlay();
    };
    const onVisibility = () => {
      if (document.hidden && statusRef.current === "playing") {
        piano.stopAll();
        setStatus("paused");
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [togglePlay]);

  const nextSong = SONGS[SONGS.indexOf(song) + 1];

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-4 px-4 py-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" asChild aria-label="Back to songs">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-semibold">{song.title}</h1>
          <p className="text-sm text-muted-foreground">
            {song.composer} · {DIFFICULTY_LABEL[song.difficulty]} · {song.bpm} bpm
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={restart} aria-label="Restart">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button onClick={togglePlay} className="min-w-28">
            {status === "playing" ? (
              <>
                <Pause className="mr-1 h-4 w-4" /> Pause
              </>
            ) : (
              <>
                <Play className="mr-1 h-4 w-4" /> {status === "paused" ? "Resume" : status === "finished" ? "Again" : "Start"}
              </>
            )}
          </Button>
        </div>
      </div>

      <Controls
        song={song}
        mode={mode}
        setMode={setMode}
        hands={hands}
        setHands={setHands}
        tempo={tempo}
        setTempo={setTempo}
        metronome={metronome}
        setMetronome={setMetronome}
        loopPhrase={loopPhrase}
        setLoopPhrase={setLoopPhrase}
        phrases={phrases}
      />

      <div className="flex items-center gap-3 text-sm">
        <Progress value={progress} className="h-1.5 flex-1" aria-label="Song progress" />
        <span
          data-testid="practice-status"
          className={`w-36 truncate text-right sm:w-56 ${hint.startsWith("Play") ? "font-medium text-foreground" : "text-muted-foreground"}`}
          aria-live="polite"
        >
          {hint}
        </span>
      </div>

      <div className="relative flex h-[max(400px,calc(100dvh-17rem))] flex-col overflow-hidden rounded-2xl bg-piano-body shadow-lifted">
        <div className="flex flex-1 flex-col overflow-x-auto">
          <div className="flex min-w-fit flex-1 flex-col px-3 pb-3">
            {/* The canvas is absolutely positioned so setting its pixel size can't feed back into layout. */}
            <div className="relative min-h-[160px] flex-1">
              <FallingNotes ref={canvasRef} low={low} high={high} className="absolute inset-0 block h-full w-full" />
            </div>
            <div className="h-1 bg-gradient-to-r from-primary/0 via-primary/70 to-primary/0" />
            <PianoKeyboard
              low={low}
              high={high}
              active={active}
              marks={marks}
              noteNames="c-only"
              minWhiteKeyWidth={30}
              className="h-40 sm:h-48"
            />
          </div>
        </div>

        {status !== "playing" && (
          <Overlay
            status={status}
            results={results}
            mode={mode}
            onStart={start}
            onRestart={restart}
            nextSong={nextSong}
          />
        )}
      </div>

      <Legend twoHands={twoHands} />
    </div>
  );
};

interface ControlsProps {
  song: Song;
  mode: PracticeMode;
  setMode: (m: PracticeMode) => void;
  hands: HandChoice;
  setHands: (h: HandChoice) => void;
  tempo: number;
  setTempo: (t: number) => void;
  metronome: boolean;
  setMetronome: (m: boolean) => void;
  loopPhrase: number | null;
  setLoopPhrase: (p: number | null) => void;
  phrases: number;
}

const Controls = (p: ControlsProps) => (
  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border bg-card px-4 py-3 shadow-soft">
    <Segmented
      label="Mode"
      value={p.mode}
      onChange={(v) => p.setMode(v as PracticeMode)}
      options={[
        ["wait", "Wait for me"],
        ["play", "Play along"],
        ["listen", "Listen"],
      ]}
    />
    {p.song.hands.length === 2 && (
      <Segmented
        label="Hands"
        value={p.hands}
        onChange={(v) => p.setHands(v as HandChoice)}
        options={[
          ["R", "Right"],
          ["L", "Left"],
          ["both", "Both"],
        ]}
      />
    )}
    <div className="flex items-center gap-3">
      <Label className="text-xs text-muted-foreground">Speed</Label>
      <Slider
        aria-label="Speed"
        className="w-32"
        min={0.25}
        max={1.5}
        step={0.05}
        value={[p.tempo]}
        onValueChange={([v]) => p.setTempo(v)}
      />
      <span className="w-20 text-sm tabular-nums">
        {Math.round(p.tempo * 100)}% <span className="text-muted-foreground">· {Math.round(p.song.bpm * p.tempo)}</span>
      </span>
    </div>
    <div className="flex items-center gap-2">
      <Switch id="metronome" checked={p.metronome} onCheckedChange={p.setMetronome} />
      <Label htmlFor="metronome" className="flex items-center gap-1 text-sm">
        <Timer className="h-3.5 w-3.5" /> Metronome
      </Label>
    </div>
    {p.phrases > 1 && (
      <div className="flex items-center gap-2">
        <Label className="text-xs text-muted-foreground">Practise</Label>
        <Select
          value={p.loopPhrase === null ? "all" : String(p.loopPhrase)}
          onValueChange={(v) => p.setLoopPhrase(v === "all" ? null : Number(v))}
        >
          <SelectTrigger className="h-8 w-40" aria-label="Section to practise">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Whole song</SelectItem>
            {Array.from({ length: p.phrases }, (_, i) => (
              <SelectItem key={i} value={String(i)}>
                Loop bars {i * PHRASE_BARS + 1}–{Math.min(p.song.bars, (i + 1) * PHRASE_BARS)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    )}
  </div>
);

const Segmented = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) => (
  <div className="flex items-center gap-2">
    <span className="text-xs text-muted-foreground">{label}</span>
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(v) => v && onChange(v)}
      className="rounded-full border p-0.5"
      aria-label={label}
    >
      {options.map(([v, text]) => (
        <ToggleGroupItem key={v} value={v} className="h-7 rounded-full px-3 text-xs">
          {text}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </div>
);

const RESULT_MESSAGE = [
  "Good start! Try Wait mode or a slower speed, then go again.",
  "Nice work. A few more run-throughs and you'll have it.",
  "Great playing!",
  "Brilliant playing!",
];

const Overlay = ({
  status,
  results,
  mode,
  onStart,
  onRestart,
  nextSong,
}: {
  status: Status;
  results: SessionResults | null;
  mode: PracticeMode;
  onStart: () => void;
  onRestart: () => void;
  nextSong?: Song;
}) => {
  const navigate = useNavigate();
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/55 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-6 text-center shadow-lifted">
        {status === "finished" && results ? (
          <>
            <StarRating stars={results.stars} className="justify-center [&_svg]:h-8 [&_svg]:w-8" />
            <p className="mt-3 font-display text-4xl font-semibold">{Math.round(results.accuracy * 100)}%</p>
            <p className="mt-1 text-sm text-muted-foreground">{RESULT_MESSAGE[results.stars]}</p>
            <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
              <Stat label="Notes hit" value={`${results.hits}/${results.total}`} />
              <Stat label="Wrong keys" value={results.wrong} />
              <Stat
                label={mode === "play" ? "Timing" : "Missed"}
                value={mode === "play" ? (results.meanTimingMs !== undefined ? `±${results.meanTimingMs}ms` : "–") : results.missed}
              />
            </dl>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={onRestart}>
                <RotateCcw className="mr-1 h-4 w-4" /> Play again
              </Button>
              {nextSong && (
                <Button variant="outline" onClick={() => navigate(`/songs/${nextSong.id}`)}>
                  Next: {nextSong.title}
                </Button>
              )}
            </div>
          </>
        ) : status === "finished" ? (
          <>
            <p className="font-display text-2xl font-semibold">That's the song!</p>
            <p className="mt-1 text-sm text-muted-foreground">Ready to try it yourself? Switch to Wait for me.</p>
            <Button className="mt-5" onClick={onRestart}>
              <RotateCcw className="mr-1 h-4 w-4" /> Listen again
            </Button>
          </>
        ) : (
          <>
            <p className="font-display text-2xl font-semibold">{status === "paused" ? "Paused" : "Ready?"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {status === "paused"
                ? "Take a breath. Carry on when you're ready."
                : `${MODE_HELP[mode]} You'll get a one-bar count-in.`}
            </p>
            <Button size="lg" className="mt-5" onClick={onStart}>
              <Play className="mr-1 h-4 w-4" /> {status === "paused" ? "Resume" : "Start"}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">or press Enter</p>
          </>
        )}
      </div>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-lg bg-secondary px-2 py-2">
    <dd className="font-semibold tabular-nums">{value}</dd>
    <dt className="text-xs text-muted-foreground">{label}</dt>
  </div>
);

const Legend = ({ twoHands }: { twoHands: boolean }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
    <LegendItem className="bg-hand-right" label="Right hand" />
    {twoHands && <LegendItem className="bg-hand-left" label="Left hand" />}
    {twoHands && <LegendItem className="bg-hand-auto" label="Played for you" />}
    <LegendItem className="bg-destructive" label="Wrong key / missed" />
    <span>Numbers are fingers: 1 = thumb … 5 = little finger</span>
  </div>
);

const LegendItem = ({ className, label }: { className: string; label: string }) => (
  <span className="flex items-center gap-1.5">
    <span className={`h-2.5 w-2.5 rounded-sm ${className}`} /> {label}
  </span>
);

export default Practice;
