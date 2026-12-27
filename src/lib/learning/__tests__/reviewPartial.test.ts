import { describe, expect, it } from "vitest";
import { overruleLastAttempt } from "@/lib/problems/progress/localStorageStore";
import { EMPTY_PROGRESS, type ProblemAttempt, type ProblemProgress } from "@/lib/problems/progress/types";
import { reviewStateOf } from "../review";

/**
 * What a free-text miss costs. The grader is a keyword check, so "partly
 * correct" is not evidence that the reader forgot, and the reader can overrule
 * a verdict they know is wrong.
 */
const UTC = 0;
const DAY = 86_400_000;
const attempt = (day: number, status: ProblemAttempt["status"], hour = 12): ProblemAttempt => ({
  timestamp: day * DAY + hour * 3_600_000,
  submitted: "text",
  status,
});

// Solved on day 100, then reviewed on each due day up to box 4 (due day 127).
const box4 = [attempt(100, "correct"), attempt(101, "correct"), attempt(104, "correct"), attempt(111, "correct")];

describe("review: a partly correct answer does not wipe the schedule", () => {
  it("has a box-4 history to start from", () => {
    expect(reviewStateOf(box4, UTC)).toEqual({ box: 4, dueDay: 127, lastDay: 111 });
  });

  it("keeps the box and brings the problem back tomorrow", () => {
    expect(reviewStateOf([...box4, attempt(127, "partial")], UTC)).toEqual({ box: 4, dueDay: 128, lastDay: 127 });
  });

  it("keeps the box without promoting when a correct answer follows the same day", () => {
    const state = reviewStateOf([...box4, attempt(127, "partial"), attempt(127, "correct", 13)], UTC);
    expect(state).toEqual({ box: 4, dueDay: 143, lastDay: 127 });
  });

  it("does not push the due day later when the partial answer comes early", () => {
    expect(reviewStateOf([...box4, attempt(115, "partial")], UTC)).toMatchObject({ box: 4, dueDay: 116 });
  });

  it("still drops to box 1 on a wrong answer", () => {
    expect(reviewStateOf([...box4, attempt(127, "incorrect")], UTC)).toMatchObject({ box: 1, dueDay: 128 });
  });

  it("leaves a never-solved problem unsolved", () => {
    expect(reviewStateOf([attempt(100, "partial")], UTC)).toEqual({ box: 0, dueDay: 101, lastDay: 100 });
  });
});

describe("overruling the checker", () => {
  const progress = (attempts: ProblemAttempt[]): ProblemProgress => ({ ...EMPTY_PROGRESS, attempts });

  it("marks the last attempt correct, remembers who decided, and solves the problem", () => {
    const next = overruleLastAttempt(progress([attempt(100, "incorrect")]));
    expect(next.solved).toBe(true);
    expect(next.attempts).toEqual([{ ...attempt(100, "incorrect"), status: "correct", selfMarked: true }]);
  });

  it("promotes the problem as a correct answer would", () => {
    const before = progress([...box4, attempt(127, "incorrect")]);
    expect(reviewStateOf(overruleLastAttempt(before).attempts, UTC)).toEqual({ box: 5, dueDay: 162, lastDay: 127 });
  });

  it("covers the reader's earlier tries that day, which the same checker turned down", () => {
    const before = progress([...box4, attempt(127, "incorrect"), attempt(127, "partial", 13)]);
    expect(reviewStateOf(overruleLastAttempt(before).attempts, UTC)).toEqual({ box: 5, dueDay: 162, lastDay: 127 });
  });

  it("changes nothing when there is no attempt, or the last one already passed", () => {
    expect(overruleLastAttempt(EMPTY_PROGRESS)).toBe(EMPTY_PROGRESS);
    const passed = progress([attempt(100, "correct")]);
    expect(overruleLastAttempt(passed)).toBe(passed);
  });
});
