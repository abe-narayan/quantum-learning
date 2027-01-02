import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../registry.generated";
import { validateAnswer } from "../validators";

/**
 * Answers in a student's words for every problem with a written answer, and
 * wrong ones that must not pass. The phrases of the problems were chosen with
 * these at hand, so a green run says that nothing broke, not how often a new
 * right answer is recognised. Measured on January 2, 2027 on 525 right and 175
 * wrong answers that nobody had tuned for: 81% of the right ones were accepted
 * (36% by the version of December 29) and 16% of the wrong ones (5% before).
 */
const DIR = path.join(__dirname, "studentAnswers");
const bySlug = new Map(PROBLEMS.map((problem) => [problem.meta.slug, problem]));
const cases = readdirSync(DIR).flatMap((file) =>
  Object.entries(JSON.parse(readFileSync(path.join(DIR, file), "utf8")) as Record<string, { right: string[]; wrong: string[] }>),
);

describe("answers in a student's words", () => {
  it("names real problems", () => {
    expect(cases.length).toBeGreaterThan(150);
    expect(cases.filter(([slug]) => !bySlug.has(slug)).map(([slug]) => slug)).toEqual([]);
  });

  it("accepts the right ones and no wrong one", () => {
    const verdict = (slug: string, answer: string) => validateAnswer(bySlug.get(slug)!, answer).status;
    const refused = cases.flatMap(([slug, { right }]) => right.filter((answer) => verdict(slug, answer) !== "correct").map((answer) => `${slug}: ${answer}`));
    const passed = cases.flatMap(([slug, { wrong }]) => wrong.filter((answer) => verdict(slug, answer) === "correct").map((answer) => `${slug}: ${answer}`));
    expect(refused).toEqual([]);
    expect(passed).toEqual([]);
  });
});
