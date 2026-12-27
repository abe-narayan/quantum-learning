import { describe, expect, it } from "vitest";

import { getAllProblems, getProblemsForLesson } from "@/lib/problems/registry";
import type { ProblemAttempt, ProblemProgress } from "@/lib/problems/progress/types";
import { collectBackup, importBackup } from "../backup";
import { dayOf } from "../days";
import {
  PRACTICE_SIZE,
  WHY_MAX,
  WHY_PREFIX,
  drawPractice,
  outcomeSince,
  parseRound,
  parseWhy,
  pickInline,
  summaryHeading,
  type PracticeProblem,
} from "../practice";
import { RESTATES_PRACTICE } from "../restatesPractice";

const problem = (slug: string, problemType: "numeric" | "multiple-choice" | "conceptual" = "numeric") => ({
  slug,
  problemType,
  difficulty: "beginner" as const,
});

describe("pickInline", () => {
  it("takes the two easiest exactly graded problems, in order", () => {
    const list = [problem("a", "conceptual"), problem("b"), problem("c", "multiple-choice"), problem("d")];
    expect(pickInline(list).map((p) => p.slug)).toEqual(["b", "c"]);
  });

  it("falls back to free-text ones, keeping the easiest-first order", () => {
    const list = [problem("a", "conceptual"), problem("b"), problem("c", "conceptual")];
    expect(pickInline(list).map((p) => p.slug)).toEqual(["a", "b"]);
  });

  it("avoids what the page already shows unless nothing else is left", () => {
    const list = [problem("a"), problem("b"), problem("c", "conceptual")];
    expect(pickInline(list, new Set(["a"])).map((p) => p.slug)).toEqual(["b", "c"]);
    expect(pickInline([problem("a")], new Set(["a"])).map((p) => p.slug)).toEqual(["a"]);
  });

  it("handles a lesson with one problem or none", () => {
    expect(pickInline([problem("a")])).toHaveLength(1);
    expect(pickInline([])).toEqual([]);
  });

  it("gives every lesson with problems one or two of them", () => {
    const lessons = new Set(getAllProblems().flatMap((p) => p.meta.lesson ?? []));
    expect(lessons.size).toBeGreaterThan(200);
    for (const lesson of lessons) {
      const all = getProblemsForLesson(lesson).map((p) => p.meta);
      expect(pickInline(all), lesson).toHaveLength(Math.min(2, all.length));
    }
  });

  it("names only problems that exist as restating a practice question", () => {
    const slugs = new Set(getAllProblems().map((p) => p.meta.slug));
    expect([...RESTATES_PRACTICE].filter((slug) => !slugs.has(slug))).toEqual([]);
  });
});

