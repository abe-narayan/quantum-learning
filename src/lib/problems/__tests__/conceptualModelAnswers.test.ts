import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../registry.generated";
import { validateAnswer } from "../validators";
import type { ConceptualProblem } from "../types";

/**
 * The site's own answers, typed back into the box, through the same
 * `validateAnswer` the page calls.
 *
 * `conceptualCorpus.test.ts` accepts a problem when ANY of finalAnswer,
 * correctIdea or the joined steps passes. A reader only ever sees one of them
 * as "the answer", so 18 of 175 problems rejected the answer they showed while
 * that test stayed green. Here `solution.finalAnswer` and every pinned
 * `modelAnswers` entry must each pass on their own.
 */
const conceptual = PROBLEMS.filter(
  (problem): problem is ConceptualProblem => problem.answer.type === "conceptual"
);

const answersOf = (problem: ConceptualProblem) => [
  problem.solution.finalAnswer,
  ...(problem.answer.modelAnswers ?? []),
];

const grade = (problem: ConceptualProblem, text: string) => validateAnswer(problem, text).status;

const OFF_TOPIC = "My favourite pasta sauce needs ripe tomatoes, a little garlic and an hour on a low flame.";

describe("conceptual corpus: the site's own answers are accepted", () => {
  it("has a corpus worth measuring", () => {
    expect(conceptual.length).toBeGreaterThanOrEqual(150);
  });

  it("grades every finalAnswer and every pinned model answer correct", () => {
    const rejected = conceptual.flatMap((problem) =>
      answersOf(problem)
        .filter((text) => grade(problem, text) !== "correct")
        .map((text) => `${problem.meta.slug} [${grade(problem, text)}]: ${text}`)
    );
    expect(rejected).toEqual([]);
  });

  it("does not grade 'It is not true that <model answer>' correct", () => {
    const accepted = conceptual.flatMap((problem) =>
      answersOf(problem)
        .filter((text) => grade(problem, `It is not true that ${text}`) === "correct")
        .map((text) => `${problem.meta.slug}: ${text}`)
    );
    expect(accepted).toEqual([]);
  });

  it("does not grade an empty answer or an off-topic sentence correct", () => {
    const accepted = conceptual.flatMap((problem) =>
      ["", "   ", OFF_TOPIC]
        .filter((text) => grade(problem, text) === "correct")
        .map((text) => `${problem.meta.slug}: ${JSON.stringify(text)}`)
    );
    expect(accepted).toEqual([]);
  });

  it("never tells the reader what they said: the same text is shown for any wrong answer", () => {
    // "You asserted that the state is entangled" was shown for "idk".
    const presumes = /^You (?!can\b|need\b|will\b|should\b|may\b|might\b)/;
    const claims = conceptual
      .filter((problem) => presumes.test(problem.answer.incorrectFeedback))
      .map((problem) => `${problem.meta.slug}: ${problem.answer.incorrectFeedback.slice(0, 80)}`);
    expect(claims).toEqual([]);
  });
});
