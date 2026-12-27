import { describe, expect, it } from "vitest";
import { collectBackup, importBackup } from "@/lib/learning/backup";
import { dayFromString } from "@/lib/learning/days";
import { changeGoal, DEFAULT_PREFS, parsePrefs, type LearningPrefs } from "@/lib/learning/prefs";
import { computeStreak, parseStudyDays } from "@/lib/learning/streak";
import { MAX_ATTEMPTS, MAX_STUDY_DAYS, MAX_SUBMITTED, mergeProgress, stampUndos } from "../merge";
import type { ProgressEntries } from "../types";

const L = "studyquantum:lesson-progress:a/b/c";
const P = "studyquantum:problem-progress:p";
const PREFS = "studyquantum:prefs";
const DAYS = "studyquantum:study-days";
const FINISHED = "studyquantum:finished-courses";
const SAVED = "studyquantum:saved:a/b/c";
const WHY = "studyquantum:why:p";

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Records as browsers write them, with few possible times so that ties are common. */
function progress(random: () => number): ProgressEntries {
  const int = (n: number) => Math.floor(random() * n);
  const pick = <T>(list: readonly T[]) => list[int(list.length)];
  const maybe = () => random() < 0.6;
  const at = () => 1 + int(12);

  const attempt = () => {
    const status = pick(["correct", "incorrect", "partial"] as const);
    return {
      timestamp: at(),
      submitted: pick(["a", "b"]),
      status,
      ...(status === "correct" && random() < 0.3 && { selfMarked: true }),
    };
  };

  const entries: ProgressEntries = {};
  for (const key of [L, `${L}2`]) {
    if (!maybe()) continue;
    const done = maybe();
    const time = at();
    entries[key] = {
      completed: done,
      completedAt: done ? pick([time, time, null]) : null,
      ...(maybe() && { updatedAt: time }),
    };
  }
  if (maybe()) {
    entries[P] = {
      attempts: Array.from({ length: int(4) }, attempt),
      solved: random() < 0.2,
      hintsRevealed: int(3),
      solutionRevealed: random() < 0.3,
      ...(random() < 0.3 && { revealsClearedAt: at() }),
    };
  }
  if (maybe()) {
    entries[PREFS] = {
      weeklyGoalDays: 1 + int(7),
      hideProgress: maybe(),
      ...(maybe() && { goalHistory: [{ week: `2026-01-${pick(["05", "12"])}`, days: 1 + int(7), at: at() }] }),
      ...(maybe() && { goalAsked: true }),
      ...(maybe() && { updatedAt: at() }),
    };
  }
  if (maybe()) entries[DAYS] = Array.from({ length: int(4) }, () => `2026-01-0${1 + int(9)}`);
  if (maybe()) entries[FINISHED] = { [pick(["x", "y"])]: 1 + int(5) };
  if (maybe()) entries[SAVED] = { saved: maybe(), note: pick(["", "n", "m"]), updatedAt: at() };
  if (maybe()) entries[WHY] = { text: pick(["", "because", "since"]), at: at() };
  return entries;
}

const done = (at: number) => ({ [L]: { completed: true, completedAt: at, updatedAt: at } });
const undone = (at: number) => ({ [L]: { completed: false, completedAt: null, updatedAt: at } });
const lesson = (...sides: ProgressEntries[]) => sides.reduce(mergeProgress, {})[L];

describe("mergeProgress is a join", () => {
  const random = seeded(2026);
  const cases = Array.from({ length: 4000 }, () => [progress(random), progress(random), progress(random)]);

  it("is commutative", () => {
    for (const [a, b] of cases) expect(mergeProgress(a, b)).toStrictEqual(mergeProgress(b, a));
  });

  it("is associative", () => {
    for (const [a, b, c] of cases) {
      expect(mergeProgress(mergeProgress(a, b), c)).toStrictEqual(mergeProgress(a, mergeProgress(b, c)));
    }
  });

  it("is idempotent, and absorbs what it has already seen", () => {
    for (const [a, b] of cases) {
      const merged = mergeProgress(a, b);
      expect(mergeProgress(merged, merged)).toStrictEqual(merged);
      expect(mergeProgress(merged, a)).toStrictEqual(merged);
      expect(mergeProgress(merged, {})).toStrictEqual(merged);
    }
  });
});

