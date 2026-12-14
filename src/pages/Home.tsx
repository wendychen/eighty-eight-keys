import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Portrait } from "@/components/Portrait";
import { Button } from "@/components/ui/button";
import { getLesson, LESSONS } from "@/features/lessons/curriculum";
import { HeroDemo } from "@/features/practice/HeroDemo";
import { useProgressSummary } from "@/features/progress/useProgressSummary";
import { DIFFICULTY_LABEL, getSong, SONGS } from "@/features/songs/catalog";
import { portraitFor, surname } from "@/features/songs/portraits";
import type { Genre } from "@/music/song";
import { useProgress } from "@/stores/progress";

/** One well-known piece per composer, for the repertoire strip (real portraits only). */
const SHOWCASE = ["fur-elise", "prelude-in-c", "the-entertainer", "clair-de-lune", "raindrop-prelude", "gymnopedie-1"];

const STYLE_LINKS: { genre: Genre; label: string }[] = [
  { genre: "classical", label: "Classical" },
  { genre: "jazz", label: "Jazz & ragtime" },
  { genre: "pop", label: "Pop" },
  { genre: "rock", label: "Rock" },
  { genre: "traditional", label: "Traditional" },
];

const HOW_IT_WORKS = [
  { title: "Pick a piece", text: `A five-minute lesson, or one of ${SONGS.length} songs from first-day beginner to hard.` },
  { title: "Follow the falling notes", text: "Coloured bars fall onto the key to press, with the finger to use. The song waits for you." },
  {
    title: "Play it your way",
    text: "On your laptop keys, a touchscreen or a MIDI piano. Slow it down, loop a phrase, or let one hand be played for you.",
  },
];

const Home = () => {
  const { last, lessons, songs } = useProgress();
  const summary = useProgressSummary();
  const nextLesson = LESSONS.find((l) => !lessons[l.id]);
  const returning = Boolean(last) || Object.keys(lessons).length > 0 || Object.keys(songs).length > 0;

  const lastSong = last?.kind === "song" ? getSong(last.id) : undefined;
  const lastLesson = last?.kind === "lesson" ? getLesson(last.id) : undefined;

  // The one thing to do next.
  const continueTo = lastSong
    ? { to: `/songs/${lastSong.id}`, label: `Continue: ${lastSong.title}` }
    : lastLesson && !lessons[lastLesson.id]
      ? { to: `/lessons/${lastLesson.id}`, label: `Continue: ${lastLesson.title}` }
      : nextLesson
        ? { to: `/lessons/${nextLesson.id}`, label: returning ? `Next lesson: ${nextLesson.title}` : "Start the first lesson" }
        : { to: "/songs", label: "Choose a song" };

  // Tonight's programme: what to do next, in order.
  const featured = lastSong ?? SONGS.find((s) => (songs[s.id]?.bestStars ?? 0) < 3) ?? SONGS[0];
  const programme = [
    nextLesson && { to: `/lessons/${nextLesson.id}`, kind: "Lesson", title: nextLesson.title, note: nextLesson.summary },
    { to: `/songs/${featured.id}`, kind: "Piece", title: featured.title, note: `${featured.composer} · ${DIFFICULTY_LABEL[featured.difficulty]}` },
    ...SONGS.filter((s) => s.id !== featured.id && (songs[s.id]?.bestStars ?? 0) < 3 && (s.genre === "rock" || s.genre === "pop"))
      .slice(0, 1)
      .map((s) => ({ to: `/songs/${s.id}`, kind: "Something modern", title: s.title, note: s.description })),
    { to: "/play", kind: "Free play", title: "The open piano", note: "All 88 keys, with chord names as you play." },
  ].filter(Boolean) as { to: string; kind: string; title: string; note: string }[];

  const showcase = SHOWCASE.map((id) => getSong(id)!).filter((s) => portraitFor(s.composer));

  return (
    <div className="shell pt-10">
      {/* What this is, in one look: the promise on the left, the product on the right. */}
      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
        <div>
          <p className="smallcaps text-sm text-muted-foreground">Free piano lessons in your browser</p>
          <h1 className="mt-3 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            {returning ? "Welcome back." : "Learn piano by playing real songs."}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {returning
              ? `Pick up where you left off, or try something new from ${SONGS.length} pieces.`
              : `Notes fall toward the keys and the song waits for you to play each one. Start with a five-minute lesson, or jump straight into Ode to Joy, a Joplin rag, a rock riff or Clair de Lune.`}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to={continueTo.to}>
                <span className="max-w-[18rem] truncate">{continueTo.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/songs">Browse {SONGS.length} songs</Link>
            </Button>
          </div>
          {returning ? (
            <p className="mt-7 border-y py-3 text-sm">
              <Ledger value={`${summary.streak}`} label={summary.streak === 1 ? "day in a row" : "days in a row"} />
              <Ledger value={`${summary.stars}`} label={`of ${summary.maxStars} stars`} />
              <Ledger value={`${summary.lessonsDone}/${summary.lessonsTotal}`} label="lessons" last />
            </p>
          ) : (
            <p className="mt-7 text-sm text-muted-foreground">
              Play on your laptop keyboard, a touchscreen or a MIDI piano <span aria-hidden="true">·</span> no sign-up{" "}
              <span aria-hidden="true">·</span> works offline
            </p>
          )}
        </div>

        <figure className="min-w-0">
          <HeroDemo />
          <figcaption className="mt-3 text-sm text-muted-foreground">
            A live preview: <span className="text-foreground">Ode to Joy</span>, played for you. When it's your turn, the
            music waits until you press each key. Blue is the right hand, gold the left; numbers are fingers.
          </figcaption>
        </figure>
      </section>

      <section className="mt-16" aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="text-2xl font-semibold">
          How it works
        </h2>
        <ol className="rule-double mt-3 grid gap-8 pt-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="font-display text-3xl leading-none text-muted-foreground">{["I", "II", "III"][i]}.</span>
              <span>
                <span className="block font-display text-xl">{step.title}</span>
                <span className="mt-1 block text-muted-foreground">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">{returning ? "Tonight's programme" : "Where to start"}</h2>
          <Link to="/lessons" className="text-sm text-primary underline-offset-4 hover:underline">
            All lessons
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

      <section className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-semibold">From the repertoire</h2>
          <nav aria-label="Browse by style" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {STYLE_LINKS.map(({ genre, label }) => (
              <Link
                key={genre}
                to={`/songs?style=${genre}`}
                className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
              >
                {label} <span className="tabular-nums">{SONGS.filter((s) => s.genre === genre).length}</span>
              </Link>
            ))}
          </nav>
        </div>
        <ul className="rule-double mt-3 grid grid-cols-2 gap-x-6 gap-y-8 pt-6 sm:grid-cols-3 lg:grid-cols-6">
          {showcase.map((song) => (
            <li key={song.id}>
              <Link to={`/songs/${song.id}`} className="group block focus-visible:outline-none">
                <Portrait
                  composer={song.composer}
                  shape="plate"
                  className="aspect-[4/5] w-full transition-transform duration-500 motion-safe:group-hover:-rotate-1"
                />
                <span className="mt-3 block font-display text-lg leading-snug group-hover:text-primary group-focus-visible:underline">
                  {song.title}
                </span>
                <span className="smallcaps block text-xs text-muted-foreground">{surname(song.composer)}</span>
              </Link>
            </li>
          ))}
        </ul>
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
