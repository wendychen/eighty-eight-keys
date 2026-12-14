import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Portrait } from "@/components/Portrait";
import { StarRating } from "@/components/StarRating";
import { DIFFICULTY_LABEL, SONGS } from "@/features/songs/catalog";
import { surname } from "@/features/songs/portraits";
import type { Difficulty, Genre, Song } from "@/music/song";
import { useProgress, type SongProgress } from "@/stores/progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type LevelFilter = "all" | Difficulty;
type GenreFilter = "all" | Genre;

const GENRE_LABEL: Record<Genre, string> = {
  classical: "Classical",
  jazz: "Jazz & ragtime",
  pop: "Pop",
  rock: "Rock",
  traditional: "Traditional",
  study: "Studies",
};

const tabClass =
  "h-8 shrink-0 whitespace-nowrap rounded-none border-b-2 border-transparent px-2 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:border-primary data-[state=on]:bg-transparent data-[state=on]:text-foreground";

const GENRES = ["all", "classical", "jazz", "pop", "rock", "traditional", "study"] as const;
const LEVELS = ["all", "beginner", "easy", "intermediate", "hard"] as const;
const pick = <T extends string>(value: string | null, allowed: readonly T[]): T =>
  allowed.includes(value as T) ? (value as T) : allowed[0];

const Songs = () => {
  // Filters live in the address (?style=rock&level=hard): Back, reload and shared
  // links all come back to the same view.
  const [params, setParams] = useSearchParams();
  const genre: GenreFilter = pick(params.get("style"), GENRES);
  const level: LevelFilter = pick(params.get("level"), LEVELS);
  const setFilter = (key: "style" | "level", value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === "all") next.delete(key);
        else next.set(key, value);
        return next;
      },
      // Changing a tab shouldn't add a history entry for every click.
      { replace: true },
    );
  const progress = useProgress((s) => s.songs);
  const songs = useMemo(
    () => SONGS.filter((s) => (level === "all" || s.difficulty === level) && (genre === "all" || s.genre === genre)),
    [level, genre],
  );

  return (
    <div className="shell pt-10 [&>*]:max-w-5xl">
      <p className="smallcaps text-sm text-muted-foreground">The repertoire</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">Songs</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        {SONGS.length} pieces. The classics, rags and old songs are complete, taken note for note from public-domain
        editions; the modern jazz, pop and rock pieces are written for this app. Every one can wait for you, slow down, or play a hand for you.
      </p>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-1 border-b">
        <ToggleGroup type="single" value={genre} onValueChange={(v) => v && setFilter("style", v)} aria-label="Style" className="-mb-px max-w-full justify-start gap-3 overflow-x-auto [scrollbar-width:none]">
          {GENRES.map((g) => (
            <ToggleGroupItem key={g} value={g} className={tabClass}>
              {g === "all" ? "Everything" : GENRE_LABEL[g]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup type="single" value={level} onValueChange={(v) => v && setFilter("level", v)} aria-label="Level" className="-mb-px max-w-full justify-start gap-3 overflow-x-auto [scrollbar-width:none]">
          {LEVELS.map((l) => (
            <ToggleGroupItem key={l} value={l} className={tabClass}>
              {l === "all" ? "Any level" : DIFFICULTY_LABEL[l]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {songs.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Nothing at that level in this style yet.</p>
      ) : (
        <ol>
          {songs.map((song) => (
            <li key={song.id} className="border-b">
              <SongRow song={song} number={SONGS.indexOf(song) + 1} progress={progress[song.id]} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

const SongRow = ({ song, number, progress }: { song: Song; number: number; progress?: SongProgress }) => (
  <Link
    to={`/songs/${song.id}`}
    className="group grid grid-cols-[3rem_1fr] items-center gap-x-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[3.25rem_3.5rem_1fr_auto]"
  >
    <span className="hidden whitespace-nowrap text-right font-display text-sm tabular-nums text-muted-foreground sm:block">No. {number}</span>
    <Portrait composer={song.composer} genre={song.genre} title={song.title} className="aspect-[4/5] w-12 sm:w-14" />
    <span className="min-w-0">
      <span className="block font-display text-xl leading-snug group-hover:text-primary">{song.title}</span>
      <span className="line-clamp-2 text-sm text-muted-foreground sm:line-clamp-1">
        <span className="smallcaps">{surname(song.composer)}</span>
        <span className="mx-1.5">·</span>
        {song.description}
      </span>
    </span>
    <span className="col-start-2 mt-2 flex items-center gap-4 text-sm text-muted-foreground sm:col-start-auto sm:mt-0 sm:flex-col sm:items-end sm:gap-1">
      <span>
        {DIFFICULTY_LABEL[song.difficulty]} · {song.bars} bars
      </span>
      <StarRating stars={progress?.bestStars ?? 0} />
    </span>
  </Link>
);

export default Songs;
