/* Components are constructed with `createElement` rather than written as JSX for the
   reason `src/components/mdx/__tests__/Term.test.ts` documents: vitest's `include` is
   `src/**\/*.test.ts`, and `.ts` files are not parsed for JSX. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { splitMathSegments, WIDE_MATH_CHARS } from "@/components/problems/mathRuns";
import { RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { prerenderProblemMath, renderMathRuns } from "@/components/problems/renderProblemMath";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { getAllProblems } from "@/lib/problems/registry";
import { whyWrongText } from "@/lib/problems/types";

/**
 * Problem strings typeset on the server, over the whole corpus: nothing of the
 * prose is lost, every formula is typeset, and a long one gets a box the
 * keyboard can scroll. That the formulas parse, and that no renderer reaches
 * the client, are tested in `src/lib/math`.
 */

/** Every authored string on a problem page, with where it came from. */
function everyAuthoredString(): { where: string; text: string }[] {
  const strings: { where: string; text: string }[] = [];
  for (const problem of getAllProblems()) {
    const slug = problem.meta.slug;
    strings.push({ where: `${slug} prompt`, text: problem.question.prompt });
    if (problem.question.type === "multiple-choice") {
      for (const option of problem.question.options) {
        strings.push({ where: `${slug} option ${option.id}`, text: option.text });
      }
    }
    problem.hints.forEach((hint, index) => {
      strings.push({ where: `${slug} hint ${index}`, text: hint.text });
    });
    problem.solution.steps.forEach((step, index) => {
      strings.push({ where: `${slug} step ${index}`, text: step.description });
    });
    strings.push({ where: `${slug} finalAnswer`, text: problem.solution.finalAnswer });
    if (problem.explanation) {
      strings.push({ where: `${slug} correctIdea`, text: problem.explanation.correctIdea });
      if (problem.explanation.whyCorrect) {
        strings.push({ where: `${slug} whyCorrect`, text: problem.explanation.whyCorrect });
      }
      (problem.explanation.whyWrong ?? []).forEach((entry, index) => {
        strings.push({ where: `${slug} whyWrong ${index}`, text: whyWrongText(entry) });
      });
    }
  }
  return strings;
}

const AUTHORED = everyAuthoredString();

/** What a reader sees of a rendered string, with each formula as one mark. */
const shown = (html: string) =>
  html
    // The pieces of one split formula are joined again first.
    .replace(/<\/math>(<\/span>)?<wbr>(<span[^>]*>)?<math>/g, "")
    .replace(/<math[\s\S]*?<\/math>/g, "¤")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

describe("problem math typeset on the server", () => {
  it("has a corpus to check (guards the guard)", () => {
    expect(AUTHORED.length).toBeGreaterThan(2000);
    expect(AUTHORED.filter(({ text }) => text.includes("$")).length).toBeGreaterThan(100);
  });

  it("keeps the prose and typesets every formula, string for string", () => {
    const mismatches: string[] = [];
    for (const { where, text } of AUTHORED) {
      const html = renderToStaticMarkup(createElement(RenderedScrollableMathText, { runs: renderMathRuns(text) }));
      // Quotes are typed straight and shown curly.
      const expected = splitMathSegments(curlQuotes(text))
        // `**word**` is emphasis, so its markers are not shown.
        .map((segment) => (segment.math ? "¤" : segment.source.replace(/\*\*/g, "")))
        .join("");
      if (shown(html) !== expected) mismatches.push(`${where}: ${shown(html)}`);
    }
    expect(mismatches).toEqual([]);
  });

  it("boxes each long formula with a tab stop, and no short one", () => {
    let wide = 0;
    const mismatches: string[] = [];
    for (const { where, text } of AUTHORED) {
      const expected = splitMathSegments(text).filter(
        (segment) => segment.math && segment.source.length > WIDE_MATH_CHARS
      ).length;
      const html = renderToStaticMarkup(createElement(RenderedScrollableMathText, { runs: renderMathRuns(text) }));
      const boxes = html.match(/tabindex="0" class="math-scroll /g)?.length ?? 0;
      if (boxes !== expected) mismatches.push(`${where}: ${boxes} boxes for ${expected} long formulas`);
      wide += expected;
    }
    expect(wide).toBeGreaterThan(20);
    expect(mismatches).toEqual([]);
  });

  it("names every choice that has math in words, each one differently", () => {
    let named = 0;
    const broken: string[] = [];
    for (const problem of getAllProblems()) {
      const names = Object.values(prerenderProblemMath(problem).spoken);
      named += names.length;
      if (names.some((name) => !name || name.includes("\\")) || new Set(names).size !== names.length) {
        broken.push(`${problem.meta.slug}: ${names.join(" / ")}`);
      }
    }
    expect(named).toBeGreaterThan(100);
    expect(broken).toEqual([]);
  });
});
