import { useState } from "react";
import { Link } from "react-router-dom";
import { Hand } from "lucide-react";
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
  hard: "bg-destructive/20 text-foreground/80",
};

const Songs = () => {
  const [filter, setFilter] = useState<Filter>("all");
  const progress = useProgress((s) => s.songs);
  const songs = filter === "all" ? SONGS : SONGS.filter((s) => s.difficulty === filter);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <p className="font-display text-lg italic text-primary">Pick something you love</p>
      <h1 className="mt-1 text-4xl font-semibold">Songs</h1>
      <p className="mb-8 mt-3 max-w-xl text-muted-foreground">
        {SONGS.length} pieces, from your first three notes to études that will test both hands. Every song can wait for
        you, slow down, or play one hand for you.
      </p>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{songs.length} songs</h2>
        <ToggleGroup
          type="single"
          value={filter}
          onValueChange={(v) => v && setFilter(v as Filter)}
          className="rounded-full border p-1"
        >
          {(["all", "beginner", "easy", "intermediate", "hard"] as const).map((f) => (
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
    className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-soft transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
