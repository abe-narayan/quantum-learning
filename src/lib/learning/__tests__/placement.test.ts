import { describe, expect, it } from "vitest";

import { COURSES } from "@/lib/content/curriculum";
import { getLessonMeta } from "@/lib/content/lessons";
import { getProblem } from "@/lib/problems/registry";
import type { ProblemProgress } from "@/lib/problems/progress/types";
import {
  PLACEMENT_LESSONS,
  PLACEMENT_PROBLEMS,
  PLACEMENT_QUESTIONS,
  checkResult,
  parsePlacement,
  recommend,
  type Answers,
  type Checks,
  type Level,
} from "../placement";

const LEVELS: Level[] = [0, 1, 2];
const CHECKS = [true, false, null];

/** Every combination of four answers and two results. */
const CASES: { answers: Answers; checks: Checks }[] = LEVELS.flatMap((complex) =>
  LEVELS.flatMap((matrices) =>
    LEVELS.flatMap((calculus) =>
      LEVELS.flatMap((quantum) =>
        CHECKS.flatMap((modulus) =>
          CHECKS.map((born) => ({ answers: { complex, matrices, calculus, quantum }, checks: { modulus, born } })),
        ),
      ),
    ),
  ),
);

const answers = (complex: Level, matrices: Level, calculus: Level, quantum: Level): Answers => ({
  complex,
  matrices,
  calculus,
  quantum,
});
const checks = (modulus: boolean | null, born: boolean | null): Checks => ({ modulus, born });
const short = (slug: string) => slug.split("/").pop();

describe("placement", () => {
  it("names lessons and problems that exist", () => {
    for (const slug of PLACEMENT_LESSONS) expect(getLessonMeta(slug), slug).toBeDefined();
    for (const slug of Object.values(PLACEMENT_PROBLEMS)) expect(getProblem(slug), slug).toBeDefined();
    // Guessing a number is unlikely, where guessing a choice is not.
    for (const slug of Object.values(PLACEMENT_PROBLEMS)) expect(getProblem(slug)!.meta.problemType).toBe("numeric");
    expect(PLACEMENT_QUESTIONS).toHaveLength(4);
  });

  it("gives every reader one lesson, a reason and a different other way", () => {
    expect(CASES).toHaveLength(729);
    const reached = new Set<string>();
    for (const c of CASES) {
      const { lesson, reason, other } = recommend(c.answers, c.checks);
      const label = JSON.stringify(c);
      expect(PLACEMENT_LESSONS, label).toContain(lesson);
      expect(PLACEMENT_LESSONS, label).toContain(other.lesson);
      expect(other.lesson, label).not.toBe(lesson);
      expect(reason.length, label).toBeGreaterThan(30);
      // A reason that mentions the Born rule problem needs it to have been tried.
      if (/problem/.test(reason)) expect(c.checks.born, label).not.toBeNull();
      reached.add(lesson).add(other.lesson);
    }
    expect([...reached].sort()).toEqual([...PLACEMENT_LESSONS].sort());
  });

  it("starts a newcomer at one qubit", () => {
    expect(short(recommend(answers(0, 0, 0, 0), checks(null, null)).lesson)).toBe("what-is-a-qubit");
    expect(short(recommend(answers(2, 2, 2, 0), checks(false, null)).lesson)).toBe("what-is-a-qubit");
  });

  it("offers a newcomer the physics course that needs only school algebra", () => {
    expect(recommend(answers(0, 0, 0, 0), checks(null, null)).other.lesson).toBe(
      COURSES.find((course) => course.pillar === "quantum-mechanics")!.modules.map(
        (module) => `quantum-mechanics/how-quantum-physics-began/${module.slug}`,
      )[0],
    );
  });

  it("sends a newcomer with the mathematics to the physics courses", () => {
    expect(short(recommend(answers(2, 2, 2, 0), checks(true, null)).lesson)).toBe(
      "classical-states-and-observables",
    );
  });

  it("does not skip the first qubit lesson for a reader new to qubits who squares correctly", () => {
    expect(short(recommend(answers(0, 0, 0, 0), checks(true, true)).lesson)).toBe("what-is-a-qubit");
    expect(short(recommend(answers(2, 2, 2, 0), checks(true, true)).lesson)).toBe(
      "classical-states-and-observables",
    );
  });

  it("believes a problem over what the reader said", () => {
    expect(short(recommend(answers(2, 2, 2, 2), checks(null, false)).lesson)).toBe("what-is-a-qubit");
    expect(short(recommend(answers(2, 2, 2, 2), checks(false, true)).lesson)).toBe(
      "complex-numbers-for-quantum-mechanics",
    );
    expect(short(recommend(answers(0, 0, 0, 1), checks(true, true)).lesson)).toBe("dirac-notation");
  });

  it("moves a reader who works with qubits on to several of them", () => {
    expect(short(recommend(answers(2, 0, 0, 2), checks(null, null)).lesson)).toBe("tensor-products");
  });
});

describe("parsePlacement", () => {
  it("reads the answers back and drops what it does not know", () => {
    const state = { answers: { complex: 2, quantum: 0 }, asked: true, since: 5 };
    expect(parsePlacement(JSON.stringify(state))).toEqual(state);
    expect(parsePlacement(JSON.stringify({ ...state, answers: { complex: 3, other: 1 } }))?.answers).toEqual({});
    for (const bad of [null, "", "{", "null", "{}", JSON.stringify({ ...state, since: "x" })]) {
      expect(parsePlacement(bad), String(bad)).toBeNull();
    }
  });
});

describe("checkResult", () => {
  const progress = (statuses: [number, "correct" | "incorrect"][]): ProblemProgress => ({
    attempts: statuses.map(([timestamp, status]) => ({ timestamp, status, submitted: "" })),
    solved: statuses.some(([, status]) => status === "correct"),
    hintsRevealed: 0,
    solutionRevealed: false,
  });

  it("takes the first try since the page opened, then the record", () => {
    expect(checkResult(undefined, 10)).toBeNull();
    expect(checkResult(progress([[11, "correct"]]), 10)).toBe(true);
    expect(checkResult(progress([[11, "incorrect"], [12, "correct"]]), 10)).toBe(false);
    expect(checkResult(progress([[11, "incorrect"]]), 10)).toBe(false);
    expect(checkResult(progress([[1, "correct"]]), 10)).toBe(true);
    expect(checkResult(progress([[1, "incorrect"]]), 10)).toBeNull();
  });
});