describe("lessons", () => {
  it("lets done win over a record that was never undone", () => {
    expect(lesson(done(5), { [L]: { completed: false, completedAt: null } })).toMatchObject({ completed: true });
  });

  it("keeps an undo made after the lesson was done", () => {
    expect(lesson(done(5), undone(9))).toStrictEqual({ completed: false, completedAt: null, updatedAt: 9 });
    expect(lesson(undone(9), done(5), done(5))).toMatchObject({ completed: false });
  });

  it("is done again when marked after the undo, counting from then", () => {
    expect(lesson(done(5), undone(9), done(12))).toMatchObject({ completed: true, completedAt: 12 });
    // Two devices joined first: the undo between their marks still applies.
    expect(lesson(mergeProgress(done(5), done(12)), undone(9))).toMatchObject({ completed: true, completedAt: 12 });
  });

  it("keeps the earliest completion of the current done", () => {
    expect(lesson(done(12), done(5), done(8))).toMatchObject({ completed: true, completedAt: 5, updatedAt: 12 });
  });

  it("stamps the store's bare undo so that it can win", () => {
    const bare = { [L]: { completed: false, completedAt: null } };
    expect(lesson(done(5), stampUndos(bare, 20))).toMatchObject({ completed: false, updatedAt: 20 });
    expect(stampUndos(done(5), 20)).toStrictEqual(done(5));
  });
});

describe("problems", () => {
  const record = (timestamps: number[], extra = {}) => ({
    [P]: {
      attempts: timestamps.map((timestamp) => ({ timestamp, submitted: "x", status: "incorrect" })),
      solved: false,
      hintsRevealed: 0,
      solutionRevealed: false,
      ...extra,
    },
  });

  it("unions attempts, keeps the larger hint count and the newest fifty", () => {
    const merged = mergeProgress(
      record(Array.from({ length: 40 }, (_, i) => i + 1), { hintsRevealed: 2 }),
      record(Array.from({ length: 40 }, (_, i) => i + 21), { solutionRevealed: true, hintsRevealed: 1 }),
    )[P] as { attempts: { timestamp: number }[]; hintsRevealed: number; solutionRevealed: boolean };
    expect(merged.attempts).toHaveLength(MAX_ATTEMPTS);
    expect(merged.attempts[0].timestamp).toBe(11);
    expect(merged.hintsRevealed).toBe(2);
    expect(merged.solutionRevealed).toBe(true);
  });

  it("counts an overruled verdict over the grader's, and shortens long answers", () => {
    const overruled = { timestamp: 3, submitted: "y".repeat(900), status: "correct", selfMarked: true };
    const merged = mergeProgress(record([3]), { [P]: { ...record([])[P], attempts: [overruled] } })[P];
    expect(merged).toMatchObject({ solved: true, attempts: [{ status: "correct", selfMarked: true }] });
    expect((merged as { attempts: { submitted: string }[] }).attempts[0].submitted).toHaveLength(MAX_SUBMITTED);
  });

  it("leaves out what the database would refuse: U+0000 and half a surrogate pair", () => {
    // The pair of the emoji straddles the cut, so slicing alone would split it.
    const long = `a\0b\uD800c\u{1F600}${"y".repeat(MAX_SUBMITTED - 7)}\u{1F600}`;
    const merged = mergeProgress(record([1], {}), {
      [P]: { ...record([])[P], attempts: [{ timestamp: 2, submitted: long, status: "correct" }] },
      [WHY]: { text: "r\0e\uDC00", at: 1 },
      [SAVED]: { saved: true, note: "n\0\u{1F600}", updatedAt: 1 },
    }) as Record<string, { attempts: { submitted: string }[]; text: string; note: string }>;
    const { submitted } = merged[P].attempts[1];
    expect(submitted).toBe(`abc\u{1F600}${"y".repeat(MAX_SUBMITTED - 7)}`);
    expect(merged[WHY].text).toBe("re");
    expect(merged[SAVED].note).toBe("n\u{1F600}");
  });

  it("keeps hidden what was hidden again", () => {
    const seen = record([1], { hintsRevealed: 2, solutionRevealed: true });
    const hidden = record([1], { revealsClearedAt: 50 });
    expect(mergeProgress(seen, hidden)[P]).toMatchObject({ hintsRevealed: 0, solutionRevealed: false });
  });
});

