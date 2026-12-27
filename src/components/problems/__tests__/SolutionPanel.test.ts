/* Components are constructed with `createElement` rather than written as JSX for the
   reason `src/components/mdx/__tests__/Term.test.ts` documents: vitest's `include` is
   `src/**\/*.test.ts`, and `.ts` files are not parsed for JSX. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnswerInput } from "@/components/problems/AnswerInput";
import { SolutionPanel } from "@/components/problems/SolutionPanel";
import { prerenderProblemMath, renderSolutionMath } from "@/components/problems/renderProblemMath";
import type { MultipleChoiceProblem, Solution } from "@/lib/problems/types";

/**
 * Choices are shown in a seeded shuffle and carry no letters, so a mistake
 * that belongs to one choice is headed by that choice's own text. What is
 * asserted below is that the heading is the same rendering as the row in the
 * answer list, for the same option id.
 */

const SLUG = "fixture-problem-slug";

const options = [
  { id: "a", text: "The authored-first option" },
  { id: "b", text: "A plausible confusion" },
  { id: "c", text: "A units error" },
  { id: "d", text: "An off-by-one" },
];

const solution: Solution = {
  steps: [{ description: "One step." }],
  finalAnswer: "The first option.",
};

function problemWith(whyWrong: MultipleChoiceProblem["explanation"]): MultipleChoiceProblem {
  return {
    meta: {
      slug: SLUG,
      title: "Fixture",
      course: "quantum-computing",
      difficulty: "beginner",
      estimatedMinutes: 2,
      problemType: "multiple-choice",
      tags: [],
    },
    question: { type: "multiple-choice", prompt: "Which?", options },
    answer: {
      type: "multiple-choice",
      correctOptionId: "a",
      defaultIncorrectFeedback: "Not quite.",
    },
    hints: [],
    solution,
    explanation: whyWrong,
  };
}

/* The panel takes its prose already typeset, because it is inside the client
   graph of every problem page (see `mathRuns.ts`). These helpers go through the
   real `renderSolutionMath`/`prerenderProblemMath`. */
function renderPanel(problem: MultipleChoiceProblem, withOptions = true) {
  return renderToStaticMarkup(
    createElement(SolutionPanel, {
      math: renderSolutionMath(problem.solution, problem.explanation),
      optionMath: withOptions ? prerenderProblemMath(problem).options : undefined,
      revealed: true,
      attempted: true,
      onReveal: () => {},
    })
  );
}

/** The answer list as the reader gets it. */
function renderAnswerInput(problem: MultipleChoiceProblem): string {
  return renderToStaticMarkup(
    createElement(AnswerInput, {
      problem,
      optionMath: prerenderProblemMath(problem).options,
      optionSpoken: prerenderProblemMath(problem).spoken,
      disabled: false,
    })
  );
}

/** The panel in one of its three states, for the reveal-gate tests below. */
function renderGate({ revealed, attempted }: { revealed: boolean; attempted: boolean }): string {
  return renderToStaticMarkup(
    createElement(SolutionPanel, {
      math: renderSolutionMath(solution, { correctIdea: "The first option is right." }),
      revealed,
      attempted,
      onReveal: () => {},
    })
  );
}

describe("SolutionPanel: the reveal gate", () => {
  /* The row is always on the page, so a stuck reader knows there is a worked
     solution. Only the button waits for a first answer. */

  it("is on the page before any answer", () => {
    expect(renderGate({ revealed: false, attempted: false })).toContain("Solution");
  });

  it("states the condition instead of offering a reveal, before any answer", () => {
    const html = renderGate({ revealed: false, attempted: false });
    expect(html).toContain("Opens after your first answer.");
    expect(html).not.toContain("Show the solution");
  });

  it("holds nothing back that a reader could read past: no step text before the reveal", () => {
    const html = renderGate({ revealed: false, attempted: false });
    expect(html).not.toContain("One step.");
    expect(html).not.toContain("The first option.");
  });

  it("offers the reveal after one answer, right or wrong", () => {
    const html = renderGate({ revealed: false, attempted: true });
    expect(html).toContain("Show the solution");
    expect(html).not.toContain("Opens after your first answer.");
    expect(html).not.toContain("One step.");
  });

  it("moves focus to the steps once revealed, since the reveal control unmounts itself", () => {
    const html = renderGate({ revealed: true, attempted: true });
    expect(html).toContain('aria-label="Solution steps"');
    expect(html).toMatch(/<ol[^>]*tabindex="-1"/);
    expect(html).toContain("One step.");
  });

  it("leaves the main idea out when the verdict above already says it", () => {
    const math = renderSolutionMath(solution, { correctIdea: "MAIN-IDEA", whyCorrect: "BECAUSE" });
    const panel = (ideaShown: boolean) =>
      renderToStaticMarkup(
        createElement(SolutionPanel, { math, ideaShown, revealed: true, attempted: true, onReveal: () => {} })
      );
    expect(panel(false)).toContain("MAIN-IDEA");
    expect(panel(true)).not.toContain("MAIN-IDEA");
    expect(panel(true)).toContain("BECAUSE");
  });
});

describe("SolutionPanel: mistakes tied to a choice", () => {
  const heading = '<span class="sr-only">About the choice </span>';
  const rowText = (id: string) => options.find((option) => option.id === id)!.text;

  it("heads the entry with the text of the choice it is about", () => {
    const problem = problemWith({
      correctIdea: "The first option is right.",
      whyWrong: [{ optionId: "b", text: "confuses the two registers" }],
    });
    expect(renderAnswerInput(problem)).toContain(rowText("b"));
    const html = renderPanel(problem);
    const at = html.indexOf(heading);
    expect(at).toBeGreaterThan(-1);
    expect(html.slice(at, html.indexOf("confuses the two registers"))).toContain(rowText("b"));
  });

  it("letters nothing, in the answer list or in the explanation", () => {
    const problem = problemWith({ correctIdea: "…", whyWrong: [{ optionId: "c", text: "drops the normalization" }] });
    expect(renderAnswerInput(problem) + renderPanel(problem)).not.toMatch(/Option [A-D]\b/);
  });

  it("renders a string-form entry as prose, with no heading", () => {
    const html = renderPanel(
      problemWith({
        correctIdea: "…",
        whyWrong: ["Squaring the amplitude twice gives a probability of a probability."],
      })
    );
    expect(html).toContain("Squaring the amplitude twice");
    expect(html).not.toContain(heading);
  });

  it("falls back to prose alone when the optionId does not resolve", () => {
    const html = renderPanel(
      problemWith({ correctIdea: "…", whyWrong: [{ optionId: "z", text: "names an option that no longer exists" }] })
    );
    expect(html).toContain("names an option that no longer exists");
    expect(html).not.toContain(heading);
  });

  it("falls back to prose alone when the choices are not supplied", () => {
    const html = renderPanel(
      problemWith({ correctIdea: "…", whyWrong: [{ optionId: "b", text: "still needs to be readable" }] }),
      false
    );
    expect(html).toContain("still needs to be readable");
    expect(html).not.toContain(heading);
  });

  it("renders mixed string and object entries in authored order", () => {
    const html = renderPanel(
      problemWith({
        correctIdea: "…",
        whyWrong: ["First, as prose.", { optionId: "d", text: "Second, about one option." }, "Third, as prose."],
      })
    );
    expect(html.indexOf("First, as prose.")).toBeLessThan(html.indexOf("Second, about one option."));
    expect(html.indexOf("Second, about one option.")).toBeLessThan(html.indexOf("Third, as prose."));
  });
});
