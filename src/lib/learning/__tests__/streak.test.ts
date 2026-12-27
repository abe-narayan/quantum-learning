import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clearDevice, collectBackup, importBackup } from "../backup";
import { dayFromString, dayOf, dayString, weekStartOf } from "../days";
import { changeGoal, DEFAULT_PREFS, goalForWeek, parsePrefs, type LearningPrefs } from "../prefs";
import {
  computeStreak,
  historyDays,
  isBack,
  lastWeekSentence,
  parseStudyDays,
  recordStudyDay,
  serializeStudyDays,
  STUDY_DAYS_KEY,
  weekSentence,
} from "../streak";

const day = (date: string) => dayFromString(date)!;
// A Monday well before New Year, so that the long runs below cross it.
const START = day("2026-11-02");
const goal = (weeklyGoalDays: number): LearningPrefs => ({ ...DEFAULT_PREFS, weeklyGoalDays });

/** Study days from one number per week: how many days, from Monday on. */
function weeks(...perWeek: number[]): Set<number> {
  return new Set(perWeek.flatMap((n, w) => Array.from({ length: n }, (_, i) => START + 7 * w + i)));
}
/** The Wednesday of week `n`, where `weeks(...)` week 0 is the first. */
const wednesday = (n: number) => START + 7 * n + 2;
/** The streak on Wednesday of the week after the listed ones. */
const after = (...perWeek: number[]) => computeStreak(weeks(...perWeek), wednesday(perWeek.length), goal(3));

describe("dates", () => {
  it("round-trips a day number", () => {
    expect(dayString(day("2026-12-31") + 1)).toBe("2027-01-01");
    expect(dayString(day("2028-02-28") + 1)).toBe("2028-02-29");
  });

  it("refuses what is not a date", () => {
    for (const bad of ["2026-02-30", "2026-13-01", "26-12-2026", "today", ""]) expect(dayFromString(bad)).toBeNull();
  });
});