describe("everything else", () => {
  it("takes the newer preferences, saved note and reason", () => {
    const side = (n: number) => ({
      [PREFS]: { weeklyGoalDays: n, hideProgress: false, updatedAt: n },
      [SAVED]: { saved: true, note: `v${n}`, updatedAt: n },
      [WHY]: { text: `v${n}`, at: n },
    });
    expect(mergeProgress(side(5), side(2))).toStrictEqual(side(5));
  });

  describe("a goal chosen on a second device", () => {
    const day = (date: string) => dayFromString(date)!;
    const streak = (entries: ProgressEntries, today: string) =>
      computeStreak(parseStudyDays(JSON.stringify(entries[DAYS]))!, day(today), parsePrefs(JSON.stringify(entries[PREFS])));

    // Four weeks of two days each from Monday 2 November 2026, met at a goal of two.
    const account: ProgressEntries = {
      [DAYS]: [2, 3, 9, 10, 16, 17, 23, 24].map((d) => `2026-11-${String(d).padStart(2, "0")}`),
      [PREFS]: {
        ...changeGoal(DEFAULT_PREFS, 2, day("2026-11-02"), 1),
        updatedAt: 1,
      },
    };
    const later = "2026-11-25";
    const fresh = (prefs: LearningPrefs) => ({ [PREFS]: { ...prefs, updatedAt: 2 } });

    it("leaves past weeks as they were and starts next Monday", () => {
      const before = streak(account, later);
      expect(before).toMatchObject({ current: 4, longest: 4 });
      const merged = mergeProgress(account, fresh(changeGoal(DEFAULT_PREFS, 5, day(later), 2)));
      expect(streak(merged, later)).toMatchObject({ current: 4, longest: 4, goal: 2 });
      expect(streak(merged, "2026-11-30")).toMatchObject({ goal: 5 });
      expect(merged[PREFS]).toMatchObject({ weeklyGoalDays: 5, goalAsked: true });
    });

    it("keeps the account's goal when the new device only passed on the question", () => {
      const merged = mergeProgress(account, fresh({ ...DEFAULT_PREFS, goalAsked: true }));
      expect(merged[PREFS]).toMatchObject({ weeklyGoalDays: 2 });
      expect(streak(merged, later)).toMatchObject({ current: 4, longest: 4, goal: 2 });
    });

    it("does not rescore an account that never chose a goal", () => {
      const three: ProgressEntries = { [DAYS]: ["2026-11-02", "2026-11-03", "2026-11-04"] };
      const merged = mergeProgress(three, fresh(changeGoal(DEFAULT_PREFS, 7, day("2026-11-11"), 2)));
      expect(streak(merged, "2026-11-11")).toMatchObject({ current: 1, goal: 3 });
    });
  });

  it("drops unknown keys, unknown fields and wrong shapes", () => {
    const merged = mergeProgress(
      {
        "studyquantum:theme": "dark",
        other: 1,
        [L]: { completed: "yes" },
        [P]: null,
        [DAYS]: ["2026-02-30", "2026-03-01", 4],
        [PREFS]: {
          weeklyGoalDays: 99,
          extra: true,
          goalHistory: [{ week: "2026-01-05", days: 2, at: 1, extra: "x" }],
        },
        [SAVED]: { saved: true, note: "n", updatedAt: 1, extra: 2 },
      },
      {},
    );
    expect(merged).toStrictEqual({
      [DAYS]: ["2026-03-01"],
      [PREFS]: { weeklyGoalDays: 2, hideProgress: false, goalHistory: [{ week: "2026-01-05", days: 2, at: 1 }] },
      [SAVED]: { saved: true, note: "n", updatedAt: 1 },
    });
  });

  it("caps study days at the newest", () => {
    const dates = Array.from({ length: MAX_STUDY_DAYS + 5 }, (_, i) =>
      new Date(i * 86_400_000).toISOString().slice(0, 10),
    );
    const merged = mergeProgress({ [DAYS]: dates }, {})[DAYS] as string[];
    expect(merged).toHaveLength(MAX_STUDY_DAYS);
    expect(merged.at(-1)).toBe(dates.at(-1));
  });

  it("writes records the backup file format accepts", () => {
    const random = seeded(7);
    const data = new Map<string, string>();
    const storage = {
      get length() {
        return data.size;
      },
      key: (i: number) => [...data.keys()][i] ?? null,
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
      clear: () => data.clear(),
    } as Storage;
    for (let i = 0; i < 200; i++) {
      data.clear();
      const merged = mergeProgress(progress(random), progress(random));
      for (const [key, value] of Object.entries(merged)) storage.setItem(key, JSON.stringify(value));
      if (data.size === 0) continue;
      const file = JSON.stringify(collectBackup(storage, new Date(0)));
      expect(importBackup(storage, file)).toMatchObject({ ok: true });
    }
  });
});
