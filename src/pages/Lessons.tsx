import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { LESSONS, UNITS } from "@/features/lessons/curriculum";
import { useProgress } from "@/stores/progress";
import { cn } from "@/lib/utils";

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

const Lessons = () => {
  const completed = useProgress((s) => s.lessons);
  const next = LESSONS.find((l) => !completed[l.id]);
  const doneCount = LESSONS.filter((l) => completed[l.id]).length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-10">
      <p className="smallcaps text-sm text-muted-foreground">A short course</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">Lessons</h1>
      <p className="mt-4 text-muted-foreground">
        Each lesson teaches one thing and ends with you playing it. {doneCount} of {LESSONS.length} done
        {next ? `; next is “${next.title}”.` : ". The whole course is behind you."}
      </p>

      <div className="rule-double mt-8" />
      {UNITS.map((unit, u) => (
        <section key={unit} className="mt-8">
          <h2 className="flex items-baseline gap-3 text-2xl font-semibold">
            <span className="font-display text-muted-foreground">{ROMAN[u]}.</span>
            {unit}
          </h2>
          <ol className="mt-3">
            {LESSONS.filter((l) => l.unit === unit).map((lesson) => {
              const n = LESSONS.indexOf(lesson) + 1;
              const done = Boolean(completed[lesson.id]);
              const isNext = lesson === next;
              return (
                <li key={lesson.id}>
                  <Link
                    to={`/lessons/${lesson.id}`}
                    className="group flex items-baseline gap-3 rounded-sm py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="w-6 shrink-0 text-right tabular-nums text-muted-foreground">{n}</span>
                    <span className="min-w-0">
                      <span className={cn("font-display text-lg group-hover:text-primary", isNext && "text-primary")}>
                        {lesson.title}
                      </span>
                      {isNext && <span className="smallcaps ml-2 text-xs text-primary">up next</span>}
                      <span className="block text-sm text-muted-foreground">{lesson.summary}</span>
                    </span>
                    {/* Dotted leader, as in a printed table of contents */}
                    <span aria-hidden="true" className="mx-1 hidden flex-1 translate-y-[-0.3em] border-b border-dotted border-foreground/30 sm:block" />
                    <span className="ml-auto shrink-0 text-sm tabular-nums text-muted-foreground sm:ml-0">{lesson.minutes} min</span>
                    <span className="w-5 shrink-0 self-center">
                      {done && <Check className="h-4 w-4 text-primary" aria-label="Completed" />}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
};

export default Lessons;
