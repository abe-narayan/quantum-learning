import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FromMemory, inlineProblems } from "@/components/practice/FromMemory";
import { PROBLEMS } from "@/lib/problems/registry";
import { FigureLink } from "../FigureLink";

/** A question about a drawing is not set anywhere without the drawing or the way to it. */
const drawn = PROBLEMS.filter((problem) => problem.figure);

describe("a problem with a drawing", () => {
  it("has it at the end of its lesson, when it is set there", () => {
    const lessons = drawn.flatMap(({ meta: { slug, lesson } }) =>
      lesson && inlineProblems(lesson).some(({ meta }) => meta.slug === slug) ? [lesson] : [],
    );
    expect(lessons.length).toBeGreaterThan(0);
    for (const lesson of lessons) {
      expect(renderToStaticMarkup(createElement(FromMemory, { lesson })), lesson).toContain("<figure");
    }
  });

  it("links to it from practice and from the course checkpoint", () => {
    for (const problem of drawn) {
      expect(renderToStaticMarkup(createElement(FigureLink, { problem }))).toContain(`href="/problems/${problem.meta.slug}"`);
    }
    const plain = PROBLEMS.find((problem) => !problem.figure)!;
    expect(renderToStaticMarkup(createElement(FigureLink, { problem: plain }))).toBe("");
  });
});
