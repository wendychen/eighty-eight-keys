import { Link } from "react-router-dom";
import { LESSONS } from "@/features/lessons/curriculum";
import { PracticeCalendar, StatRow } from "@/features/progress/ProgressStats";
import { DIFFICULTY_LABEL, SONGS } from "@/features/songs/catalog";
import { useProgress } from "@/stores/progress";
import { StarRating } from "@/components/StarRating";
import { AsideSection, PageIntro, WithAside } from "@/components/layout/Page";

const dateFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

const ProgressPage = () => {
  const songs = useProgress((s) => s.songs);
  const lessons = useProgress((s) => s.lessons);
  const played = SONGS.filter((s) => songs[s.id]);

  return (
    <div className="shell space-y-10 py-10">
      <PageIntro eyebrow="Little by little" title="Your progress" />

      <StatRow />

      <WithAside
        aside={
          <>
            <PracticeCalendar />
            <AsideSection title="Lessons" className="mt-8">
              <ul className="space-y-1.5 text-sm">
                {LESSONS.map((l) => (
                  <li key={l.id} className="flex items-baseline justify-between gap-3">
                    <Link
                      to={`/lessons/${l.id}`}
                      className={
                        lessons[l.id] ? "font-medium hover:text-primary" : "text-muted-foreground hover:text-foreground"
                      }
                    >
                      {l.title}
                    </Link>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {lessons[l.id] ? `Done ${dateFmt.format(new Date(lessons[l.id]))}` : "Not yet"}
                    </span>
                  </li>
                ))}
              </ul>
            </AsideSection>
          </>
        }
      >
        <section className="rule-double pt-4">
          <h2 className="mb-4 font-display text-2xl">Songs you've played</h2>
          {played.length === 0 ? (
            <p className="text-muted-foreground">
              No songs finished yet.{" "}
              <Link className="text-primary underline underline-offset-4" to="/songs">
                Pick one to start
              </Link>
              .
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
                        <td className="py-2.5 text-right text-muted-foreground">
                          {dateFmt.format(new Date(p.lastPlayedAt))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </WithAside>
    </div>
  );
};

export default ProgressPage;