describe("computeStreak: weeks in a row", () => {
  it("is empty for a new reader", () => {
    const s = computeStreak(new Set(), START, goal(3));
    expect(s).toMatchObject({ totalDays: 0, lastDay: null, current: 0, longest: 0, daysInARow: 0, weekCount: 0 });
    expect(isBack(s, START)).toBe(false);
  });

  it("counts kept weeks, and adds the open week once its goal is met", () => {
    expect(after(3, 3)).toMatchObject({ current: 2, longest: 2, met: false, weekCount: 0 });
    const open = computeStreak(weeks(3, 3, 3), wednesday(2), goal(3));
    expect(open).toMatchObject({ current: 3, met: true, weekCount: 3 });
  });

  it("never takes a week away for the week still running", () => {
    expect(computeStreak(weeks(3, 3, 1), wednesday(2), goal(3))).toMatchObject({ current: 2, met: false, weekCount: 1 });
  });

  it("splits weeks between Sunday and Monday", () => {
    // Sunday of week 0 and Monday of week 1 are next-door days in different weeks.
    const days = new Set([START + 6, START + 7]);
    const s = computeStreak(days, START + 7, goal(1));
    expect(s.current).toBe(2);
    expect(s.week).toEqual([true, false, false, false, false, false, false]);
    expect(s.daysInARow).toBe(2);
  });

  it("asks a first week begun late only for the days left in it", () => {
    // First study on Saturday: two days remain, so two will do.
    const s = computeStreak(new Set([START + 5, START + 6]), START + 6, goal(3));
    expect(s).toMatchObject({ goal: 2, met: true, current: 1, firstWeek: true });
    // The next week asks for all three.
    expect(computeStreak(new Set([START + 5, START + 6]), START + 9, goal(3))).toMatchObject({
      goal: 3,
      current: 1,
      firstWeek: false,
    });
  });

  it("spends the rest week on a short week and holds the run", () => {
    const s = after(3, 3, 1);
    expect(s).toMatchObject({ current: 2, restWeeks: 0, lastWeek: "rested" });
    expect(lastWeekSentence(s)).toBe("Last week used a rest week. Still 2 weeks.");
  });

  it("earns a rest week for every four kept, and holds at most two", () => {
    expect(after(3, 3, 3).restWeeks).toBe(1);
    expect(after(3, 3, 3, 3).restWeeks).toBe(2);
    expect(after(3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3).restWeeks).toBe(2);
    // Two saved weeks cover two short ones.
    expect(after(3, 3, 3, 3, 0, 0)).toMatchObject({ current: 4, restWeeks: 0 });
  });

  it("repairs a short week with no rest week left, if the next one is kept", () => {
    const waiting = after(3, 3, 0, 0);
    expect(waiting).toMatchObject({ current: 2, restWeeks: 0, lastWeek: "repair" });
    expect(lastWeekSentence(waiting)).toBe("Meet your goal this week and the count carries on from 2.");

    expect(after(3, 3, 0, 0, 3)).toMatchObject({ current: 3, lastWeek: null });
    // Already met this week: the run has carried on.
    const mended = computeStreak(weeks(3, 3, 0, 0, 3), wednesday(4), goal(3));
    expect(mended).toMatchObject({ current: 3, lastWeek: null, met: true });
    expect(weekSentence(mended)).toBe("Goal met. 3 weeks in a row.");
  });

  it("starts a new run after a second short week, and keeps the longest", () => {
    const s = after(3, 3, 0, 0, 0);
    expect(s).toMatchObject({ current: 0, longest: 2, restWeeks: 1, lastWeek: null, totalDays: 6 });
    expect(after(3, 3, 0, 0, 0, 3)).toMatchObject({ current: 1, longest: 2 });
  });

  it("allows one repair in any eight weeks", () => {
    // Weeks 1 and 2: rest, then repair (week 2). A new short week 3 weeks later
    // finds no rest week and no repair, so the run starts over.
    expect(after(3, 0, 0, 3, 3, 0, 3)).toMatchObject({ current: 1, longest: 3 });
    // Week 2 was repaired. A rest week earned at week 5 is spent at week 6, so
    // the next short week with none left needs a repair again: seven weeks on
    // is too soon, eight is not.
    expect(after(3, 0, 0, 3, 3, 3, 0, 3, 3, 0, 3)).toMatchObject({ current: 1, longest: 6 });
    expect(after(3, 0, 0, 3, 3, 3, 0, 3, 3, 3, 0, 3)).toMatchObject({ current: 8, longest: 8 });
  });

  it("says nothing about weeks before there was a run", () => {
    expect(after(1, 1, 3)).toMatchObject({ current: 1, restWeeks: 1 });
  });

  it("runs over New Year", () => {
    const perWeek = Array<number>(12).fill(3);
    const s = after(...perWeek);
    expect(dayString(START + 7 * 12).slice(0, 4)).toBe("2027");
    expect(s).toMatchObject({ current: 12, longest: 12, totalDays: 36 });
    const eve = new Set([day("2026-12-31"), day("2027-01-01")]);
    expect(computeStreak(eve, day("2027-01-01"), goal(2))).toMatchObject({ current: 1, daysInARow: 2, weekCount: 2 });
  });

  it("counts days in a row up to today, or yesterday if today has none yet", () => {
    const days = new Set([START, START + 1, START + 2]);
    expect(computeStreak(days, START + 2, goal(3)).daysInARow).toBe(3);
    expect(computeStreak(days, START + 3, goal(3)).daysInARow).toBe(3);
    expect(computeStreak(days, START + 4, goal(3)).daysInARow).toBe(0);
  });

  it("keeps a day dated after today, as after a flight west", () => {
    const s = computeStreak(new Set([START, START + 3]), START + 2, goal(2));
    expect(s).toMatchObject({ totalDays: 2, weekCount: 2, met: true, daysInARow: 0 });
    expect(isBack(s, START + 2)).toBe(false);
  });

  it("welcomes a reader back after seven days away", () => {
    const s = (today: number) => computeStreak(new Set([START]), today, goal(3));
    expect(isBack(s(START + 6), START + 6)).toBe(false);
    expect(isBack(s(START + 7), START + 7)).toBe(true);
  });

  it("reads plainly", () => {
    expect(weekSentence(computeStreak(weeks(2), wednesday(0), goal(3)))).toBe("2 of your 3 days this week.");
    expect(weekSentence(computeStreak(weeks(3), wednesday(0), goal(3)))).toBe("Goal met for this week.");
  });

  it("shows no zero when there is no run and no day yet this week", () => {
    expect(weekSentence(computeStreak(weeks(3), wednesday(5), goal(3)))).toBeNull();
    expect(weekSentence(computeStreak(weeks(3), wednesday(1), goal(3)))).toBe("0 of your 3 days this week.");
  });
});

