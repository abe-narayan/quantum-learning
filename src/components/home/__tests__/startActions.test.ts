import { describe, expect, it } from "vitest";
import { startState, type LessonRow } from "@/components/home/StartActions";
import { readingState } from "@/components/progress/reading";
import type { LearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { DEFAULT_PREFS } from "@/lib/learning/prefs";
import { START_LEARNING_SLUG } from "@/lib/nav";

/* The home page and /progress must not name two different next lessons. */

const lessons: LessonRow[] = [
  ["math/a", "Complex Numbers", "math"],
  [START_LEARNING_SLUG, "What Is a Qubit?", "qubits"],
  ["spin/b", "The Bloch Sphere", "spin"],
];
const needs = { math: [], qubits: [], spin: [] };
const ordered = lessons.map(([slug, title, course]) => ({ slug, title, course: { slug: course, needs: [] } }));

const answeredOnly: LearningSnapshot = {
  today: 20_000,
  prefs: DEFAULT_PREFS,
  lessons: new Map(),
  problems: new Map([
    ["p", { attempts: [{ timestamp: 1, submitted: "1", status: "correct" }], hintsRevealed: 0, solutionRevealed: false }],
  ]) as unknown as LearningSnapshot["problems"],
  studyDays: new Set([19_999]),
  finished: {},
  hasProgress: true,
};
const nothing: LearningSnapshot = { ...answeredOnly, problems: new Map(), studyDays: new Set(), hasProgress: false };
const left = { slug: "spin/b", at: 1, section: { id: "poles", title: "The poles" } };

describe("startState", () => {
  it("names the lesson /progress names for a reader who has only answered problems", () => {
    const home = startState(answeredOnly, lessons, needs, "p", undefined);
    expect(home?.href).toBe(`/lessons/${readingState(answeredOnly, ordered, "p").next!.slug}`);
    expect(home?.title).toBe("What Is a Qubit?");
  });

  it("goes back to a lesson left part way, before any other progress", () => {
    expect(startState(nothing, lessons, needs, "p", left)).toEqual({
      href: "/lessons/spin/b#poles",
      label: "Continue",
      title: "The Bloch Sphere",
      due: 0,
    });
  });

  it("keeps the first-visit button with nothing read, a lesson only opened, or progress hidden", () => {
    expect(startState(nothing, lessons, needs, "p", undefined)).toBeUndefined();
    expect(startState(nothing, lessons, needs, "p", { slug: "spin/b", at: 1 })).toBeUndefined();
    const hidden = { ...answeredOnly, prefs: { ...DEFAULT_PREFS, hideProgress: true } };
    expect(startState(hidden, lessons, needs, "p", left)).toBeUndefined();
  });
});
