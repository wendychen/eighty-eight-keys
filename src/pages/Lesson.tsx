import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, Play, RotateCcw } from "lucide-react";
import { PianoKeyboard, type KeyMark } from "@/features/keyboard/PianoKeyboard";
import { getLesson, LESSONS } from "@/features/lessons/curriculum";
import { describeKey, parseTarget, prettyNote } from "@/features/lessons/targets";
import type { ChordStep, FindStep, Lesson, LessonStep, PlayStep, ReadStep } from "@/features/lessons/types";
import { PracticeStage } from "@/features/practice/PracticeStage";
import { practiceRange } from "@/features/practice/range";
import { usePractice } from "@/features/practice/usePractice";
import { noteBus } from "@/input/noteBus";
import { useActiveNotes } from "@/input/useActiveNotes";
import { DEFAULT_LEFT_START, DEFAULT_RIGHT_START, shortcutLabels } from "@/music/keymap";

/** Read, find and chord steps describe keys from middle C: use the default placement. */
const useDefaultKeyPlacement = () =>
  useEffect(
    () => useSettings.getState().setTwoHandStarts({ leftStart: DEFAULT_LEFT_START, rightStart: DEFAULT_RIGHT_START }),
    [],
  );
import { buildSong } from "@/music/song";
import { nameToMidi, snapRangeToWhiteKeys } from "@/music/theory";
import { useProgress } from "@/stores/progress";
import { useKeyMapping, useSettings } from "@/stores/settings";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BackButton } from "@/components/layout/BackButton";
import { AsideSection, WithAside } from "@/components/layout/Page";
import NotFound from "./NotFound";

const DEFAULT_RANGE: [string, string] = ["C3", "C6"];
const FLASH_MS = 500;

const LessonPage = () => {
  const { lessonId } = useParams();
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  if (!lesson) return <NotFound />;
  return <LessonPlayer key={lesson.id} lesson={lesson} />;
};

const LessonPlayer = ({ lesson }: { lesson: Lesson }) => {
  // The step lives in the address (?step=3, 1-based) so Back and reload return to it.
  const [params, setParams] = useSearchParams();
  const requested = Number(params.get("step") ?? "1") - 1;
  const index = Number.isInteger(requested) && requested >= 0 && requested < lesson.steps.length ? requested : 0;
  const setIndex = useCallback(
    (update: (i: number) => number) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("step", String(update(index) + 1));
          return next;
        },
        { replace: true },
      ),
    [setParams, index],
  );
  const [stepDone, setStepDone] = useState(false);
  const [finished, setFinished] = useState(false);
  const completeLesson = useProgress((s) => s.completeLesson);
  const touch = useProgress((s) => s.touch);
  const step = lesson.steps[index];
  const isLast = index === lesson.steps.length - 1;

  useEffect(() => touch("lesson", lesson.id), [touch, lesson.id]);
  // Put the learner's own laptop-key placement back when they leave the lesson.
  useEffect(() => () => useSettings.getState().restoreHomeStarts(), []);

  const next = useCallback(() => {
    if (isLast) {
      completeLesson(lesson.id);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setStepDone(false);
    }
  }, [isLast, completeLesson, lesson.id, setIndex]);

  // Enter continues once a step is done (play steps use Enter for start/pause instead).
  useEffect(() => {
    if (!stepDone || step.kind === "play" || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Enter" && !e.repeat && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepDone, step.kind, finished, next]);

  const markDone = useCallback(() => setStepDone(true), []);
  const nextLesson = LESSONS[LESSONS.indexOf(lesson) + 1];

  return (
    <div className="shell flex flex-1 flex-col gap-6 py-6">
      <div className="flex items-center gap-3 border-b pb-4">
        <BackButton fallback="/lessons" label="Back" />
        <div className="min-w-0 flex-1">
          <p className="smallcaps text-xs text-muted-foreground">
            Lesson {LESSONS.indexOf(lesson) + 1} of {LESSONS.length} · {lesson.unit}
          </p>
          <h1 className="truncate text-3xl font-semibold tracking-tight">{lesson.title}</h1>
        </div>
        <ol className="flex items-center gap-1.5" aria-label={`Step ${index + 1} of ${lesson.steps.length}`}>
          {lesson.steps.map((_, i) => (
            <li
              key={i}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index && !finished ? "w-6 bg-primary" : "w-2",
                i < index || finished ? "bg-primary/60" : i > index && "bg-border",
              )}
            />
          ))}
        </ol>
      </div>

      {finished ? (
        <LessonComplete lesson={lesson} nextLesson={nextLesson} />
      ) : (
        <WithAside hideAsideOnMobile aside={<LessonOutline lesson={lesson} index={index} />}>
          <div className="flex flex-col gap-5">
            <StepView key={index} step={step} lessonId={lesson.id} index={index} onDone={markDone} />
            <div className="flex items-center justify-end gap-3">
              {!stepDone && step.kind !== "read" && (
                <button
                  type="button"
                  onClick={next}
                  className="rounded text-sm text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Skip this step
                </button>
              )}
              <Button onClick={next} disabled={!stepDone} size="lg">
                {isLast ? "Finish lesson" : "Continue"} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        </WithAside>
      )}
    </div>
  );
};

