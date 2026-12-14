import { Link } from "react-router-dom";
import { ArrowRight, Check, Clock } from "lucide-react";
import { LESSONS, UNITS } from "@/features/lessons/curriculum";
import { useProgress } from "@/stores/progress";
import { cn } from "@/lib/utils";

const Lessons = () => {
  const completed = useProgress((s) => s.lessons);
  const next = LESSONS.find((l) => !completed[l.id]);
  const doneCount = LESSONS.filter((l) => completed[l.id]).length;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <p className="font-display text-lg italic text-primary">Step by step</p>
      <h1 className="mt-1 text-4xl font-semibold">Lessons</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Short lessons that each teach one thing and end with you playing. {doneCount} of {LESSONS.length} done.
      </p>

      {UNITS.map((unit, u) => (
        <section key={unit} className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">
            <span className="mr-2 text-muted-foreground">Unit {u + 1}</span>
            {unit}
          </h2>
          <ol className="space-y-3">
            {LESSONS.filter((l) => l.unit === unit).map((lesson) => {
              const n = LESSONS.indexOf(lesson) + 1;
              const done = Boolean(completed[lesson.id]);
              const isNext = lesson === next;
              return (
                <li key={lesson.id}>
                  <Link
                    to={`/lessons/${lesson.id}`}
                    className={cn(
                      "group flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isNext && "border-primary/50 ring-1 ring-primary/30",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold",
                        done ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="h-5 w-5" aria-label="Completed" /> : n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{lesson.title}</span>
                      <span className="block text-sm text-muted-foreground">{lesson.summary}</span>
                    </span>
                    <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                      <Clock className="h-3.5 w-3.5" /> {lesson.minutes} min
                    </span>
                    {isNext && (
                      <span className="hidden rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground sm:inline">
                        Up next
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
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
