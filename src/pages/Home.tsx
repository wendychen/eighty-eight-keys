import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Portrait } from "@/components/Portrait";
import { getLesson, LESSONS } from "@/features/lessons/curriculum";
import { useProgressSummary } from "@/features/progress/useProgressSummary";
import { portraitFor, surname } from "@/features/songs/portraits";
import { DIFFICULTY_LABEL, getSong, SONGS } from "@/features/songs/catalog";
import type { Song } from "@/music/song";
import { useProgress } from "@/stores/progress";

/** The next piece worth playing, preferring one with a portrait for the frontispiece. */
const nextPiece = (stars: Record<string, { bestStars: number } | undefined>): Song =>
  SONGS.find((s) => (stars[s.id]?.bestStars ?? 0) < 3 && portraitFor(s.composer)) ?? SONGS[0];

const Home = () => {
  const { last, lessons, songs } = useProgress();
  const summary = useProgressSummary();
  const nextLesson = LESSONS.find((l) => !lessons[l.id]);
  const returning = Boolean(last) || Object.keys(lessons).length > 0 || Object.keys(songs).length > 0;

  const lastSong = last?.kind === "song" ? getSong(last.id) : undefined;
  const lastLesson = last?.kind === "lesson" ? getLesson(last.id) : undefined;
  // The programme continues from the last song, whatever it is…
  const featured = lastSong ?? nextPiece(songs);
  // …but the frontispiece only ever shows a real composer portrait.
  const showLast = Boolean(lastSong && portraitFor(lastSong.composer));
  const frontispiece = showLast ? lastSong! : nextPiece(songs);
  const portrait = portraitFor(frontispiece.composer);

  // Tonight's programme: what to do next, in order.
  const programme = [
    lastLesson && !lessons[lastLesson.id]
      ? { to: `/lessons/${lastLesson.id}`, kind: "Lesson", title: lastLesson.title, note: "pick up where you left off" }
      : nextLesson
        ? { to: `/lessons/${nextLesson.id}`, kind: "Lesson", title: nextLesson.title, note: nextLesson.summary }
        : undefined,
    { to: `/songs/${featured.id}`, kind: "Piece", title: featured.title, note: `${featured.composer} · ${DIFFICULTY_LABEL[featured.difficulty]}` },
    ...SONGS.filter((s) => s.id !== featured.id && (songs[s.id]?.bestStars ?? 0) < 3 && s.genre === "rock")
      .slice(0, 1)
      .map((s) => ({ to: `/songs/${s.id}`, kind: "Something louder", title: s.title, note: s.description })),
    { to: "/play", kind: "Free play", title: "The open piano", note: "All 88 keys, chord names as you play." },
  ].filter(Boolean) as { to: string; kind: string; title: string; note: string }[];

  return (
    <div className="shell pt-10">
      <section className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
        <div className="max-w-xl">
          <p className="smallcaps text-sm text-muted-foreground">Eighty-Eight Keys · The practice room</p>
          <h1 className="mt-3 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            {returning ? "Welcome back." : "Pick a piece. Play it tonight."}
          </h1>
          <div className="staff mt-6 h-[29px] w-40" aria-hidden="true" />
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Notes fall toward the keys and the music waits for you. Work through the lessons, or open any of{" "}
            {SONGS.length} pieces, from Mary's little lamb to Debussy, Joplin and a twelve-bar boogie, on your laptop,
            your phone or a real keyboard.
          </p>
          {returning && (
            <p className="mt-6 border-y py-3 text-sm">
              <Ledger value={`${summary.streak}`} label={summary.streak === 1 ? "day in a row" : "days in a row"} />
              <Ledger value={`${summary.stars}`} label={`of ${summary.maxStars} stars`} />
              <Ledger value={`${summary.lessonsDone}/${summary.lessonsTotal}`} label="lessons" last />
            </p>
          )}
        </div>

        <Link to={`/songs/${frontispiece.id}`} className="group block w-56 justify-self-center focus-visible:outline-none md:mr-[3px] md:w-64 md:justify-self-end">
          <Portrait composer={frontispiece.composer} shape="plate" className="aspect-[4/5] w-full transition-transform duration-500 motion-safe:group-hover:-rotate-1" />
          <span className="mt-3 block text-center">
            <span className="smallcaps block text-xs text-muted-foreground">{showLast ? "Last played" : "Up next"}</span>
            <span className="block font-display text-xl leading-snug group-hover:text-primary group-focus-visible:underline">
              {frontispiece.title}
            </span>
            <span className="block text-sm text-muted-foreground">
              {surname(frontispiece.composer)}
              {portrait && <span className="sr-only">. Portrait: {portrait.credit}</span>}
            </span>
          </span>
        </Link>
      </section>

      <section className="mt-14">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">Tonight's programme</h2>
          <Link to="/songs" className="text-sm text-primary underline-offset-4 hover:underline">
            The full repertoire
          </Link>
        </div>
        <ol className="rule-double mt-3">
          {programme.map((item, i) => (
            <li key={item.to} className="border-b">
              <Link
                to={item.to}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[3rem_10rem_1fr_auto]"
              >
                <span className="font-display text-2xl text-muted-foreground">{["I", "II", "III", "IV", "V"][i]}.</span>
                <span className="smallcaps hidden text-xs text-muted-foreground sm:block">{item.kind}</span>
                <span className="min-w-0">
                  <span className="block font-display text-xl leading-snug group-hover:text-primary">{item.title}</span>
                  <span className="block truncate text-sm text-muted-foreground">{item.note}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

const Ledger = ({ value, label, last }: { value: string; label: string; last?: boolean }) => (
  <span className={last ? "" : "mr-5 border-r pr-5"}>
    <span className="font-display text-xl tabular-nums">{value}</span> <span className="text-muted-foreground">{label}</span>
  </span>
);

export default Home;
