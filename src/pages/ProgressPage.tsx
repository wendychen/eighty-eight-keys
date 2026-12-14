import { Link } from "react-router-dom";
import { LESSONS } from "@/features/lessons/curriculum";
import { PracticeCalendar, StatRow } from "@/features/progress/ProgressStats";
import { DIFFICULTY_LABEL, SONGS } from "@/features/songs/catalog";
import { useProgress } from "@/stores/progress";
import { StarRating } from "@/components/StarRating";

const dateFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

const ProgressPage = () => {
  const songs = useProgress((s) => s.songs);
  const lessons = useProgress((s) => s.lessons);
  const played = SONGS.filter((s) => songs[s.id]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10">
      <div>
        <p className="font-display text-lg italic text-primary">Little by little</p>
        <h1 className="mt-1 text-4xl font-semibold">Your progress</h1>
      </div>

      <StatRow />
      <PracticeCalendar />

      <section className="rounded-2xl border bg-card p-5 shadow-soft">
        <h2 className="mb-4 text-xl font-semibold">Songs</h2>
        {played.length === 0 ? (
          <p className="text-muted-foreground">
            No songs finished yet. <Link className="text-primary underline-offset-4 hover:underline" to="/songs">Pick one to start</Link>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Song</th>
                  <th className="py-2 pr-4 font-medium">Level</th>
                  <th className="py-2 pr-4 font-medium">Best</th>
                  <th className="py-2 pr-4 text-right font-medium">Accuracy</th>
                  <th className="py-2 pr-4 text-right font-medium">Plays</th>
                  <th className="py-2 text-right font-medium">Last played</th>
                </tr>
              </thead>
              <tbody>
                {played.map((s) => {
                  const p = songs[s.id];
                  return (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-2.5 pr-4">
                        <Link to={`/songs/${s.id}`} className="font-medium hover:text-primary">
                          {s.title}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{DIFFICULTY_LABEL[s.difficulty]}</td>
                      <td className="py-2.5 pr-4">
                        <StarRating stars={p.bestStars} />
                      </td>
                      <td className="py-2.5 pr-4 text-right tabular-nums">{Math.round(p.bestAccuracy * 100)}%</td>
                      <td className="py-2.5 pr-4 text-right tabular-nums">{p.plays}</td>
                      <td className="py-2.5 text-right text-muted-foreground">{dateFmt.format(new Date(p.lastPlayedAt))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-soft">
        <h2 className="mb-4 text-xl font-semibold">Lessons</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {LESSONS.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 rounded-lg px-1 py-1">
              <Link to={`/lessons/${l.id}`} className={lessons[l.id] ? "font-medium hover:text-primary" : "text-muted-foreground hover:text-foreground"}>
                {l.title}
              </Link>
              <span className="text-xs text-muted-foreground">
                {lessons[l.id] ? `Done ${dateFmt.format(new Date(lessons[l.id]))}` : "Not yet"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default ProgressPage;