const STEP_KIND: Record<LessonStep["kind"], string> = { read: "Read", find: "Find", chord: "Chord", play: "Play" };

/** One line per step: what it asks of you. */
const stepSummary = (step: LessonStep) => (step.kind === "read" ? step.title : step.prompt);

/** The lesson at a glance, beside the current step. */
const LessonOutline = ({ lesson, index }: { lesson: Lesson; index: number }) => (
  <AsideSection title="In this lesson">
    <ol className="space-y-3 text-sm">
      {lesson.steps.map((step, i) => (
        <li key={i} aria-current={i === index ? "step" : undefined} className="flex gap-3">
          <span
            className={cn(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] tabular-nums",
              i < index
                ? "bg-primary text-primary-foreground"
                : i === index
                  ? "ring-2 ring-primary"
                  : "bg-secondary text-muted-foreground",
            )}
          >
            {i < index ? <Check className="h-3 w-3" /> : i + 1}
          </span>
          <span className={cn("min-w-0", i === index ? "text-foreground" : "text-muted-foreground")}>
            <span className="smallcaps mr-1.5 text-[11px]">{STEP_KIND[step.kind]}</span>
            {stepSummary(step)}
          </span>
        </li>
      ))}
    </ol>
    <p className="mt-5 text-xs text-muted-foreground">About {lesson.minutes} minutes.</p>
  </AsideSection>
);

interface StepProps<S extends LessonStep> {
  step: S;
  onDone: () => void;
}

const StepView = ({ step, lessonId, index, onDone }: StepProps<LessonStep> & { lessonId: string; index: number }) => {
  switch (step.kind) {
    case "read":
      return <ReadView step={step} onDone={onDone} />;
    case "find":
      return <FindView step={step} onDone={onDone} />;
    case "chord":
      return <ChordView step={step} onDone={onDone} />;
    case "play":
      return <PlayView step={step} onDone={onDone} songId={`${lessonId}-${index}`} />;
  }
};

/** Keyboard for read / find / chord steps, with computer-key labels if enabled. */
const LessonKeyboard = ({
  range = DEFAULT_RANGE,
  marks,
}: {
  range?: [string, string];
  marks?: ReadonlyMap<number, KeyMark>;
}) => {
  const active = useActiveNotes();
  const mapping = useKeyMapping();
  const showShortcuts = useSettings((s) => s.showShortcuts);
  const shortcuts = useMemo(() => (showShortcuts ? shortcutLabels(mapping) : undefined), [showShortcuts, mapping]);
  const [low, high] = snapRangeToWhiteKeys(nameToMidi(range[0]), nameToMidi(range[1]));
  return (
    <div
      tabIndex={0}
      aria-label="Piano (scrolls sideways on small screens)"
      className="overflow-x-auto rounded-2xl bg-piano-body p-3 shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <PianoKeyboard
        low={low}
        high={high}
        active={active}
        marks={marks}
        shortcuts={shortcuts}
        noteNames="c-only"
        minWhiteKeyWidth={30}
        className="h-48 sm:h-56"
      />
    </div>
  );
};

const Prompt = ({ children, done }: { children: React.ReactNode; done?: boolean }) => (
  <div className="flex items-start gap-3 border-y py-5">
    <span
      className={cn(
        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors",
        done ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
      )}
    >
      {done ? <Check className="h-3.5 w-3.5" /> : <Play className="h-3 w-3" />}
    </span>
    <div className="min-w-0 flex-1 text-lg">{children}</div>
  </div>
);