describe("goal changes", () => {
  it("applies at once while no week has finished", () => {
    const next = changeGoal(goal(3), 2, START + 2, 7);
    expect(next).toEqual({
      weeklyGoalDays: 2,
      hideProgress: false,
      goalAsked: true,
      goalHistory: [{ week: dayString(START), days: 2, at: 7 }],
    });
    expect(goalForWeek(next, START, START)).toBe(2);
    expect(computeStreak(new Set([START, START + 1]), START + 2, next)).toMatchObject({ goal: 2, met: true });
  });

  it("starts the next Monday and leaves past weeks as they were scored", () => {
    const days = weeks(3, 3, 3);
    const today = wednesday(2);
    const next = changeGoal(goal(3), 5, today);
    expect(next.weeklyGoalDays).toBe(5);
    expect(goalForWeek(next, START, START)).toBe(3);
    expect(goalForWeek(next, weekStartOf(today), START)).toBe(3);
    expect(goalForWeek(next, weekStartOf(today) + 7, START)).toBe(5);
    expect(computeStreak(days, today, next)).toMatchObject({ current: 3, goal: 3, met: true });
    // Next week is held to five.
    expect(computeStreak(days, today + 7, next)).toMatchObject({ current: 3, goal: 5, met: false });
  });

  it("replaces a change that has not started yet", () => {
    const five = changeGoal(goal(3), 5, wednesday(1), 1);
    const two = changeGoal(five, 2, wednesday(1), 2);
    expect(two.goalHistory).toEqual([{ week: dayString(START + 7), days: 2, at: 2 }]);
    // A later change keeps the earlier one in force for its weeks.
    const four = changeGoal(two, 4, wednesday(4), 3);
    expect([1, 2, 4, 5].map((n) => goalForWeek(four, START + 7 * n, START))).toEqual([3, 2, 2, 4]);
  });

  it("takes the latest choice even from a browser whose clock is behind", () => {
    const ahead = changeGoal(goal(3), 5, wednesday(0), 100);
    const again = changeGoal(ahead, 2, wednesday(0), 50);
    expect(again.goalHistory).toEqual([{ week: dayString(START), days: 2, at: 101 }]);
  });

  it("survives storage, and drops entries that are not goals", () => {
    const next = changeGoal(goal(3), 5, wednesday(1));
    expect(parsePrefs(JSON.stringify(next))).toEqual(next);
    const bad = [{ week: "2026-02-30", days: 3 }, { week: "2026-12-07", days: 9 }, null, "x"];
    expect(parsePrefs(JSON.stringify({ goalHistory: bad, goalAsked: "yes", updatedAt: "now" }))).toEqual(DEFAULT_PREFS);
  });
});

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() { return this.map.size; }
  clear() { this.map.clear(); }
  getItem(key: string) { return this.map.get(key) ?? null; }
  key(index: number) { return [...this.map.keys()][index] ?? null; }
  removeItem(key: string) { this.map.delete(key); }
  setItem(key: string, value: string) { this.map.set(key, value); }
}

const at = (date: string, hour = 12) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d, hour).getTime();
};
const lesson = (date: string) => JSON.stringify({ completed: true, completedAt: at(date) });
const LESSON = "studyquantum:lesson-progress:a";
const PROBLEM = "studyquantum:problem-progress:p";

