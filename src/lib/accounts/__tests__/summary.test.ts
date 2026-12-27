import { describe, expect, it } from "vitest";
import { START_LEARNING_SLUG } from "@/lib/nav";
import { buildDigest, emailFacts, offsetMinutes, summaryAt } from "../summary";
import { knownLessons, knownProblems } from "../validate";

const at = (iso: string) => Date.parse(iso);
/** A Saturday noon. Its week began on Monday the 9th. */
const NOW = at("2026-03-14T12:00:00Z");
const [problem] = knownProblems;

const done = (iso: string) => ({ completed: true, completedAt: at(iso) });

describe("offsetMinutes", () => {
  it("answers as Date does, on both sides of a clock change", () => {
    expect(offsetMinutes(at("2026-01-01T00:00:00Z"), "America/Los_Angeles")).toBe(480);
    expect(offsetMinutes(at("2026-07-01T00:00:00Z"), "America/Los_Angeles")).toBe(420);
    expect(offsetMinutes(NOW, "Asia/Kolkata")).toBe(-330);
    expect(offsetMinutes(NOW, "UTC")).toBe(0);
  });
});

describe("summary", () => {
  it("starts a new reader at the first lesson", () => {
    const summary = summaryAt(buildDigest({}, "UTC", NOW), NOW);
    expect(summary).toMatchObject({
      lessonsDone: 0,
      problemsSolved: 0,
      reviewsDue: 0,
      weekDays: 0,
      lastActiveDay: null,
      streak: { current: 0, longest: 0, activeToday: false },
    });
    expect(summary.nextLesson?.slug).toBe(START_LEARNING_SLUG);
  });

  const entries = {
    [`studyquantum:lesson-progress:${START_LEARNING_SLUG}`]: done("2026-03-04T20:00:00Z"),
    "studyquantum:lesson-progress:no/such/lesson": done("2026-03-04T20:00:00Z"),
    [`studyquantum:problem-progress:${problem}`]: {
      attempts: [{ timestamp: at("2026-03-05T03:00:00Z"), submitted: "1", status: "correct" }],
      solved: true,
      hintsRevealed: 0,
      solutionRevealed: false,
    },
  };

  it("counts in the reader's own days, known work only", () => {
    const digest = buildDigest(entries, "America/Los_Angeles", NOW);
    // 03:00 UTC on the 5th is still the 4th in Los Angeles.
    expect(digest.studyDays).toStrictEqual(["2026-03-04"]);
    expect(digest.recentSolvedDays).toStrictEqual(["2026-03-04"]);
    expect(digest.nextLesson?.slug).not.toBe(START_LEARNING_SLUG);
    expect(knownLessons.has(digest.nextLesson!.slug)).toBe(true);
    expect(digest.course?.total).toBeGreaterThan(0);
    expect(summaryAt(digest, NOW)).toMatchObject({
      lessonsDone: 1,
      problemsSolved: 1,
      reviewsDue: 1,
      weekDays: 0,
      lastActiveDay: "2026-03-04",
    });
  });

  it("reads one stored digest correctly on a later day", () => {
    const digest = buildDigest(entries, "UTC", at("2026-03-05T12:00:00Z"));
    expect(summaryAt(digest, at("2026-03-05T12:00:00Z"))).toMatchObject({ weekDays: 2, reviewsDue: 0 });
    expect(emailFacts(digest, at("2026-03-09T16:00:00Z"))).toMatchObject({
      weekDays: 0,
      weekMet: false,
      daysSinceStudy: 4,
      lastWeek: { days: 2, lessons: 1, problems: 1 },
      reviewsDue: 1,
      hideProgress: false,
    });
  });

  it("prefers the recorded study days and carries the reader's choice to hide progress", () => {
    const facts = emailFacts(
      buildDigest(
        {
          ...entries,
          "studyquantum:study-days": ["2026-03-13", "2026-03-14"],
          "studyquantum:prefs": { weeklyGoalDays: 2, hideProgress: true },
        },
        "UTC",
        NOW,
      ),
      NOW,
    );
    expect(facts).toMatchObject({ weekDays: 2, weekMet: true, hideProgress: true });
    expect(facts.streak).toStrictEqual({ current: 1, longest: 1, activeToday: true });
  });
});
