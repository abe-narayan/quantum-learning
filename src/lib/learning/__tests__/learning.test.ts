import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ProblemAttempt } from "@/lib/problems/progress/types";
import { dayOf, weekStartOf } from "../days";
import { buildReviewQueue, DAILY_REVIEW_CAP, reviewStateOf, type ReviewItem } from "../review";
import { BACKUP_FORMAT, collectBackup, importBackup } from "../backup";
import { DEFAULT_PREFS, parsePrefs } from "../prefs";

const DAY = 86_400_000;
const UTC = 0;
// Noon UTC on day n, so the local-day arithmetic has no edge to fall off.
const at = (day: number, hour = 12) => day * DAY + hour * 3_600_000;
const attempt = (day: number, status: ProblemAttempt["status"], hour = 12): ProblemAttempt => ({
  timestamp: at(day, hour),
  submitted: "",
  status,
});

describe("days", () => {
  it("counts days in the reader's zone, not UTC", () => {
    // 2026-12-06 23:30 in New York (UTC-5, offset +300) is 2026-12-07 04:30 UTC.
    const t = Date.UTC(2026, 11, 7, 4, 30);
    expect(dayOf(t, 300)).toBe(dayOf(Date.UTC(2026, 11, 6, 12), 0));
    expect(dayOf(t, 0)).toBe(dayOf(Date.UTC(2026, 11, 7, 12), 0));
  });

  it("puts weeks on Mondays", () => {
    const monday = dayOf(Date.UTC(2026, 11, 7, 12), UTC); // 2026-12-07 is a Monday
    for (let i = 0; i < 7; i++) expect(weekStartOf(monday + i)).toBe(monday);
    expect(weekStartOf(monday - 1)).toBe(monday - 7);
    expect(weekStartOf(0)).toBe(-3); // 1970-01-01 was a Thursday
  });
});

describe("reviewStateOf: the schedule, worked by hand", () => {
  it("has no state for a problem never attempted", () => {
    expect(reviewStateOf([], UTC)).toBeNull();
  });

  // Each row: attempts as [day, status...] in order within the day, then the
  // expected box and due day. Gaps are 1, 3, 7, 16, 35.
  const table: { name: string; days: [number, ...ProblemAttempt["status"][]][]; box: number; due: number }[] = [
    { name: "solved first time", days: [[100, "correct"]], box: 1, due: 101 },
    { name: "solved after a miss the same day", days: [[100, "incorrect", "correct"]], box: 1, due: 101 },
    { name: "never solved: due tomorrow", days: [[100, "incorrect", "partial"]], box: 0, due: 101 },
    { name: "never solved over two days", days: [[100, "incorrect"], [104, "incorrect"]], box: 0, due: 105 },
    { name: "solved on the second day", days: [[100, "incorrect"], [101, "correct"]], box: 1, due: 102 },
    { name: "one good review", days: [[100, "correct"], [101, "correct"]], box: 2, due: 104 },
    { name: "late review still promotes", days: [[100, "correct"], [110, "correct"]], box: 2, due: 113 },
    { name: "early review does not promote", days: [[100, "correct"], [101, "correct"], [102, "correct"]], box: 2, due: 104 },
    {
      name: "climbs to the top box",
      days: [[100, "correct"], [101, "correct"], [104, "correct"], [111, "correct"], [127, "correct"]],
      box: 5,
      due: 162,
    },
    {
      name: "stays on the 35-day cycle at the top",
      days: [[100, "correct"], [101, "correct"], [104, "correct"], [111, "correct"], [127, "correct"], [162, "correct"]],
      box: 5,
      due: 197,
    },
    { name: "a lapse drops to box 1, recovered same day", days: [[100, "correct"], [101, "correct"], [104, "incorrect", "correct"]], box: 1, due: 105 },
    { name: "a lapse not recovered: due tomorrow", days: [[100, "correct"], [101, "correct"], [104, "incorrect"]], box: 1, due: 105 },
    { name: "first attempt decides, not the last", days: [[100, "correct"], [101, "incorrect", "correct", "correct"]], box: 1, due: 102 },
    // Box 2 is due on 104, so 102 is early: a wrong first answer still demotes.
    { name: "an early wrong answer demotes", days: [[100, "correct"], [101, "correct"], [102, "incorrect"]], box: 1, due: 103 },
    {
      name: "a lapse from the top box drops to box 1",
      days: [[100, "correct"], [101, "correct"], [104, "correct"], [111, "correct"], [127, "correct"], [170, "incorrect"]],
      box: 1,
      due: 171,
    },
    // Box 2 is due on 104; 103 is one day early, so no promotion and the due day stays.
    { name: "correct exactly one day before due does not promote", days: [[100, "correct"], [101, "correct"], [103, "correct"]], box: 2, due: 104 },
    // Unsolved: the day's first attempt is not what counts, any correct one solves it (box 1, gap from that day).
    { name: "unsolved, then a wrong-first day that ends correct, reaches box 1", days: [[100, "incorrect"], [101, "incorrect", "correct"]], box: 1, due: 102 },
  ];

  for (const row of table) {
    it(row.name, () => {
      const attempts = row.days.flatMap(([day, ...statuses]) => statuses.map((s, i) => attempt(day, s, 9 + i)));
      const state = reviewStateOf(attempts, UTC);
      expect(state).not.toBeNull();
      expect({ box: state!.box, due: state!.dueDay }).toEqual({ box: row.box, due: row.due });
    });
  }

  it("does not depend on the order attempts are stored in", () => {
    const ordered = [attempt(100, "correct"), attempt(101, "correct"), attempt(104, "incorrect", 9), attempt(104, "correct", 10)];
    expect(reviewStateOf([...ordered].reverse(), UTC)).toEqual(reviewStateOf(ordered, UTC));
  });

  it("ignores attempts whose timestamp is not finite, and has no state if none remain", () => {
    const bad = { timestamp: Number.NaN, submitted: "", status: "correct" as const };
    expect(reviewStateOf([bad], UTC)).toBeNull();
    expect(reviewStateOf([bad, attempt(100, "correct")], UTC)).toEqual(reviewStateOf([attempt(100, "correct")], UTC));
    const inf = { ...bad, timestamp: Number.POSITIVE_INFINITY };
    expect(reviewStateOf([inf, attempt(100, "correct")], UTC)).toEqual(reviewStateOf([attempt(100, "correct")], UTC));
  });
});

