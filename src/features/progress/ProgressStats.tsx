import { useMemo } from "react";
import { Flame, GraduationCap, Star, Trophy } from "lucide-react";
import { SONGS } from "@/features/songs/catalog";
import { useProgress } from "@/stores/progress";
import { cn } from "@/lib/utils";
import { calendarWeeks, dayKey } from "./streak";
import { useProgressSummary } from "./useProgressSummary";

/** Headline numbers. Values in text ink; the icon carries the accent. */
export const StatTile = ({
  icon: Icon,
  label,
  value,
  detail,
  className,
}: {
  icon: typeof Flame;
  label: string;
  value: string | number;
  detail?: string;
  className?: string;
}) => (
  <div className={cn("border-t-2 border-foreground/70 pt-3", className)}>
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      {label}
    </div>
    <p className="mt-1 font-display text-4xl tabular-nums tracking-tight">{value}</p>
    {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
  </div>
);

export const StatRow = () => {
  const s = useProgressSummary();
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
      <StatTile
        icon={Flame}
        label="Current streak"
        value={`${s.streak} ${s.streak === 1 ? "day" : "days"}`}
        detail={s.practisedToday ? "You've practised today" : s.streak > 0 ? "Practise today to keep it going" : "Finish a song or lesson to start one"}
      />
      <StatTile icon={Trophy} label="Best streak" value={`${s.best} ${s.best === 1 ? "day" : "days"}`} />
      <StatTile icon={Star} label="Stars earned" value={s.stars} detail={`of ${s.maxStars} across ${SONGS.length} songs`} />
      <StatTile icon={GraduationCap} label="Lessons" value={`${s.lessonsDone}/${s.lessonsTotal}`} detail="completed" />
    </div>
  );
};

const WEEKS = 16;
const WEEKDAYS = ["Mon", "", "Wed", "", "Fri", "", ""];
const fmt = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
const monthFmt = new Intl.DateTimeFormat(undefined, { month: "short" });
const toDate = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Practice calendar: one cell per day for the last 16 weeks, filled when you
 * finished a song or lesson that day. Each cell has its own label/tooltip.
 */
export const PracticeCalendar = () => {
  const practiceDays = useProgress((s) => s.practiceDays);
  const practised = useMemo(() => new Set(practiceDays), [practiceDays]);
  const weeks = useMemo(() => calendarWeeks(WEEKS), []);
  const today = dayKey();
  const count = weeks.flat().filter((d) => d && practised.has(d)).length;

  return (
    <figure className="rule-double pt-3">
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="smallcaps text-xs font-medium text-muted-foreground">Practice calendar</span>
        <span className="text-xs text-muted-foreground">
          {count} {count === 1 ? "day" : "days"} in {WEEKS} weeks
        </span>
      </figcaption>
      <div className="overflow-x-auto">
        <div
          className="inline-grid grid-flow-col gap-[3px]"
          style={{ gridTemplateRows: "16px repeat(7, 14px)", gridTemplateColumns: `32px repeat(${WEEKS}, 14px)` }}
        >
          <span />
          {WEEKDAYS.map((d, i) => (
            <span key={i} className="pr-2 text-[10px] leading-[14px] text-muted-foreground">
              {d}
            </span>
          ))}
          {weeks.map((week, w) => {
            const first = week[0]!;
            const month = (i: number) => toDate(weeks[i][0]!).getMonth();
            // Label a column when its month starts; skip the first column if its month ends next week.
            const showMonth = w === 0 ? weeks.length > 1 && month(1) === month(0) : month(w) !== month(w - 1);
            return [
              <span key={`m${w}`} className="h-4 overflow-visible whitespace-nowrap text-[10px] text-muted-foreground">
                {showMonth ? monthFmt.format(toDate(first)) : ""}
              </span>,
              ...week.map((day, d) =>
                day === null ? (
                  <span key={`${w}-${d}`} className="h-[14px] w-[14px]" />
                ) : (
                  <span
                    key={day}
                    role="img"
                    tabIndex={0}
                    title={`${fmt.format(toDate(day))}: ${practised.has(day) ? "practised" : "no practice"}`}
                    aria-label={`${fmt.format(toDate(day))}: ${practised.has(day) ? "practised" : "no practice"}`}
                    className={cn(
                      "h-[14px] w-[14px] rounded-[4px] outline-none transition-transform hover:scale-125 focus-visible:ring-2 focus-visible:ring-ring",
                      practised.has(day) ? "bg-primary" : "bg-secondary",
                      day === today && "ring-1 ring-foreground/40",
                    )}
                  />
                ),
              ),
            ];
          })}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-secondary" /> No practice
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-primary" /> Practised
        </span>
      </div>
    </figure>
  );
};
