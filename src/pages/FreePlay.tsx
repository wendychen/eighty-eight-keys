import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PianoKeyboard } from "@/features/keyboard/PianoKeyboard";
import { useActiveNotes } from "@/input/useActiveNotes";
import { canShiftOctave, cOf, MAX_OCTAVE, MIN_OCTAVE, shortcutLabels, startName, type LayoutId } from "@/music/keymap";
import { detectChord, midiToName, nameToMidi, PIANO_MAX, PIANO_MIN } from "@/music/theory";
import { useKeyMapping, useSettings, type OctaveSection } from "@/stores/settings";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

const RANGES = {
  full: { label: "88 keys", low: PIANO_MIN, high: PIANO_MAX },
  four: { label: "4 octaves", low: nameToMidi("C2"), high: nameToMidi("C6") },
  two: { label: "2 octaves", low: nameToMidi("C3"), high: nameToMidi("C5") },
} as const;
type RangeId = keyof typeof RANGES;

const defaultRange = (): RangeId =>
  window.innerWidth >= 1100 ? "full" : window.innerWidth >= 640 ? "four" : "two";

const FreePlay = () => {
  const active = useActiveNotes();
  // Remembered once chosen; until then it suits the screen.
  const savedRange = useSettings((s) => s.freePlayRange);
  const setRangeId = useSettings((s) => s.setFreePlayRange);
  const [initialRange] = useState<RangeId>(defaultRange);
  const rangeId: RangeId = savedRange ?? initialRange;
  const { low, high } = RANGES[rangeId];
  const { showNoteNames, setShowNoteNames, showShortcuts, setShowShortcuts, sustain, setSustain, setLayout } = useSettings();
  const mapping = useKeyMapping();
  const shortcuts = useMemo(() => (showShortcuts ? shortcutLabels(mapping) : undefined), [showShortcuts, mapping]);
  const lowestMapped = mapping.layout === "one-row" ? cOf(mapping.baseOctave) - 12 : mapping.leftStart;
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the keys you can reach from the computer keyboard in view.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const key = el.querySelector<HTMLElement>(`[data-midi="${lowestMapped}"]`);
    if (key) el.scrollTo({ left: key.offsetLeft - 40, behavior: "smooth" });
  }, [lowestMapped, rangeId]);

  const playing = [...active].sort((a, b) => a - b);
  const chord = detectChord(active);

  return (
    <div className="shell flex flex-1 flex-col gap-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="smallcaps text-sm text-muted-foreground">The open piano</p>
          <h1 className="mt-2 text-5xl font-semibold tracking-tight">Free play</h1>
          <p className="mt-1 text-muted-foreground">Play anything you like. Hold three or more keys to see the chord name.</p>
        </div>
        <ToggleGroup
          type="single"
          value={rangeId}
          onValueChange={(v) => v && setRangeId(v as RangeId)}
          className="rounded-full border p-1"
          aria-label="Keyboard size"
        >
          {(Object.keys(RANGES) as RangeId[]).map((id) => (
            <ToggleGroupItem key={id} value={id} className="h-8 rounded-full px-3 text-xs">
              {RANGES[id].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <NowPlaying notes={playing} chord={chord} />

      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="Piano (scrolls sideways)"
        className="overflow-x-auto rounded-2xl bg-piano-body p-3 pt-4 shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        
        <PianoKeyboard
          low={low}
          high={high}
          active={active}
          shortcuts={shortcuts}
          noteNames={showNoteNames ? (rangeId === "full" ? "c-only" : "all") : "none"}
          minWhiteKeyWidth={rangeId === "full" ? 22 : 34}
          className="h-56 sm:h-64"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <ToggleGroup
          type="single"
          value={mapping.layout}
          onValueChange={(v) => v && setLayout(v as LayoutId)}
          className="rounded-full border p-1"
          aria-label="Computer keyboard layout"
        >
          <ToggleGroupItem value="two-hand" className="h-8 rounded-full px-3 text-xs">
            Two-hand layout
          </ToggleGroupItem>
          <ToggleGroupItem value="one-row" className="h-8 rounded-full px-3 text-xs">
            One-row layout
          </ToggleGroupItem>
        </ToggleGroup>

        {mapping.layout === "two-hand" ? (
          <>
            <OctaveStepper section="left" label="Left hand (Z row)" start={mapping.leftStart} keys={["←", "→"]} />
            <OctaveStepper section="right" label="Right hand (Q row)" start={mapping.rightStart} keys={["↓", "↑"]} />
          </>
        ) : (
          <OctaveStepper section="base" label="Home row" start={cOf(mapping.baseOctave)} keys={["-", "="]} />
        )}

        <Button
          variant={sustain ? "default" : "outline"}
          aria-pressed={sustain}
          onPointerDown={() => setSustain(true)}
          onPointerUp={() => setSustain(false)}
          onPointerLeave={() => sustain && setSustain(false)}
          className="select-none"
        >
          Sustain pedal <Kbd className="ml-2">Space</Kbd>
        </Button>

        <div className="flex flex-wrap items-center gap-5 lg:ml-auto">
          <ToggleRow id="names" label="Note names" checked={showNoteNames} onChange={setShowNoteNames} />
          <ToggleRow id="shortcuts" label="Keyboard letters" checked={showShortcuts} onChange={setShowShortcuts} />
        </div>
      </div>

      <ShortcutGuide />
    </div>
  );
};

const NowPlaying = ({ notes, chord }: { notes: number[]; chord?: string }) => {
  // Keep the last chord on screen briefly after letting go, so there's time to read it.
  const [shown, setShown] = useState<{ notes: number[]; chord?: string }>({ notes: [] });
  useEffect(() => {
    if (notes.length) {
      setShown({ notes, chord });
      return;
    }
    const t = setTimeout(() => setShown({ notes: [] }), 1200);
    return () => clearTimeout(t);
  }, [notes.join(","), chord]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex min-h-16 items-center gap-4 border-y px-1 py-3" aria-live="polite">
      {shown.notes.length === 0 ? (
        <p className="text-muted-foreground">Press a key to start. The letters on the keys show which computer key plays each note.</p>
      ) : (
        <>
          {shown.chord && <span className="font-display text-3xl font-semibold text-primary">{shown.chord}</span>}
          <span className={cn("flex flex-wrap gap-1.5", notes.length === 0 && "opacity-50")}>
            {shown.notes.map((m) => (
              <span key={m} className="rounded-md bg-secondary px-2 py-0.5 font-mono text-sm">
                {midiToName(m)}
              </span>
            ))}
          </span>
        </>
      )}
    </div>
  );
};

const ToggleRow = ({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <div className="flex items-center gap-2">
    <Switch id={id} checked={checked} onCheckedChange={onChange} />
    <Label htmlFor={id} className="text-sm">
      {label}
    </Label>
  </div>
);

const Kbd = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <kbd className={cn("rounded border border-b-2 bg-secondary px-1.5 py-0.5 font-mono text-[11px]", className)}>{children}</kbd>
);

const OctaveStepper = ({
  section,
  label,
  start,
  keys,
}: {
  section: OctaveSection;
  label: string;
  /** Note played by the first key of the section. */
  start: number;
  keys: [string, string];
}) => {
  const shiftOctave = useSettings((s) => s.shiftOctave);
  // Same rule as the arrow keys: the home row moves between octaves 1–6; sections by exact octaves.
  const canMove = (dir: number) =>
    section === "base" ? (dir < 0 ? start > cOf(MIN_OCTAVE) : start < cOf(MAX_OCTAVE)) : canShiftOctave(start, dir);
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label={`${label}: octave down`}
        disabled={!canMove(-1)}
        onClick={() => shiftOctave(section, -1)}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <div className="min-w-32 text-center text-sm">
        <div className="font-medium">
          {label}: {startName(start)}
        </div>
        <div className="text-xs text-muted-foreground">
          <Kbd>{keys[0]}</Kbd> / <Kbd>{keys[1]}</Kbd> to shift
        </div>
      </div>
      <Button
        variant="outline"
        size="icon"
        aria-label={`${label}: octave up`}
        disabled={!canMove(1)}
        onClick={() => shiftOctave(section, 1)}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
};

const GuideRow = ({ label, keys }: { label: string; keys: string }) => (
  <p>
    <span className="inline-block w-40 font-sans">{label}</span> {keys}
  </p>
);

const ShortcutGuide = () => {
  const layout = useSettings((s) => s.layout);
  return (
    <details className="rule-double pt-4 text-sm">
      <summary className="cursor-pointer font-medium">How the computer keyboard maps to the piano</summary>
      <div className="mt-3 space-y-1 font-mono text-muted-foreground">
        {layout === "two-hand" ? (
          <>
            <GuideRow label="Right hand, black" keys="1 2 3 4 5 6 7 8 9 0 - =" />
            <GuideRow label="Right hand, white" keys="Q W E R T Y U I O P [ ]" />
            <GuideRow label="Left hand, black" keys="A S D F G H J K L ;" />
            <GuideRow label="Left hand, white" keys="Z X C V B N M , . /" />
          </>
        ) : (
          <>
            <GuideRow label="Black keys" keys="W E · T Y U · O P" />
            <GuideRow label="White keys" keys="A S D F G H J K L ; '" />
            <GuideRow label="Octave below" keys="Z X C V B N M" />
          </>
        )}
      </div>
      <p className="mt-3 text-muted-foreground">
        {layout === "two-hand"
          ? "Each hand has its own section, so you can play both at once. The letter row gives white keys; the key above and between two letters gives the black key between them, if there is one (the letters on the piano show exactly which). In songs, each section moves to follow its hand's notes, so every note you need has a key."
          : "One piano-shaped row, handy for melodies with one hand."}{" "}
        Keys follow their physical position, so this works on any keyboard layout. Plug in a MIDI keyboard and turn on
        MIDI at the top of the page to play the real thing.
      </p>
    </details>
  );
};

export default FreePlay;