/** Replaces "{key:C4}" with the computer key that plays C4 in the current layout. */
const useKeyText = () => {
  const mapping = useKeyMapping();
  return useCallback(
    (text: string) => {
      const labels = shortcutLabels(mapping);
      return text.replace(/\{key:([A-G][#b]?-?\d)\}/g, (_, note: string) => {
        const label = labels.get(nameToMidi(note));
        return label ? `“${label}”` : "(not on your keyboard right now)";
      });
    },
    [mapping],
  );
};

const ReadView = ({ step, onDone }: StepProps<ReadStep>) => {
  useEffect(onDone, [onDone]);
  useDefaultKeyPlacement();
  const keyText = useKeyText();
  const marks = useMemo(
    () => new Map((step.highlight ?? []).map((n) => [nameToMidi(n), { tone: "right" as const }])),
    [step.highlight],
  );
  return (
    <>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold">{step.title}</h2>
        <div className="mt-3 space-y-3 text-muted-foreground">
          {step.body.map((p, i) => (
            <p key={i} className="leading-relaxed">
              {keyText(p)}
            </p>
          ))}
        </div>
      </div>
      <LessonKeyboard range={step.range} marks={marks} />
    </>
  );
};

/** Short-lived key colours for right/wrong feedback. */
const useFlashes = () => {
  const [flashes, setFlashes] = useState<ReadonlyMap<number, KeyMark>>(new Map());
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const flash = useCallback((midi: number, tone: KeyMark["tone"]) => {
    setFlashes((prev) => new Map(prev).set(midi, { tone }));
    timers.current.push(
      window.setTimeout(
        () =>
          setFlashes((prev) => {
            const nextMap = new Map(prev);
            nextMap.delete(midi);
            return nextMap;
          }),
        FLASH_MS,
      ),
    );
  }, []);
  return [flashes, flash] as const;
};

const FindView = ({ step, onDone }: StepProps<FindStep>) => {
  useDefaultKeyPlacement();
  const targets = useMemo(() => step.targets.map(parseTarget), [step.targets]);
  const [found, setFound] = useState<number[]>([]);
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);
  const [flashes, flash] = useFlashes();
  const foundRef = useRef(found);
  foundRef.current = found;
  const done = found.length === targets.length;

  useEffect(() => {
    if (done) onDone();
  }, [done, onDone]);

  useEffect(
    () =>
      noteBus.subscribe((e) => {
        if (e.type !== "on") return;
        const sofar = foundRef.current;
        if (sofar.length >= targets.length) return;
        const target = targets[sofar.length];
        if (target.matches(e.midi) && !(step.distinct && sofar.includes(e.midi))) {
          // Update the ref now: a chord's notes can arrive before React re-renders.
          foundRef.current = [...sofar, e.midi];
          setFound(foundRef.current);
          setMessage({ text: `Yes, that's ${describeKey(e.midi)}!`, good: true });
          flash(e.midi, "right");
        } else {
          const already = step.distinct && sofar.includes(e.midi);
          setMessage({
            text: already
              ? "You've found that one. Try a different one."
              : `That's ${describeKey(e.midi)}. Look for ${target.label}.`,
            good: false,
          });
          flash(e.midi, "wrong");
        }
      }),
    [targets, step.distinct, flash],
  );

  // Found keys stay softly marked so the learner can see what they've done.
  const marks = useMemo(() => {
    const m = new Map<number, KeyMark>(found.map((midi) => [midi, { tone: "left" }]));
    flashes.forEach((v, k) => m.set(k, v));
    return m;
  }, [found, flashes]);

  return (
    <>
      <Prompt done={done}>
        <p>{step.prompt}</p>
        {targets.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {targets.map((t, i) => (
              <span
                key={i}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                  i < found.length
                    ? "bg-primary text-primary-foreground"
                    : i === found.length
                      ? "bg-secondary ring-2 ring-primary/40"
                      : "bg-secondary text-muted-foreground",
                )}
              >
                {t.label}
              </span>
            ))}
          </div>
        )}
        <p
          aria-live="polite"
          className={cn("mt-2 min-h-6 text-sm", message?.good ? "text-success" : "text-muted-foreground")}
        >
          {message?.text}
        </p>
      </Prompt>
      <LessonKeyboard range={step.range} marks={marks} />
    </>
  );
};

