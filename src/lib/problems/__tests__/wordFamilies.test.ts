import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../registry.generated";
import { conceptGroupPhrases, type ConceptualAnswer } from "../types";
import { validateConceptual } from "../validators/conceptual";
import { readIdeas } from "../validators/wordFamilies";

/** One listed phrase against one answer, with a problem text that gives nothing away. */
const counts = (phrase: string, typed: string, extra: Partial<ConceptualAnswer> = {}, teachingText = ["Why?"]) =>
  validateConceptual(
    { type: "conceptual", requiredConceptGroups: [[phrase]], incorrectFeedback: "No.", ...extra },
    `${typed} as the lecture explained`,
    { teachingText }
  ).status === "correct";

describe("a phrase stands for its family", () => {
  it.each([
    ["speedup disappears", "the advantage is gone"],
    ["same probabilities", "the chances are equal"],
    ["same probabilities", "it never changes the odds"],
    ["norm is conserved", "its length stays one"],
    ["most likely", "the place with the highest probability"],
    ["not an integer", "r/2 isnt a whole number"],
    ["cross term is zero", "the cross term vanishes"],
    ["numerical", "it comes from computer experiments"],
    ["the step is invalid", "then that step no longer works"],
    ["indistinguishable", "you can't tell them apart"],
  ])("%j counts for %j", (phrase, typed) => {
    expect(counts(phrase, typed)).toBe(true);
  });
});

describe("direction, negation and roles stay apart", () => {
  it.each([
    ["speedup disappears", "the advantage never disappears"],
    ["energy increases", "the energy goes down"],
    ["same probabilities", "the chances are not equal"],
    ["cannot increase", "it can only go up"],
    ["negative numerator", "the numerator is positive and the denominator is negative"],
    ["same sign", "swapping keeps the order but the sign is different"],
    ["collapse follows measurement", "measurement follows collapse"],
    ["k1 != k2", "no k1 and k2 differ"],
    ["certain plus", "plus is random and the mixture is certain"],
    ["more stabilizers", "in a bigger grid the stabilizer is the same"],
    ["same calculation", "a different calculation that gives the same number"],
    ["same probabilities", "they have different probabilities and the same relative phase"],
    ["same probabilities", "what they have is probabilities, the same relative phase"],
  ])("%j does not count for %j", (phrase, typed) => {
    expect(counts(phrase, typed)).toBe(false);
  });

  it("does not find a phrase across two sentences", () => {
    expect(counts("speedup disappears", "There is a speedup. The noise is gone")).toBe(false);
  });

  it("does not count what a frame denies", () => {
    expect(counts("speedup disappears", "It is not true that the advantage is gone")).toBe(false);
    expect(counts("speedup disappears", "People think that the advantage is gone")).toBe(false);
  });
});

describe("where a rewording does not count", () => {
  it("is when the problem's own text says it", () => {
    expect(counts("speedup disappears", "the advantage is gone", {}, ["Is the advantage gone?"])).toBe(false);
  });

  it("is when the grader has no problem text to compare with", () => {
    const answer: ConceptualAnswer = {
      type: "conceptual",
      requiredConceptGroups: [["speedup disappears"]],
      incorrectFeedback: "No.",
    };
    expect(validateConceptual(answer, "the advantage is gone, I think").status).toBe("incorrect");
  });

  it("is when the problem keeps the word as written", () => {
    expect(counts("speedup disappears", "the advantage is gone", { asWritten: ["speedup"] })).toBe(false);
    expect(counts("speedup disappears", "the speedup disappears", { asWritten: ["speedup"] })).toBe(true);
  });

  it("only names words that the problem's phrases use", () => {
    const idle = PROBLEMS.flatMap(({ meta, answer }) => {
      if (answer.type !== "conceptual") return [];
      const used = new Set(
        answer.requiredConceptGroups
          .flatMap(conceptGroupPhrases)
          .flatMap((phrase) => readIdeas(phrase.toLowerCase()).map(({ word }) => word))
      );
      return (answer.asWritten ?? [])
        .filter((word) => !used.has(readIdeas(word)[0]?.word))
        .map((word) => `${meta.slug}: ${word}`);
    });
    expect(idle).toEqual([]);
  });
});

it("reads a long pasted answer quickly", () => {
  const long = PROBLEMS.find((problem) => problem.answer.type === "conceptual")!;
  const start = performance.now();
  validateConceptual(long.answer as ConceptualAnswer, "the same state is not lost and ".repeat(3000), {
    teachingText: [long.question.prompt],
  });
  expect(performance.now() - start).toBeLessThan(1500);
});
