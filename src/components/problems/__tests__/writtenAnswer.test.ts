import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnswerInput } from "@/components/problems/AnswerInput";
import { CompareAnswer } from "@/components/problems/CompareAnswer";
import { Feedback } from "@/components/problems/Feedback";
import { prerenderProblemMath } from "@/components/problems/renderProblemMath";
import { PROBLEMS } from "@/lib/problems/registry.generated";
import { validateAnswer } from "@/lib/problems/validators";

const bySlug = (slug: string) => PROBLEMS.find((p) => p.meta.slug === slug)!;

describe("a written answer the checker did not recognize", () => {
  const problem = bySlug("superposition-vs-classical-uncertainty");
  const math = prerenderProblemMath(problem);

  it("gets no cross and no verdict, and hears that the checker can miss", () => {
    const html = renderToStaticMarkup(
      createElement(Feedback, { result: validateAnswer(problem, "I am not sure about this one."), math: math.feedback })
    );
    expect(html).not.toContain("<svg");
    expect(html).not.toContain("Not quite");
    expect(html).toContain("Key ideas not found");
    expect(html).toContain("can miss a right answer");
  });

  it("offers its own verdict only beside the model answer", () => {
    const show = (open: boolean) =>
      renderToStaticMarkup(
        createElement(CompareAnswer, { modelAnswer: math.solution.finalAnswer, open, onOpen() {}, onSame() {} })
      );
    expect(show(false)).toContain("Compare with a model answer");
    expect(show(false)).not.toContain("Mine says the same");
    expect(show(true)).toContain("Model answer");
    expect(show(true)).toContain("Mine says the same");
    // Focus lands on the label when the first button goes.
    expect(show(true)).toContain('tabindex="-1"');
  });
});

describe("the line under a field that takes a count", () => {
  const line = (slug: string) => {
    const html = renderToStaticMarkup(
      createElement(AnswerInput, { problem: bySlug(slug), optionMath: {}, optionSpoken: {}, disabled: false })
    );
    return /-format"[^>]*>([^<]*)<\/p>/.exec(html)?.[1];
  };

  it("asks for the exact whole number once", () => {
    expect(line("shor-code-qubit-count")).toBe("Only the exact whole number counts.");
    expect(line("lcu-prepare-register-size")).toBe("A whole number of qubits. Only the exact number counts.");
    expect(line("memory-for-25-qubits")).toBe("In bytes. Only the exact whole number counts.");
  });

  it("never says integer or whole number twice", () => {
    const twice = PROBLEMS.filter((p) => p.answer.type === "numeric" && p.answer.tolerance === 0)
      .map((p) => line(p.meta.slug)!)
      .filter((text) => (text.match(/integer|whole number/gi) ?? []).length > 1);
    expect(twice).toEqual([]);
  });
});
