import { describe, expect, it } from "vitest";
/* Components are constructed with `createElement` rather than JSX, for the
   reason `src/components/mdx/__tests__/Term.test.ts` documents: vitest's
   `include` is `src/**\/*.test.ts`, and `.ts` files are not parsed for JSX. */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonObjectives } from "@/components/lessons/LessonObjectives";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";

/** A representative lesson per difficulty, straight from the corpus. */
const SAMPLES = ["foundational", "intermediate", "advanced", "master"].map((difficulty) => {
  const lesson = LESSON_METAS.find(
    (meta) => meta.difficulty === difficulty && meta.objectives.length > 0
  );
  if (!lesson) throw new Error(`No ${difficulty} lesson with objectives in the corpus`);
  return lesson;
});

function render(objectives: string[]) {
  return renderToStaticMarkup(createElement(LessonObjectives, { objectives }));
}

describe("a lesson's objectives", () => {
  it("are an open list under its label, never a disclosure", () => {
    for (const lesson of SAMPLES) {
      const html = render(lesson.objectives);
      expect(html, lesson.slug).toContain("By the end you can");
      expect(html.match(/<li>/g), lesson.slug).toHaveLength(lesson.objectives.length);
      expect(html, lesson.slug).not.toContain("<details");
    }
  });

  it("serves every authored objective in the HTML", () => {
    for (const lesson of SAMPLES) {
      // Entities first, then everything that is not a letter or digit: the
      // renderer escapes quotes and ampersands, and several objectives carry
      // inline `$…$` LaTeX.
      const words = (text: string) =>
        text.replace(/&#?[a-zA-Z0-9]+;/g, " ").replace(/[^A-Za-z0-9]+/g, " ").trim();
      const html = words(render(lesson.objectives));
      for (const objective of lesson.objectives) {
        expect(html, `${lesson.slug}: ${objective.slice(0, 40)}`).toContain(words(objective));
      }
    }
  });

  it("print nothing for a lesson without any", () => {
    expect(render([])).toBe("");
  });

  // The page prints them from its `LessonHook` override, so a lesson without
  // the element loses them, and an import of it shadows the override.
  it("have one place to go in every lesson file", () => {
    for (const { slug } of LESSON_METAS) {
      const source = readFileSync(`src/content/lessons/${slug}.mdx`, "utf8");
      expect(source.match(/<LessonHook\b/g), slug).toHaveLength(1);
      expect(source, slug).not.toMatch(/^import\b[^\n]*\bLessonHook\b/m);
    }
  });
});
