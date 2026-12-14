import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronDown, Pause, Play, RotateCcw, SlidersHorizontal, Timer } from "lucide-react";
import { PracticeStage } from "@/features/practice/PracticeStage";
import { practiceRange } from "@/features/practice/range";
import type { PracticeMode, SessionResults } from "@/features/practice/session";
import { usePractice, type PracticeStatus } from "@/features/practice/usePractice";
import { builtSong, DIFFICULTY_LABEL, getSong, loadSong, SONGS } from "@/features/songs/catalog";
import type { Hand, Song, SongInfo } from "@/music/song";
import { useProgress } from "@/stores/progress";
import { Portrait } from "@/components/Portrait";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import NotFound from "./NotFound";
import { BackButton } from "@/components/layout/BackButton";

type Status = PracticeStatus;
type HandChoice = "R" | "L" | "both";

const HAND_LIST: Record<HandChoice, Hand[]> = { R: ["R"], L: ["L"], both: ["R", "L"] };
const MODE_HELP: Record<PracticeMode, string> = {
  wait: "The song waits for you to play each note.",
  play: "The song keeps time. Play each note as it reaches the keys.",
  listen: "Sit back and hear how the song goes.",
};
const PHRASE_BARS = 4;

const Practice = () => {
  const { songId } = useParams();
  const info = songId ? getSong(songId) : undefined;
  const { song, failed, retry } = useLoadedSong(info?.id);
  if (!info) return <NotFound />;
  if (song?.id === info.id) return <PracticeView key={song.id} song={song} />;
  return <SongLoading info={info} failed={failed} onRetry={retry} />;
};

/** The song with its notes: imported scores download them on first open. */
const useLoadedSong = (id: string | undefined) => {
  const [state, setState] = useState<{ song?: Song; failedId?: string }>(() => ({ song: id ? builtSong(id) : undefined }));
  useEffect(() => {
    if (!id) return;
    let current = true;
    loadSong(id).then(
      (song) => current && setState({ song }),
      () => current && setState({ failedId: id }),
    );
    return () => {
      current = false;
    };
  }, [id]);
  return {
    song: state.song?.id === id ? state.song : id ? builtSong(id) : undefined,
    failed: state.failedId === id,
    // Browsers remember a failed module download for the life of the page, so a retry
    // has to reload it.
    retry: () => window.location.reload(),
  };
};

const SongLoading = ({ info, failed, onRetry }: { info: SongInfo; failed: boolean; onRetry: () => void }) => (
  <div className="shell flex flex-1 flex-col gap-3 py-4">
    <div className="flex items-center gap-3">
      <BackButton fallback="/songs" label="Back" />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-3xl font-semibold tracking-tight">{info.title}</h1>
        <p className="text-sm text-muted-foreground">
          {info.composer} · {DIFFICULTY_LABEL[info.difficulty]} · {info.bars} bars
        </p>
      </div>
    </div>
    <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed p-8 text-center" role="status">
      {failed ? (
        <>
          <p className="max-w-md text-muted-foreground">
            Couldn't load this song's notes. If you're offline, this piece hasn't been saved on this device yet.
          </p>
          <Button onClick={onRetry}>Try again</Button>
        </>
      ) : (
        <p className="text-muted-foreground">Loading the notes…</p>
      )}
    </div>
  </div>
);