const ChordView = ({ step, onDone }: StepProps<ChordStep>) => {
  useDefaultKeyPlacement();
  const active = useActiveNotes();
  const notes = useMemo(() => step.notes.map(nameToMidi), [step.notes]);
  const [done, setDone] = useState(false);
  const held = notes.filter((n) => active.has(n)).length;

  useEffect(() => {
    if (!done && held === notes.length) {
      setDone(true);
      onDone();
    }
  }, [held, notes.length, done, onDone]);

  const marks = useMemo(() => new Map(notes.map((n) => [n, { tone: "right" as const }])), [notes]);
  return (
    <>
      <Prompt done={done}>
        <p>{step.prompt}</p>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {done
            ? "Lovely, that's the chord!"
            : `${step.notes.map(prettyNote).join(" · ")}. Holding ${held} of ${notes.length}.`}
        </p>
      </Prompt>
      <LessonKeyboard range={step.range} marks={marks} />
    </>
  );
};

const PlayView = ({ step, onDone, songId }: StepProps<PlayStep> & { songId: string }) => {
  const song = useMemo(
    () =>
      buildSong({
        id: songId,
        title: "",
        composer: "",
        difficulty: "beginner",
        genre: "study",
        description: "",
        bpm: step.bpm,
        beatsPerBar: step.beatsPerBar,
        right: step.right,
        left: step.left,
      }),
    [step, songId],
  );
  const [low, high] = useMemo(() => practiceRange(song), [song]);
  const mode = step.mode ?? "wait";
  const { status, results, marks, hint, waitBeat, canvasRef, shortcuts, start, restart } = usePractice(
    song,
    { mode, hands: step.hands ?? ["R"], tempo: 1, metronome: mode === "play" },
    (r) => {
      if (r && r.stars >= 1) onDone();
    },
    { restoreKeys: false },
  );
  const passed = results !== null && results.stars >= 1;

  return (
    <>
      <Prompt done={passed}>
        <p>{step.prompt}</p>
        <p
          className="mt-1 min-h-5 text-sm text-muted-foreground"
          aria-live="polite"
          data-testid="practice-status"
          data-beat={waitBeat}
        >
          {status === "playing"
            ? hint
            : mode === "play"
              ? "The metronome counts you in for one bar."
              : "The music waits for each note."}
        </p>
      </Prompt>
      <PracticeStage
        low={low}
        high={high}
        marks={marks}
        shortcuts={shortcuts}
        canvasRef={canvasRef}
        className="h-[420px]"
        overlay={
          status !== "playing" && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/55 p-4 backdrop-blur-[3px]">
              <div className="w-full max-w-xs rounded-2xl border bg-card p-6 text-center shadow-lifted">
                {status === "finished" && results ? (
                  <>
                    <StarRating stars={results.stars} className="justify-center [&_svg]:h-7 [&_svg]:w-7" />
                    <p className="mt-2 font-display text-3xl font-semibold">{Math.round(results.accuracy * 100)}%</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {passed ? "Well done! Continue when you're ready." : "Almost. Give it another go."}
                    </p>
                    <Button className="mt-4" variant={passed ? "outline" : "default"} onClick={restart}>
                      <RotateCcw className="mr-1 h-4 w-4" /> Play again
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="font-display text-xl font-semibold">
                      {status === "paused" ? "Paused" : "Ready when you are"}
                    </p>
                    <Button className="mt-4" size="lg" onClick={start}>
                      <Play className="mr-1 h-4 w-4" /> {status === "paused" ? "Resume" : "Start"}
                    </Button>
                    <p className="mt-2 text-xs text-muted-foreground">or press Enter</p>
                  </>
                )}
              </div>
            </div>
          )
        }
      />
    </>
  );
};

const LessonComplete = ({ lesson, nextLesson }: { lesson: Lesson; nextLesson?: Lesson }) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lifted">
      <Check className="h-8 w-8" />
    </span>
    <h2 className="text-3xl font-semibold">Lesson complete</h2>
    <p className="max-w-md text-muted-foreground">
      You finished “{lesson.title}”.{" "}
      {nextLesson ? `Next up: ${nextLesson.title}.` : "That's the whole course. Time to play some songs!"}
    </p>
    <div className="mt-2 flex flex-wrap justify-center gap-3">
      {nextLesson ? (
        <Button asChild size="lg">
          {/* Replace this lesson so Back returns to where the learner came from, not the finished lesson. */}
          <Link to={`/lessons/${nextLesson.id}`} replace>
            Next lesson <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      ) : (
        <Button asChild size="lg">
          <Link to="/songs">Browse songs</Link>
        </Button>
      )}
      <Button asChild variant="outline" size="lg">
        <Link to="/lessons">All lessons</Link>
      </Button>
    </div>
  </div>
);

export default LessonPage;