describe("recorded study days", () => {
  it("are written as local dates, and the first write picks up earlier progress", () => {
    const storage = new MemoryStorage();
    storage.setItem(LESSON, lesson("2026-11-03"));
    storage.setItem(PROBLEM, JSON.stringify({ attempts: [{ timestamp: at("2026-11-04"), status: "incorrect" }] }));
    storage.setItem("studyquantum:lesson-progress:undone", JSON.stringify({ completed: false, completedAt: null }));
    storage.setItem("studyquantum:problem-progress:broken", "{");
    expect([...historyDays(storage)].map(dayString).sort()).toEqual(["2026-11-03", "2026-11-04"]);

    recordStudyDay(at("2026-11-09", 23), storage);
    recordStudyDay(at("2026-11-09", 0), storage);
    expect(JSON.parse(storage.getItem(STUDY_DAYS_KEY)!)).toEqual(["2026-11-03", "2026-11-04", "2026-11-09"]);
  });

  it("stay when the progress that made them is reset", () => {
    const storage = new MemoryStorage();
    recordStudyDay(at("2026-11-03"), storage);
    recordStudyDay(at("2026-11-04"), storage);
    expect(parseStudyDays(storage.getItem(STUDY_DAYS_KEY))!.size).toBe(2);
  });

  it("distinguishes nothing recorded from a damaged record", () => {
    expect(parseStudyDays(null)).toBeNull();
    expect(parseStudyDays("{}")).toBeNull();
    expect([...parseStudyDays('["2026-11-03", 7, "no"]')!]).toEqual([day("2026-11-03")]);
  });

  it("are a union across two devices", () => {
    const phone = new MemoryStorage();
    const laptop = new MemoryStorage();
    recordStudyDay(at("2026-11-02"), phone);
    recordStudyDay(at("2026-11-03"), phone);
    recordStudyDay(at("2026-11-03"), laptop);
    recordStudyDay(at("2026-11-05"), laptop);

    const file = JSON.stringify(collectBackup(phone, new Date(at("2026-11-06"))));
    expect(importBackup(laptop, file)).toEqual({ ok: true, written: 1 });
    expect(laptop.getItem(STUDY_DAYS_KEY)).toBe(serializeStudyDays(new Set(["2026-11-02", "2026-11-03", "2026-11-05"].map(day))));
  });

  it("are worked out for a file made before they were recorded", () => {
    const storage = new MemoryStorage();
    recordStudyDay(at("2026-11-05"), storage);
    const old = JSON.stringify({
      format: "studyquantum-progress",
      version: 1,
      exportedAt: "",
      entries: { [LESSON]: lesson("2026-11-02") },
    });
    expect(importBackup(storage, old)).toEqual({ ok: true, written: 1 });
    expect(JSON.parse(storage.getItem(STUDY_DAYS_KEY)!)).toEqual(["2026-11-02", "2026-11-05"]);
  });

  it("refuses a damaged days entry in a file", () => {
    const storage = new MemoryStorage();
    const file = JSON.stringify({
      format: "studyquantum-progress",
      version: 1,
      exportedAt: "",
      entries: { [STUDY_DAYS_KEY]: '["2026-02-30"]' },
    });
    expect(importBackup(storage, file).ok).toBe(false);
    expect(storage.length).toBe(0);
  });
});

describe("clearDevice", () => {
  it("removes everything of this site's, pre-rename keys too, and nothing else", () => {
    const local = new MemoryStorage();
    const session = new MemoryStorage();
    for (const key of [LESSON, "quantumlearn:lesson-progress:a", "studyquantum:theme", "other-app:x"]) {
      local.setItem(key, "1");
    }
    session.setItem("studyquantum:review-titles", "[]");
    clearDevice(local, session);
    expect([local.length, local.getItem("other-app:x"), session.length]).toEqual([1, "1", 0]);
  });
});

// Study days are the reader's own calendar days, whatever the clocks did.
describe.each(["America/New_York", "Pacific/Kiritimati", "Australia/Lord_Howe"])("in %s", (zone) => {
  let saved: string | undefined;
  beforeAll(() => {
    saved = process.env.TZ;
    process.env.TZ = zone;
  });
  afterAll(() => {
    if (saved === undefined) delete process.env.TZ;
    else process.env.TZ = saved;
  });

  it("records each local date of 2026 once, late at night and across clock changes", () => {
    const storage = new MemoryStorage();
    storage.setItem(STUDY_DAYS_KEY, "[]");
    for (let i = 0; i < 365; i++) {
      recordStudyDay(new Date(2026, 0, 1 + i, 0, 30).getTime(), storage);
      recordStudyDay(new Date(2026, 0, 1 + i, 23, 30).getTime(), storage);
    }
    const days = parseStudyDays(storage.getItem(STUDY_DAYS_KEY))!;
    expect(days.size).toBe(365);
    const s = computeStreak(days, dayOf(new Date(2026, 11, 31, 23, 30).getTime()), goal(7));
    // 2026 begins on a Thursday, so its first week needs four days.
    expect(s).toMatchObject({ daysInARow: 365, current: 52, totalDays: 365 });
  });
});

describe("travel", () => {
  it("does not move a day once it is written down", () => {
    const saved = process.env.TZ;
    const storage = new MemoryStorage();
    try {
      process.env.TZ = "Pacific/Kiritimati";
      recordStudyDay(new Date(2026, 10, 3, 1).getTime(), storage);
      process.env.TZ = "America/New_York";
      expect(JSON.parse(storage.getItem(STUDY_DAYS_KEY)!)).toEqual(["2026-11-03"]);
      recordStudyDay(new Date(2026, 10, 3, 9).getTime(), storage);
      expect(JSON.parse(storage.getItem(STUDY_DAYS_KEY)!)).toEqual(["2026-11-03"]);
    } finally {
      if (saved === undefined) delete process.env.TZ;
      else process.env.TZ = saved;
    }
  });
});
