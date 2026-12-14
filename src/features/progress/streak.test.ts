import { describe, expect, it } from "vitest";
import { addDays, bestStreak, calendarWeeks, currentStreak, dayKey } from "./streak";

describe("streaks", () => {
  it("formats local days and does date arithmetic across months", () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("counts the current streak, staying alive until a full day is missed", () => {
    const days = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];
    expect(currentStreak(days, "2026-12-13")).toBe(4);
    expect(currentStreak(days, "2026-12-14")).toBe(4); // not practised yet today
    expect(currentStreak(days, "2026-12-15")).toBe(0); // missed the 14th
    expect(currentStreak([], "2026-12-15")).toBe(0);
  });

  it("finds the best streak", () => {
    expect(bestStreak(["2026-01-01", "2026-01-02", "2026-01-05", "2026-01-06", "2026-01-07", "2026-01-07"])).toBe(3);
    expect(bestStreak([])).toBe(0);
  });

  it("lays out a Monday-first calendar ending today", () => {
    const grid = calendarWeeks(2, "2026-12-16"); // a Wednesday
    expect(grid[0][0]).toBe("2026-12-07");
    expect(grid[1][2]).toBe("2026-12-16");
    expect(grid[1][3]).toBeNull();
  });
});
