import { describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PredictBeforeReveal } from "@/components/mdx/PredictBeforeReveal";
import { PredictPanel, type PredictOption } from "@/components/mdx/PredictPanel";
import { ScreenSpots } from "@/components/mdx/ScreenSpots";

const render = (options: PredictOption[]) =>
  renderToStaticMarkup(
    h(PredictPanel, {
      question: "What comes out?",
      options,
      correctValue: "half",
      explanation: "Half go each way.",
    }),
  );

const TEXT_ONLY = [
  { label: "All up", value: "up" },
  { label: "Half and half", value: "half" },
];

describe("PredictPanel before the reader answers", () => {
  it("offers one native radio group, with nothing chosen and nothing revealed", () => {
    const html = render(TEXT_ONLY);
    expect(html).toContain('role="radiogroup"');
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).not.toContain('checked=""');
    expect(html).not.toContain("Half go each way.");
    expect(html).not.toContain("<button");
    // The live region is there before it has anything to say.
    expect(html).toContain('<div role="status" aria-live="polite" aria-atomic="true" data-answer=""></div>');
  });

  it("shows pictures only when every option has one", () => {
    const picture = h(ScreenSpots, { up: 1, down: 0 });
    expect(render(TEXT_ONLY.map((o) => ({ ...o, picture }))).match(/<svg/g)).toHaveLength(2);
    expect(render([{ ...TEXT_ONLY[0], picture }, TEXT_ONLY[1]])).not.toContain("<svg");
  });
});

describe("PredictBeforeReveal as lessons use it", () => {
  it("typesets math and keeps a Unicode expression on one line", () => {
    const html = renderToStaticMarkup(
      h(PredictBeforeReveal, {
        question: "Is $E_n$ the level of |ψ⟩ when E₂ − E₁ = 3?",
        options: [
          { label: "$n^2$", value: "a" },
          { label: "No", value: "b" },
        ],
        correctValue: "a",
        explanation: "Hidden until asked.",
      }),
    );
    expect(html.match(/<math/g)).toHaveLength(2);
    expect(html).not.toContain("$");
    expect(html).toContain("E₂\u00a0−\u00a0E₁\u00a0=\u00a03");
    expect(html).toContain("|\u2060ψ⟩");
    expect(html).not.toContain("Hidden until asked.");
  });
});

describe("the spoken names", () => {
  const html = renderToStaticMarkup(
    h(PredictBeforeReveal, {
      question: "What is $(1/\\sqrt{2})|0\\rangle$ squared?",
      options: [
        { label: "$|\\Phi^-\\rangle$ at $10^{-3}$", value: "a" },
        { label: "No", value: "b" },
      ],
      correctValue: "a",
      explanation: "Hidden until asked.",
    }),
  );

  it("says the root, the sign of a state and a power", () => {
    expect(html).toContain('aria-label="What is (1 over root 2) ket 0 squared?"');
    expect(html).toContain('aria-label="ket Φ minus at 10 to the minus 3"');
  });

  it("leaves a choice with no math to its own text", () => {
    expect(html.match(/<input[^>]*aria-label/g)).toHaveLength(1);
  });
});

describe("ScreenSpots", () => {
  it("makes each spot's area proportional to its share", () => {
    const html = renderToStaticMarkup(h(ScreenSpots, { up: 0.9, down: 0.1 }));
    const [up, down] = [...html.matchAll(/ r="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect((up * up) / (down * down)).toBeCloseTo(9, 10);
  });
});
