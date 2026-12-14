import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { AsideSection, PageIntro, WithAside } from "@/components/layout/Page";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LESSONS, UNITS } from "@/features/lessons/curriculum";
import { useProgress } from "@/stores/progress";
import { cn } from "@/lib/utils";

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

const Lessons = () => {
  const completed = useProgress((s) => s.lessons);
  const next = LESSONS.find((l) => !completed[l.id]);
  const doneCount = LESSONS.filter((l) => completed[l.id]).length;

  return (
    <div className="shell space-y-10 pt-10">
      <PageIntro eyebrow="A short course" title="Lessons">
        Ten short lessons in three units. Each one teaches one thing and ends with you playing it, on your laptop keys,
        a touchscreen or a MIDI keyboard.
      </PageIntro>

      <WithAside
        aside={
          <>
            <AsideSection title="Your course">
              <p className="font-display text-3xl tabular-nums">
                {doneCount}
                <span className="text-lg text-muted-foreground"> of {LESSONS.length} done</span>
              </p>
              <Progress
                value={(doneCount / LESSONS.length) * 100}
                className="mt-3 h-1.5"
                aria-label="Course progress"
              />
              {next ? (
                <Button asChild className="mt-5 w-full justify-between">
                  <Link to={`/lessons/${next.id}`}>
                    <span className="truncate">Next: {next.title}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </Button>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  The whole course is behind you. Time for the songs!
                </p>
              )}
            </AsideSection>
            <AsideSection title="Units">
              <ul className="space-y-2 text-sm">
                {UNITS.map((unit, u) => {
                  const inUnit = LESSONS.filter((l) => l.unit === unit);
                  const done = inUnit.filter((l) => completed[l.id]).length;
                  return (
                    <li key={unit} className="flex items-baseline justify-between gap-3">
                      <span>
                        <span className="font-display text-muted-foreground">{ROMAN[u]}.</span> {unit}
                      </span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {done}/{inUnit.length}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                About {LESSONS.reduce((m, l) => m + l.minutes, 0)} minutes in all. Lessons stay open: jump to any of
                them.
              </p>
            </AsideSection>
          </>
        }
      >
        <div className="rule-double" />
        {UNITS.map((unit, u) => (
          <section key={unit} className="mt-8 first-of-type:mt-6">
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
                      <span
                        aria-hidden="true"
                        className="mx-1 hidden flex-1 translate-y-[-0.3em] border-b border-dotted border-foreground/30 sm:block"
                      />
                      <span className="ml-auto shrink-0 text-sm tabular-nums text-muted-foreground sm:ml-0">
                        {lesson.minutes} min
                      </span>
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
      </WithAside>
    </div>
  );
};

export default Lessons;