describe("buildReviewQueue", () => {
  const item = (slug: string, dueDay: number, box = 1): ReviewItem => ({ slug, state: { box, dueDay, lastDay: dueDay - 1 } });
  const lessons: Record<string, string> = { a1: "A", a2: "A", a3: "A", b1: "B", b2: "B", c1: "C" };

  it("offers only what is due, most overdue first, and lists the rest as upcoming", () => {
    const q = buildReviewQueue([item("a1", 10), item("b1", 8), item("c1", 12)], 10, (s) => lessons[s]);
    expect(q.due.map((i) => i.slug)).toEqual(["b1", "a1"]);
    expect(q.dueTotal).toBe(2);
    expect(q.upcoming.map((i) => i.slug)).toEqual(["c1"]);
  });

  it("interleaves lessons where it can", () => {
    const q = buildReviewQueue([item("a1", 5), item("a2", 5), item("a3", 5), item("b1", 5), item("b2", 5)], 5, (s) => lessons[s]);
    const order = q.due.map((i) => lessons[i.slug]);
    for (let i = 1; i < 4; i++) expect(order[i]).not.toBe(order[i - 1]);
    expect(order).toHaveLength(5);
  });

  it("caps a day's reviews but reports the full count", () => {
    const many = Array.from({ length: DAILY_REVIEW_CAP + 7 }, (_, i) => item(`p${i}`, 1));
    const q = buildReviewQueue(many, 3, () => undefined);
    expect(q.due).toHaveLength(DAILY_REVIEW_CAP);
    expect(q.dueTotal).toBe(DAILY_REVIEW_CAP + 7);
  });

  it("is empty for no items", () => {
    expect(buildReviewQueue([], 10, () => undefined)).toEqual({ due: [], dueTotal: 0, upcoming: [] });
  });

  it("applies the cap after interleaving, so the shown set is mixed too", () => {
    // 2 * cap due items: lesson A's are all more overdue than lesson B's. Capping
    // before interleaving would show only A's; capping after shows both.
    const half = DAILY_REVIEW_CAP;
    const items = [
      ...Array.from({ length: half }, (_, i) => item(`a${i}`, 1)),
      ...Array.from({ length: half }, (_, i) => item(`b${i}`, 2)),
    ];
    const q = buildReviewQueue(items, 5, (s) => s[0]);
    expect(q.dueTotal).toBe(2 * half);
    expect(q.due).toHaveLength(DAILY_REVIEW_CAP);
    expect(q.due.filter((i) => i.slug.startsWith("b"))).toHaveLength(Math.floor(DAILY_REVIEW_CAP / 2));
  });

  it("breaks ties by lower box, then by slug, in both lists", () => {
    // Every slug is its own lesson, so interleaving cannot reorder anything.
    const q = buildReviewQueue(
      [item("z", 5, 3), item("b", 5, 1), item("a", 5, 1), item("c", 4, 5), item("y", 20), item("x", 20), item("w", 15)],
      5,
      (s) => s
    );
    expect(q.due.map((i) => i.slug)).toEqual(["c", "a", "b", "z"]);
    expect(q.upcoming.map((i) => i.slug)).toEqual(["w", "x", "y"]);
  });

  it("falls back to the sorted order when adjacency cannot be avoided", () => {
    const same = buildReviewQueue([item("a3", 5), item("a1", 5), item("a2", 5)], 5, () => "A");
    expect(same.due.map((i) => i.slug)).toEqual(["a1", "a2", "a3"]);

    // Three of A and one of B: the lone B separates the first two, the last A is forced next to an A.
    const mixed = buildReviewQueue([item("a1", 5), item("a2", 5), item("a3", 5), item("b1", 5)], 5, (s) => lessons[s]);
    expect(mixed.due.map((i) => i.slug)).toEqual(["a1", "b1", "a2", "a3"]);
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

describe("backup", () => {
  it("round-trips exactly the site's own keys", () => {
    const source = new MemoryStorage();
    source.setItem("studyquantum:lesson-progress:quantum-computing/x/y", JSON.stringify({ completed: true, completedAt: 5 }));
    source.setItem("studyquantum:problem-progress:p1", JSON.stringify({ attempts: [], solved: true }));
    source.setItem("studyquantum:prefs", JSON.stringify(DEFAULT_PREFS));
    source.setItem("theme", "dark");
    source.setItem("someone-else:key", "{}");

    const backup = collectBackup(source, new Date(0));
    expect(Object.keys(backup.entries).sort()).toEqual([
      "studyquantum:lesson-progress:quantum-computing/x/y",
      "studyquantum:prefs",
      "studyquantum:problem-progress:p1",
    ]);

    const target = new MemoryStorage();
    target.setItem("studyquantum:problem-progress:p2", "{}");
    expect(importBackup(target, JSON.stringify(backup))).toEqual({ ok: true, written: 3 });
    expect(target.getItem("studyquantum:problem-progress:p1")).toBe(source.getItem("studyquantum:problem-progress:p1"));
    expect(target.getItem("studyquantum:problem-progress:p2")).toBe("{}");
  });

  it("refuses anything it did not write, and writes nothing when it refuses", () => {
    const cases = [
      "not json",
      JSON.stringify({ format: "other", version: 1, entries: {} }),
      JSON.stringify({ format: BACKUP_FORMAT, version: 99, entries: {} }),
      JSON.stringify({ format: BACKUP_FORMAT, version: 1, entries: { "studyquantum:problem-progress:p1": "{}", evil: "{}" } }),
      JSON.stringify({ format: BACKUP_FORMAT, version: 1, entries: { "studyquantum:problem-progress:p1": "{broken" } }),
    ];
    for (const text of cases) {
      const target = new MemoryStorage();
      const result = importBackup(target, text);
      expect(result.ok).toBe(false);
      expect(target.length).toBe(0);
    }
  });

  const LESSON = "studyquantum:lesson-progress:l1";
  const PROBLEM = "studyquantum:problem-progress:p1";
  const file = (over: Record<string, unknown>) => JSON.stringify({ format: BACKUP_FORMAT, version: 1, entries: {}, ...over });
  const withEntries = (entries: Record<string, unknown>) => file({ entries });
  const NOT_WRITTEN = (key: string) => `That file contains an entry this site does not write (${key}).`;
  const DAMAGED = (key: string) => `That file has a damaged entry (${key}).`;
  const NOT_OURS = "That file is not a StudyQuantum progress file.";
  const NO_PROGRESS = "That file has no progress in it.";

  const refusals: { name: string; text: string; reason: string }[] = [
    { name: "JSON null", text: "null", reason: NOT_OURS },
    { name: "missing version", text: JSON.stringify({ format: BACKUP_FORMAT, entries: { [LESSON]: "{}" } }), reason: "That file is version undefined, and this site reads version 1." },
    { name: "non-string value", text: withEntries({ "studyquantum:prefs": 5 }), reason: NOT_WRITTEN("studyquantum:prefs") },
    { name: "entries null", text: file({ entries: null }), reason: NO_PROGRESS },
    { name: "entries missing", text: JSON.stringify({ format: BACKUP_FORMAT, version: 1 }), reason: NO_PROGRESS },
    { name: "entries an array", text: file({ entries: [LESSON] }), reason: NO_PROGRESS },
    { name: "entries empty", text: withEntries({}), reason: NO_PROGRESS },
    { name: "near-miss key prefix", text: withEntries({ "studyquantum:lesson-progres:x": "{}" }), reason: NOT_WRITTEN("studyquantum:lesson-progres:x") },
    { name: "lesson: completed not boolean", text: withEntries({ [LESSON]: JSON.stringify({ completed: "yes", completedAt: null }) }), reason: DAMAGED(LESSON) },
    { name: "lesson: completedAt a string", text: withEntries({ [LESSON]: JSON.stringify({ completed: true, completedAt: "x" }) }), reason: DAMAGED(LESSON) },
    { name: "lesson: not an object", text: withEntries({ [LESSON]: "[]" }), reason: DAMAGED(LESSON) },
    { name: "problem: attempts missing", text: withEntries({ [PROBLEM]: "{}" }), reason: DAMAGED(PROBLEM) },
    { name: "problem: attempts not an array", text: withEntries({ [PROBLEM]: JSON.stringify({ attempts: "no" }) }), reason: DAMAGED(PROBLEM) },
    { name: "problem: a null attempt", text: withEntries({ [PROBLEM]: JSON.stringify({ attempts: [null] }) }), reason: DAMAGED(PROBLEM) },
    { name: "problem: string timestamp", text: withEntries({ [PROBLEM]: JSON.stringify({ attempts: [{ timestamp: "x", status: "correct" }] }) }), reason: DAMAGED(PROBLEM) },
    // JSON has no NaN: JSON.stringify writes it as null, which is also not a finite number.
    { name: "problem: NaN timestamp", text: withEntries({ [PROBLEM]: JSON.stringify({ attempts: [{ timestamp: NaN, status: "correct" }] }) }), reason: DAMAGED(PROBLEM) },
    { name: "problem: status missing", text: withEntries({ [PROBLEM]: JSON.stringify({ attempts: [{ timestamp: 1 }] }) }), reason: DAMAGED(PROBLEM) },
    { name: "prefs: an array", text: withEntries({ "studyquantum:prefs": "[]" }), reason: DAMAGED("studyquantum:prefs") },
    { name: "prefs: a number", text: withEntries({ "studyquantum:prefs": "5" }), reason: DAMAGED("studyquantum:prefs") },
    { name: "prefs: null", text: withEntries({ "studyquantum:prefs": "null" }), reason: DAMAGED("studyquantum:prefs") },
  ];

  for (const row of refusals) {
    it(`refuses, with its reason, and writes nothing: ${row.name}`, () => {
      const target = new MemoryStorage();
      target.setItem(LESSON, "before");
      expect(importBackup(target, row.text)).toEqual({ ok: false, reason: row.reason });
      expect([target.length, target.getItem(LESSON)]).toEqual([1, "before"]);
    });
  }

  it("validates the whole file before writing any of it", () => {
    const target = new MemoryStorage();
    const text = withEntries({ [LESSON]: JSON.stringify({ completed: true, completedAt: 1 }), [PROBLEM]: JSON.stringify({ attempts: [null] }) });
    expect(importBackup(target, text)).toEqual({ ok: false, reason: DAMAGED(PROBLEM) });
    expect(target.length).toBe(0);
  });

  it("replaces a key the file mentions and leaves the rest", () => {
    const target = new MemoryStorage();
    target.setItem(LESSON, JSON.stringify({ completed: false, completedAt: null }));
    target.setItem(PROBLEM, "kept");
    const replacement = JSON.stringify({ completed: true, completedAt: 7 });
    expect(importBackup(target, withEntries({ [LESSON]: replacement }))).toEqual({ ok: true, written: 1 });
    expect(target.getItem(LESSON)).toBe(replacement);
    expect(target.getItem(PROBLEM)).toBe("kept");
  });

  it("accepts a lesson record with no completedAt and a problem record with no attempts yet", () => {
    const target = new MemoryStorage();
    const text = withEntries({ [LESSON]: JSON.stringify({ completed: false }), [PROBLEM]: JSON.stringify({ attempts: [], solved: false }) });
    expect(importBackup(target, text)).toEqual({ ok: true, written: 2 });
  });

  // A Storage whose Nth setItem throws, as a full quota does part-way through a restore.
  class FailingStorage extends MemoryStorage {
    calls = 0;
    failOn = Infinity;
    setItem(key: string, value: string) {
      this.calls++;
      if (this.calls === this.failOn) throw new Error("QuotaExceededError");
      super.setItem(key, value);
    }
  }

  const K1 = "studyquantum:lesson-progress:a";
  const K2 = "studyquantum:lesson-progress:b";
  const K3 = "studyquantum:problem-progress:c";
  const restore = withEntries({
    [K1]: JSON.stringify({ completed: true, completedAt: 1 }),
    [K2]: JSON.stringify({ completed: true, completedAt: 2 }),
    [K3]: JSON.stringify({ attempts: [] }),
  });

  for (const failOn of [1, 2, 3]) {
    it(`leaves storage exactly as it was when write ${failOn} of 3 throws`, () => {
      const target = new FailingStorage();
      // K1 and K3 exist already, K2 does not.
      target.setItem(K1, "old1");
      target.setItem(K3, "old3");
      target.calls = 0;
      target.failOn = failOn;

      const result = importBackup(target, restore);
      expect(result).toEqual({
        ok: false,
        reason: "This browser would not save the progress (storage is full or blocked). Nothing was changed.",
      });
      expect([target.getItem(K1), target.getItem(K2), target.getItem(K3), target.length]).toEqual(["old1", null, "old3", 2]);
    });
  }

  it("says so when the rollback itself fails", () => {
    const target = new MemoryStorage();
    target.setItem(K1, "old1");
    target.setItem = () => {
      throw new Error("blocked");
    };
    const result = importBackup(target, restore);
    expect(result).toEqual({
      ok: false,
      reason: "This browser would not save the progress (storage is full or blocked), and some entries could not be put back as they were.",
    });
  });
});

describe("parsePrefs", () => {
  it("falls back to defaults on anything malformed", () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs("{")).toEqual(DEFAULT_PREFS);
    expect(parsePrefs(JSON.stringify({ weeklyGoalDays: 9, hideProgress: "yes" }))).toEqual(DEFAULT_PREFS);
    expect(parsePrefs(JSON.stringify({ weeklyGoalDays: 5, hideProgress: true }))).toEqual({ weeklyGoalDays: 5, hideProgress: true });
  });

  const goal = (weeklyGoalDays: unknown) => parsePrefs(JSON.stringify({ weeklyGoalDays })).weeklyGoalDays;

  it("takes weeklyGoalDays only as an integer number from 1 to 7, with no clamping", () => {
    for (const ok of [1, 2, 5, 7]) expect(goal(ok)).toBe(ok);
    for (const bad of [0, 8, 14, -3, 2.5, "5", true, [3], null, {}]) expect(goal(bad)).toBe(DEFAULT_PREFS.weeklyGoalDays);
    expect(parsePrefs("{}").weeklyGoalDays).toBe(DEFAULT_PREFS.weeklyGoalDays);
  });

  it("takes hideProgress only as a boolean", () => {
    const hide = (hideProgress: unknown) => parsePrefs(JSON.stringify({ hideProgress })).hideProgress;
    expect(hide(true)).toBe(true);
    expect(hide(false)).toBe(false);
    for (const bad of ["true", 1, 0, null, [true]]) expect(hide(bad)).toBe(DEFAULT_PREFS.hideProgress);
  });

  it("judges each field on its own", () => {
    expect(parsePrefs(JSON.stringify({ weeklyGoalDays: "5", hideProgress: true }))).toEqual({ weeklyGoalDays: 3, hideProgress: true });
    expect(parsePrefs(JSON.stringify({ weeklyGoalDays: 6, hideProgress: "yes" }))).toEqual({ weeklyGoalDays: 6, hideProgress: false });
  });

  it("treats JSON that is not an object as defaults", () => {
    for (const raw of ["null", "5", '"x"', "[]", "true"]) expect(parsePrefs(raw)).toEqual(DEFAULT_PREFS);
  });
});

// The default-offset path: the browser's own zone, DST included. The zone is
// the process's, so each block sets TZ for its own duration and puts it back.
// A day number for a calendar date is that date read as UTC midnight.
const calendarDay = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY;

describe.each([
  { zone: "America/New_York", offsetNow: 300 },
  { zone: "Pacific/Kiritimati", offsetNow: -840 },
  { zone: "Australia/Lord_Howe", offsetNow: -660 },
])("default offset in $zone", ({ zone, offsetNow }) => {
  let saved: string | undefined;
  beforeAll(() => {
    saved = process.env.TZ;
    process.env.TZ = zone;
  });
  afterAll(() => {
    if (saved === undefined) delete process.env.TZ;
    else process.env.TZ = saved;
  });

  it("is really running in that zone", () => {
    expect(new Date(2026, 0, 15, 12).getTimezoneOffset()).toBe(offsetNow);
  });

  it("puts 00:30 and 23:30 local on the calendar day they are written on, every day of 2026", () => {
    for (let i = 0; i < 365; i++) {
      const expected = calendarDay(2026, 0, 1 + i);
      const [y, m, d] = [2026, 0, 1 + i];
      expect(dayOf(new Date(y, m, d, 0, 30).getTime())).toBe(expected);
      expect(dayOf(new Date(y, m, d, 23, 30).getTime())).toBe(expected);
    }
  });

  it("advances by exactly 1 from local midnight to local midnight, including 23-hour and 25-hour days", () => {
    let shortDays = 0;
    let longDays = 0;
    for (let i = 0; i < 365; i++) {
      const start = new Date(2026, 0, 1 + i).getTime();
      const end = new Date(2026, 0, 2 + i).getTime();
      if (end - start < DAY) shortDays++;
      if (end - start > DAY) longDays++;
      expect(dayOf(end) - dayOf(start)).toBe(1);
    }
    // New York has one of each; Lord Howe shifts by half an hour at both changes; Kiritimati never changes.
    const changes = zone === "Pacific/Kiritimati" ? 0 : 1;
    expect([shortDays, longDays]).toEqual([changes, changes]);
  });

  // Two local days straddling each 2026 change in these zones (NY: 8 Mar and
  // 1 Nov; Lord Howe: 5 Apr and 4 Oct). The calendar says the second is two
  // days after the first whatever the clock did in between.
  const straddles: [number, number, number][] = [[2, 7, 9], [3, 4, 6], [9, 3, 5], [9, 31, 33]]; // [month, day, day] (day 33 of October is 2 Nov)
  for (const [month, first, second] of straddles) {
    it(`reviewStateOf without an offset follows the calendar across a change (month ${month + 1}, day ${first})`, () => {
      const at12 = (day: number, status: ProblemAttempt["status"]): ProblemAttempt => ({
        timestamp: new Date(2026, month, day, 12).getTime(),
        submitted: "",
        status,
      });
      const state = reviewStateOf([at12(first, "correct"), at12(second, "correct")]);
      const d2 = calendarDay(2026, month, second);
      expect(state).toEqual({ box: 2, dueDay: d2 + 3, lastDay: d2 });
    });
  }

  it("reviewStateOf agrees with explicit-offset calls where the offset is constant", () => {
    // 12-16 January: no change in any of these zones.
    const local = (day: number, hour: number) => new Date(2026, 0, day, hour, 30).getTime();
    const attempts = [
      { timestamp: local(12, 23), submitted: "", status: "correct" as const },
      { timestamp: local(13, 0), submitted: "", status: "correct" as const },
      { timestamp: local(16, 23), submitted: "", status: "incorrect" as const },
    ];
    const offset = new Date(attempts[0].timestamp).getTimezoneOffset();
    expect(offset).toBe(offsetNow);
    expect(reviewStateOf(attempts)).toEqual(reviewStateOf(attempts, offset));
    expect(reviewStateOf(attempts)!.lastDay).toBe(calendarDay(2026, 0, 16));
  });
});