/** A seeded generator, so a failure can be repeated. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const NOW = Date.UTC(2026, 11, 26, 12);
const TODAY = dayOf(NOW);
const answered = (timestamp: number): ProblemProgress => ({
  attempts: [{ timestamp, submitted: "1", status: "correct" }],
  solved: true,
  hintsRevealed: 0,
  solutionRevealed: false,
});

const POOL: PracticeProblem[] = ["alpha", "beta", "gamma"].flatMap((course) =>
  [1, 2, 3].flatMap((l) =>
    [1, 2].map((n) => ({ slug: `${course}-${l}-${n}`, lesson: `pillar/${course}/lesson-${l}` })),
  ),
);
const ALL_LESSONS = new Set(POOL.map((p) => p.lesson));
const courseOf = (p: PracticeProblem) => p.lesson.split("/")[1];

describe("drawPractice", () => {
  const draw = (options: Partial<Parameters<typeof drawPractice>[0]> = {}) =>
    drawPractice({
      pool: POOL,
      completed: ALL_LESSONS,
      progress: new Map(),
      today: TODAY,
      random: seeded(7),
      ...options,
    });

  it("draws five distinct problems from five lessons and all the courses, over many seeds", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const set = draw({ random: seeded(seed) });
      expect(set).toHaveLength(PRACTICE_SIZE);
      expect(new Set(set.map((p) => p.slug)).size).toBe(PRACTICE_SIZE);
      expect(new Set(set.map((p) => p.lesson)).size).toBe(PRACTICE_SIZE);
      expect(new Set(set.map(courseOf)).size).toBe(3);
      // Two, two and one from three courses can always be kept apart.
      set.slice(1).forEach((p, i) => expect(courseOf(p)).not.toBe(courseOf(set[i])));
    }
  });

  it("draws only from completed lessons", () => {
    const completed = new Set(["pillar/beta/lesson-2"]);
    const set = draw({ completed });
    expect(set.map((p) => p.slug).sort()).toEqual(["beta-2-1", "beta-2-2"]);
    expect(draw({ completed: new Set() })).toEqual([]);
  });

  it("prefers problems never answered, then earlier days, and today's last", () => {
    const completed = new Set(["pillar/alpha/lesson-1", "pillar/alpha/lesson-2", "pillar/alpha/lesson-3"]);
    const progress = new Map([
      ["alpha-1-1", answered(NOW)],
      ["alpha-2-1", answered(NOW)],
      ["alpha-3-1", answered(NOW - 5 * 86_400_000)],
    ]);
    for (let seed = 1; seed <= 50; seed++) {
      const set = draw({ completed, progress, random: seeded(seed) }).map((p) => p.slug);
      expect(set).toHaveLength(PRACTICE_SIZE);
      for (const fresh of ["alpha-1-2", "alpha-2-2", "alpha-3-2", "alpha-3-1"]) expect(set).toContain(fresh);
    }
  });
});

describe("outcomeSince", () => {
  const at = (timestamp: number, status: ProblemAttempt["status"], selfMarked?: true): ProblemAttempt => ({
    timestamp,
    submitted: "",
    status,
    selfMarked,
  });

  it("reads only the attempts made since the start", () => {
    expect(outcomeSince([at(1, "correct")], 10)).toBe("skipped");
    expect(outcomeSince([at(1, "incorrect"), at(10, "correct")], 10)).toBe("first");
    expect(outcomeSince([at(10, "incorrect"), at(11, "correct")], 10)).toBe("later");
    expect(outcomeSince([at(10, "partial"), at(11, "incorrect")], 10)).toBe("missed");
    expect(outcomeSince([at(10, "incorrect"), at(11, "correct", true)], 10)).toBe("first");
  });
});

describe("summaryHeading", () => {
  it("counts over what was answered, and gives no score when nothing was", () => {
    expect(summaryHeading(["skipped", "skipped"])).toBe("Practice finished");
    expect(summaryHeading(["first", "later", "missed"])).toBe("1 of 3 right on the first try");
    expect(summaryHeading(["first", "skipped", "missed", "first", "skipped"])).toBe(
      "2 right on the first try, of 3 answered",
    );
  });
});

describe("parseRound", () => {
  const round = { slugs: ["a", "b"], index: 2, startedAt: 5 };

  it("reads a round back and refuses anything else", () => {
    expect(parseRound(JSON.stringify(round))).toEqual(round);
    for (const bad of [
      null,
      "",
      "{",
      "null",
      JSON.stringify({ ...round, slugs: [] }),
      JSON.stringify({ ...round, slugs: [1] }),
      JSON.stringify({ ...round, index: 3 }),
      JSON.stringify({ ...round, index: -1 }),
      JSON.stringify({ ...round, index: 0.5 }),
      JSON.stringify({ ...round, startedAt: null }),
    ]) {
      expect(parseRound(bad), String(bad)).toBeNull();
    }
  });
});

describe("the reader's reason", () => {
  it("reads the text and nothing that is not text", () => {
    expect(parseWhy(JSON.stringify({ text: "Because it is squared.", at: 1 }))).toBe("Because it is squared.");
    for (const bad of [null, "{", "null", "[]", '{"text":5}']) expect(parseWhy(bad)).toBe("");
    expect(parseWhy(JSON.stringify({ text: "x".repeat(WHY_MAX + 50) }))).toHaveLength(WHY_MAX);
  });

  function memoryStorage(initial: Record<string, string> = {}): Storage {
    const data = new Map(Object.entries(initial));
    return {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
      clear: () => data.clear(),
      key: (i: number) => [...data.keys()][i] ?? null,
      get length() {
        return data.size;
      },
    };
  }

  it("goes into a backup file and comes back", () => {
    const key = `${WHY_PREFIX}biased-qubit-p1`;
    const value = JSON.stringify({ text: "The modulus is squared.", at: 1 });
    const backup = collectBackup(memoryStorage({ [key]: value }), new Date(0));
    expect(backup.entries[key]).toBe(value);
    const target = memoryStorage();
    expect(importBackup(target, JSON.stringify(backup))).toEqual({ ok: true, written: 1 });
    expect(target.getItem(key)).toBe(value);
  });

  it("is refused from a file when the shape is wrong", () => {
    for (const bad of [{ text: 1, at: 1 }, { text: "a" }, { text: "x".repeat(WHY_MAX + 1), at: 1 }]) {
      const file = JSON.stringify({
        format: "studyquantum-progress",
        version: 1,
        exportedAt: "",
        entries: { [`${WHY_PREFIX}a`]: JSON.stringify(bad) },
      });
      const target = memoryStorage();
      expect(importBackup(target, file).ok).toBe(false);
      expect(target.length).toBe(0);
    }
  });
});

describe("/practice/data", () => {
  it("loses nothing from a problem when it is written as JSON", () => {
    // The answer panel grades the parsed copy, so it has to be the same
    // problem: no NaN, no Infinity, nothing that is not plain data.
    for (const problem of getAllProblems()) {
      expect(JSON.parse(JSON.stringify(problem)), problem.meta.slug).toEqual(problem);
    }
  });
});
