import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Hand } from "lucide-react";
import { DIFFICULTY_LABEL, SONGS } from "@/features/songs/catalog";
import type { Difficulty, Song } from "@/music/song";
import { useProgress, type SongProgress } from "@/stores/progress";
import { StarRating } from "@/components/StarRating";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Filter = "all" | Difficulty;

const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  beginner: "bg-hand-left/20 text-foreground/80",
  easy: "bg-hand-right/20 text-foreground/80",
  intermediate: "bg-primary/20 text-foreground/80",
};

const Songs = () => {
  const [filter, setFilter] = useState<Filter>("all");
  const progress = useProgress((s) => s.songs);
  const songs = filter === "all" ? SONGS : SONGS.filter((s) => s.difficulty === filter);
  const next = SONGS.find((s) => (progress[s.id]?.bestStars ?? 0) < 3) ?? SONGS[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <section className="mb-10 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <p className="mb-3 font-display text-lg italic text-primary">A quiet place to learn the piano</p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            Pick a song.
            <br />
            Play it in seconds.
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Notes fall toward the keys and the song waits for you, so you can learn at your own pace. Play with
            your computer keyboard, by touch, or with a real MIDI keyboard.
          </p>
        </div>
        <Link
          to={`/songs/${next.id}`}
          className="group rounded-2xl border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lifted"
        >
          <p className="font-display text-sm italic text-muted-foreground">
            {progress[next.id] ? "Pick up where you left off" : "Your first song"}
          </p>
          <p className="mt-1 text-xl font-semibold">{next.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{next.description}</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
            Play now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Song library</h2>
        <ToggleGroup
          type="single"
          value={filter}
          onValueChange={(v) => v && setFilter(v as Filter)}
          className="rounded-full border p-1"
        >
          {(["all", "beginner", "easy", "intermediate"] as const).map((f) => (
            <ToggleGroupItem key={f} value={f} className="h-8 rounded-full px-3 text-xs">
              {f === "all" ? "All" : DIFFICULTY_LABEL[f]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {songs.map((song) => (
          <li key={song.id}>
            <SongCard song={song} progress={progress[song.id]} />
          </li>
        ))}
      </ul>
    </div>
  );
};

const SongCard = ({ song, progress }: { song: Song; progress?: SongProgress }) => (
  <Link
    to={`/songs/${song.id}`}
    className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <div className="mb-3 flex items-center justify-between">
      <Badge variant="secondary" className={cn("border-0", DIFFICULTY_CLASS[song.difficulty])}>
        {DIFFICULTY_LABEL[song.difficulty]}
      </Badge>
      <StarRating stars={progress?.bestStars ?? 0} />
    </div>
    <h3 className="text-lg font-semibold leading-snug">{song.title}</h3>
    <p className="text-sm text-muted-foreground">{song.composer}</p>
    <p className="mt-3 flex-1 text-sm text-muted-foreground">{song.description}</p>
    <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
      <span className="flex items-center gap-1">
        <Hand className="h-3.5 w-3.5" />
        {song.hands.length === 2 ? "Both hands" : "Right hand"}
      </span>
      <span>·</span>
      <span>{song.bars} bars</span>
      {progress && (
        <>
          <span>·</span>
          <span>Best {Math.round(progress.bestAccuracy * 100)}%</span>
        </>
      )}
    </div>
  </Link>
);

export default Songs;
