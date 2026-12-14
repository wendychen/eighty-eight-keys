/** Local calendar date as YYYY-MM-DD (streaks follow the learner's own day, not UTC). */
export const dayKey = (date: Date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const parseDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (key: string, n: number) => {
  const date = parseDay(key);
  date.setDate(date.getDate() + n);
  return dayKey(date);
};

/**
 * Consecutive practice days ending today. A streak stays alive until the end of
 * the day after the last practice, so not having practised *yet* today doesn't
 * reset it.
 */
export const currentStreak = (days: Iterable<string>, today = dayKey()) => {
  const set = new Set(days);
  let cursor = set.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

export const bestStreak = (days: Iterable<string>) => {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: string | undefined;
  for (const d of sorted) {
    run = prev !== undefined && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
};

/**
 * Calendar grid for the last `weeks` weeks: columns are weeks (oldest first),
 * rows are Monday…Sunday. Days after today are null.
 */
export const calendarWeeks = (weeks: number, today = dayKey()): (string | null)[][] => {
  const date = parseDay(today);
  const mondayOffset = (date.getDay() + 6) % 7;
  const firstMonday = addDays(today, -mondayOffset - (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const key = addDays(firstMonday, w * 7 + d);
      return key > today ? null : key;
    }),
  );
};
