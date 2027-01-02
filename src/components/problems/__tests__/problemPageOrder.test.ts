/* eslint-disable react/no-children-prop -- same raw `createElement` harness, and the
   same exemption, as `src/components/mdx/__tests__/Term.test.ts`. `ProblemLayout`
   declares `children` as a required prop, so `createElement`'s third-argument form
   does not typecheck against it. */
/* Components are constructed with `createElement` rather than written as JSX for the
   reason `src/components/mdx/__tests__/Term.test.ts` documents: vitest's `include` is
   `src/**\/*.test.ts`, and `.ts` files are not parsed for JSX. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProblemLayout } from "@/components/problems/ProblemLayout";
import { neighbors } from "@/components/problems/problemSequence";
import { renderQuestion, renderTitle } from "@/components/problems/renderProblemMath";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { getAllProblems, getProblem } from "@/lib/problems/registry";
import { getProblemMetaForLesson } from "@/lib/problems/metaRegistry";

const LESSONS = await getAllLessonsMeta();
const SLUG = "plus-state-measurement-probability";
const CHILD_MARKER = "ANSWER-AREA-MARKER";

function render() {
  return renderToStaticMarkup(
    createElement(ProblemLayout, {
      problem: getProblem(SLUG)!,
      allLessons: LESSONS,
      children: createElement("div", null, CHILD_MARKER),
    })
  );
}

describe("the problem page's document order", () => {
  it("runs title, question, answer area, then the way on", () => {
    const html = render();
    const order = ["</h1>", "A qubit is in the state", CHILD_MARKER, 'aria-label="Previous and next problem"'].map(
      (marker) => html.indexOf(marker)
    );

    expect(order.every((at) => at > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("puts no block between the title and the question but the meta lines", () => {
    const html = render();
    const gap = html.slice(html.indexOf("</h1>"), html.indexOf("A qubit is in the state"));
    expect(gap).not.toMatch(/<(details|section|ul|ol|table|button|nav)/);
    // A non-breaking space keeps the number with its unit.
    expect(gap).toContain("Foundational, about 3\u00a0min.");
  });

  it("claims nothing about a reader before their progress is read", () => {
    const html = render();
    expect(html).not.toMatch(/not yet complete|solved this/i);
  });

  it("does not repeat the home lesson as something the problem builds on", () => {
    expect(render()).not.toContain("Builds on");
  });
});

describe("the order problems are offered in", () => {
  it("leads from a lesson's last problem to the first of a later lesson, never back", () => {
    const home = getProblem(SLUG)!.meta.lesson!;
    const inLesson = getProblemMetaForLesson(home);
    const last = inLesson[inLesson.length - 1];
    const next = neighbors(last.slug, LESSONS).next!;

    expect(next.lesson).not.toBe(home);
    const order = (slug?: string) => LESSONS.find((lesson) => lesson.slug === slug)!;
    expect(order(next.lesson).course).toBe(order(home).course);
    expect(neighbors(next.slug, LESSONS).previous!.slug).toBe(last.slug);
  });

  it("offers the next lesson, not its first problem, after a lesson's last one", () => {
    const home = getProblem(SLUG)!.meta.lesson!;
    const inLesson = getProblemMetaForLesson(home);
    const last = inLesson[inLesson.length - 1];
    const { next, nextLesson } = neighbors(last.slug, LESSONS);

    expect(nextLesson?.slug).toBe(next!.lesson);
    expect(neighbors(inLesson[0].slug, LESSONS).nextLesson).toBeUndefined();
  });

  it("asks a first lesson's newcomer about the plus state before an imaginary amplitude", () => {
    expect(getProblemMetaForLesson(getProblem(SLUG)!.meta.lesson!)[0].slug).toBe(SLUG);
  });
});

describe("titles and prompts", () => {
  const mathCount = (html: string) => (html.match(/<math/g) ?? []).length;
  const joined = (runs: ReturnType<typeof renderTitle>) =>
    runs.map((run) => ("html" in run ? run.html : run.text)).join("");

  it("typesets the kets and Greek of a title and leaves the words", () => {
    const html = joined(renderTitle("Measuring the |+⟩ State"));
    expect(mathCount(html)).toBe(1);
    expect(html).toContain("Measuring the ");
    expect(mathCount(joined(renderTitle("Which State Fails Normalization?")))).toBe(0);
    expect(joined(renderTitle("Bloch θ After Rz(1.3) on |+⟩"))).not.toContain("math-error");
    // One-letter gates read the same way alone and multiplied.
    const gates = joined(renderTitle("Deriving HZH=X from HXH=Z"));
    expect(gates).not.toContain("<mi>HZH</mi>");
    expect(gates).toContain("<mi>H</mi>");
  });

  it("names a title with math in plain text, for Chrome leaves MathML out", () => {
    expect(render()).toContain('<h1 aria-label="Measuring the |+⟩ State"');
  });

  it("typesets every title and prompt in the corpus", () => {
    const broken = getAllProblems().flatMap(({ meta, question }) => {
      const prompt = renderQuestion(question.prompt).map((b) => ("display" in b ? b.display : joined(b.runs)));
      return [joined(renderTitle(meta.title)), ...prompt].join("").includes("math-error") ? [meta.slug] : [];
    });
    expect(broken).toEqual([]);
  });

  it("gives a stacked equation in a prompt its own line, with the full stop", () => {
    const blocks = renderQuestion("Given $a = \\frac{1}{2}$. Find $b$.");
    expect(blocks.map((block) => ("display" in block ? "display" : "text"))).toEqual(["text", "display", "text"]);
    expect(renderQuestion("Find $\\frac12$ of it.")).toHaveLength(1);
  });
});