const PracticeView = ({ song }: { song: Song }) => {
  const twoHands = song.hands.length === 2;
  const [mode, setMode] = useState<PracticeMode>("wait");
  const [hands, setHands] = useState<HandChoice>(twoHands && song.difficulty !== "beginner" ? "both" : "R");
  const [tempo, setTempo] = useState(1);
  const [metronome, setMetronome] = useState(false);
  const [loopPhrase, setLoopPhrase] = useState<number | null>(null);

  const recordResult = useProgress((s) => s.recordResult);
  const touch = useProgress((s) => s.touch);
  useEffect(() => touch("song", song.id), [touch, song.id]);
  const [low, high] = useMemo(() => practiceRange(song), [song]);
  const phrases = Math.ceil(song.bars / PHRASE_BARS);
  const loop = useMemo(
    () =>
      loopPhrase === null
        ? undefined
        : { startBar: loopPhrase * PHRASE_BARS + 1, endBar: Math.min(song.bars, (loopPhrase + 1) * PHRASE_BARS) },
    [loopPhrase, song.bars],
  );

  const { status, results, marks, progress, hint, waitBeat, canvasRef, shortcuts, start, togglePlay, restart } = usePractice(
    song,
    { mode, hands: HAND_LIST[hands], tempo, metronome, loop },
    (r) => {
      if (r && !loop) recordResult(song.id, r);
    },
  );

  const nextSong = SONGS[SONGS.indexOf(song) + 1];

  return (
    <div className="shell flex flex-1 flex-col gap-3 py-4 md:h-[calc(100dvh-3.75rem)] md:min-h-[520px] md:flex-none">
      <div className="flex flex-wrap items-center gap-3">
        <BackButton fallback="/songs" label="Back" />
        <div className="hidden shrink-0 sm:block">
          <Portrait composer={song.composer} genre={song.genre} title={song.title} className="aspect-[4/5] w-11 text-lg" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-3xl font-semibold tracking-tight">{song.title}</h1>
          <p className="text-sm text-muted-foreground">
            {song.composer} · {DIFFICULTY_LABEL[song.difficulty]} · {song.bars} bars
            {song.source && (
              <span className="hidden sm:inline">
                {" · "}
                <a
                  href={song.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline-offset-4 hover:text-foreground hover:underline"
                  title={[song.source.credit, song.source.license].filter(Boolean).join(" · ")}
                >
                  Score: {song.source.name} ({song.source.license})
                </a>
              </span>
            )}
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
          data-beat={waitBeat}
          className={`w-36 truncate text-right sm:w-56 ${hint.startsWith("Play") ? "font-medium text-foreground" : "text-muted-foreground"}`}
          aria-live="polite"
        >
          {hint}
        </span>
      </div>

      <PracticeStage
        low={low}
        high={high}
        marks={marks}
        shortcuts={shortcuts}
        canvasRef={canvasRef}
        className="h-[max(360px,calc(100dvh-15rem))] md:h-auto md:min-h-0 md:flex-1"
        overlay={
          status !== "playing" && (
            <Overlay
              status={status}
              results={results}
              mode={mode}
              onStart={start}
              onRestart={restart}
              nextSong={nextSong}
            />
          )
        }
      />

      <Legend twoHands={twoHands} />
    </div>
  );
};

interface ControlsProps {
  song: SongInfo;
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

const MODE_LABEL: Record<PracticeMode, string> = { wait: "Wait for me", play: "Play along", listen: "Listen" };

/** On phones the options fold away behind a summary button so the keys fit on screen. */
const Controls = (p: ControlsProps) => {
  const [open, setOpen] = useState(false);
  const summary = [
    MODE_LABEL[p.mode],
    p.song.hands.length === 2 ? { R: "right hand", L: "left hand", both: "both hands" }[p.hands] : null,
    `${Math.round(p.tempo * 100)}% speed`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="border-y">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="practice-options"
        className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <span className="flex items-center gap-2 font-medium">
          <SlidersHorizontal className="h-4 w-4 text-primary" /> Practice options
        </span>
        <span className="truncate text-muted-foreground">{summary}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      <div id="practice-options" className={cn("border-t px-4 py-3 md:block md:border-t-0", open ? "block" : "hidden")}>
        <ControlsBody {...p} />
      </div>
    </div>
  );
};

const ControlsBody = (p: ControlsProps) => (
  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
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
  nextSong?: SongInfo;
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
                <Button variant="outline" onClick={() => navigate(`/songs/${nextSong.id}`, { replace: true })}>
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
  <div data-testid="practice-legend" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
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
