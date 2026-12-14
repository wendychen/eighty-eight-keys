import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, Music, Piano } from "lucide-react";
import { getLesson, LESSONS } from "@/features/lessons/curriculum";
import { StatRow } from "@/features/progress/ProgressStats";
import { DIFFICULTY_LABEL, getSong, SONGS } from "@/features/songs/catalog";
import { useProgress } from "@/stores/progress";

const Home = () => {
  const { last, lessons, songs } = useProgress();
  const nextLesson = LESSONS.find((l) => !lessons[l.id]);
  const returning = Boolean(last) || Object.keys(lessons).length > 0 || Object.keys(songs).length > 0;

  // "Continue" points at whatever was opened last.
  const lastSong = last?.kind === "song" ? getSong(last.id) : undefined;
  const lastLesson = last?.kind === "lesson" ? getLesson(last.id) : undefined;
  const continueCard = lastSong
    ? { to: `/songs/${lastSong.id}`, eyebrow: "Pick up where you left off", title: lastSong.title, text: `${lastSong.composer} · ${DIFFICULTY_LABEL[lastSong.difficulty]}` }
    : lastLesson && !lessons[lastLesson.id]
      ? { to: `/lessons/${lastLesson.id}`, eyebrow: "Pick up where you left off", title: lastLesson.title, text: lastLesson.summary }
      : nextLesson
        ? { to: `/lessons/${nextLesson.id}`, eyebrow: returning ? "Your next lesson" : "Start here", title: nextLesson.title, text: nextLesson.summary }
        : { to: "/songs", eyebrow: "You've finished every lesson", title: "Choose a song", text: "Try something from the intermediate or hard shelf." };

  const featured = SONGS.filter((s) => (songs[s.id]?.bestStars ?? 0) < 3).slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10">
      <section className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <p className="font-display text-lg italic text-primary">A calm place to learn the piano</p>
          <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">
            {returning ? (
              <>
                Welcome back.
                <br />
                Ready to play?
              </>
            ) : (
              <>
                Pick a song.
                <br />
                Play it in seconds.
              </>
            )}
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Notes fall toward the keys and the music waits for you. Learn with short lessons or jump straight into a song,
            using your computer keyboard, a touchscreen or a MIDI keyboard.
          </p>
        </div>
        <Link
          to={continueCard.to}
          className="group rounded-2xl border border-primary/30 bg-card p-6 shadow-soft transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <p className="font-display text-sm italic text-muted-foreground">{continueCard.eyebrow}</p>
          <p className="mt-1 text-2xl font-semibold">{continueCard.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{continueCard.text}</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
            Continue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      {returning && <StatRow />}

      <section className="grid gap-4 sm:grid-cols-3">
        <PathCard to="/lessons" icon={GraduationCap} title="Lessons" text={`${LESSONS.length} short lessons, from finding middle C to playing in time.`} />
        <PathCard to="/songs" icon={Music} title="Songs" text={`${SONGS.length} pieces from beginner to hard, with fingering.`} />
        <PathCard to="/play" icon={Piano} title="Free play" text="A full 88-key piano that names the chords you play." />
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">Try next</h2>
          <Link to="/songs" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            All songs
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3">
          {featured.map((s) => (
            <li key={s.id}>
              <Link
                to={`/songs/${s.id}`}
                className="block h-full rounded-2xl border bg-card p-5 shadow-soft transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <p className="text-xs text-muted-foreground">{DIFFICULTY_LABEL[s.difficulty]}</p>
                <p className="mt-1 font-display text-lg font-semibold">{s.title}</p>
                <p className="text-sm text-muted-foreground">{s.composer}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

const PathCard = ({ to, icon: Icon, title, text }: { to: string; icon: typeof Music; title: string; text: string }) => (
  <Link
    to={to}
    className="group rounded-2xl border bg-card p-5 shadow-soft transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
      <Icon className="h-5 w-5" />
    </span>
    <p className="mt-3 text-lg font-semibold">{title}</p>
    <p className="mt-1 text-sm text-muted-foreground">{text}</p>
  </Link>
);

export default Home;
